const express = require("express")
const router = express.Router()
const authorController = require("../controllers/authorController")
const { authAuthor } = require("../middleware/auth")
const multer = require("multer")
const path = require("path")

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/books/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
})
const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
})

router.post("/register", authorController.registerAuthor)
router.post("/login", authorController.loginAuthor)

// Profile routes
router.get("/profile/:id", authAuthor, authorController.getProfile)
router.put("/profile/:id", authAuthor, authorController.updateProfile)
router.post("/submit", authAuthor, upload.single("manuscript"), authorController.submitManuscript)
router.get("/submissions/:authorId", authAuthor, authorController.getAuthorSubmissions)
router.post("/contracts/:contractId/sign", authAuthor, authorController.signContract)
router.get("/royalties/:authorId", authAuthor, authorController.getAuthorRoyalties)

// Agreement routes
router.post("/upload-agreement", authAuthor, upload.single("agreement"), authorController.uploadAgreement)
router.post("/assign-copyright", authAuthor, authorController.assignCopyright)

module.exports = router
