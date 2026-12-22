import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";

const toDateString = (d) => {
  return d.toISOString().slice(0, 10);
};

const createTodoSchema = z.object({
  title: z.string().trim().min(1).max(200),
  date: z.iso.date(),
});

const monthQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

const todoIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    isDone: z.boolean().optional(),
    date: z.iso.date().optional(),
  })
  .refine(
    (d) =>
      d.title !== undefined || d.isDone !== undefined || d.date !== undefined,
    {
      message: "수정할 값을 입력해주세요",
    },
  );

const router = Router();

router.post("/", async (req, res) => {
  const result = createTodoSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }
  const { title, date } = result.data;
  const userId = req.userId;
  const todo = await prisma.todo.create({
    data: { title, date: new Date(date), userId },
  });

  return res.status(201).json({ ...todo, date: toDateString(todo.date) });
});

router.get("/", async (req, res) => {
  const result = monthQuerySchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }
  const { month } = result.data;

  const [y, m] = month.split("-").map(Number); // "2026-12" → 2026, 12
  const start = new Date(Date.UTC(y, m - 1, 1)); // 2026-12-01 (JS 월은 0부터라 m - 1)
  const end = new Date(Date.UTC(y, m, 1)); // 2027-01-01 (13월 → 다음 해 1월)

  const todos = await prisma.todo.findMany({
    where: { date: { gte: start, lt: end }, userId: req.userId },
    orderBy: { date: "asc" },
  });

  return res.json(todos.map((v) => ({ ...v, date: toDateString(v.date) })));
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

  const { date, ...rest } = body.data;
  const updatedTodo = await prisma.todo.update({
    where: { id },
    // 날짜를 바꾸면 "YYYY-MM-DD" → Date로 변환해서 저장
    data: date ? { ...rest, date: new Date(date) } : rest,
  });

  return res.json({ ...updatedTodo, date: toDateString(updatedTodo.date) });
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
