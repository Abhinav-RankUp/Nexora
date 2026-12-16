import { Router } from "express";
import rateLimit from "express-rate-limit";
import { listChats, getChat, deleteChat, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";

const router = Router();

const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  message: { message: "Too many messages. Please wait a minute and try again." },
});

router.use(protect);

router.get("/", asyncHandler(listChats));
router.post("/message", messageLimiter, asyncHandler(sendMessage));
router.get("/:id", asyncHandler(getChat));
router.delete("/:id", asyncHandler(deleteChat));

export default router;
