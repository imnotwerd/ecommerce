const express = require("express");
const router = express.Router();
const db = require("../db");

// CREATE review
router.post("/", async (req, res) => {
  try {
    const { productID, userID, rating, comment } = req.body;
    const [result] = await db.query(
      "INSERT INTO reviews (productID, userID, rating, comment) VALUES (?, ?, ?, ?)",
      [productID, userID, rating, comment]
    );
    res.json({ message: "Review added", reviewID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ all reviews for a product
router.get("/product/:productID", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM reviews WHERE productID=?", [req.params.productID]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE review
router.put("/:id", async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const [result] = await db.query(
      "UPDATE reviews SET rating=?, comment=? WHERE reviewID=?",
      [rating, comment, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Review not found" });
    res.json({ message: "Review updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE review
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM reviews WHERE reviewID=?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Review not found" });
    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
