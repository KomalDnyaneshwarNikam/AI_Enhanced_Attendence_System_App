import React, { useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

export default function RegisterStudent() {
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !rollNo || !file) {
      setMessage("All fields are required");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("rollNo", rollNo);
    formData.append("photo", file);

    try {
      const res = await api.post("/register-student", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMessage(res.data.message);
      if (res.data.success) {
        setTimeout(() => navigate("/home"), 2000);
      }
    } catch (err) {
      setMessage("Registration failed");
    }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <h2>Register New Student</h2>

        <form onSubmit={handleRegister}>
          <input
            type="text"
            className="login-input"
            placeholder="Student Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="text"
            className="login-input"
            placeholder="Roll Number"
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            className="login-input"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ padding: "10px" }}
          />

          <button type="submit" className="login-btn">
            Register Student
          </button>
        </form>

        <p style={{ color: message.includes("failed") ? "red" : "lightgreen", marginTop: "20px" }}>
          {message}
        </p>

        <button 
          onClick={() => navigate("/home")} 
          style={{ marginTop: "10px", background: "gray" }} 
          className="login-btn"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
} 