import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

export default function Register({ onBack, onRegistered }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    phoneNumber: "",
  });
  const [errors, setErrors] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.name || !form.email || !form.password) {
      return "Name, email, and password are required.";
    }
    if (form.password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      return "Please enter a valid email address.";
    }
    return "";
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) {
      setErrors(validationError);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.error || "Registration failed");

      alert("Registration successful! Please login.");
      if (onRegistered) {
        onRegistered();
      } else {
        navigate("/"); // fallback redirect
      }
    } catch (err) {
      console.error(err);
      alert("Server error. Is backend running?");
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={onBack}>Back</button>
      <h2>Create Account</h2>
      {errors && <p style={{ color: "red", fontSize: 12 }}>{errors}</p>}
      <input name="name" placeholder="Name *" value={form.name} onChange={handleChange} />
      <input name="email" placeholder="Email *" value={form.email} onChange={handleChange} />
      <input
        type="password"
        name="password"
        placeholder="Password (min 6 chars) *"
        value={form.password}
        onChange={handleChange}
      />
      <input
        name="address"
        placeholder="Address (optional)"
        value={form.address}
        onChange={handleChange}
      />
      <input
        name="phoneNumber"
        placeholder="Phone Number (optional)"
        value={form.phoneNumber}
        onChange={handleChange}
      />
      <button onClick={handleRegister} style={styles.button}>Register</button>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", maxWidth: 400, margin: "50px auto", gap: 10 },
  button: { padding: "10px 20px", marginTop: 10, cursor: "pointer" },
};
