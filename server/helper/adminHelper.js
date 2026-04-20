const mongoose = require('mongoose');
const topProductsModel = require('../models/TopProducts');
const Product = require('../models/Product');
const Order = require("../models/Order");
const Track = require("../models/Track")
const Category = require('../models/Category');

const adminModel = mongoose.model('admin', {}, "admin");

const checkAdmin = async (username, password) => {

    const admin = await adminModel.findOne({ username, password }).lean();
    return admin;
}

const setTopProducts = async (topProducts) => {
    try {
        const documents = topProducts.map(id => ({ productId: id }));
        await topProductsModel.deleteMany({});
        await topProductsModel.insertMany(documents);
        return { message: "Top products set successfully" };
    } catch (err) {
        console.log(err);
        throw new Error(err.message);
    }

}

const checkProductsOfCategory = async (id) => {
    try {
        const products = await Product.find({ category: id });
        return products;
    } catch (err) {
        throw new Error(err.message || "failed to find products");
    }
}

const deleteCategory = async (id) => {
    try {
        await Category.deleteOne({ _id: id })
        return true;
    } catch (err) {
        throw new Error(err.message || "failed to delete category");
    }
}

const getTopProducts = async () => {
    try {
        const topProducts = await topProductsModel.find().populate("productId");
        return topProducts;
    } catch (err) {
        throw new Error(err.message);
    }
}

const deleteProduct = async (id) => {
    const res = await Product.findById(id);
    console.log("res", res);
    try {
        await Product.findByIdAndDelete(id);
        return { message: "Product deleted successfully" };
    } catch (err) {
        throw new Error(err.message);
    }
}

const findOrdersTillToday = async (status) => {
    //the logic to find the orders conrimed before 12 pm
    const now = new Date()
    const noonLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const noonUTC = new Date(noonLocal.toISOString());


    const orders = await Order.find({ status: status, createdAt: { $lt: noonUTC } }).sort({ createdAt: -1 }).populate('addressId');


    return orders

}

const changeOrderStatus = async (orderId, status) => {
    try {
        await Order.findOneAndUpdate({ orderId: orderId }, { $set: { status: status } });
        return true;

    } catch (err) {
        console.log(err);
        throw new Error(err.message || `error updating status to ${status}`);
    }
}

const getUserAnalytics = async () => {
    try {
        const userAnalytics = await Track.aggregate(
            [
                {
                    $group: { _id: '$path', count: { $sum: 1 } }
                },
                { $sort: { Count: -1 } }
            ],
            { maxTimeMS: 60000, allowDiskUse: true }
        );
        console.log(userAnalytics)
        return userAnalytics;
    } catch (err) {
        throw new Error(err.message);
    }
}

module.exports = {
    checkAdmin,
    setTopProducts,
    getTopProducts,
    deleteProduct,
    findOrdersTillToday,
    checkProductsOfCategory,
    changeOrderStatus,
    deleteCategory,
    getUserAnalytics

};
