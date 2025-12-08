const express = require("express");
const router = express.Router();
const db = require("../db");
const bcrypt = require("bcrypt");

// 🔐 Password validation helper
function validatePassword(password) {
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters long";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one digit";
  }
  if (!/[!@#$%^&*(),.?\":{}|<>_\-]/.test(password)) {
    return "Password must contain at least one special character";
  }
  if (/\s/.test(password)) {
    return "Password must not contain spaces";
  }
  return null; // valid
}

// 🔔 Stub for sending reset code via email
// (For the project, we just log the code on the server;
// later you can replace with nodemailer to send real emails.)
async function sendResetCodeEmail(email, code) {
  console.log(`📧 Password reset code for ${email}: ${code}`);
}

// CREATE user (register)
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, address, phoneNumber, role } = req.body;

    // Basic server-side validation (never trust only the frontend)
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }

    // ✅ use strong password validator
    const pwdError = validatePassword(password);
    if (pwdError) {
      return res.status(400).json({ error: pwdError });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Prevent duplicate email registration
    const [existing] = await db.query(
      "SELECT userID FROM users WHERE email = ?",
      [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, address, phoneNumber, role) VALUES (?, ?, ?, ?, ?, ?)",
      [
        name,
        email,
        hashedPassword,
        address || "",
        phoneNumber || "",
        role || "Customer",
      ]
    );

    res.json({ message: "User registered", userId: result.insertId });
  } catch (err) {
    console.error("Error registering user:", err);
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
    console.error("Error fetching users:", err);
    res.status(500).json({ error: err.message });
  }
});

// READ single user
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT userID, name, email, address, phoneNumber, role FROM users WHERE userID = ?",
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ UPDATE user (profile-safe: optional password & role)
router.put("/:id", async (req, res) => {
  try {
    const { name, email, password, address, phoneNumber, role } = req.body;

    // Basic validation for profile editing
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    // Hash password only if provided (non-empty)
    let hashedPassword = null;
    if (password && password.trim() !== "") {
      const pwdError = validatePassword(password);
      if (pwdError) {
        return res.status(400).json({ error: pwdError });
      }
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // We keep existing role if not provided
    // COALESCE(?, role) → if we pass null, it keeps the current role
    const safeRole = typeof role === "undefined" ? null : role;

    const [result] = await db.query(
      `UPDATE users 
       SET 
         name = ?, 
         email = ?, 
         password = COALESCE(?, password), 
         address = ?, 
         phoneNumber = ?, 
         role = COALESCE(?, role) 
       WHERE userID = ?`,
      [
        name,
        email,
        hashedPassword, // may be null → keeps old password
        address || "",
        phoneNumber || "",
        safeRole, // null → keeps existing role
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User updated" });
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE user
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM users WHERE userID = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: err.message });
  }
});

// LOGIN user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) return res.status(401).json({ error: "Invalid password" });

    // Return user info without password
    const { password: pwd, ...userData } = user;
    res.json(userData);
  } catch (err) {
    console.error("Error logging in:", err);
    res.status(500).json({ error: err.message });
  }
});

//
// 🔁 FORGOT PASSWORD + RESET PASSWORD (2-step with email code)
//  - Make sure your `users` table has:
//      resetCode VARCHAR(10) NULL
//      resetCodeExpires DATETIME NULL
//

// Step 1: send reset code to email
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [rows] = await db.query(
      "SELECT userID FROM users WHERE email = ?",
      [email]
    );
    if (rows.length === 0) {
      // For security you might return 200 with generic message,
      // but for your project it's fine to say not found:
      return res.status(404).json({ error: "No account found with that email" });
    }

    const userID = rows[0].userID;

    // Generate a 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Expires in 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const mysqlDateTime = expiresAt.toISOString().slice(0, 19).replace("T", " ");

    await db.query(
      "UPDATE users SET resetCode = ?, resetCodeExpires = ? WHERE userID = ?",
      [code, mysqlDateTime, userID]
    );

    await sendResetCodeEmail(email, code);

    res.json({ message: "Reset code sent to your email" });
  } catch (err) {
    console.error("Error in forgot-password:", err);
    res.status(500).json({ error: err.message });
  }
});

// Step 2: verify code + set new password
router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res
        .status(400)
        .json({ error: "Email, code, and new password are required" });
    }

    const [rows] = await db.query(
      "SELECT userID, resetCode, resetCodeExpires FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = rows[0];

    if (!user.resetCode || !user.resetCodeExpires) {
      return res
        .status(400)
        .json({ error: "No reset request found for this account" });
    }

    if (user.resetCode !== code) {
      return res.status(400).json({ error: "Invalid reset code" });
    }

    const now = new Date();
    const expires = new Date(user.resetCodeExpires);
    if (now > expires) {
      return res.status(400).json({ error: "Reset code has expired" });
    }

    // Validate new password with same rules
    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      return res.status(400).json({ error: pwdError });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE users SET password = ?, resetCode = NULL, resetCodeExpires = NULL WHERE userID = ?",
      [hashed, user.userID]
    );

    res.json({ message: "Password reset successful. You can now log in." });
  } catch (err) {
    console.error("Error in reset-password:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
