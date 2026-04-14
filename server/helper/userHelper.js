const mongoose = require("mongoose");
const crypto = require("crypto");
const addressModel = require("../models/Address");
const Product = require("../models/Product");
const Order = require("../models/Order");
const nodemailer = require("nodemailer");
const googleapppassword = process.env.GOOGLE_APP_PASSWORD
const gmailId = process.env.GOOGLE_ID

//nodemailer instance
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: gmailId,
        pass: googleapppassword
    }
})


const addAddress = async (address, phone) => {
    const newAddress = new addressModel({
        fullName: address.fullName,
        email: address.email,
        phone: phone,
        pincode: address.pincode,
        state: address.state,
        city: address.city,
        houseNo: address.houseNo,
        roadName: address.roadName,
        landmark: address.landmark,
    });

    await newAddress.save();
    return newAddress;
}

const getAddress = async (phone) => {
    const address = await addressModel.findOne({ phone: phone });
    return address;
}

const findAndSaveAddress = async (address, phone) => {
    if (address._id) {
        const existingAddress = await addressModel.findById(address._id);
        if (existingAddress) {
            return existingAddress;
        }
    }
    const newAddress = await addAddress(address, phone);
    console.log("new address added", newAddress);
    return newAddress;
};

const calculateTotalPrice = async (items) => {
    try {
        const ids = items.map(product => ({ _id: product._id }))
        const products = await Product.find({ _id: { $in: ids } });

        //Check wheather the product's rate is not manipulated by a greedy user :)
        const totalPrice = products.reduce((acc, product) => {
            const matchedItem = items.find(item => item._id === product._id.toString());
            const quantity = matchedItem?.quantity || 0;
            return acc + (product.sellingPrice * quantity);
        }, 0);

        console.log("total price", totalPrice);
        return totalPrice;
    } catch (err) {
        console.log(err);
        throw new Error("something went wrong while calcualting the total price")
    }

}

const sentOrderCompletedGmail = async (to, orderItems, totalPrice, orderId, awbNumber) => {
    items = orderItems.map(item => item.name).join(" ,");
    try {
        await transporter.sendMail({
            from: '"Orivano Food Products" <orivanofoods@gmail.com>',
            to: to,
            subject: "Your order is on the way",
            html: `
            <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8" />
                    <title>Your ORIVANO order is on the way</title>
                    <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #fff8e1;
                        color: #333;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 30px auto;
                        padding: 20px;
                        background: #ffffff;
                        border: 1px solid #ffcc80;
                        box-shadow: 0 0 10px rgba(255, 204, 0, 0.2);
                        border-radius: 10px;
                    }
                    .header {
                        background-color: #d32f2f;
                        color: #ffffff;
                        padding: 20px;
                        border-top-left-radius: 10px;
                        border-top-right-radius: 10px;
                        text-align: center;
                        font-size: 24px;
                        font-weight: bold;
                    }
                    .sub-text {
                        font-size: 14px;
                        color: #666;
                        margin-top: 10px;
                        text-align: center;
                    }
                    .track-btn {
                          display: inline-block;
                            padding: 10px 20px;
                            background-color: #007bff; /* blue */
                            color: white;
                            text-decoration: none;
                            border-radius: 6px;
                            font-size: 14px;
                            font-weight: 500;
                            border: 1px solid #007bff;
                            cursor: pointer;
                        }
                    .content {
                        padding: 20px;
                        text-align: center;
                        background-color: #fffde7;
                        border-radius: 8px;
                        margin-top: 10px;
                    }
                    .highlight {
                        color: #d32f2f;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        font-size: 14px;
                        margin-top: 20px;
                        color: #999;
                    }
                    .order-id {
                        margin-top: 20px;
                        font-size: 16px;
                        background-color: #fff3e0;
                        padding: 10px;
                        border: 1px dashed #ffa726;
                        display: inline-block;
                        border-radius: 5px;
                        color: #d32f2f;
                        font-weight: bold;
                    }
                    </style>
                </head>
                <body>
                    <div class="container">
                    <div class="header">Orivano Food Products</div>

                    <div class="sub-text">
                        Your order have been procced and we be shipped to you soon!
                    </div>

                    <div class="content">
                        <p>
                        Your order for <span class="highlight">${items}</span><br />
                        for the total price <span class="highlight">&#8377; ${totalPrice}</span> has been confirmed.
                        </p>

                        <div class="order-id">
                        <a class="track-btn" href='https://www.shipflick.io/shipment/track/embed/${awbNumber}'>Track Order</a>
                        </div>
                    </div>
                    <div class="content">
                      <h4 class="sub-text">
                      Contact us for any concerns: 

                      </h4>
                      <p>
                        Phone: +91 89212 42554
                      </p>
                      <p>Email: orivanofoods@gmail.com</p>
                    </div>
                    <div class="footer">
                        Thank you for shopping with us!<br />
                    
                    </div>
                    </div>
                </body>
                </html>`


        }, (err, info) => {
            if (err) {
                console.log(err);
            }
            console.log(info.envelope);
            console.log(info.messageId);
        })
        return;
    } catch (err) {
        console.log(err)
        throw new Error(err.message || "failed to sent order complete email to user");
    }

}

const sentOrderConfirmationGmail = async (to, orderItems, totalPrice, orderId) => {
    items = orderItems.map(item => item.name).join(" ,")

    try {
        await transporter.sendMail({
            from: '"Orivano Food Products" <orivanofoods@gmail.com>',
            to: to,
            subject: "Your order is confirmed",
            html: `<!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8" />
                    <title>Order Confirmation</title>
                    <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #fff8e1;
                        color: #333;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 30px auto;
                        padding: 20px;
                        background: #ffffff;
                        border: 1px solid #ffcc80;
                        box-shadow: 0 0 10px rgba(255, 204, 0, 0.2);
                        border-radius: 10px;
                    }
                    .header {
                        background-color: #d32f2f;
                        color: #ffffff;
                        padding: 20px;
                        border-top-left-radius: 10px;
                        border-top-right-radius: 10px;
                        text-align: center;
                        font-size: 24px;
                        font-weight: bold;
                    }
                    .sub-text {
                        font-size: 14px;
                        color: #666;
                        margin-top: 10px;
                        text-align: center;
                    }
                    .content {
                        padding: 20px;
                        text-align: center;
                        background-color: #fffde7;
                        border-radius: 8px;
                        margin-top: 10px;
                    }
                    .highlight {
                        color: #d32f2f;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        font-size: 14px;
                        margin-top: 20px;
                        color: #999;
                    }
                    .order-id {
                        margin-top: 20px;
                        font-size: 16px;
                        background-color: #fff3e0;
                        padding: 10px;
                        border: 1px dashed #ffa726;
                        display: inline-block;
                        border-radius: 5px;
                        color: #d32f2f;
                        font-weight: bold;
                    }
                    </style>
                </head>
                <body>
                    <div class="container">
                    <div class="header">Orivano Food Products</div>

                    <div class="sub-text">
                        We will process your order within 1-2 days and will ship it to your address via the best carrier.
                    </div>

                    <div class="content">
                        <p>
                        Your order for <span class="highlight">${items}</span><br />
                        for the total price <span class="highlight">&#8377; ${totalPrice}</span> has been confirmed.
                        </p>

                        <div class="order-id">
                        Order ID: <span>${orderId}</span>
                        </div>
                    </div>

                    <div class="content">
                      <h4 class="sub-text">
                      contact us for any concerns: 

                      </h4>
                      <p>
                        Phone: +91 89212 42554
                      </p>
                      <p>Email: orivanofoods@gmail.com</p>
                    </div>

                    <div class="footer">
                        Thank you for shopping with us!<br />
                    
                    </div>
                    </div>
                </body>
                </html>`
        })
    } catch (err) {
        throw new Error(err.message || "failed to sent gmail");
    }


}


const findOutOfStockProducts = async (kart) => {
    try {
        const productIds = kart.map(product => product.productId);
        const outOfStockProducts = await Product.find({ productId: { $in: productIds }, stock: false }).lean();
        const outOfStockProductsIds = outOfStockProducts.map(product => product.productId);
        console.log(outOfStockProductsIds);
        return outOfStockProductsIds;
    } catch (er) {
        throw new Error(err.message || "failed to search products")
    }

}

const findOrderNo = async (status) => {
    try {
        const order = await Order.findOne({ status: status }).sort({ createdAt: -1 }).exec();
        if (!order.orderNo) {
            return 0;
        } else {
            return order.orderNo;
        }
    } catch (error) {
        throw new Error(err.message || "error occured while find the previous order's siNo");
    }
}

//canop new functions

const CheckOrderPrice = async (item, quantity) => {
    console.log("Checking Order Price ...")
    try {
        const product = await Product.findOne({
            name: item
        })
        if (!product) {
            throw new Error("Product Not Found");
        }
        const price = product.quantity.find((item) => item.quantity === quantity);
        if (!price) {
            throw new Error("Invalid Quantity");
        }
        return price.price;
    } catch (error) {
        throw new Error(error.message || "error occured while checking order price");
    }

}

module.exports = {
    addAddress,
    getAddress,
    findAndSaveAddress,
    calculateTotalPrice,
    sentOrderConfirmationGmail,
    sentOrderCompletedGmail,
    CheckOrderPrice,
    findOutOfStockProducts,
    findOrderNo
};