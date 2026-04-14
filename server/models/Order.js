const mongoose = require('mongoose')
const AutoIncrement = require('mongoose-sequence')(mongoose);


const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        unique: true,
        required: true,
    },
    orderNo: {
        type: Number,
    },
    items: {
        type: Array,
        required: true,
    },
    quantity: {
        type: String,
    },
    addressId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Address'
    },
    pincode: {
        type: Number,
    },
    phone: {
        type: String,
    },
    email: {
        type: String,
    },
    name: {
        type: String,
    },
    totalAmount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
    },
    paymentMethod: {
        type: String,
    },
    paymentStatus: {
        type: String,
    },
    paymentId: {
        type: String,
    },
    signature: {
        type: String,
    },
    createdAt: {
        type: Date,
    },
    consignmentId: {
        type: String,
    },
    carrierId: {
        type: String,
    },
    coupon: {
        type: String,
    },
    shippingCharges: {
        type: Number,
    },
    trackingId: {
        type: String,
    },
    awbNumber: {
        type: String,
    }

})

orderSchema.plugin(AutoIncrement, {
    inc_field: 'orderNo',
});


const orderModel = mongoose.model('Order', orderSchema)

module.exports = orderModel;