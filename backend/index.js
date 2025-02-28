import express from "express";
const app = express();
app.use("/api/products", async (req, res) => {});
app.listen(5000, () => {
  console.log("Server started at http://localhost:5000");
});

app.get("/", (req, res) => {
  res.send("hello from the server ");
});
