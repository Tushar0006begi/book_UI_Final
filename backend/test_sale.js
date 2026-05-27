const mongoose = require('mongoose');
const Sale = require('./models/Sale');
const Book = require('./models/Book');
const Author = require('./models/Author');
const Contract = require('./models/Contract');
const Submission = require('./models/Submission');

async function seedDataAndSale() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect('mongodb://localhost:27017/bookhub');
    console.log("Connected.");

    // Find any author or create one
    let author = await Author.findOne();
    if (!author) {
      console.log("No author found. Creating one...");
      author = new Author({ name: "Test Author", email: "test@example.com", password: "password" });
      await author.save();
    }
    console.log(`Using Author: ${author.name} (${author._id})`);

    // Ensure there is a book
    let book = await Book.findOne({ author: author._id });
    if (!book) {
      console.log("No book found. Creating one...");
      book = new Book({
        title: "The Great Simulation",
        author: author._id,
        price: 20.00,
        status: "active",
        format: "physical",
        stock: 100
      });
      await book.save();
    }
    console.log(`Using Book: ${book.title} (${book._id})`);

    console.log("Creating a bulk sale of 10 units...");
    const quantity = 10;
    const amount = book.price * quantity; // $200.00
    const royaltyPercentage = 15;
    const royaltyAmount = amount * (royaltyPercentage / 100); // $30.00

    const sale = new Sale({
      book: book._id,
      author: author._id,
      publisher: "BookHub Publishing",
      amount: amount,
      royaltyAmount: royaltyAmount,
      quantity: quantity,
      customerEmail: "wholesale@bookstore.com"
    });

    await sale.save();
    console.log(`Sale saved! Author earned $${royaltyAmount} on ${quantity} units.`);

    book.salesCount += quantity;
    book.totalRoyalties += royaltyAmount;
    await book.save();
    
    console.log("--- SUCCESS: Fake Sale Injected ---");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedDataAndSale();
