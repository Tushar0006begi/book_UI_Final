const mongoose = require('mongoose');
const Contract = require('./backend/models/Contract');
const Book = require('./backend/models/Book');
const Submission = require('./backend/models/Submission');
const Author = require('./backend/models/Author');

async function test() {
  await mongoose.connect('mongodb://localhost:27017/bookhub');
  console.log('Connected to DB');

  const pendingContracts = await Contract.find({ status: 'pending' }).populate('submission').populate('author');
  console.log('Pending contracts:', pendingContracts.length);

  if (pendingContracts.length > 0) {
    const contract = pendingContracts[0];
    console.log('Signing contract for:', contract.submission.title);
    
    // Simulate sign logic
    contract.status = "signed";
    contract.signedDate = new Date();
    await contract.save();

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
      console.log('Book created:', book._id);
    } else {
        console.log('Book already exists');
    }

    await Submission.findByIdAndUpdate(sub._id, { status: "accepted" });
    console.log('Submission updated to accepted');
  }

  process.exit(0);
}

test().catch(console.error);
