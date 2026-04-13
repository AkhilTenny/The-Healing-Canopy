const mongoose = require('mongoose')

const addressSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,

    },
    pincode: {
        type: Number,
        required: true,
    },
    state: {
        type: String,
        required: true,
    },
    city: {
        type:String,
        required: true,
    },
    houseNo: {
        type:String,
        required: true,
    },
    roadName: {
        type:String,
        required: true,
    },
    landmark:{
        type:String
    },
    phone: {
        type:String,
        required: true,
    }

});

const addressModel = mongoose.model('Address',addressSchema);

module.exports = addressModel;