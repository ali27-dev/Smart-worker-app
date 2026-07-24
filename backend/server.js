import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

dotenv.config();
connectDB();

const app = express();

const allowedOrigins = [
  /^http:\/\/localhost:\d+$/,
  "https://your-actual-project-name.vercel.app", // ← confirm this matches exactly
] || [/^http:\/\/localhost:\d+$/, /^https:\/\/.*\.vercel\.app$/];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.some((o) =>
          o instanceof RegExp ? o.test(origin) : o === origin
        )
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/match", matchRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/profile", profileRoutes);

app.get("/health", (req, res) =>
  res.json({ status: "healthy", timestamp: new Date().toISOString() })
);

app.use((req, res) =>
  res.status(404).json({ success: false, error: "Route not found." })
);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: "Internal server error." });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
  console.log(`Smart Worker API — http://localhost:${PORT}`)
);
