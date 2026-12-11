import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import { authRouter } from "./routes/auth.js";
import { coursesRouter } from "./routes/courses.js";
import { assignmentsRouter } from "./routes/assignments.js";

const app = express();
const allowedOrigins = new Set([
  process.env.FRONTEND_URL || "http://localhost:5173",
  "http://127.0.0.1:5173"
]);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/assignments", assignmentsRouter);

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }
  if (error instanceof Error && error.message === "This file type is not allowed") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "An unexpected server error occurred" });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`IskoCentral API listening on http://localhost:${port}`));
