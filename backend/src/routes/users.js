import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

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

export default router;
