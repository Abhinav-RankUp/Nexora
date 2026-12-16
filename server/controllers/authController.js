import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const authResponse = (user) => ({
  token: signToken(user._id),
  user: publicUser(user),
});

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

export const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (![name, email, password].every(isNonEmptyString)) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (password.length < 6 || password.length > 72) {
    return res.status(400).json({ message: "Password must be 6 to 72 characters" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: "This email is already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashed,
  });

  res.status(201).json(authResponse(user));
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (![email, password].every(isNonEmptyString)) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (!user.password) {
    return res
      .status(400)
      .json({ message: "This account uses Google sign-in. Please continue with Google." });
  }

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json(authResponse(user));
};

export const googleLogin = async (req, res) => {
  const { credential } = req.body ?? {};

  if (!isNonEmptyString(credential)) {
    return res.status(400).json({ message: "Google credential is required" });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: "Google sign-in failed" });
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ message: "Your Google email is not verified" });
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: payload.name || email.split("@")[0],
      email,
      googleId: payload.sub,
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    await user.save();
  }

  res.json(authResponse(user));
};

export const getMe = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};
