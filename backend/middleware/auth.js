const jwt = require("jsonwebtoken")

const verifyToken = (req) => {
  const token = req.header("Authorization")?.replace("Bearer ", "")
  if (!token) return null
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret")
  } catch (error) {
    return null
  }
}

exports.authAuthor = (req, res, next) => {
  const decoded = verifyToken(req)
  if (!decoded || decoded.role !== "author") {
    return res.status(401).json({ success: false, message: "Access denied. Author only." })
  }
  req.user = decoded
  next()
}

exports.authPublisher = (req, res, next) => {
  const decoded = verifyToken(req)
  if (!decoded || decoded.role !== "publisher") {
    return res.status(401).json({ success: false, message: "Access denied. Publisher only." })
  }
  req.user = decoded
  next()
}
