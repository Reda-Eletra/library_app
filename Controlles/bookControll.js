const pool = require("../dp/db");
const jwt = require("jsonwebtoken");
const bookSchema = require("../validation/bookvalidation");

////get all books
const getAllBooks = async (req, res) => {
  try {
    const sql = "SELECT * FROM books";
    const result = await pool.query(sql);
    const books = result.rows;
    return res.status(200).json(books);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

////get book by id
const getBookById = async (req, res) => {
  const { id } = req.params;
  try {
    const sql =
      "SELECT title, author,description,available FROM books WHERE id = $1";
    const values = [id];
    const result = await pool.query(sql, values);
    const book = result.rows[0];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
//add book
const addBook = async (req, res) => {
  const { title, author, description, price } = req.body;
  //admin can add book
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidde_Admin only" });
  }
  const { error } = bookSchema.validate({ title, author, description, price });
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  try {
    const sql =
      "INSERT INTO books (title, author, description, price) VALUES ($1, $2, $3, $4) RETURNING *";
    const values = [title, author, description, price];
    const result = await pool.query(sql, values);
    const book = result.rows[0];
    return res.status(201).json({ message: "book added successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

//update book
const updateBook = async (req, res) => {
  const { id } = req.params;
  const { price } = req.body;
  //admin can update book
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Admin only" });
  }
  if (!price || typeof price !== "number") {
    return res.status(400).json({ message: "Invalid price" });
  }
  try {
    const sql = "UPDATE books SET price = $1 WHERE id = $2 RETURNING *";
    const values = [price, id];
    const result = await pool.query(sql, values);
    const book = result.rows[0];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json({ message: "Book updated successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

///delete book
const deleteBook = async (req, res) => {
  const { id } = req.params;
  //admin can delete book
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Admin only" });
  }
  try {
    const sql = "DELETE FROM books WHERE id = $1 RETURNING *";
    const values = [id];
    const result = await pool.query(sql, values);
    const book = result.rows[0];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllBooks, getBookById, addBook, updateBook, deleteBook };
