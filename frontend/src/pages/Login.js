import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

export default function Login({ onBack, onLoginSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState("");

  // 🔐 Forgot password state
  const [showForgot, setShowForgot] = useState(false);
  const [fpStep, setFpStep] = useState(1); // 1 = request code, 2 = verify code + new password
  const [fpForm, setFpForm] = useState({
    email: "",
    code: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [fpMessage, setFpMessage] = useState(""); // info/success
  const [fpError, setFpError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    setErrors("");
    if (!form.email || !form.password) {
      setErrors("Email and password are required.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors(data.error || "Login failed");
        return;
      }

      // Notify parent (App) so React state reflects MySQL user data
      if (onLoginSuccess) {
        onLoginSuccess(data);
      }

      localStorage.setItem("user", JSON.stringify(data)); // save user session
      window.dispatchEvent(new Event("userUpdated"));

      // Redirect based on role
      if (data.role === "Admin") navigate("/admin");
      else navigate("/products");
    } catch (err) {
      console.error(err);
      setErrors("Server error. Is backend running?");
    }
  };

  // 👉 Open forgot password panel
  const openForgot = () => {
    setShowForgot(true);
    setFpStep(1);
    setFpMessage("");
    setFpError("");
    setFpForm({
      email: form.email || "",
      code: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  };

  const closeForgot = () => {
    setShowForgot(false);
    setFpStep(1);
    setFpMessage("");
    setFpError("");
    setFpForm({
      email: "",
      code: "",
      newPassword: "",
      confirmNewPassword: "",
    });
  };

  const handleForgotChange = (e) => {
    const { name, value } = e.target;
    setFpForm((prev) => ({ ...prev, [name]: value }));
  };

  // 🔁 Step 1 – request reset code
  const handleForgotRequest = async () => {
    setFpError("");
    setFpMessage("");

    if (!fpForm.email) {
      setFpError("Please enter your email.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/users/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpForm.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFpError(data.error || "Failed to send reset code.");
        return;
      }

      setFpMessage("Reset code sent to your email.");
      setFpStep(2);
    } catch (err) {
      console.error(err);
      setFpError("Server error while sending reset code.");
    } finally {
      setLoading(false);
    }
  };

  // 🔁 Step 2 – verify code + set new password
  const handleResetPassword = async () => {
    setFpError("");
    setFpMessage("");

    const { email, code, newPassword, confirmNewPassword } = fpForm;

    if (!email || !code || !newPassword || !confirmNewPassword) {
      setFpError("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setFpError("New passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/users/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFpError(data.error || "Failed to reset password.");
        return;
      }

      // ✅ Success: keep panel open, show message, and prefill login email
      setFpMessage("Password reset successful. You can now log in.");
      setFpError("");
      setForm((prev) => ({ ...prev, email }));

      // Clear password fields inside the panel
      setFpForm((prev) => ({
        ...prev,
        code: "",
        newPassword: "",
        confirmNewPassword: "",
      }));
      setFpStep(1);
      // User can now close the panel manually with the ✕ button
    } catch (err) {
      console.error(err);
      setFpError("Server error while resetting password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={onBack}>Back</button>
      <h2>Login</h2>

      {errors && <p style={{ color: "red", fontSize: 12 }}>{errors}</p>}

      <input
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
      />

      <button style={styles.button} onClick={handleLogin}>
        Login
      </button>

      {/* Forgot password link */}
      <button
        type="button"
        onClick={openForgot}
        style={{
          marginTop: 8,
          border: "none",
          background: "none",
          color: "#007bff",
          cursor: "pointer",
          textDecoration: "underline",
          fontSize: 12,
          alignSelf: "flex-start",
        }}
      >
        Forgot password?
      </button>

      {/* Forgot password panel */}
      {showForgot && (
        <div style={styles.forgotBox}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>Reset Password</strong>
            <button
              onClick={closeForgot}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              ✕
            </button>
          </div>

          {fpMessage && (
            <p style={{ color: "green", fontSize: 12, marginTop: 8 }}>
              {fpMessage}
            </p>
          )}
          {fpError && (
            <p style={{ color: "red", fontSize: 12, marginTop: 8 }}>
              {fpError}
            </p>
          )}

          {/* Step 1: request code */}
          {fpStep === 1 && (
            <>
              <p style={{ fontSize: 12, marginTop: 8 }}>
                Enter your email and we&apos;ll send you a 6-digit code.
              </p>
              <input
                name="email"
                placeholder="Email"
                value={fpForm.email}
                onChange={handleForgotChange}
                style={{ marginTop: 8 }}
              />
              <button
                type="button"
                onClick={handleForgotRequest}
                style={styles.smallButton}
                disabled={loading}
              >
                {loading ? "Sending..." : "Send code"}
              </button>
            </>
          )}

          {/* Step 2: verify code + new password */}
          {fpStep === 2 && (
            <>
              <p style={{ fontSize: 12, marginTop: 8 }}>
                We&apos;ve sent a 6-digit code to your email. Enter it below
                with your new password.
              </p>
              <input
                name="code"
                placeholder="6-digit code"
                value={fpForm.code}
                onChange={handleForgotChange}
                style={{ marginTop: 8 }}
              />
              <input
                type="password"
                name="newPassword"
                placeholder="New password"
                value={fpForm.newPassword}
                onChange={handleForgotChange}
                style={{ marginTop: 8 }}
              />
              <input
                type="password"
                name="confirmNewPassword"
                placeholder="Confirm new password"
                value={fpForm.confirmNewPassword}
                onChange={handleForgotChange}
                style={{ marginTop: 8 }}
              />
              <p style={{ fontSize: 10, color: "#555", marginTop: 4 }}>
                Password must be at least 8 characters, with uppercase,
                lowercase, number, and special character, and no spaces.
              </p>
              <button
                type="button"
                onClick={handleResetPassword}
                style={styles.smallButton}
                disabled={loading}
              >
                {loading ? "Saving..." : "Reset password"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    maxWidth: 400,
    margin: "50px auto",
    gap: 10,
  },
  button: { padding: "10px 20px", marginTop: 10, cursor: "pointer" },
  smallButton: {
    padding: "8px 16px",
    marginTop: 10,
    cursor: "pointer",
    fontSize: 12,
  },
  forgotBox: {
    marginTop: 20,
    padding: 12,
    border: "1px solid #ccc",
    borderRadius: 4,
    backgroundColor: "#f9f9f9",
    fontSize: 13,
  },
};
