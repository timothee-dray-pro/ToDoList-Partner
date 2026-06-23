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

// Keep-alive MongoDB — ping toutes les 4 minutes pour garder le pool actif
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

module.exports = app;
