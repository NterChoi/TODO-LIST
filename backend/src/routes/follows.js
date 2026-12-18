import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";

const todoIdSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

const router = Router();

router.post("/:userId", async (req, res) => {
  const params = todoIdSchema.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }

  const { userId } = params.data;

  if (req.userId === userId) {
    return res
      .status(400)
      .json({ message: "자기 자신은 팔로우할 수 없습니다." });
  }

  const sangdae = await prisma.user.findUnique({ where: { id: userId } });
  if (!sangdae) {
    return res.status(404).json({ message: "존재하지 않는 유저입니다" });
  }

  const findedFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: req.userId,
        followingId: userId,
      },
    },
  });
  if (findedFollow) {
    return res.status(409).json({ message: "이미 팔로우 중입니다." });
  }

  const follow = await prisma.follow.create({
    data: { followerId: req.userId, followingId: userId },
  });

  return res.status(201).json(follow);
});

router.delete("/:userId", async (req, res) => {
  const params = todoIdSchema.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ message: "입력값을 확인해주세요" });
  }

  const { userId } = params.data;

  const findFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: req.userId,
        followingId: userId,
      },
    },
  });
  if (!findFollow) {
    return res.status(404).json({ message: "팔로우하고 있지 않습니다." });
  }

  await prisma.follow.delete({
    where: {
      followerId_followingId: {
        followerId: req.userId,
        followingId: userId,
      },
    },
  });

  return res.sendStatus(204);
});

export default router;
