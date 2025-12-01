import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

export default function Register({ onBack }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRegister = async () => {
    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.error || "Registration failed");

      alert("Registration successful! Please login.");
      navigate("/"); // redirect to Home to choose Login
    } catch (err) {
      console.error(err);
      alert("Server error. Is backend running?");
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={onBack}>Back</button>
      <h2>Create Account</h2>
      <input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
      <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
      <input type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
      <button onClick={handleRegister} style={styles.button}>Register</button>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", maxWidth: 400, margin: "50px auto", gap: 10 },
  button: { padding: "10px 20px", marginTop: 10, cursor: "pointer" },
};
