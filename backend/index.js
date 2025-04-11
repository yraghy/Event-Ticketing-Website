import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import EventRouter from "./routes/Event.js";
const PORT = process.env.PORT || 8000;
dotenv.config();
const app = express();
app.use(express.json());

app.use("/api/v1/events", EventRouter);

app.get("/", (req, res) => {
  res.send("Hello from the server!");
});

app.listen(PORT, () => {
  connectDB();
  console.log(` Server started at http://localhost:${PORT}`);
});
