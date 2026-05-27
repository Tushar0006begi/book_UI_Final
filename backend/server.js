const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")
const path = require("path")

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5001

// Middleware
app.use(cors())
app.use(express.json())

// Serve static files (Uploads)
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// Database Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err))

// Routes
app.use("/api/author", require("./routes/authorRoutes"))
app.use("/api/publisher", require("./routes/publisherRoutes"))
app.use("/api", require("./routes/publicRoutes"))

// Basic Route
app.get("/", (req, res) => {
  res.send("🚀 Book Platform API is running...")
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
