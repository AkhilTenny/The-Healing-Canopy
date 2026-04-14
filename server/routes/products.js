const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const twilio = require("twilio");
const otpGenerator = require('otp-generator');
const winston = require("winston");
const { combine, timestamp, json, errors } = winston.format;
const DailyRotateFile = require('winston-daily-rotate-file');


const logger = winston.createLogger({
    level: "info",
    format: combine(timestamp(), errors({ stack: true }), json()),
    transports: [
        new DailyRotateFile({
            filename: "log/product-%DATE%.log",
            datePattern: 'DD-MM-YYYY',
            zippedArchive: true,
            maxFiles: '7d'
        })
    ],

    exceptionHandlers: [
        new DailyRotateFile({
            filename: "log/exceptions/exceptionProduct-%DATE%.log",
            datePattern: 'DD-MM-YYYY',
            zippedArchive: true,
            maxFiles: '7d'
        })
    ],

    metadata: { service: "product route service" }
})


// Get all products
router.get('/', async (req, res) => {
    console.log("req.body ");
    try {
        const products = await Product.find().populate('category', 'name');
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch products' });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    console.log(req.params.id);
    try {

        const product = await Product.findById(req.params.id)

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch product' });
    }
});
// Get single product by its name

router.get('/name/:name', async (req, res) => {
    console.log(req.params.name);
    try {

        const product = await Product.findOne({ name: req.params.name })
        console.log(product)
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch product' });
    }
});

// Get related products by category
router.get('/related/:categoryId', async (req, res) => {
    try {
        const products = await Product.find({
            category: req.params.categoryId,
            productId: { $ne: req.query.excludeId }
        }).populate('category', 'name').limit(4);
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: 'Failed to GET related products' });
    }
});






module.exports = router; 