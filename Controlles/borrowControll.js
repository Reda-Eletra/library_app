const pool = require("../dp/db");
const jwt = require("jsonwebtoken");
//const borrowSchema = require("../validation/borrowvalidation");

/// show all borrows
const getAllBorrows = async (req, res) => {
  //admin can get all borrows
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Admin only" });
  }
  try {
    const sql = "SELECT * FROM borrows";
    const result = await pool.query(sql);
    const borrows = result.rows;
    return res.status(200).json(borrows);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

////show borrow by id
const getBorrowById = async (req, res) => {
  const { id } = req.params;
  //admin can get borrow by id
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Admin only" });
  }
  try {
    const sql = "SELECT * FROM borrows WHERE id = $1";
    const values = [id];
    const result = await pool.query(sql, values);
    const borrow = result.rows[0];
    if (!borrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }
    return res.status(200).json(borrow);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/// borrow a book
const BorrowBook = async (req, res) => {
  const { book_id } = req.body;
  const user_id = req.user.id; // by token
  //check if book is available
  try {
    const sql = "SELECT * FROM books WHERE id = $1 AND available = true";
    const values = [book_id];
    const result = await pool.query(sql, values);
    const book = result.rows[0];
    if (!book) {
      return res
        .status(404)
        .json({ message: "Book not found or not available" });
    }
    // If book is available, create a new borrow record
    const borrowSql =
      "INSERT INTO borrows (book_id, user_id) VALUES ($1, $2) RETURNING *";
    const borrowValues = [book_id, user_id];
    const borrowResult = await pool.query(borrowSql, borrowValues);
    //update book availability
    const updateSql = "UPDATE books SET available = false WHERE id = $1";
    await pool.query(updateSql, [book_id]);
    const borrow = borrowResult.rows[0];
    return res.status(201).json(borrow);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

//api return book
const ReturnBook = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id; // by token
  try {
    // Check if the borrow record exists
    const sql = "SELECT * FROM borrows WHERE id = $1 AND user_id = $2";
    const values = [id, user_id];
    const result = await pool.query(sql, values);
    const borrow = result.rows[0];
    if (!borrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }
    // If it exists, delete the borrow record
    const deleteSql = "DELETE FROM borrows WHERE id = $1";
    await pool.query(deleteSql, [id]);
    // Update book availability
    const updateSql = "UPDATE books SET available = true WHERE id = $1";
    await pool.query(updateSql, [borrow.book_id]);
    return res.status(200).json({ message: "Book returned successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllBorrows,
  getBorrowById,
  BorrowBook,
  ReturnBook,
};
