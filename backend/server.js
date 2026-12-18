require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const PORT = 2468;
const app = express();

// Built-In middlware
app.use(express.json());
app.use(cors());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB connected"))
  .catch((err) => console.error(err.message));

// Custom middleware
app.use((req, res, next) => {
  console.log(`${req.method} request made to ${req.url}`);
  next();
});

const userRouter = require("./routes/userRoute");
app.use("/users", userRouter);

app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});

// const path = require("path");

// app.use(express.urlencoded({ extended: true }));

// // serve frontend
// app.use(express.static(path.join(__dirname, "public")));

// const PORT = 2468;
