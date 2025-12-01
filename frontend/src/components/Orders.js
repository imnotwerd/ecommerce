const express = require("express");
const router = express.Router();
const db = require("../config/db");

// CREATE ORDER
router.post("/", async (req, res) => {
  const { userID, items, totalAmount, shippingAddress, phoneNumber, notes } = req.body;

  try {
    // Insert order
    const [orderResult] = await db.query(
      `INSERT INTO orders (userID, totalAmount, shippingAddress, phoneNumber, notes) 
       VALUES (?, ?, ?, ?, ?)`,
      [userID, totalAmount, shippingAddress, phoneNumber, notes]
    );

    const orderID = orderResult.insertId;

    // Insert items
    for (const item of items) {
      await db.query(
        `INSERT INTO order_items (orderID, productID, quantity, price) VALUES (?, ?, ?, ?)`,
        [orderID, item.productID, item.quantity, item.price]
      );
    }

    res.json({ message: "Order created", orderID });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// GET ALL ORDERS (admin)
router.get("/", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM orders ORDER BY orderDate DESC");
  res.json(rows);
});

// GET ORDERS BY USER
router.get("/user/:id", async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM orders WHERE userID = ? ORDER BY orderDate DESC",
    [req.params.id]
  );
  res.json(rows);
});

// UPDATE ORDER STATUS
router.put("/:orderID", async (req, res) => {
  const { status } = req.body;

  await db.query("UPDATE orders SET status=? WHERE orderID=?", [
    status,
    req.params.orderID,
  ]);

  res.json({ message: "Order status updated" });
});

// GET ORDER DETAILS
router.get("/details/:orderID", async (req, res) => {
  const [order] = await db.query("SELECT * FROM orders WHERE orderID=?", [
    req.params.orderID,
  ]);

  const [items] = await db.query(
    `SELECT oi.*, p.title, p.images FROM order_items oi
     JOIN products p ON oi.productID = p.productID
     WHERE oi.orderID = ?`,
    [req.params.orderID]
  );

  res.json({ order: order[0], items });
});

module.exports = router;
