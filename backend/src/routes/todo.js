import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";

const todoSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const router = Router();

router.post("/", async (req, res) => {
  const result = todoSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }
  const { title } = result.data;
  const userId = req.userId;
  const todo = await prisma.todo.create({ data: { title, userId } });

  return res.status(201).json(todo);
});

router.get("/", async (req, res) => {
  const todos = await prisma.todo.findMany({ where: { userId: req.userId } });

  return res.json(todos);
});

export default router;
