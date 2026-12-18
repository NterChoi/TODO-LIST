import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";

const createTodoSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const todoIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    isDone: z.boolean().optional(),
  })
  .refine((d) => d.title !== undefined || d.isDone !== undefined, {
    message: "수정할 값을 입력해주세요",
  });

const router = Router();

router.post("/", async (req, res) => {
  const result = createTodoSchema.safeParse(req.body);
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

router.patch("/:id", async (req, res) => {
  const params = todoIdSchema.safeParse(req.params);
  const body = updateTodoSchema.safeParse(req.body);
  if (!params.success || !body.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }
  const { id } = params.data;
  const todo = await prisma.todo.findUnique({ where: { id } });
  if (!todo) {
    return res
      .status(404)
      .json({ message: "해당하는 할 일이 존재하지 않습니다." });
  }

  if (todo.userId !== req.userId) {
    return res
      .status(403)
      .json({ message: "다른 사람의 할 일은 수정 할 수 없습니다." });
  }

  const updatedTodo = await prisma.todo.update({
    where: { id },
    data: body.data,
  });

  return res.json(updatedTodo);
});

router.delete("/:id", async (req, res) => {
  const params = todoIdSchema.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }

  const { id } = params.data;
  const todo = await prisma.todo.findUnique({ where: { id } });
  if (!todo) {
    return res
      .status(404)
      .json({ message: "해당하는 할 일이 존재하지 않습니다." });
  }

  if (todo.userId !== req.userId) {
    return res
      .status(403)
      .json({ message: "다른 사람의 할 일은 수정 할 수 없습니다." });
  }

  await prisma.todo.delete({ where: { id } });

  return res.sendStatus(204);
});
export default router;
