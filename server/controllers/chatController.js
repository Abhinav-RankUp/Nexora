import mongoose from "mongoose";
import OpenAI from "openai";
import Chat from "../models/Chat.js";

// Gemini is called through its OpenAI-compatible endpoint, so the OpenAI SDK is reused.
const gemini = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const MODEL = process.env.GEMINI_MODEL;
const MAX_MESSAGE_LENGTH = 4000;
const HISTORY_LIMIT = 20;
const SYSTEM_PROMPT =
  "You are Nexora, a helpful AI assistant. Answer clearly and accurately. " +
  "Use Markdown for formatting and fenced code blocks for code. " +
  "If you are not sure about something, say so.";

const makeTitle = (text) => {
  const clean = text.replace(/\s+/g, " ");
  return clean.length > 40 ? `${clean.slice(0, 40)}…` : clean;
};

const chatNotFound = (res) => res.status(404).json({ message: "Chat not found" });

export const listChats = async (req, res) => {
  const chats = await Chat.find({ user: req.user._id })
    .select("title updatedAt")
    .sort({ updatedAt: -1 });
  res.json({ chats });
};

export const getChat = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return chatNotFound(res);

  const chat = await Chat.findOne({ _id: id, user: req.user._id });
  if (!chat) return chatNotFound(res);

  res.json({ chat });
};

export const deleteChat = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return chatNotFound(res);

  const chat = await Chat.findOneAndDelete({ _id: id, user: req.user._id });
  if (!chat) return chatNotFound(res);

  res.json({ message: "Chat deleted" });
};

export const sendMessage = async (req, res) => {
  const { chatId, message } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "Message is required" });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res
      .status(400)
      .json({ message: `Message must be under ${MAX_MESSAGE_LENGTH} characters` });
  }

  let chat = null;
  if (chatId) {
    if (!mongoose.isValidObjectId(chatId)) return chatNotFound(res);
    chat = await Chat.findOne({ _id: chatId, user: req.user._id });
    if (!chat) return chatNotFound(res);
  }

  const userMessage = { role: "user", content: message.trim() };
  const history = chat
    ? chat.messages.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content }))
    : [];

  let reply;
  try {
    const completion = await gemini.chat.completions.create({
      model: MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history, userMessage],
    });
    reply = completion.choices[0]?.message?.content?.trim();
  } catch (err) {
    console.error("Gemini error:", err.status, err.message);
    if (err.status === 429) {
      return res.status(429).json({
        message: "The free AI quota is used up for now. Please try again in a little while.",
      });
    }
    return res
      .status(502)
      .json({ message: "The AI service failed to respond. Please try again." });
  }

  if (!reply) {
    return res.status(502).json({ message: "The AI returned an empty answer. Please try again." });
  }

  if (!chat) {
    chat = new Chat({ user: req.user._id, title: makeTitle(userMessage.content), messages: [] });
  }

  chat.messages.push(userMessage, { role: "assistant", content: reply });
  await chat.save();

  res.json({ chat });
};
