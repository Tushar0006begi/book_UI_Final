const express = require("express")
const router = express.Router()
const Book = require("../models/Book")

// Get all active books for browsing
router.get("/books", async (req, res) => {
  try {
    const books = await Book.find({ status: "active" }).populate("author", "name")
    res.json({ success: true, books })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

// Get book by ID
router.get("/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("author", "name bio")
    if (!book) return res.status(404).json({ success: false, message: "Book not found" })
    res.json({ success: true, book })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

const Sale = require("../models/Sale")
const Contract = require("../models/Contract")

// Simulate buying a book
router.post("/books/:id/buy", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
    if (!book) return res.status(404).json({ success: false, message: "Book not found" })
    if (book.status !== "active") return res.status(400).json({ success: false, message: "Book is not active" })

    // Check inventory if physical
    const isPhysical = book.format === "physical" || book.format === "both"
    if (isPhysical && !book.printOnDemand) {
      if (book.stock <= 0) {
        return res.status(400).json({ success: false, message: "Out of stock for physical copies" })
      }
      // Deduct stock
      book.stock -= 1
    }

    // Find the contract to get royalty percentage
    const contract = await Contract.findOne({ author: book.author, status: "signed" })
    const royaltyPercentage = contract ? contract.royaltyPercentage : 15
    const royaltyAmount = book.price * (royaltyPercentage / 100)

    const sale = new Sale({
      book: book._id,
      author: book.author,
      publisher: "BookHub Publishing",
      amount: book.price,
      royaltyAmount: royaltyAmount,
      customerEmail: req.body.email || "customer@example.com"
    })
    await sale.save()

    book.salesCount += 1
    book.totalRoyalties += royaltyAmount
    await book.save()

    res.json({ success: true, message: "Book purchased successfully", sale })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
})

module.exports = router
