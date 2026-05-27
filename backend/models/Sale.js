const mongoose = require("mongoose")

const saleSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
  publisher: { type: String, required: true },
  amount: { type: Number, required: true },
  royaltyAmount: { type: Number, required: true },
  quantity: { type: Number, default: 1 },
  customerEmail: String,
  saleDate: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Sale", saleSchema)
