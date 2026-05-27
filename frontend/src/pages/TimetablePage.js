import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TimetablePage() {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState("/timetable.jpg"); // Default image

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div style={{ 
      padding: "40px", 
      fontFamily: "Arial, sans-serif", 
      textAlign: "center",
      background: "#2563eb", 
      minHeight: "100vh", 
      color: "white" 
    }}>
      
      {/* Same Back Icon as Home Page */}
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(10px)",
          border: "none",
          borderRadius: "50%",
          width: "56px",
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 8px 25px rgba(0,0,0,0.3)"
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <h1 style={{ marginBottom: "10px" }}>Timetable</h1>
      <p style={{ marginBottom: "30px" }}>Government College of Engineering, Jalgaon</p>

      {/* Upload Button */}
      <div style={{ marginBottom: "30px" }}>
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleImageUpload}
          style={{ marginBottom: "10px" }}
        />
      </div>

      {/* Display Timetable Photo */}
      <div style={{ margin: "0 auto", maxWidth: "900px" }}>
        <img 
          src={selectedImage} 
          alt="Timetable" 
          style={{ 
            width: "100%", 
            borderRadius: "15px", 
            boxShadow: "0 15px 40px rgba(0,0,0,0.3)" 
          }} 
        />
      </div>

      <p style={{ color: "#94a3b8", marginTop: "20px" }}>
        Upload your timetable photo or use the default one.
      </p>
    </div>
  );
}