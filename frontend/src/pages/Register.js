import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "../api";

export default function Register({ onBack, onRegistered }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    // Address parts
    street: "",
    barangay: "",
    city: "",
    province: "",
    postalCode: "",
    country: "Philippines",
    phoneNumber: "",
  });
  const [errors, setErrors] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Frontend validation matching backend password rules + address basics
  const validate = () => {
    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.confirmPassword
    ) {
      return "Name, email, password and confirmation are required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      return "Please enter a valid email address.";
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }

    // Password rules (sync with backend)
    if (form.password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    if (!/[A-Z]/.test(form.password)) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!/[a-z]/.test(form.password)) {
      return "Password must contain at least one lowercase letter.";
    }
    if (!/[0-9]/.test(form.password)) {
      return "Password must contain at least one digit.";
    }
    if (!/[!@#$%^&*(),.?\":{}|<>_\-]/.test(form.password)) {
      return "Password must contain at least one special character.";
    }
    if (/\s/.test(form.password)) {
      return "Password must not contain spaces.";
    }

    // Address: require street, barangay, city, province
    if (!form.street || !form.barangay || !form.city || !form.province) {
      return "Please fill in Street, Barangay, City, and Province for your address.";
    }

    return "";
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) {
      setErrors(validationError);
      return;
    }

    // Build full address string from parts
    const addressParts = [
      form.street.trim(),
      form.barangay ? `Brgy. ${form.barangay.trim()}` : "",
      form.city.trim(),
      form.province.trim(),
      form.postalCode.trim(),
      form.country.trim(),
    ].filter(Boolean); // remove empty

    const fullAddress = addressParts.join(", ");

    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          address: fullAddress,
          phoneNumber: form.phoneNumber,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Registration failed");
        return;
      }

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

      <input
        name="name"
        placeholder="Full Name *"
        value={form.name}
        onChange={handleChange}
      />
      <input
        name="email"
        placeholder="Email *"
        value={form.email}
        onChange={handleChange}
      />
      <input
        type="password"
        name="password"
        placeholder="Password (8+ chars, A–z, number, symbol) *"
        value={form.password}
        onChange={handleChange}
      />
      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password *"
        value={form.confirmPassword}
        onChange={handleChange}
      />

      {/* Address fields */}
      <h4 style={{ marginTop: 15, marginBottom: 5 }}>Shipping Address</h4>
      <input
        name="street"
        placeholder="House No. / Street *"
        value={form.street}
        onChange={handleChange}
      />
      <input
        name="barangay"
        placeholder="Barangay *"
        value={form.barangay}
        onChange={handleChange}
      />
      <input
        name="city"
        placeholder="City / Municipality *"
        value={form.city}
        onChange={handleChange}
      />
      <input
        name="province"
        placeholder="Province *"
        value={form.province}
        onChange={handleChange}
      />
      <input
        name="postalCode"
        placeholder="Postal Code (optional)"
        value={form.postalCode}
        onChange={handleChange}
      />
      <input
        name="country"
        placeholder="Country"
        value={form.country}
        onChange={handleChange}
      />

      <input
        name="phoneNumber"
        placeholder="Phone Number (optional)"
        value={form.phoneNumber}
        onChange={handleChange}
      />

      <button onClick={handleRegister} style={styles.button}>
        Register
      </button>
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
};
