const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

require("./models/user");
require("./models/Post");

const authRoutes = require("./routes/auth.routes");
const postRoutes = require("./routes/post.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ message: "Nobzo Blog API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((req, res) => {
  res.status(404).json({ ok: false, message: "Route not found" });
});

app.use(errorHandler);

module.exports = app;
