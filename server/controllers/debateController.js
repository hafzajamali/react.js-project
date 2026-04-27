// ============================================================
// FILE: server/controllers/debateController.js
// PURPOSE: All debate logic using JSON file storage + AI
// ============================================================

const axios            = require("axios");
const { v4: uuid }     = require("uuid");
const { Debates, Users } = require("../db");

// ── Helpers ──────────────────────────────────────────────────
const calcXP = (score) => Math.floor((score / 100) * 60) + 10;

const calcLevel = (xp) => {
  if (xp < 300)  return "Novice";
  if (xp < 800)  return "Apprentice";
  if (xp < 1500) return "Debater";
  if (xp < 2500) return "Orator";
  if (xp < 4000) return "Rhetorician";
  if (xp < 6000) return "Champion";
  return "Legend";
};

// ── Demo AI responses (works when no API key set) ────────────
const DEMO_RESPONSES = [
  "That's an interesting claim, but you're overlooking critical evidence. Research consistently shows the opposite outcome when this approach is applied at scale. Can you defend your position with concrete data?",
  "While you raise a valid point, you're creating a false dichotomy. The real issue is far more nuanced — reducing this complex topic to a simple yes/no ignores the systemic factors at play.",
  "Your argument relies on an unproven assumption. The correlation you're suggesting hasn't been established causally. Extraordinary claims require extraordinary evidence — what proof do you have?",
  "I challenge that premise entirely. Historical precedent shows that similar proposals failed due to implementation barriers and unintended consequences. How would you address those specific risks?",
  "You're selecting data that supports your view while ignoring contradictory evidence. A complete analysis reveals a more complicated picture. Have you considered the counterexamples?",
  "That reasoning contains a logical fallacy — you're appealing to popularity rather than evidence. Something being widely believed doesn't make it true. What's the empirical basis for your claim?",
  "Interesting, but you're conflating two distinct issues. The cause you cite and the effect you describe operate independently. Separating them actually weakens your core argument significantly.",
];

const getDemoResponse = () =>
  DEMO_RESPONSES[Math.floor(Math.random() * DEMO_RESPONSES.length)];

// ── Call Anthropic API ───────────────────────────────────────
const callAI = async (messages, systemPrompt, maxTokens = 400) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey || apiKey === "your_anthropic_key_here") {
    // Return demo response without needing any API
    await new Promise(r => setTimeout(r, 800)); // small delay feels natural
    return getDemoResponse();
  }

  try {
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      { model: "claude-sonnet-4-20250514", max_tokens: maxTokens, system: systemPrompt, messages },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        timeout: 30000,
      }
    );
    return response.data.content?.[0]?.text || getDemoResponse();
  } catch (err) {
    console.error("AI error:", err.response?.data?.error?.message || err.message);
    return getDemoResponse();
  }
};

// ── POST /api/debate/start ────────────────────────────────────
const startDebate = (req, res) => {
  const { topic, topicIcon, difficulty, mode } = req.body;
  if (!topic) return res.status(400).json({ message: "Topic is required" });

  const debate = Debates.create({
    id:         uuid(),
    userId:     req.user.id,
    topic,
    topicIcon:  topicIcon || "💬",
    difficulty: difficulty || "medium",
    mode:       mode || "formal",
  });

  res.status(201).json({ debateId: debate.id });
};

// ── POST /api/debate/message ──────────────────────────────────
const sendMessage = async (req, res) => {
  const { debateId, userMessage } = req.body;
  if (!debateId || !userMessage)
    return res.status(400).json({ message: "debateId and userMessage required" });

  const debate = Debates.findById(debateId);
  if (!debate || debate.userId !== req.user.id)
    return res.status(404).json({ message: "Debate not found" });

  const diffMap = {
    easy:   "Be gentle, educational, and supportive while still opposing.",
    medium: "Be analytical, balanced, and challenge assumptions respectfully.",
    hard:   "Be aggressive, expert-level. Use advanced rhetoric relentlessly.",
  };
  const modeMap = {
    friendly: "Use a collaborative, conversational tone.",
    formal:   "Use formal Oxford-style debate language and structure.",
    socratic: "Use probing Socratic questions alongside your counter-argument.",
  };

  const systemPrompt = `You are an elite debate opponent in an AI Debate Training platform.
Topic: "${debate.topic}"
Difficulty: ${debate.difficulty} — ${diffMap[debate.difficulty] || "Be balanced."}
Mode: ${debate.mode} — ${modeMap[debate.mode] || "Be professional."}
Rules: Always oppose the user. Keep response 80-120 words. Be direct. No labels like "Opponent:".`;

  const apiMessages = debate.messages.map(m => ({ role: m.role, content: m.content }));
  apiMessages.push({ role: "user", content: userMessage });

  try {
    const aiReply = await callAI(apiMessages, systemPrompt);

    // Save both messages
    Debates.addMessage(debateId, "user",      userMessage);
    const updated = Debates.addMessage(debateId, "assistant", aiReply);

    res.json({ aiReply, rounds: updated.rounds });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── POST /api/debate/score ────────────────────────────────────
const scoreDebate = async (req, res) => {
  const { debateId } = req.body;
  if (!debateId) return res.status(400).json({ message: "debateId required" });

  const debate = Debates.findById(debateId);
  if (!debate || debate.userId !== req.user.id)
    return res.status(404).json({ message: "Debate not found" });
  if (debate.messages.length < 2)
    return res.status(400).json({ message: "Not enough messages to score" });

  const transcript = debate.messages
    .map(m => `${m.role === "user" ? "DEBATER" : "OPPONENT"}: ${m.content}`)
    .join("\n\n");

  const scorePrompt = `Judge the DEBATER only (not opponent) in this debate on "${debate.topic}".

Transcript:
${transcript}

Score each criterion out of 20. Return ONLY valid JSON, no markdown:
{"logic":0,"evidence":0,"relevance":0,"clarity":0,"strength":0,"strengths":["...","..."],"weaknesses":["...","..."],"suggestions":["...","..."]}`;

  let scoreData;
  try {
    const raw = await callAI(
      [{ role: "user", content: scorePrompt }],
      "You are a professional debate judge. Respond with valid JSON only.",
      700
    );
    scoreData = JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    // Fallback scoring
    const base = Math.min(11 + debate.rounds, 16);
    scoreData = {
      logic: base, evidence: base - 1, relevance: base + 1,
      clarity: base, strength: base,
      strengths:   ["Maintained a clear position", "Actively engaged with counter-arguments"],
      weaknesses:  ["Could add more evidence", "Some logical gaps present"],
      suggestions: ["Use specific statistics", "Anticipate objections in advance"],
    };
  }

  const total    = (scoreData.logic || 0) + (scoreData.evidence || 0) +
                   (scoreData.relevance || 0) + (scoreData.clarity || 0) +
                   (scoreData.strength || 0);
  const xpGained = calcXP(total);

  // Save results
  Debates.update(debateId, {
    score:          total,
    scoreLogic:     scoreData.logic     || 0,
    scoreEvidence:  scoreData.evidence  || 0,
    scoreRelevance: scoreData.relevance || 0,
    scoreClarity:   scoreData.clarity   || 0,
    scoreStrength:  scoreData.strength  || 0,
    strengths:      scoreData.strengths   || [],
    weaknesses:     scoreData.weaknesses  || [],
    suggestions:    scoreData.suggestions || [],
    xpGained,
    completed: true,
  });

  // Update user XP
  const newXP    = (req.user.xp || 0) + xpGained;
  const newLevel = calcLevel(newXP);
  Users.update(req.user.id, { xp: newXP, level: newLevel });

  res.json({
    score:          total,
    scoreLogic:     scoreData.logic,
    scoreEvidence:  scoreData.evidence,
    scoreRelevance: scoreData.relevance,
    scoreClarity:   scoreData.clarity,
    scoreStrength:  scoreData.strength,
    strengths:      scoreData.strengths,
    weaknesses:     scoreData.weaknesses,
    suggestions:    scoreData.suggestions,
    xpGained,
    newXP,
    newLevel,
  });
};

// ── GET /api/debate/history ───────────────────────────────────
const getHistory = (req, res) => {
  // Return debates without the full messages array to keep response small
  const debates = Debates.findByUser(req.user.id).map(d => {
    const { messages, ...rest } = d;
    return rest;
  });
  res.json(debates);
};

// ── GET /api/debate/stats ─────────────────────────────────────
const getStats = (req, res) => {
  res.json(Debates.statsForUser(req.user.id));
};

module.exports = { startDebate, sendMessage, scoreDebate, getHistory, getStats };
