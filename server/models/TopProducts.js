const mongoose = require("mongoose");

const topProductsSchema = new mongoose.Schema({
  
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product"
  },


})



module.exports = topProductsModel = mongoose.model(
  "TopProducts",topProductsSchema
)

