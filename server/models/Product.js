const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },
    quantity: {
        type: Array,

    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema); 