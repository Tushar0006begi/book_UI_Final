const Submission = require("../models/Submission")
const Book = require("../models/Book")
const Contract = require("../models/Contract")
const Sale = require("../models/Sale")
const Publisher = require("../models/Publisher")
const Author = require("../models/Author")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")

// Register publisher
exports.registerPublisher = async (req, res) => {
  try {
    const { name, email, password, company } = req.body
    const publisher = new Publisher({ name, email, password, company })
    await publisher.save()
    res.status(201).json({ success: true, message: "Publisher registered successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Login publisher
exports.loginPublisher = async (req, res) => {
  try {
    const { email, password } = req.body
    const publisher = await Publisher.findOne({ email })
    if (!publisher) return res.status(401).json({ success: false, message: "Invalid credentials" })

    const isValid = await publisher.comparePassword(password)
    if (!isValid) return res.status(401).json({ success: false, message: "Invalid credentials" })

    const token = jwt.sign({ id: publisher._id, email: publisher.email, role: "publisher" }, process.env.JWT_SECRET || "your_jwt_secret")
    res.json({ success: true, token, publisher: { id: publisher._id, name: publisher.name, email: publisher.email } })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get all submissions
exports.getAllSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find().populate("author", "name email")
    res.json({ success: true, submissions })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Update submission status (Accept / Reject)
exports.updateSubmissionStatus = async (req, res) => {
  try {
    const { submissionId } = req.params
    const { status } = req.body

    if (!["accepted", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" })
    }

    const submission = await Submission.findByIdAndUpdate(
      submissionId,
      { status },
      { new: true }
    )
    if (!submission) return res.status(404).json({ success: false, message: "Submission not found" })

    res.json({ success: true, submission, message: `Submission marked as ${status}` })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Create contract
exports.createContract = async (req, res) => {
  try {
    const { submissionId, authorId, terms, royaltyPercentage, advanceAmount } = req.body

    // Avoid duplicate contracts for same submission
    const existing = await Contract.findOne({ submission: submissionId })
    if (existing) {
      return res.status(400).json({ success: false, message: "A contract already exists for this submission" })
    }

    const contract = new Contract({
      submission: submissionId,
      author: authorId,
      publisher: "BookHub Publishing",
      terms: terms || "Standard publishing terms apply.",
      royaltyPercentage: royaltyPercentage || 15,
      advanceAmount: advanceAmount || 0
    })
    await contract.save()

    await Submission.findByIdAndUpdate(submissionId, { status: "contract_offered" })
    res.json({ success: true, contract })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get all contracts
exports.getAllContracts = async (req, res) => {
  try {
    const contracts = await Contract.find()
      .populate("author", "name email")
      .populate("submission", "title genre wordCount submittedAt")
      .sort({ createdAt: -1 })
    res.json({ success: true, contracts })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}


// Get all books (only those created from signed contracts)
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().populate("author", "name email")

    // Attach the signed contract's royalty % to each book
    const booksWithContract = await Promise.all(
      books.map(async (book) => {
        const contract = await Contract.findOne({ author: book.author._id, status: "signed" })
          .populate("submission", "title")
        return {
          ...book.toObject(),
          royaltyPercentage: contract?.royaltyPercentage ?? 15,
          advanceAmount: contract?.advanceAmount ?? 0,
          contractId: contract?._id ?? null
        }
      })
    )

    res.json({ success: true, books: booksWithContract })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Update book (price, status, cover, royalty)
exports.updateBook = async (req, res) => {
  try {
    const { bookId } = req.params
    const updateData = { ...req.body }

    // Handle file uploads
    if (req.files) {
      if (req.files.coverImage) updateData.coverImage = `/uploads/covers/${req.files.coverImage[0].filename}`
      if (req.files.manuscriptFile) updateData.manuscriptFile = `/uploads/books/${req.files.manuscriptFile[0].filename}`
    }

    // If royaltyPercentage is being updated, also update the contract
    if (updateData.royaltyPercentage !== undefined && updateData.contractId) {
      await Contract.findByIdAndUpdate(updateData.contractId, {
        royaltyPercentage: updateData.royaltyPercentage
      })
      delete updateData.royaltyPercentage
      delete updateData.contractId
    } else {
      delete updateData.royaltyPercentage
      delete updateData.contractId
    }

    const book = await Book.findByIdAndUpdate(bookId, updateData, { new: true }).populate("author", "name email")
    if (!book) return res.status(404).json({ success: false, message: "Book not found" })

    res.json({ success: true, book, message: "Book updated successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Record Sale
exports.recordSale = async (req, res) => {
  try {
    const { bookId, amount, formatSold, quantity = 1 } = req.body
    const book = await Book.findById(bookId).populate("author")
    if (!book) return res.status(404).json({ success: false, message: "Book not found" })

    // If publisher specifies they sold physical copies, deduct stock
    const isPhysicalSale = formatSold === "physical" || (!formatSold && (book.format === "physical" || book.format === "both"))
    if (isPhysicalSale && !book.printOnDemand) {
       book.stock -= Number(quantity)
    }

    // Find contract to get royalty percentage
    const contract = await Contract.findOne({ author: book.author._id, status: "signed" })
    const royaltyPercent = contract ? contract.royaltyPercentage : 15
    
    // amount passed from frontend should be price * quantity, or just single price? 
    // Let's assume amount is the TOTAL revenue for this batch.
    const royaltyAmount = (amount * royaltyPercent) / 100

    const sale = new Sale({
      book: bookId,
      author: book.author._id,
      publisher: "BookHub Publishing",
      amount,
      royaltyAmount,
      quantity: Number(quantity)
    })
    await sale.save()

    // Update book stats
    book.salesCount += Number(quantity)
    book.totalRoyalties += royaltyAmount
    await book.save()

    res.json({ success: true, sale })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Get Analytics
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const totalSales = await Sale.aggregate([{ $group: { _id: null, total: { $sum: "$amount" }, royalties: { $sum: "$royaltyAmount" } } }])
    const bookCount = await Book.countDocuments({ status: "draft" }) // since books start as draft and we don't have "active" strictly enforced yet
    const submissionCount = await Submission.countDocuments({ status: "pending" })
    const activeAuthors = await Author.countDocuments()

    const recentSales = await Sale.find()
      .sort({ date: -1 })
      .limit(5)
      .populate("book", "title")
      .populate("author", "name")

    const topBooksAggr = await Sale.aggregate([
      { $group: { _id: "$book", totalRevenue: { $sum: "$amount" } } },
      { $sort: { totalRevenue: -1 } },
      { $limit: 3 }
    ])

    const topBooks = await Book.populate(topBooksAggr, { path: "_id", select: "title" })

    res.json({
      success: true,
      stats: {
        totalRevenue: totalSales[0]?.total || 0,
        totalRoyalties: totalSales[0]?.royalties || 0,
        activeBooks: bookCount,
        pendingSubmissions: submissionCount,
        activeAuthors,
        recentSales: recentSales.map(sale => ({
          book: sale.book?.title || "Unknown Book",
          author: sale.author?.name || "Unknown Author",
          units: sale.quantity || 1,
          revenue: sale.amount
        })),
        topBooks: topBooks.map(b => ({
          title: b._id?.title || "Unknown Book",
          revenue: b.totalRevenue
        }))
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}
