var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var mongoose = require("mongoose");

var indexRouter = require("./routes/index");
var userRouter = require("./routes/user");
var rewardRouter = require("./routes/reward");
var taskRouter = require("./routes/task");

var app = express();

const cors = require("cors");
app.use(cors());

require("dotenv").config();

require("./models/connection");

const User = require("./models/User");
const Task = require("./models/Task");
const Reward = require("./models/Reward");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
app.use("/user", userRouter);
app.use("/reward", rewardRouter);
app.use("/task", taskRouter);

// Route health check (utilisée par le self-ping)
app.get("/health", (req, res) => res.json({ status: "ok" }));

// Keep-alive MongoDB — garde le pool de connexions actif
setInterval(
  async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.db.admin().ping();
      }
    } catch (e) {}
  },
  4 * 60 * 1000,
);

// Keep-alive backend — empêche Railway de mettre le service en veille
const BACKEND_URL = process.env.RAILWAY_PUBLIC_DOMAIN
  ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}/health`
  : null;

if (BACKEND_URL) {
  setInterval(
    async () => {
      try {
        await fetch(BACKEND_URL);
      } catch (e) {}
    },
    4 * 60 * 1000,
  );
}

module.exports = app;
