const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getAllUsers,
  getUserById,
  deleteUser,
  updateUser,
} = require("../controlles/usercontroll");
const { verifyToken, adminOnly } = require("../middlewares/auth");

router.post("/register", register);
router.post("/login", login);
router.get("/", verifyToken, adminOnly, getAllUsers);
router.get("/:id", verifyToken, getUserById);
router.delete("/:userid", verifyToken, deleteUser);
router.patch("/:id", verifyToken, updateUser);
module.exports = router;
