const Author = require("../models/Author")
const Submission = require("../models/Submission")
const Book = require("../models/Book")
const Contract = require("../models/Contract")
const Sale = require("../models/Sale")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")

// Register author
exports.registerAuthor = async (req, res) => {
  try {
    const { name, email, password, bio, location, genres } = req.body
    const author = new Author({ name, email, password, bio, location, genres })
    await author.save()
    res.status(201).json({ success: true, message: "Author registered successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Login author
exports.loginAuthor = async (req, res) => {
  try {
    const { email, password } = req.body
    const author = await Author.findOne({ email })
    if (!author) return res.status(401).json({ success: false, message: "Invalid credentials" })

    const isValid = await author.comparePassword(password)
    if (!isValid) return res.status(401).json({ success: false, message: "Invalid credentials" })

    const token = jwt.sign({ id: author._id, email: author.email, role: "author" }, process.env.JWT_SECRET || "your_jwt_secret")
    res.json({ success: true, token, author: { id: author._id, name: author.name, email: author.email } })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get profile
exports.getProfile = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id).select("-password")
    if (!author) return res.status(404).json({ success: false, message: "Author not found" })
    res.json({ success: true, author })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, penName, email, bio, website, paymentInfo } = req.body
    
    // Ensure author can only update their own profile
    if (req.user.id !== req.params.id) {
       return res.status(403).json({ success: false, message: "Not authorized to update this profile" })
    }

    const updatedAuthor = await Author.findByIdAndUpdate(
      req.params.id,
      { name, penName, email, bio, website, paymentInfo },
      { new: true, runValidators: true }
    ).select("-password")

    if (!updatedAuthor) return res.status(404).json({ success: false, message: "Author not found" })
    
    res.json({ success: true, author: updatedAuthor, message: "Profile updated successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Submit manuscript
exports.submitManuscript = async (req, res) => {
  try {
    const { authorId, title, genre, synopsis, wordCount, targetAudience } = req.body
    const manuscriptFile = req.file ? `/uploads/books/${req.file.filename}` : null

    const submission = new Submission({
      author: authorId,
      title,
      genre,
      synopsis,
      wordCount,
      targetAudience,
      manuscriptFile
    })
    await submission.save()
    res.status(201).json({ success: true, submissionId: submission._id })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Sign Contract — auto-creates a fully-populated Book entry
exports.signContract = async (req, res) => {
  try {
    const { contractId } = req.params

    // Load contract with full submission & author details
    const contract = await Contract.findById(contractId)
      .populate("submission")
      .populate("author", "name email")

    if (!contract) return res.status(404).json({ success: false, message: "Contract not found" })
    if (contract.status === "signed") return res.status(400).json({ success: false, message: "Contract already signed" })

    // Mark contract as signed
    contract.status = "signed"
    contract.signedDate = new Date()
    await contract.save()

    const sub = contract.submission

    // Auto-create a Book from the submission data
    const existingBook = await Book.findOne({ title: sub.title, author: contract.author._id })
    if (!existingBook) {
      const book = new Book({
        title: sub.title,
        author: contract.author._id,
        genre: sub.genre,
        synopsis: sub.synopsis,
        manuscriptFile: sub.manuscriptFile,  // link the original uploaded manuscript
        price: 19.99,
        status: "draft"  // Publisher will set to "active" once cover is added
      })
      await book.save()
    }

    // Update submission status to "accepted" (contract is now fully signed)
    await Submission.findByIdAndUpdate(sub._id, { status: "accepted" })

    res.json({
      success: true,
      message: "Contract signed! Your book has been created as a draft in the publisher catalog."
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}


// Get Author Royalties
exports.getAuthorRoyalties = async (req, res) => {
  try {
    const { authorId } = req.params
    const sales = await Sale.find({ author: authorId }).populate("book", "title")
    
    const summary = {
      totalEarned: sales.reduce((sum, sale) => sum + sale.royaltyAmount, 0),
      salesCount: sales.reduce((sum, sale) => sum + (sale.quantity || 1), 0),
      recentSales: sales.slice(-5)
    }

    res.json({ success: true, sales, summary })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get submissions
exports.getAuthorSubmissions = async (req, res) => {
  try {
    const { authorId } = req.params
    const submissions = await Submission.find({ author: authorId })
    const contracts = await Contract.find({ author: authorId, status: "pending" }).populate("submission")
    res.json({ success: true, submissions, contracts })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Upload agreement
exports.uploadAgreement = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" })
    res.json({ success: true, agreementId: "agmt_" + Date.now(), message: "Agreement uploaded successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Assign copyright
exports.assignCopyright = async (req, res) => {
  try {
    const { agreementId, copyrightAssigned } = req.body
    res.json({ success: true, message: "Copyright assignment updated" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}
