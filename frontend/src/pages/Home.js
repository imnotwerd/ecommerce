// src/pages/Home.js
import { useState } from "react";
import Register from "./Register";
import Login from "./Login";

export default function Home() {
  const [mode, setMode] = useState("choice"); // choice | register | login

  if (mode === "register") return <Register onBack={() => setMode("choice")} />;
  if (mode === "login") return <Login onBack={() => setMode("choice")} />;

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Welcome to My E-Commerce</h1>
      <p>Please register or login to continue</p>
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
