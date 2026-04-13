const express = require("express")
const router = express.Router();
const rateLimit = require('express-rate-limit');
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const winston = require("winston");
const { combine,timestamp,json,errors} = winston.format;
const DailyRotateFile = require('winston-daily-rotate-file');


const logger = winston.createLogger({
    level:"info",
    format:combine(timestamp(),errors({stack:true}),json()),
    transports:[
        new DailyRotateFile({
            filename:"log/auth-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    exceptionHandlers:[
        new DailyRotateFile({
            filename:"log/exceptions/exceptionAuth-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    metadata:{service:"auth route service"}
})


const authHelper = require("../helper/authHelper")

//rate limit middleware for otp requests
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, 
  handler: (req, res, next) => {
    console.log("Too many OTP requests from this IP, please try again later.");
    res.status(200).json({
      success: false,
      message: "Too many OTP requests from this IP, please try again later."
    });
  },
});



router.post('/sent-otp',otpLimiter,async(req,res)=>{
  const phoneNo = req.body.phoneNo;
  try{
    //await authHelper.sentOtp(phoneNo);
    //console.log(phoneNo)
    res.status(200).json({message:"OTP sent successfullyy",success:true});
  }catch(err){
    res.status(500).json({message:err.message,success:false});
  }

  // res.status(200).json({message:"OTP sent successfully",success:true});
  

})

router.post('/verify-otp',async(req,res)=>{
  const otp = req.body.otp;
  const phoneNo = req.body.phoneNo;
  const orderId = req.body.orderId;
  try{
    //await authHelper.verifyOtp(otp,phoneNo);
    const order = await Order.findOne({orderId:orderId});
    if(!order){
      return res.status(404).json({message:"Order Not Found"});
    }

    //logic to prevent users from using one coupon more than once!
    if(order.coupon){
      const coupon = await Coupon.findOne({couponName:order.coupon,usedBy:{$ne:phoneNo}});
      if(!coupon){
        order.coupon = null;
      }
    }
    //change order status and add Phone Number
    order.status = "Verified";
    order.phone = phoneNo;
    await order.save();
    res.status(200).json({message:"OTP verified successfully",success:true});
  }catch(err){
    res.status(500).json({message:err.message,success:false});
  }
  

  
})


module.exports = router;
