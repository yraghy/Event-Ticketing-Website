import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import EventRouter from "./routes/Event.js";
import bookingRoutes from "./routes/Bookings.js";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/users.js";
import authRouter from "./routes/auth.js";
import cors from "cors";
import authenticationMiddleware from "./middleware/authenticationMiddleware.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const app = express();
dotenv.config();

app.use(express.json());

app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use("/api/v1/auth", authRouter);
app.use(authenticationMiddleware); // Apply authentication middleware to all routes below this line
app.use("/api/v1/events", EventRouter);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/users", userRoutes);

app.get("/", (req, res) => {
  res.send("Hello from the server!");
});
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });

  app.use("/uploads", express.static(path.join(__dirname, "uploads")));
});

const startServer = (port) => {
  try {
    const server = app.listen(port, async () => {
      await connectDB(); // Ensure database connection
      console.log(`Server started at http://localhost:${port}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`Port ${port} is in use. Trying another port...`);
        startServer(port + 1); // Retry with the next port
      } else {
        console.error("Server error:", err);
        process.exit(1);
      }
    });

    process.on("SIGINT", () => {
      server.close(() => {
        console.log("Server closed");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("Unexpected error:", error);
  }
};
const PORT = parseInt(process.env.PORT, 10) || 8000;
startServer(PORT);
