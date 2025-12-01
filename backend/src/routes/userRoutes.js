const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

// CREATE user (register)
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, address, phoneNumber, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, address, phoneNumber, role) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, hashedPassword, address, phoneNumber, role || "Customer"]
    );

    res.json({ message: "User registered", userId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ all users
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT userID, name, email, address, phoneNumber, role FROM users"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ single user
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT userID, name, email, address, phoneNumber, role FROM users WHERE userID=?",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE user
router.put("/:id", async (req, res) => {
  try {
    const { name, email, password, address, phoneNumber, role } = req.body;
    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;

    const [result] = await db.query(
      `UPDATE users 
       SET name = ?, email = ?, password = COALESCE(?, password), address = ?, phoneNumber = ?, role = ? 
       WHERE userID = ?`,
      [name, email, hashedPassword, address, phoneNumber, role, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE user
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE userID=?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);

    if (rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(401).json({ error: "Invalid password" });

    // Return user info without password
    const { password: pwd, ...userData } = user;
    res.json(userData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
