const express = require("express");
const router = express.Router();
const db = require("../db");

// CREATE order (checkout) with transaction
router.post("/", async (req, res) => {
  const connection = await db.getConnection(); // get connection for transaction
  try {
    const { userID, items, shippingAddress } = req.body; // items: [{ productID, quantity }]
    if (!userID || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing order data" });
    }

    await connection.beginTransaction(); // start transaction

    let totalAmount = 0;

    // Check stock and calculate total
    for (const item of items) {
      const [productRows] = await connection.query(
        "SELECT price, quantity FROM products WHERE productID=?",
        [item.productID]
      );

      if (productRows.length === 0)
        throw new Error(`Invalid product ID ${item.productID}`);

      if (productRows[0].quantity < item.quantity)
        throw new Error(`Not enough stock for product ID ${item.productID}`);

      const itemTotal = productRows[0].price * item.quantity;
      totalAmount += itemTotal;

      // Reduce product stock
      await connection.query(
        "UPDATE products SET quantity=? WHERE productID=?",
        [productRows[0].quantity - item.quantity, item.productID]
      );

      // Save current price in item for order_items
      item.price = productRows[0].price;
    }

    // Insert order
    const [orderResult] = await connection.query(
      "INSERT INTO orders (userID, orderDate, status, totalAmount, shippingAddress) VALUES (?, NOW(), ?, ?, ?)",
      [userID, "Pending", totalAmount, shippingAddress]
    );

    const orderID = orderResult.insertId;

    // Insert order items with price
    for (const item of items) {
      await connection.query(
        "INSERT INTO order_items (orderID, productID, quantity, price) VALUES (?, ?, ?, ?)",
        [orderID, item.productID, item.quantity, item.price]
      );
    }

    // Clear user cart
    await connection.query("DELETE FROM cart WHERE userID=?", [userID]);

    await connection.commit(); // commit transaction

    res.json({ message: "Order placed successfully", orderID });
  } catch (err) {
    await connection.rollback(); // rollback if error
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    connection.release(); // release connection back to pool
  }
});

// READ user orders
router.get("/:userID", async (req, res) => {
  try {
    const { userID } = req.params;
    const [orders] = await db.query(
      "SELECT * FROM orders WHERE userID=? ORDER BY orderDate DESC",
      [userID]
    );

    for (let order of orders) {
      const [items] = await db.query(
        "SELECT oI.quantity, oI.price, p.title FROM order_items oI JOIN products p ON oI.productID = p.productID WHERE oI.orderID=?",
        [order.orderID]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Admin: READ all orders
router.get("/", async (req, res) => {
  try {
    const [orders] = await db.query("SELECT * FROM orders ORDER BY orderDate DESC");
    for (let order of orders) {
      const [items] = await db.query(
        "SELECT oI.quantity, oI.price, p.title FROM order_items oI JOIN products p ON oI.productID = p.productID WHERE oI.orderID=?",
        [order.orderID]
      );
      order.items = items;
    }
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Admin: UPDATE order status
router.put("/:orderID", async (req, res) => {
  try {
    const { orderID } = req.params;
    const { status, cancelReason } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    try {
      // Try to update with cancelReason if column exists
      if (typeof cancelReason !== "undefined") {
        const [result] = await db.query(
          "UPDATE orders SET status=?, cancelReason=? WHERE orderID=?",
          [status, cancelReason, orderID]
        );
        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "Order not found" });
        }
        return res.json({ message: "Order status updated" });
      }
    } catch (err) {
      // If cancelReason column does not exist, fall back to status-only update
      console.warn("cancelReason column missing, falling back to status-only update");
    }

    const [result] = await db.query(
      "UPDATE orders SET status=? WHERE orderID=?",
      [status, orderID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
