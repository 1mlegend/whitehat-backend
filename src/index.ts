import express from "express";
import cors from "cors";
import exploitRouter from "./routes/exploit.js";
import knowledgeRouter from "./routes/knowledge.js";
import threatRouter from "./routes/threat.js";

const app = express();
const PORT = parseInt(process.env.PORT || "3001");

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "whitehat-lab-api" });
});

app.use("/api/exploit", exploitRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/threat", threatRouter);

app.listen(PORT, () => {
  console.log(`White Hat Lab API running on port ${PORT}`);
});
