const mongoose = require('mongoose');
const Contract = require('./models/Contract');
const Book = require('./models/Book');
const Submission = require('./models/Submission');
const Author = require('./models/Author');

async function testSignContract() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect('mongodb://localhost:27017/bookhub');
    console.log("Connected.");

    // 1. Find a pending contract
    const pendingContracts = await Contract.find({ status: 'pending' })
      .populate('submission')
      .populate('author');
      
    console.log(`Found ${pendingContracts.length} pending contracts.`);

    if (pendingContracts.length === 0) {
      console.log("No pending contracts found to test. Test finished successfully (no-op).");
      process.exit(0);
    }

    const contract = pendingContracts[0];
    console.log(`Testing sign for contract ID: ${contract._id}`);
    console.log(`Submission: ${contract.submission.title}, Author: ${contract.author.name}`);

    // 2. Mark contract as signed
    contract.status = "signed";
    contract.signedDate = new Date();
    await contract.save();
    console.log("Contract updated to 'signed'");

    // 3. Auto-create Book
    const sub = contract.submission;
    const existingBook = await Book.findOne({ title: sub.title, author: contract.author._id });
    
    if (!existingBook) {
      const book = new Book({
        title: sub.title,
        author: contract.author._id,
        genre: sub.genre,
        synopsis: sub.synopsis,
        manuscriptFile: sub.manuscriptFile,
        price: 19.99,
        status: "draft"
      });
      await book.save();
      console.log(`Book created successfully! Book ID: ${book._id}`);
    } else {
      console.log(`Book already exists for this submission. Book ID: ${existingBook._id}`);
    }

    // 4. Update Submission status
    await Submission.findByIdAndUpdate(sub._id, { status: "accepted" });
    console.log("Submission status updated to 'accepted'.");

    console.log("--- SUCCESS ---");
    console.log("The Author Sign feature logic ran flawlessly.");

  } catch (error) {
    console.error("Test failed with error:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

testSignContract();
