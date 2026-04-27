// ============================================================
// FILE: server/server.js
// PURPOSE: Express server — no MongoDB, uses JSON file storage
// ============================================================

const express = require("express");
const cors    = require("cors");
const dotenv  = require("dotenv");
const path    = require("path");

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Routes
app.use("/api/auth",   require("./routes/authRoutes"));
app.use("/api/debate", require("./routes/debateRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "✅ DebateAI Server running — using local JSON storage" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("");
  console.log("  ✅ DebateAI Server started!");
  console.log(`  🚀 Running at → http://localhost:${PORT}`);
  console.log(`  💾 Data saved → server/data.json`);
  console.log(`  🤖 AI mode   → ${process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== "your_anthropic_key_here" ? "Anthropic API" : "Demo mode (add key to .env for real AI)"}`);
  console.log("");
});
