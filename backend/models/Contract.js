const mongoose = require("mongoose")

const contractSchema = new mongoose.Schema({
  submission: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
  publisher: { type: String, required: true },
  terms: { type: String, required: true },
  royaltyPercentage: { type: Number, default: 15 },
  advanceAmount: { type: Number, default: 0 },
  status: { 
    type: String, 
    enum: ["pending", "signed", "rejected", "expired"], 
    default: "pending" 
  },
  signedDate: Date,
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Contract", contractSchema)
