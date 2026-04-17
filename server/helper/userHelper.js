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
            from: '"The Healing Canopy" <akhiltenny10@gmail.com>',
            to: "akhiltenny2007@gmail.com",
            subject: `New Order of &#8377; ${totalPrice} from The Healing Canopy`,
            html: `
            <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8" />
                    <title>Someone placed an order of &#8377; ${totalPrice} </title>
                    <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #fdf6ec;
                        color: #3e2c1c;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 30px auto;
                        padding: 0;
                        background: #ffffff;
                        border: 1px solid #c9a96e;
                        box-shadow: 0 0 15px rgba(139, 90, 43, 0.12);
                        border-radius: 12px;
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #5c3a1e 0%, #8b5a2b 50%, #6b3f1f 100%);
                        color: #f0c060;
                        padding: 28px 20px;
                        text-align: center;
                        font-size: 26px;
                        font-weight: bold;
                        letter-spacing: 1px;
                    }
                    .header-subtitle {
                        font-size: 12px;
                        color: #d4b07a;
                        margin-top: 4px;
                        letter-spacing: 3px;
                        text-transform: uppercase;
                    }
                    .sub-text {
                        font-size: 15px;
                        color: #6b5340;
                        margin-top: 10px;
                        text-align: center;
                        padding: 16px 20px;
                    }
                    .track-btn {
                        display: inline-block;
                        padding: 12px 28px;
                        background: linear-gradient(135deg, #8b5a2b, #a0712e);
                        color: #fff8e1;
                        text-decoration: none;
                        border-radius: 8px;
                        font-size: 14px;
                        font-weight: 600;
                        border: none;
                        cursor: pointer;
                        letter-spacing: 0.5px;
                    }
                    .content {
                        padding: 24px;
                        text-align: center;
                        background-color: #fef9f0;
                        border-radius: 8px;
                        margin: 10px 16px;
                        border: 1px solid #e8d5b8;
                    }
                    .highlight {
                        color: #8b5a2b;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        font-size: 13px;
                        padding: 20px;
                        color: #a08060;
                        background-color: #fdf6ec;
                        border-top: 1px solid #e8d5b8;
                    }
                    .order-id {
                        margin-top: 20px;
                        font-size: 16px;
                        padding: 10px;
                        display: inline-block;
                        border-radius: 8px;
                    }
                    .leaf-divider {
                        text-align: center;
                        font-size: 18px;
                        color: #8b5a2b;
                        margin: 8px 0;
                        letter-spacing: 8px;
                    }
                    </style>
                </head>
                <body>
                    <div class="container">
                    <div class="header">
                        🌿 The Healing Canopy
                        <div class="header-subtitle">Ayurvedic Wellness</div>
                    </div>

                    <div class="sub-text">
                        Order has been placed
                    </div>

                    <div class="leaf-divider">🍃 🍃 🍃</div>

                    <div class="content">
                        <p>
                        An order for <span class="highlight">${items.map}</span><br />
                        for the total price <span class="highlight">&#8377; ${totalPrice}</span> has been confirmed payment.
                        </p>

                    </div>
                    <div class="content">
                      <h4 style="margin:0 0 8px;color:#5c3a1e;">Need Help?</h4>
                      <p style="margin:4px 0;color:#6b5340;">
                        📞 Phone: +91 89212 42554
                      </p>
                      <p style="margin:4px 0;color:#6b5340;">✉️ Email: akhiltenny10@gmail.com</p>
                    </div>
                    <div class="footer">
                        🌿 Thank you for choosing natural wellness with The Healing Canopy!<br />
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

const sentOrderConfirmationGmail = async (to, orderItems, totalPrice, orderId, state) => {
    items = orderItems.join(" ,")
    console.log("orderItems", orderItems);
    console.log("items", items);


    try {
        await transporter.sendMail({
            from: '"The Healing Canopy" <akhiltenny10@gmail.com>',
            to: to,
            subject: `🌿 An Order is confirmed from ${state}`,
            html: `<!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8" />
                    <title>Order Confirmation - The Healing Canopy</title>
                    <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        background-color: #fdf6ec;
                        color: #3e2c1c;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 30px auto;
                        padding: 0;
                        background: #ffffff;
                        border: 1px solid #c9a96e;
                        box-shadow: 0 0 15px rgba(139, 90, 43, 0.12);
                        border-radius: 12px;
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #5c3a1e 0%, #8b5a2b 50%, #6b3f1f 100%);
                        color: #f0c060;
                        padding: 28px 20px;
                        text-align: center;
                        font-size: 26px;
                        font-weight: bold;
                        letter-spacing: 1px;
                    }
                    .header-subtitle {
                        font-size: 12px;
                        color: #d4b07a;
                        margin-top: 4px;
                        letter-spacing: 3px;
                        text-transform: uppercase;
                    }
                    .sub-text {
                        font-size: 15px;
                        color: #6b5340;
                        margin-top: 10px;
                        text-align: center;
                        padding: 16px 20px;
                    }
                    .content {
                        padding: 24px;
                        text-align: center;
                        background-color: #fef9f0;
                        border-radius: 8px;
                        margin: 10px 16px;
                        border: 1px solid #e8d5b8;
                    }
                    .highlight {
                        color: #8b5a2b;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        font-size: 13px;
                        padding: 20px;
                        color: #a08060;
                        background-color: #fdf6ec;
                        border-top: 1px solid #e8d5b8;
                    }
                    .order-id {
                        margin-top: 20px;
                        font-size: 16px;
                        background-color: #fef3e2;
                        padding: 12px 20px;
                        border: 1px dashed #c9a96e;
                        display: inline-block;
                        border-radius: 8px;
                        color: #8b5a2b;
                        font-weight: bold;
                    }
                    .leaf-divider {
                        text-align: center;
                        font-size: 18px;
                        color: #8b5a2b;
                        margin: 8px 0;
                        letter-spacing: 8px;
                    }
                    </style>
                </head>
                <body>
                    <div class="container">
                    <div class="header">
                        🌿 The Healing Canopy
                        <div class="header-subtitle">Ayurvedic Wellness</div>
                    </div>

                    <div class="sub-text">
                        We will process your order within 1-2 days and ship it to your address via the best carrier.
                    </div>

                    <div class="leaf-divider">🍃 🍃 🍃</div>

                    <div class="content">
                        <p>
                        An order for <span class="highlight">${items}</span><br />
                        for the total price <span class="highlight">&#8377; ${totalPrice}</span> has been confirmed.
                        </p>

                        <div class="order-id">
                        Order ID: <span>${orderId}</span>
                        </div>
                    </div>

                    <div class="content">
                      <h4 style="margin:0 0 8px;color:#5c3a1e;">Need Help?</h4>
                      <p style="margin:4px 0;color:#6b5340;">
                        📞 Phone: +91 89212 42554
                      </p>
                      <p style="margin:4px 0;color:#6b5340;">✉️ Email: akhiltenny10@gmail.com</p>
                    </div>

                    <div class="footer">
                        🌿 Thank you for choosing natural wellness with The Healing Canopy!<br />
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
        console.log("findOrder", order);
        if (!order) {
            return 1;
        } else {
            return order.orderNo + 1;
        }
    } catch (error) {
        throw new Error(error.message || "error occured while find the previous order's siNo");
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