const mongoose = require("mongoose");

const trackSchema = new mongoose.Schema({

  path: {
    type: String,
  },
  ip: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  visitedAt: {
    type: Date,
    default: Date.now,
  },


});

module.exports = mongoose.model("Track", trackSchema);