const express = require("express");
const router = express.Router();
const {
  getAllBorrows,
  getBorrowById,
  BorrowBook,
    ReturnBook,
} = require("../Controlles/borrowControll");
const { verifyToken, adminOnly } = require("../middlewares/auth");

router.get("/", verifyToken, adminOnly, getAllBorrows);
router.get("/:id", verifyToken, adminOnly,getBorrowById);
router.post("/", verifyToken, BorrowBook);
router.delete("/:id", verifyToken, ReturnBook);

module.exports = router;
