import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">

      <button className="back-btn" onClick={() => navigate(-1)}>
        ←
      </button>

      <h1 className="main-title">AI Attendance System</h1>

      <p className="subtitle">
        GOVERNMENT COLLEGE OF ENGINEERING, JALGAON
      </p>

      <div className="button-container">

        <button className="nav-button" onClick={() => navigate("/search")}>
          Search Attendance
        </button>

        <button className="nav-button" onClick={() => navigate("/camera")}>
          Live Camera Attendance
        </button>

        <button className="nav-button" onClick={() => navigate("/monthly")}>
          Monthly Report (Excel)
        </button>

        <button className="nav-button" onClick={() => navigate("/timetable")}>
          Check Timetable
        </button>

        <button className="nav-button" onClick={() => navigate("/register")}>
          Register New Student
        </button>

      </div>
    </div>
  );
}

export default Home;