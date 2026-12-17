import express from "express";
import "dotenv/config";

const app = express();
app.use(express());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(process.env.PORT, () => {
  console.log(`server on ${process.env.PORT}`);
});
