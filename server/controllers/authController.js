// ============================================================
// FILE: server/controllers/authController.js
// PURPOSE: Register, Login using JSON file storage
// ============================================================

const bcrypt    = require("bcryptjs");
const jwt       = require("jsonwebtoken");
const { v4: uuid } = require("uuid");
const { Users } = require("../db");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

const calcLevel = (xp) => {
  if (xp < 300)  return "Novice";
  if (xp < 800)  return "Apprentice";
  if (xp < 1500) return "Debater";
  if (xp < 2500) return "Orator";
  if (xp < 4000) return "Rhetorician";
  if (xp < 6000) return "Champion";
  return "Legend";
};

// POST /api/auth/register
const register = async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ message: "Please fill all fields" });
  if (password.length < 6)
    return res.status(400).json({ message: "Password must be at least 6 characters" });

  try {
    // Check email already exists
    if (Users.findByEmail(email))
      return res.status(400).json({ message: "Email already registered" });

    // Hash password
    const salt   = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = Users.create({
      id: uuid(),
      username,
      email,
      password: hashed,
    });

    res.status(201).json({
      _id:      user.id,
      username: user.username,
      email:    user.email,
      xp:       user.xp,
      level:    user.level,
      token:    generateToken(user.id),
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Server error during registration" });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Please provide email and password" });

  try {
    const user = Users.findByEmail(email);

    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)  return res.status(401).json({ message: "Invalid email or password" });

    res.json({
      _id:      user.id,
      username: user.username,
      email:    user.email,
      xp:       user.xp,
      level:    user.level,
      token:    generateToken(user.id),
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Server error during login" });
  }
};

// GET /api/auth/profile
const getProfile = (req, res) => {
  const { password, ...safeUser } = req.user;
  res.json(safeUser);
};

module.exports = { register, login, getProfile };
