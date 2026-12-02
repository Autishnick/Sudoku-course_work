import cors from "cors";
import express from "express";
import gameRoutes from "./routes/gameRoutes.js";

const app = express();

const origins = [
  "http://localhost",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
  "https://course-work-sudoku.vercel.app",
];

app.use(
  cors({
    origin: origins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use(express.json());
app.use("/api", gameRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Sudoku API is running." });
});

app.use((err, req, res, _next) => {
  console.error("Unhandled server error:", err);
  res.status(500).json({ detail: "Internal server error" });
});

export default app;

