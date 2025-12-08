const express = require("express");
const router = express.Router();
const db = require("../db");
const multer = require("multer");
const path = require("path");

// Multer storage (for optional image upload)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // backend/uploads (one level above src/)
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

/**
 * Helper: resolve category from either categoryID (number) or category (name).
 * Returns a categoryID or null.
 * Assumes categories table has a column `name` (change if yours is different).
 */
async function resolveCategoryID(categoryID, categoryNameRaw) {
  // 1) If explicit numeric ID provided, use it
  if (categoryID && categoryID !== "") {
    const parsed = parseInt(categoryID, 10);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  // 2) If category name string provided, find or create it
  if (categoryNameRaw && categoryNameRaw.trim() !== "") {
    const name = categoryNameRaw.trim();

    // Try to find existing
    const [existing] = await db.query(
      "SELECT categoryID FROM categories WHERE name = ?",
      [name]
    );

    if (existing.length > 0) {
      return existing[0].categoryID;
    }

    // Create new category
    const [insertResult] = await db.query(
      "INSERT INTO categories (name) VALUES (?)",
      [name]
    );
    return insertResult.insertId;
  }

  // 3) No category info → NULL
  return null;
}

// 👉 CREATE Product (image optional, category by ID or name)
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { title, description, price, quantity, categoryID, category } = req.body;

    // Minimal validation
    if (!title || !price) {
      return res
        .status(400)
        .json({ error: "Title and price are required" });
    }

    const safeDescription = description ?? null;
    const safeQuantity =
      quantity === "" || quantity == null ? 0 : quantity;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const finalCategoryID = await resolveCategoryID(categoryID, category);

    // Matches your table: title, description, price, quantity, categoryID, imageUrl
    const [result] = await db.query(
      "INSERT INTO products (title, description, price, quantity, categoryID, imageUrl) VALUES (?, ?, ?, ?, ?, ?)",
      [title, safeDescription, price, safeQuantity, finalCategoryID, imageUrl]
    );

    res.status(201).json({
      message: "Product created",
      productId: result.insertId,
    });
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ error: err.message });
  }
});

// 👉 READ All Products (with category name)
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS categoryName
       FROM products p
       LEFT JOIN categories c ON p.categoryID = c.categoryID`
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
});

// 👉 READ Single Product (with category name too, optional but nice)
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS categoryName
       FROM products p
       LEFT JOIN categories c ON p.categoryID = c.categoryID
       WHERE p.productID = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ error: err.message });
  }
});

// 👉 UPDATE Product (image optional, category by ID or name)
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { title, description, price, quantity, categoryID, category } = req.body;

    if (!title || !price) {
      return res
        .status(400)
        .json({ error: "Title and price are required" });
    }

    let newImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [current] = await db.query(
      "SELECT imageUrl, categoryID FROM products WHERE productID = ?",
      [req.params.id]
    );

    if (!current.length) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!newImageUrl) {
      newImageUrl = current[0].imageUrl;
    }

    // Resolve category
    let finalCategoryID = await resolveCategoryID(categoryID, category);
    if (finalCategoryID === null) {
      // If nothing provided, keep current category
      finalCategoryID = current[0].categoryID;
    }

    const safeDescription = description ?? null;
    const safeQuantity =
      quantity === "" || quantity == null ? 0 : quantity;

    await db.query(
      "UPDATE products SET title = ?, description = ?, price = ?, quantity = ?, categoryID = ?, imageUrl = ? WHERE productID = ?",
      [title, safeDescription, price, safeQuantity, finalCategoryID, newImageUrl, req.params.id]
    );

    res.json({ message: "Product updated" });
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(500).json({ error: err.message });
  }
});

// 👉 DELETE Product (also clear from carts to avoid FK error)
router.delete("/:id", async (req, res) => {
  const productID = req.params.id;

  try {
    // Remove from cart first (FK: cart.productID → products.productID)
    await db.query("DELETE FROM cart WHERE productID = ?", [productID]);

    const [result] = await db.query(
      "DELETE FROM products WHERE productID = ?",
      [productID]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
