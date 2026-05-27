const mongoose = require("mongoose")

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
  publisher: { type: String }, // Can be ref if Publisher model exists
  genre: String,
  price: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ["active", "inactive", "archived", "draft"], 
    default: "draft" 
  },
  coverImage: String,
  manuscriptFile: String,
  synopsis: String,
  isbn: { type: String, default: "" },
  format: { type: String, enum: ["digital", "physical", "both"], default: "digital" },
  stock: { type: Number, default: 0 },
  printOnDemand: { type: Boolean, default: false },
  salesCount: { type: Number, default: 0 },
  totalRoyalties: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Book", bookSchema)
