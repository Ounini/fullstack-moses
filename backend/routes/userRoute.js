const express = require("express");
const {
  createUser,
  loginUser,
  getUser,
  getUsers,
  updateUser,
  deleteUser,
  // getProfilePicture,
  // forgotPassword,
  // resetPassword,
} = require("../controllers/userController");
// const upload = require("../middlewares/multer");
const { verifyToken, verifyRole } = require("../middlewares/verify");
const router = express.Router();

router.post(
  "/",
  //  upload.single("dp"),
  createUser,
);
router.post("/login", loginUser);
// router.post("/forgot-password", forgotPassword);
// router.post("/reset-password/:id", resetPassword);
// router.get("/profile-picture/:id", getProfilePicture);
router.get("/user", verifyToken, getUser);
router.get("/", getUsers);
router.put("/user/update", verifyToken, updateUser);
router.delete("/user/delete", verifyToken, deleteUser);

module.exports = router;
