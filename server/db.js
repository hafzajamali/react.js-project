// ============================================================
// FILE: server/db.js
// PURPOSE: Simple JSON file database — replaces MongoDB
//          Saves all data to server/data.json automatically
//          No installation, no setup, just works!
// ============================================================

const fs   = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "data.json");

// ── Load data from file ──────────────────────────────────────
function load() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      // Create empty database file on first run
      const empty = { users: [], debates: [] };
      fs.writeFileSync(DATA_FILE, JSON.stringify(empty, null, 2));
      return empty;
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return { users: [], debates: [] };
  }
}

// ── Save data to file ────────────────────────────────────────
function save(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Failed to save data:", err.message);
  }
}

// ── USER operations ──────────────────────────────────────────
const Users = {
  findByEmail(email) {
    const db = load();
    return db.users.find(u => u.email === email.toLowerCase()) || null;
  },

  findById(id) {
    const db = load();
    return db.users.find(u => u.id === id) || null;
  },

  create(data) {
    const db = load();
    const user = {
      id:        data.id,
      username:  data.username.trim(),
      email:     data.email.toLowerCase().trim(),
      password:  data.password,
      xp:        0,
      level:     "Novice",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    save(db);
    return user;
  },

  update(id, updates) {
    const db = load();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates };
    save(db);
    return db.users[idx];
  },
};

// ── DEBATE operations ────────────────────────────────────────
const Debates = {
  findById(id) {
    const db = load();
    return db.debates.find(d => d.id === id) || null;
  },

  findByUser(userId) {
    const db = load();
    return db.debates
      .filter(d => d.userId === userId && d.completed === true)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50);
  },

  create(data) {
    const db = load();
    const debate = {
      id:         data.id,
      userId:     data.userId,
      topic:      data.topic,
      topicIcon:  data.topicIcon || "💬",
      difficulty: data.difficulty || "medium",
      mode:       data.mode || "formal",
      messages:   [],
      score:          0,
      scoreLogic:     0,
      scoreEvidence:  0,
      scoreRelevance: 0,
      scoreClarity:   0,
      scoreStrength:  0,
      strengths:   [],
      weaknesses:  [],
      suggestions: [],
      xpGained:  0,
      rounds:    0,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    db.debates.push(debate);
    save(db);
    return debate;
  },

  update(id, updates) {
    const db = load();
    const idx = db.debates.findIndex(d => d.id === id);
    if (idx === -1) return null;
    db.debates[idx] = { ...db.debates[idx], ...updates };
    save(db);
    return db.debates[idx];
  },

  addMessage(id, role, content) {
    const db = load();
    const idx = db.debates.findIndex(d => d.id === id);
    if (idx === -1) return null;
    db.debates[idx].messages.push({ role, content, timestamp: new Date().toISOString() });
    db.debates[idx].rounds = Math.floor(db.debates[idx].messages.length / 2);
    save(db);
    return db.debates[idx];
  },

  statsForUser(userId) {
    const db = load();
    const debates = db.debates.filter(d => d.userId === userId && d.completed);
    const total = debates.length;
    const avg   = total ? Math.round(debates.reduce((s, d) => s + d.score, 0) / total) : 0;
    const best  = total ? Math.max(...debates.map(d => d.score)) : 0;
    return { total, avg, best };
  },
};

module.exports = { Users, Debates };
