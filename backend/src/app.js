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

app.use("/auth", authRouter);
app.use("/todos", requireLogin, todoRouter);
app.use("/follows", requireLogin, followRouter);
app.use("/users", requireLogin, userRouter);

app.use((req, res) => {
  res.status(404).json({ message: "없는 주소입니다." });
});

app.use((err, req, res, next) => {
  if (err.code === "P2002")
    return res.status(409).json({ message: "이미 있습니다" });
  const status = err.status ?? 500;
  res.status(status).json({
    message: status === 400 ? "입력값을 확인해주세요" : "서버 오류 입니다",
  });
});

app.listen(process.env.PORT, () => {
  console.log(`server on ${process.env.PORT}`);
});
