const express = require("express");
const router = express.Router();
const db = require("../db");

// CREATE Product
router.post("/", async (req, res) => {
  try {
    const { title, description, price, quantity } = req.body;
    const [result] = await db.query(
      "INSERT INTO products (title, description, price, quantity) VALUES (?, ?, ?, ?)",
      [title, description, price, quantity]
    );
    res.json({ message: "Product created", productId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ All Products
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ Single Product
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products WHERE productID = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE Product
router.put("/:id", async (req, res) => {
  try {
    const { title, description, price, quantity } = req.body;
    const [result] = await db.query(
      "UPDATE products SET title=?, description=?, price=?, quantity=? WHERE productID=?",
      [title, description, price, quantity, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE Product
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM products WHERE productID=?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search and filter products
router.get("/search", async (req, res) => {
  try {
    const { title, categoryID, minPrice, maxPrice } = req.query;

    // Build base query
    let query = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (title) {
      query += " AND title LIKE ?";
      params.push(`%${title}%`);
    }

    if (categoryID) {
      query += " AND categoryID = ?";
      params.push(categoryID);
    }

    if (minPrice) {
      query += " AND price >= ?";
      params.push(minPrice);
    }

    if (maxPrice) {
      query += " AND price <= ?";
      params.push(maxPrice);
    }

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
