const pool = require("../dp/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userSchema = require("../validation/uservalidation");

/////register(create user)
const register = async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  const { error } = userSchema.validate({
    name,
    email,
    password,
    confirmPassword,
  });
  // confirm password
  if (password !== confirmPassword) {
    return res
      .status(400)
      .json({ message: "Password and confirm password do not match" });
  }
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *";
    const values = [name, email, hashedPassword];
    const result = await pool.query(sql, values);
    const user = result.rows[0];
    return res.status(201).json({ message: "user created successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

////login(get user by email and password)
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const sql = "SELECT * FROM users WHERE email = $1";
    const values = [email];
    const result = await pool.query(sql, values);
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      }
    );
    res.header("auth-token", token).send("logged in successfully");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/// get all users by admin
const getAllUsers = async (req, res) => {
  try {
    const sql = "SELECT id, name, email FROM users";
    const result = await pool.query(sql);
    const users = result.rows;
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

///get user by id
const getUserById = async (req, res) => {
  const { id } = req.user;
  try {
    const sql = "SELECT id, name, email FROM users WHERE id = $1";
    const values = [id];
    const result = await pool.query(sql, values);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

///delete user
const deleteUser = async (req, res) => {
  const { userid } = req.params;
  const { role } = req.user;
  if (role !== "admin") {
    return res.status(403).json({ message: "Forbidde_Admin only" });
  }
  if (req.user.id == userid) {
    return res.status(403).json({ message: "You can't delete Admins" });
  }
  try {
    const sql = "DELETE FROM users WHERE id = $1 RETURNING *";
    const values = [userid];
    const result = await pool.query(sql, values);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json("user deleted successfully");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

///update user
const updateUser = async (req, res) => {
  const { id } = req.user;
  const { name, email } = req.body;
  try {
    const sql =
      "UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *";
    const values = [name, email, id];
    const result = await pool.query(sql, values);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json("user updated successfully");
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  getAllUsers,
  getUserById,
  deleteUser,
  updateUser,
};
