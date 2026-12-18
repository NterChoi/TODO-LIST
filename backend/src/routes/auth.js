import { Router } from "express";
import { prisma } from "../db.js";
import bcrypt from "bcrypt";
import { z } from "zod";

// 1. 스키마 정의
const signupSchema = z.object({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(1),
});
const SALT_ROUNDS = 10;

const router = Router();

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

export default router;
