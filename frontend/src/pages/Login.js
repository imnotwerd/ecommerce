import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

export default function Login({ onBack, onLoginSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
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
        alert(data.error || "Login failed");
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
      alert("Server error. Is backend running?");
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={onBack}>Back</button>
      <h2>Login</h2>
      {errors && <p style={{ color: "red", fontSize: 12 }}>{errors}</p>}
      <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
      <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
      <button style={styles.button} onClick={handleLogin}>Login</button>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", maxWidth: 400, margin: "50px auto", gap: 10 },
  button: { padding: "10px 20px", marginTop: 10, cursor: "pointer" },
};
