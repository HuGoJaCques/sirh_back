import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);