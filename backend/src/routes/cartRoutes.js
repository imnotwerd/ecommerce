const express = require("express");
const router = express.Router();
const db = require("../db");

// Get cart items for a user
router.get("/:userID", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.cartID, c.quantity, p.productID, p.title, p.price 
       FROM cart c 
       JOIN products p ON c.productID = p.productID
       WHERE c.userID = ?`,
      [req.params.userID]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add item to cart
router.post("/", async (req, res) => {
  try {
    const { userID, productID, quantity } = req.body;

    // Check if item already in cart
    const [existing] = await db.query(
      "SELECT * FROM cart WHERE userID=? AND productID=?",
      [userID, productID]
    );

    if (existing.length > 0) {
      // Update quantity
      await db.query(
        "UPDATE cart SET quantity = quantity + ? WHERE cartID=?",
        [quantity, existing[0].cartID]
      );
    } else {
      await db.query(
        "INSERT INTO cart (userID, productID, quantity) VALUES (?, ?, ?)",
        [userID, productID, quantity]
      );
    }

    res.json({ message: "Cart updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update quantity
router.put("/:cartID", async (req, res) => {
  try {
    const { quantity } = req.body;
    await db.query("UPDATE cart SET quantity=? WHERE cartID=?", [quantity, req.params.cartID]);
    res.json({ message: "Quantity updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove item
router.delete("/:cartID", async (req, res) => {
  try {
    await db.query("DELETE FROM cart WHERE cartID=?", [req.params.cartID]);
    res.json({ message: "Item removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
