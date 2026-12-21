import express from "express";
import "dotenv/config";
import { prisma } from "./db.js";
import authRouter from "./routes/auth.js";
import todoRouter from "./routes/todo.js";
import followRouter from "./routes/follows.js";
import userRouter from "./routes/users.js";
import cookieParser from "cookie-parser";
import { requireLogin } from "./middleware/requireLogin.js";
import cors from "cors";

const app = express();
app.use(
  cors({
    origin: "http://localhost:3001",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/db-check", async (req, res) => {
  const count = await prisma.user.count();
  res.json({ users: count });
});

app.use("/auth", authRouter);
app.use("/todos", requireLogin, todoRouter);
app.use("/follows", requireLogin, followRouter);
app.use("/users", requireLogin, userRouter);

app.listen(process.env.PORT, () => {
  console.log(`server on ${process.env.PORT}`);
});
