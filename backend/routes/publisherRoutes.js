const express = require("express")
const router = express.Router()
const publisherController = require("../controllers/publisherController")
const { authPublisher } = require("../middleware/auth")
const multer = require("multer")
const path = require("path")

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "coverImage") cb(null, "uploads/covers/")
    else cb(null, "uploads/books/")
  },
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
})
const upload = multer({ storage })

router.post("/register", publisherController.registerPublisher)
router.post("/login", publisherController.loginPublisher)

router.get("/submissions", authPublisher, publisherController.getAllSubmissions)
router.put("/submissions/:submissionId/status", authPublisher, publisherController.updateSubmissionStatus)
router.post("/contracts", authPublisher, publisherController.createContract)
router.get("/contracts", authPublisher, publisherController.getAllContracts)
router.get("/books", authPublisher, publisherController.getAllBooks)
router.put("/books/:bookId", authPublisher, upload.fields([{ name: "coverImage" }, { name: "manuscriptFile" }]), publisherController.updateBook)
router.post("/sales", authPublisher, publisherController.recordSale)
router.get("/analytics/overview", authPublisher, publisherController.getAnalyticsOverview)

module.exports = router
