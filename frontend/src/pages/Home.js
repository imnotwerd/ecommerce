// src/pages/Home.js
import { useState } from "react";
import Register from "./Register";
import Login from "./Login";

// Simple homepage that lets the user choose between Register and Login
// and shows your store title prominently.
export default function Home({ onLoginSuccess }) {
  const [mode, setMode] = useState("choice"); // choice | register | login

  if (mode === "register") {
    return (
      <Register
        onBack={() => setMode("choice")}
        onRegistered={() => setMode("login")}
      />
    );
  }

  if (mode === "login") {
    return <Login onBack={() => setMode("choice")} onLoginSuccess={onLoginSuccess} />;
  }

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "10px" }}>My Store</h1>
      <p style={{ fontSize: "1rem", color: "#555" }}>
        Welcome to My Store – please register or login to start shopping.
      </p>
      <div style={{ marginTop: "20px" }}>
        <button onClick={() => setMode("register")} style={buttonStyle}>
          Register
        </button>
        <button onClick={() => setMode("login")} style={buttonStyle}>
          Login
        </button>
      </div>
    </div>
  );
}

const buttonStyle = {
  padding: "10px 20px",
  margin: "0 10px",
  cursor: "pointer",
};
