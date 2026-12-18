import express from "express";
import "dotenv/config";
import { prisma } from "./db.js";

const app = express();
app.use(express());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/db-check", async (req, res) => {
  const count = await prisma.user.count();
  res.json({ users: count });
});

app.listen(process.env.PORT, () => {
  console.log(`server on ${process.env.PORT}`);
});
