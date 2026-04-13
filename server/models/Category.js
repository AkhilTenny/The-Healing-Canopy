const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    categoryImage:{
        type:String,
        required: true,
        unique: true,        
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Category', categorySchema); 