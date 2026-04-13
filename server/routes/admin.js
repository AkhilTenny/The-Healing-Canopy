const express = require('express');
const axios = require("axios");
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fastTwoApiBaseUrl = "https://www.fast2sms.com";
const fastTwoApiKey = process.env.FAST_TWO_SMS_API_KEY; 
const fs = require('fs');
const Category = require('../models/Category');
const Product = require('../models/Product');
const adminHelper = require('../helper/adminHelper');
const userHelper = require("../helper/userHelper")
const crypto = require('crypto'); 
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const winston = require("winston");
const { combine,timestamp,json,errors} = winston.format;
const DailyRotateFile = require('winston-daily-rotate-file');


const logger = winston.createLogger({
    level:"info",
    format:combine(timestamp(),errors({stack:true}),json()),
    transports:[
        new DailyRotateFile({
            filename:path.join("log/admin-%DATE%.log"),
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    exceptionHandlers:[
        new DailyRotateFile({
            filename:"log/exceptions/exceptionAdmin-%DATE%.log",
            datePattern:'DD-MM-YYYY',
            zippedArchive:true,
            maxFiles: '7d'
        })
    ],

    metadata:{service:"admin route service"}
})





// Ensure uploads directory exists
const uploadDir = 'uploads';
const categoryDir = path.join(uploadDir,"category");
const backgroundImageDir = path.join(uploadDir,"backgroundImageDir");
const productImageDir = path.join(uploadDir,"productImageDir");


if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    
}
if(!fs.existsSync(categoryDir)){
    fs.mkdirSync(categoryDir,{recursive:true})
}

if(!fs.existsSync(backgroundImageDir)){
    fs.mkdirSync(backgroundImageDir,{recursive:true})
}

if(!fs.existsSync(productImageDir)){
    fs.mkdirSync(productImageDir,{recursive:true})
}


// Configure multer for file uploads

let imageIndex = 1;
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if(file.fieldname ==="CategoryImage"){
            cb(null,categoryDir)
        }else if(file.fieldname === "backgroundImage"){
            cb(null, backgroundImageDir);
        }else if(file.fieldname === "productImages"){
            cb(null, productImageDir);
        }else{
            cb(null, uploadDir);
        }
    },
    filename: function (req, file, cb) {
        if(file.fieldname === 'backgroundImage'){
            cb(null, "bg-" + req.cryptoCode + path.extname(file.originalname));
        }else if(file.fieldname === 'productImages'){
            cb(null, "img-" + imageIndex + "-" + req.cryptoCode + path.extname(file.originalname));
            imageIndex++;
        }
        else{ 
            
            cb(null, Date.now() + path.extname(file.originalname));
        }
    }
});

const createCryptoCode = (req,res,next) => {
    try{
        const cryptoCode = crypto.randomBytes(8).toString('hex');
        req.cryptoCode = cryptoCode;
        next();
    }catch(err){
        console.error('Error creating crypto code:', err);
        res.status(500).json({ message: 'Server error' });
    }
}

const upload = multer({ storage: storage });

// JWT Secret key
const JWT_SECRET = process.env.JWT_TOKEN || 'your-secret-key';

// Middleware to verify admin token
const verifyAdminToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    const now = new Date();
    console.log(now);

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log("decoded:",decoded);
        req.adminId = decoded.adminId;
        req.adminName = decoded.username;
        next();
    } catch (err) {
        console.error('Token verification error:', err);
        return res.status(401).json({ message: 'Admin token is invalid or expired' });
    }
};


router.get("/check-admin-token",verifyAdminToken,async (req,res)=>{
    res.status(200).json({message:'admin is loggedin',status:true});
})

// Admin login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await adminHelper.checkAdmin(username, password);
        console.log("admin found:",admin)
        
        if (admin) {
            const token = jwt.sign(
                { 
                    adminId: admin._id,
                    username:admin.username

                 },
                JWT_SECRET,
                { expiresIn: '24h' }
            );
            res.json({ token });
        } else {
           
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all categories
router.get('/categories', verifyAdminToken, async (req, res) => {
    try {
        const categories = await Category.find();
        res.json(categories);
    } catch (err) {
        console.error('Fetch categories error:', err);
        res.status(500).json({ message: 'Failed to fetch categories' });
    }
});

router.delete("/categories/:id",verifyAdminToken,async(req,res) =>{
    const id = req.params.id

    try{
        const products = await  adminHelper.checkProductsOfCategory(id);
        if(products.length > 0){
            return res.status(400).json({message:"Already products listed in this category",success:false})
        }else{
            await adminHelper.deleteCategory(id);
            return res.status(200).json({message:"Category deleted successfully" , success: true})
        }

    }catch(err){
        return res.status(400).json({message:err.message})
    }
})

// Add new category
router.post('/categories', verifyAdminToken,upload.single('CategoryImage'), async (req, res) => {
    
    try {

        const { name, key } = req.body;
        const category = new Category({ name, key, categoryImage:req.file.path });
        await category.save();

        logger.info(`${req.adminName} added category: (${name})`);

        res.status(201).json(category);
    } catch (err) {
        console.error('Add category error:', err);
        res.status(400).json({ message: err.message });
    }
});

// Add new product
router.post('/products', verifyAdminToken, createCryptoCode, upload.fields([
    { name: 'productImages', maxCount: 3 },
    { name: 'backgroundImage', maxCount: 1 }
]), async (req, res) => {
    
    try {

        const {
            name,
            description,
            ingredients,
            mrp,
            sellingPrice,
            category
        } = req.body;

        if (!name || !description || !ingredients || !mrp || !sellingPrice || !category) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (!req.files || !req.files.productImages || !req.files.backgroundImage) {
            return res.status(400).json({ message: 'Images are required' });
        }

        let parsedIngredients;
        try {
            parsedIngredients = JSON.parse(ingredients);
        } catch (err) {
            console.error('Ingredients parsing error:', err);
            return res.status(400).json({ message: 'Invalid ingredients format' });
        }

        const imageUrls = req.files.productImages.map(file => file.path);
        const backgroundImageUrl = req.files.backgroundImage[0].path;
        
        // Assign the crypto code to the productId
        const productId = req.cryptoCode;



        const product = new Product({
            productId:productId,
            name,
            description,
            ingredients: parsedIngredients,
            mrp: parseFloat(mrp),
            sellingPrice: parseFloat(sellingPrice),
            category,
            images: imageUrls,
            backgroundImage: backgroundImageUrl
        });

        await product.save();
        logger.info(`${req.adminName} added product: (${product})`);
        res.status(201).json(product);
    } catch (err) {
        console.error('Add product error:', err);
        console.log(err.message , "err.message \n\n");
        // Clean up uploaded files if product creation fails
        if (req.files) {
            Object.values(req.files).flat().forEach(file => {
                fs.unlink(file.path, (unlinkErr) => {
                    if (unlinkErr) console.error('Error deleting file:', unlinkErr);
                });
            });
        }
        res.status(500).json({ 
            message: 'Failed to create product',
            error: err.message 
        });
    }
});

router.get('/products/all-products',verifyAdminToken, async (req, res) => {
    try{
        const products = await Product.find().populate('category', 'name');
        res.json(products);
    }catch(err){
        res.status(500).json({ message: 'Failed to fetch all products' });
    }
 
});


router.post('/edit-product/:id', verifyAdminToken, createCryptoCode, upload.fields([
    { name: 'images', maxCount: 3 },
    { name: 'backgroundImage', maxCount: 1 }
]), async (req, res) => {
    try {
        const { id } = req.params;
        console.log('Product ID:', id);
        console.log('Request Body:', req.body);
        console.log('Request Files:', req.files);

        const {
            name,
            description,
            ingredients,
            mrp,
            sellingPrice,
        } = req.body;

        

        if (!name || !description || !ingredients || !mrp || !sellingPrice ) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        let parsedIngredients;
        try {
            parsedIngredients = ingredients.split(',');
        } catch (err) {
            console.error('Ingredients parsing error:', err);
            return res.status(400).json({ message: 'Invalid ingredients format' });
        }

        const updateData = {
            name,
            description,
            ingredients: parsedIngredients,
            mrp: parseFloat(mrp),
            sellingPrice: parseFloat(sellingPrice)
        };

        // Handle image updates if new images are provided
        if (req.files) {
            if (req.files.images) {
                updateData.images = req.files.images.map(file => file.path);
            }
            if (req.files.backgroundImage) {
                updateData.backgroundImage = req.files.backgroundImage[0].path;
            }
        }

        const updatedProduct = await Product.findOneAndUpdate(
            { productId: id },
            { $set: updateData },
            { new: true, runValidators: true }
        ).populate('category', 'name');



        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        logger.info(`${req.adminName} edited product: (${name})`);

        res.json(updatedProduct);
    } catch (err) {
        console.error('Update product error:', err);
        // Clean up uploaded files if update fails
        if (req.files) {
            Object.values(req.files).flat().forEach(file => {
                fs.unlink(file.path, (unlinkErr) => {
                    if (unlinkErr) console.error('Error deleting file:', unlinkErr);
                });
            });
        }
        res.status(500).json({ 
            message: 'Failed to update product',
            error: err.message 
        });
    }
});

router.post("/set-top-products",verifyAdminToken, (req,res)=>{
    
    try{
        adminHelper.setTopProducts(req.body);
        res.status(200).json({message:"Top products Changed Successfully."})
    }catch(err){
        res.status(500).json({
            message:"Failed",
            error:err.message
        })
    }

    res.status(200).json({message:"Top Products have been changed successfuly!"})
})

router.get("/get-top-products",verifyAdminToken, async (req,res)=>{
    try{
        const topProducts = await adminHelper.getTopProducts();
        res.status(200).json(topProducts);
    }catch(err){
        res.status(500).json({message:"Failed to fetch top products"});
    }
})

router.delete("/delete-product/:id",verifyAdminToken, async (req,res)=>{
    try{
        const {id} = req.params;
        await adminHelper.deleteProduct(id);
        logger.info(`${req.adminName} deleted product with Id: (${id})`);

        res.status(200).json({message:"Product deleted successfully"});
    }catch(err){
        res.status(500).json({message:"Failed to delete product"});
    }
})

router.get('/orders/:status',verifyAdminToken, async (req, res) => {
    try {
        const { status } = req.params;
        const orders = await Order.find({ status: status })
            .sort({ createdAt: -1 })
            .populate('addressId');
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch orders' });
    }
});

router.get('/orders/time/:status',verifyAdminToken, async (req, res) => {
    try {
        const { status } = req.params;
        // const orders = await Order.find({ status: status })
        //     .sort({ createdAt: -1 })
        //     .populate('addressId');
        const orderTillToday = await adminHelper.findOrdersTillToday(status);
        res.status(200).json(orderTillToday);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch orders' });
    }
});

router.put('/orders/:id', verifyAdminToken, async (req, res ) => {
    try{
        const { id } = req.params;
        const itemToUpdate = req.body;
        console.log(itemToUpdate , "itemToUpdate \n\n");
        const updatedOrder = await Order.findOneAndUpdate({ orderId: id }, { $set: itemToUpdate }, { new: true }); 
        res.status(200).json(updatedOrder);
    }catch(err){
        res.status(500).json({ message: 'Failed to update order' });
    }
});

router.post('/change-stock-status/:productId',verifyAdminToken,async(req,res)=>{
    const productId = req.params.productId;
    const status = req.body.status;
    try{
        const product = await Product.findOneAndUpdate({productId:productId},{$set:{stock:status}},{new:true});
        res.status(200).json({product:product,success:true});
    }catch(err){
        console.log(err);
        res.status(500).json({message:"status not changed",success:false});

    }
})



router.put("/order/change-status/:id",verifyAdminToken,async(req,res)=>{
    const status = req.body.status;
    try{    
        adminHelper.changeOrderStatus(req.params.id,status);
        res.status(200).json({message:"Status changed to packed",success:true});

    }catch(err){
        res.status(500).json({message:err.message || "Status not changed" , success:false});
    }
})

router.post('/coupon', verifyAdminToken, async (req, res) => {
    try{
        const coupon = new Coupon(req.body);

        
        await coupon.save();
        logger.info(`${req.adminName} added coupon: (${coupon.couponName})`);

        res.status(200).json(coupon);
    }catch(err){
        res.status(500).json({ message: 'Failed to add coupon' });
    }
})

router.get("/confirm-email/:orderId",verifyAdminToken,async(req,res)=>{
    const orderId = req.params.orderId;
    console.log("orderId: ",orderId)
    try{
        const order =  await Order.findOne({orderId:orderId});
        console.log(order)
        if(order){
            userHelper.sentOrderCompletedGmail(order.email,order.items,order.totalAmount,order.orderId,order.awbNumber);
            res.status(200).json({message:"Gmail sent to user",success:true});
        }else{
            res.status(500).json({message:"Order Not Found",success:false})

        }
        
    }catch(err){
        res.status(500).json({message:"Failed senting Email to user",success:false})
    }
} )



router.get('/coupon', verifyAdminToken, async (req, res) => {
    try{
        const coupons = await Coupon.find();
        res.status(200).json(coupons);
    }catch(err){
        res.status(500).json({ message: 'Failed to fetch coupons' });
    }
})

router.delete('/coupon/:id', verifyAdminToken, async (req, res) => {
    try{
        const { id } = req.params;
        await Coupon.findByIdAndDelete(id);
        logger.info(`${req.adminName} deleted coupon with id: (${id})`);

        res.status(200).json({ message: 'Coupon deleted successfully' });
    }catch(err){
        res.status(500).json({ message: 'Failed to delete coupon' });
    }
})

router.get(`/fast-two-api-wallet-ballance`, verifyAdminToken, async (req,res)=>{
    try{    
        const response = await axios.get(`${fastTwoApiBaseUrl}/dev/wallet?authorization=${fastTwoApiKey}`);
        res.status(200).json({ballance : response.data.wallet,sms_count: response.data.sms_count,success:true});
        
    }catch(err){
        res.status(500).json({message:"failed to fetch wallet data from Fast 2 Api server"});
    }
})



module.exports = router;
