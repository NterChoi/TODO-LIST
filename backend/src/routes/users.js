import { Router } from "express";
import { prisma } from "../db.js";
import { z } from "zod";

const router = Router();

const userIdSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

const usernameSchema = z.object({
  username: z.string().trim().min(1),
});

router.get("/me/following", async (req, res) => {
  const rows = await prisma.follow.findMany({
    where: { followerId: req.userId },
    select: { following: { select: { id: true, username: true } } },
    orderBy: { createdAt: "desc" },
  });

  return res.json(
    rows.map((r) => {
      return r.following;
    }),
  );
});

router.get("/me/followers", async (req, res) => {
  const rows = await prisma.follow.findMany({
    where: { followingId: req.userId },
    select: { follower: { select: { id: true, username: true } } },
    orderBy: { createdAt: "desc" },
  });

  return res.json(
    rows.map((r) => {
      return r.follower;
    }),
  );
});

router.get("/:userId/todos", async (req, res) => {
  const params = userIdSchema.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }

  const { userId } = params.data;

  const foundFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: req.userId,
        followingId: userId,
      },
    },
  });
  if (!foundFollow) {
    return res
      .status(403)
      .json({ message: "팔로우한 유저의 할 일만 조회 가능합니다." });
  }

  const todos = await prisma.todo.findMany({
    where: {
      userId,
    },
    orderBy: { createdAt: "desc" },
  });

  return res.json(todos);
});

router.get("/", async (req, res) => {
  const result = usernameSchema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }

  const { username } = result.data;

  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true },
  });

  if (!user) {
    return res.status(404).json({ message: "해당하는 사용자가 없습니다." });
  }

  return res.json(user);
});

export default router;
