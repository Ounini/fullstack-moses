const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { getBucket } = require("../middlewares/gridfs");
const { ObjectId } = require("mongodb");
const mongoose = require("mongoose");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

const KEY = process.env.SPECIAL_KEY;

// Create
const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    // const uploadStream = bucket.openUploadStream(req.file.originalname, {
    //   metadata: {
    //     contentType: req.file.mimetype,
    //   },
    // });

    // uploadStream.end(req.file.buffer);

    // uploadStream.on("finish", async () => {
    //   try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      // profilePicture: uploadStream.id,
    });
    return res.status(201).json({
      message: "User successfully created",
      user,
    });
    //   } catch (err) {
    //     console.error(err);
    //     return res.status(500).json({
    //       message: err.message,
    //     });
    //   }
    // });

    // uploadStream.on("error", (err) => {
    //   console.error("GridFS upload error:", err);

    //   return res.status(500).json({
    //     message: "File upload failed",
    //   });
    // });

    // return res.status(500).json({ message: err.message });
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

// login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json("User not found");

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword)
      return res.status(401).json("Incorrect Password, Try again");

    const token = jwt.sign(
      { userId: user._id, userEmail: user.email, role: user.role },
      KEY,
      {
        expiresIn: "30m",
      },
    );
    res.status(200).json(token);
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

// get User by Id
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    res.status(200).json({
      message: "User found",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        // profilePicture: user.profilePicture
        //   ? `users/profile-picture/${user.profilePicture}`
        //   : null,
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

const getProfilePicture = async (req, res) => {
  try {
    const { id } = req.params;
    const bucket = getBucket();

    if (!bucket) {
      return res.status(500).json({
        message: "GridFS not initialized",
      });
    }
    console.log(id);

    const file = await bucket
      .find({
        _id: new mongoose.Types.ObjectId(id),
      })

      .next();

    console.log("file:", file);

    if (!file) {
      return res.status(404).json({
        message: "Profile picture not found",
      });
    }

    const contentType = file.metadata?.contentType;
    res.set("Content-Type", contentType || "application/octet-stream");
    const downloadStream = bucket.openDownloadStream(file._id);

    downloadStream.pipe(res);
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: err.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  console.log("ran");
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ msg: "Email Not Found" });

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 mins

  const resetUrl = `http:localhost:2468/reset-password.html?token=${resetToken}+${user._id}`;

  const html = `
      <div style="font-family: Arial; padding: 20px; max-width: 600px; margin:auto; border:1px soild #eee;">
        <h2 style="color: #333">Reset Your Password</h2>
        <p>Your requested password reset is below, click here</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; color: #fff; background: #000; text-decoration: none; border-radius: 6px; margin-top: 10px">Reset Password</a>
        <p style="margin-top: 20px; color: #000; font-size: 14px">Link expires In 15 minutes, if you didnt request this please ignore</p>
        <p style="color: #000; font-size: 12px;">${resetUrl}</p>
      </div>
    `;
  try {
    await user.save();
    await sendEmail(user.email, "Reset Password", html);
    res.json({ msg: "Reset email sent" });
  } catch (err) {
    console.log(err.message);
    user.resetPasswordExpires = undefined;
    user.resetPasswordToken = undefined;
    res.status(500).json({ msg: "Email failed" });
  }
};

const resetPassword = async (req, res) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) return res.status(400).json({ msg: "Token invalid or expired" });
  const hashedPassword = await bcrypt.hash(req.body, password, 10);
  user.password = hashedPassword;
  user.resetPasswordExpires = undefined;
  user.resetPasswordToken = undefined;
  await user.save();

  res.json({ msg: "Password reset successful" });
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

const updateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const updatedUser = await User.findByIdAndUpdate(req.user.userId, {
      name,
      email,
      password,
      role,
    });
    console.log(updatedUser);
    res.status(200).json({ message: "User updated", updatedUser });
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.userId);
    res.status(200).json("User deleted");
  } catch (err) {
    console.error(err.message);
    res.status(500).json(err.message);
  }
};

module.exports = {
  createUser,
  loginUser,
  getUser,
  getUsers,
  updateUser,
  deleteUser,
  getProfilePicture,
  resetPassword,
  forgotPassword,
};
