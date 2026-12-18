import { Router } from "express";
import { prisma } from "../db.js";
import bcrypt from "bcrypt";
import { z } from "zod";
import crypto from "node:crypto";
import { requireLogin } from "../middleware/requireLogin.js";

// 1. 스키마 정의
const signupSchema = z.object({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1),
});

const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});
const SALT_ROUNDS = 10;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7일

const router = Router();

router.post("/login", async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해 주세요." });
  }
  const { username, password } = result.data;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user)
    return res
      .status(401)
      .json({ message: "아이디, 비밀번호가 올바르지 않습니다" });

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    return res
      .status(401)
      .json({ message: "아이디, 비밀번호가 올바르지 않습니다" });
  }

  const sessionId = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await prisma.session.create({
    data: { id: sessionId, userId: user.id, expiresAt },
  });
  res.cookie("sid", sessionId, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_TTL_MS,
  });

  return res.json({ id: user.id, username: user.username });
});

router.post("/logout", async (req, res) => {
  const sessionId = req.cookies.sid;
  if (sessionId) {
    await prisma.session.deleteMany({ where: { id: sessionId } });
  }
  res.clearCookie("sid");
  res.sendStatus(204);
});

router.post("/signup", async (req, res) => {
  // 2. 검사
  const result = signupSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해 주세요." });
  }
  const { username, password } = result.data;

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return res.status(409).json({ message: "이미 사용 중인 아이디입니다." });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      username,
      passwordHash,
    },
    select: {
      id: true,
      username: true,
      createdAt: true,
    },
  });

  res.status(201).json(user);
});

router.get("/me", requireLogin, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    omit: { passwordHash: true },
  });

  return res.json(user);
});

export default router;
