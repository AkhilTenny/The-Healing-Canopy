var express = require('express');
var router = express.Router();
const Order = require("../models/Order")
const crypto = require("crypto")
const Razorpay = require("razorpay")
const userHelper = require("../helper/userHelper");
const Coupon = require("../models/Coupon");
const adminHelper = require("../helper/adminHelper");

const { body, validationResult } = require('express-validator');

const winston = require("winston");
const { combine,timestamp,json,errors} = winston.format;
const DailyRotateFile = require('winston-daily-rotate-file');
const { env } = require('process');

const minimumFreeShippingCost = process.env.MIMINUM_FREE_SHIPPING;
const shippingCost = process.env.SHIPPING_CHARGE;


const logger = winston.createLogger({
    level:"info",
    format:combine(timestamp(),errors({stack:true}),json()),
    transports:[
        new DailyRotateFile({
            filename:"log/user-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    exceptionHandlers:[
        new DailyRotateFile({
            filename:"log/exceptions/exceptionUser-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    metadata:{service:"user route service"}
})

//razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY,
  key_secret: process.env.RAZORPAY_SECRET
})




/* GET users listing. */
router.post('/createOrder', async (req,res)=>{
  
  try{
    const {items,coupon} = req.body;
    console.log("items: ",items);

    //check for out of stock
    const outOfStock = await userHelper.findOutOfStockProducts(items);
    if(outOfStock.length > 0 ){
      return res.status(400).json({message:"Tried to order a stock out product",success:false});
      
    }
    
    const filteredItems = items.map(item=>({
      productId:item.productId,
      name:item.name,
      mrp:item.mrp,
      sellingPrice:item.sellingPrice,
      quantity:item.quantity,    

    }))
    const totalPrice = await userHelper.calculateTotalPrice(items);

    if(totalPrice > 10000){
      return res.status(400).json({message:"Cannot Order More than ₹10,000"})
    }
    
    //Set shipping charges
    if(totalPrice < minimumFreeShippingCost){
      shippingCharges = shippingCost ;
    }else{
      shippingCharges = 0;
    }

    const orderId = crypto.randomBytes(16).toString("hex");
    
    const newOrder = new Order({
      orderId:orderId,
      items:filteredItems,
      totalAmount:totalPrice,
      status:"Pending",
      paymentStatus:"Pending",
      coupon:coupon.couponName,
      shippingCharges:shippingCharges,
      createdAt:new Date(),
    })
    await newOrder.save();
    return res.status(200).json({message:"Order Created",orderId:orderId})
  }catch(err){
    console.log(err);
    return res.status(501).json({message: "Order Failed"})
  }
})

router.get("/checkOrder/:orderId",async(req,res)=>{
  const {orderId} = req.params;
  const order = await Order.findOne({orderId:orderId});
  if(!order){
    return res.status(404).json({message:"Order Not Found"})
  }
  
  res.status(200).json({orderId:order.orderId,order:order})
})

router.get("/getAddress/:phone",async(req,res)=>{
  const {phone} = req.params;
  const address = await userHelper.getAddress(phone);
  if(!address){
    return res.status(404).json({message:"Address Not Found"})
  }else{
    return res.status(200).json({address:address})
  }
})

router.post('/proceedToPay/:orderId',
  [
  body("address.city")
    .trim()
    .escape()
    .notEmpty().withMessage("City is required")
    .matches(/^[a-zA-Z\s.,]+$/).withMessage("Only letters allowed in city"),
  body("address.email")
    .trim()
    .isEmail().withMessage("email is not valid")
    .normalizeEmail(),
  body("address.fullName")
    .trim()
    .escape()
    .matches(/^[a-zA-Z\s.,]+$/).withMessage("Only letters allowed for full name"),
  body("address.houseNo")
    .trim()
    .escape()
    .matches(/^[a-zA-Z0-9\s,\.]+$/).withMessage("Only letters and numbers are allowed for houseNo "),
  body("address.landmark")
    .optional({ checkFalsy: true })
    .trim()
    .escape()
    .matches(/^[a-zA-Z0-9\s,\.]+$/).withMessage("Only letters and numbers are allowed for landmark "),
  body("address.phone")
    .trim()
    .escape(),
  body("address.pincode")
    .trim()
    .notEmpty().withMessage("Please enter Pincode")
    .isPostalCode("IN").withMessage("Invaild Pincode"),
  body("address.roadName")
    .trim()
    .escape()
    .matches(/^[a-zA-Z0-9\s,\.]+$/).withMessage("Only letters and numbers are allowed for Roadname")
    .notEmpty().withMessage("Please enter RoadName"),
  body("address.state")
    .trim()
    .escape()
    .matches(/^[a-zA-Z\s]+$/).withMessage("Invalid State")


  ]
  ,

  async(req,res)=>{

    const {orderId} = req.params;
    const address = req.body.address;

    logger.info(`${address.fullName} tried to proceed for payment `,{orderId:orderId});

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors.array()[0].msg);
      return res.status(400).json({ errors: errors.array(),message:errors.array()[0].msg });
    }
    try{
      const order = await Order.findOne({orderId:orderId});
    if(!order){
      return res.status(404).json({message:"Order Not Found"})
    }
    let totalAmount = order.totalAmount;
    
    if(order.coupon){
      const coupon = await Coupon.findOne({couponName:order.coupon});
      if(!coupon){
        return res.status(404).json({message:"Coupon Not Found"})
      }
      totalAmount = totalAmount - (order.totalAmount * coupon.discountPercentage / 100);
    }
    if(order.shippingCharges != 0){
      totalAmount = totalAmount + order.shippingCharges;
    }
    
    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: order.orderId,
      notes: {
        phone: order.phone,
        email: address.email,
        address: address,
      }
    }

    //const addedAddress = await userHelper.addAddress(address,order.phone);


    const addedAddress = await userHelper.findAndSaveAddress(address,order.phone);

    razorpay.orders.create(options,async(err,savedOrder)=>{
      if(err){
        console.error("Razorpay Order Creation Failed:", err);
        return res.status(500).json({message:"Payment Failed"})
      }else{
        order.paymentId = savedOrder.id;
        order.addressId = addedAddress._id;
        order.pincode = address.pincode;
        order.email = address.email;
        order.name = address.fullName;
        await order.save();
        res.status(200).json({
          paymentId:savedOrder.id,
          amount:savedOrder.amount,
          email:savedOrder.notes.email,
          phone:savedOrder.notes.phone,
          key:process.env.RAZORPAY_KEY,
        })
      }
      
    });
    }catch(err){
      logger.error(`${address.fullName}'s payment got failed`,{orderId:orderId , err:err})
      return res.status(400).json({success:false,message:"Payment Failed"})
    }

    
 
})

//check products are in stock
router.post("/check-in-stock",async(req,res)=>{
  const kart = req.body.kart;
  try{
  const outOfStock = await userHelper.findOutOfStockProducts(kart);
  if(outOfStock.length == 0){
    res.status(200).json({message:"all products available",success:true})
  }else if(outOfStock.length > 0 ){
    res.status(201).json({message:"all products not available",success:false,outOfStock:outOfStock});

  }
  }catch(err){
    res.status(501).json({message:"error is the call",success:false});

  }


})

//if the order payment is success
//find the order and update the payment status and order status
router.post('/paymentSuccess/:orderId',async(req,res)=>{
  const {orderId} = req.params;
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body.razorpayResponse;

  logger.info(`got a payment success api call`,{orderId:orderId});
  
  try {
    const order = await Order.findOne({orderId:orderId, paymentId: razorpay_order_id});
    if(!order){
      return res.status(404).json({message:"Order Not Found"});
    }

    //update total price:
    if(order.coupon){
      const coupon = await Coupon.findOne({couponName:order.coupon});
      order.totalAmount = order.totalAmount - (order.totalAmount * coupon.discountPercentage / 100);
    }
    if(order.shippingCharges != 0){
      order.totalAmount = order.totalAmount + order.shippingCharges;
    }

    // Create the signature verification string
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    
    // Generate the expected signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest("hex");

    // Compare the signatures
    const isAuthentic = expectedSignature === razorpay_signature;

    if(!isAuthentic){
      return res.status(400).json({message:"Invalid Signature"});
    }

    // Update order status
    previousOrderNo = await userHelper.findOrderNo("Confirmed");
    order.orderNo = previousOrderNo + 1;
    order.paymentStatus = "Success";
    order.status = "Confirmed";

    await order.save();



    //add the coupon to the usedBy array
    const coupon = await Coupon.findOne({couponName:order.coupon});
    if(coupon){
      coupon.usedBy.push(order.phone);
      await coupon.save();
    }

    //sent confirmation mail
    try{
    
     await userHelper.sentOrderConfirmationGmail(order.email,order.items,order.totalAmount,order.orderId);
     logger.info("successfully send order confirmation email to customer",{orderId:orderId});

    }catch(err){
      logger.error(`error occured while senting order confirmation email to user`,{
        orderId:orderId
      })
    }
    //log the success of payment
    logger.info(`payment signature verified successfully`,{orderId:orderId});

    res.status(200).json({message:"Payment Success"});
  } catch (error) {

    logger.error(`payment varification failed`,{orderId:orderId});

    res.status(500).json({message:"Payment verification failed",success:false,error:error});
  }
});

router.get('/coupon/validate/:couponCode',async(req,res)=>{
  const {couponCode} = req.params;
  console.log(couponCode);
  const coupon = await Coupon.findOne({couponName:couponCode});
  console.log(coupon);
  if(!coupon){
    return res.status(404).json({message:"Coupon Not Found"});
  }
  res.status(200).json({couponName:coupon.couponName,discountPercentage:coupon.discountPercentage});
})

router.get("/get-top-products", async (req,res)=>{
    try{
        const topProducts = await adminHelper.getTopProducts();
        res.status(200).json(topProducts);
    }catch(err){
        res.status(500).json({message:"Failed to fetch top products"});
    }
})



module.exports = router;
