const mongoose = require("mongoose")
const bcrypt = require("bcrypt")

const authorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  bio: String,
  location: String,
  genres: [String],
  website: String,
  penName: String,
  paymentInfo: {
    bankName: String,
    accountNumber: String,
    routingNumber: String,
    taxId: String
  },
  createdAt: { type: Date, default: Date.now }
})

authorSchema.pre("save", async function() {
  if (!this.isModified("password")) return
  this.password = await bcrypt.hash(this.password, 10)
})

authorSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model("Author", authorSchema)
