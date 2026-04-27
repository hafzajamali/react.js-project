// FILE: server/middleware/authMiddleware.js
const jwt      = require("jsonwebtoken");
const { Users } = require("../db");

const protect = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token — please login" });
  }
  try {
    const token   = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = Users.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token — please login again" });
  }
};

module.exports = { protect };
