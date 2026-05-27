require('dotenv').config();
const mongoose = require('mongoose');
const Sale = require('./models/Sale');
const Book = require('./models/Book');
const Author = require('./models/Author');

async function seedDataAndSale() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected.");

    // Find the author "shivam" or any author
    let author = await Author.findOne({ name: "shivam" });
    if (!author) {
      author = await Author.findOne();
    }
    
    if (!author) {
      console.log("No author found in the database. Creating one...");
      author = new Author({ name: "shivam", email: "shivam@test.com", password: "password" });
      await author.save();
    }
    console.log(`Using Author: ${author.name} (${author._id})`);

    // Ensure there is a book for this author
    let book = await Book.findOne({ author: author._id });
    if (!book) {
      console.log("No book found. Creating one...");
      book = new Book({
        title: "1984",
        author: author._id,
        price: 19.99,
        status: "active",
        format: "physical",
        stock: 50
      });
      await book.save();
    }
    console.log(`Using Book: ${book.title} (${book._id})`);

    console.log("Creating a bulk sale of 10 units...");
    const quantity = 10;
    const amount = book.price * quantity; // 199.90
    const royaltyPercentage = 15;
    const royaltyAmount = amount * (royaltyPercentage / 100); // 29.985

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
    console.log(`Sale saved! Author earned $${royaltyAmount.toFixed(2)} on ${quantity} units.`);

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
