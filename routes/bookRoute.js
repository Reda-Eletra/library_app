const express = require("express");
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
} = require("../Controlles/bookControll");
const { verifyToken, adminOnly } = require("../middlewares/auth");

router.get("/", getAllBooks);
router.get("/:id", getBookById);
router.post("/",  verifyToken, adminOnly, addBook);
router.patch("/:id", verifyToken, adminOnly, updateBook);
router.delete("/:id", verifyToken, adminOnly, deleteBook);
module.exports = router;
