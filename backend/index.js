import express from "express";

const app = express();
app.use("/api/products", async (req, res) => {});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});

app.get("/", (req, res) => {
  res.send("hello from the server");
});