const jwt = require("jsonwebtoken");

// Middleware to verify JWT token and protect routes
const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "Unauthorized access. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.studentId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized access. Invalid token." });
  }
};

module.exports = authMiddleware;
