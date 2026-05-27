const mongoose = require("mongoose")

const submissionSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
  title: { type: String, required: true },
  genre: String,
  synopsis: String,
  wordCount: Number,
  targetAudience: String,
  manuscriptFile: String,
  status: { 
    type: String, 
    enum: ["pending", "under_review", "accepted", "rejected", "contract_offered"], 
    default: "pending" 
  },
  reviews: [{
    reviewer: String,
    rating: Number,
    comment: String,
    date: { type: Date, default: Date.now }
  }],
  submittedAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Submission", submissionSchema)
