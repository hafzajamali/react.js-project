import api from "./api.js";

export const startDebate  = async (topic, topicIcon, difficulty, mode) =>
  (await api.post("/debate/start",   { topic, topicIcon, difficulty, mode })).data;

export const sendMessage  = async (debateId, userMessage) =>
  (await api.post("/debate/message", { debateId, userMessage })).data;

export const scoreDebate  = async (debateId) =>
  (await api.post("/debate/score",   { debateId })).data;

export const getHistory   = async () => (await api.get("/debate/history")).data;
export const getStats     = async () => (await api.get("/debate/stats")).data;
