import React from "react";
import "../styles/Home.css"; // Make sure path is correct

function Home() {
  const goBack = () => {
    window.history.back(); // Goes back to previous page (login)
  };

  return (
    <div className="home-container">
      {/* STYLISH BACK ICON — CIRCLE WITH CHEVRON LEFT */}
      <button
        onClick={goBack}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: "30%",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
          transition: "all 0.3s ease"
        }}
        onMouseOver={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.25)"}
        onMouseOut={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)"}
        title="Back"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <h1 className="main-title">AI Attendance System</h1>
      <p>GOVERNMENT COLLEGE OF ENGINEERING, JALGAON</p>

      <div className="button-container">
        <button className="nav-button" onClick={() => window.location.href="/search"}>
          Search Attendance
        </button>

        <button className="nav-button" onClick={() => window.location.href="/camera"}>
          Live Camera Attendance
        </button>

        <button className="nav-button" onClick={() => window.location.href="/monthly"}>
          Monthly Report (Excel)
        </button>

        <button className="nav-button" onClick={() => window.location.href="/timetable"}>
          Check Timetable
        </button>

        <button className="nav-button" onClick={() => window.location.href="/register"}>
          Register New Student
        </button>
      </div>
    </div>
  );
}

export default Home;