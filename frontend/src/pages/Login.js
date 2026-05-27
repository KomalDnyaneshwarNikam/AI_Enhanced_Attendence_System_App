import React, { useState } from "react";
import { api } from "../api";
import "../styles/login.css";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showForgot, setShowForgot] = useState(false); // New state for forgot section

  const handleLogin = async () => {
    try {
      const response = await api.post("/login", { username, password });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        navigate("/home");
      } else {
        setError("Invalid username or password");
      }
    } catch (err) {
      setError("Server error");
    }
  };

  // If user clicks "Forgot", show the info screen
  if (showForgot) {
    return (
      <div className="login-page">
        <div className="login-box">
          <h2>Forgot Credentials?</h2>
          <p style={{ fontSize: "16px", margin: "20px 0", lineHeight: "1.6" }}>
            Please contact your system administrator or teacher to reset your username or password.
          </p>
          <p style={{ fontSize: "14px", color: "#aaa", marginBottom: "30px" }}>
            Email: admin@gcoej.ac.in<br />
            Phone: +91-XXXXX-XXXXX
          </p>
          <button 
            className="login-btn" 
            onClick={() => setShowForgot(false)}
            style={{ background: "#60a5fa" }}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  // Normal login screen
  return (
    <div className="login-page">
      <div className="login-box">
        <h2>Login</h2>

        <input
          type="text"
          className="login-input"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          className="login-input"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="login-btn" onClick={handleLogin}>
          Login
        </button>

        {/* Forgot link */}
        <p style={{ marginTop: "20px", fontSize: "16px" }}>
          <span
            onClick={() => setShowForgot(true)}
            style={{
              color: "lightblue",
              textDecoration: "underline",
              cursor: "pointer"
            }}
          >
            Forgot username or password?
          </span>
        </p>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

export default Login;