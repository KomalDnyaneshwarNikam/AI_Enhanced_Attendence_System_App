import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function SearchAttendance() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isListening, setIsListening] = useState(false);

  // Voice Search Function
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Voice search is not supported in your browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      handleSearchWithQuery(transcript);   // Auto search
    };

    recognition.start();
  };

  const handleSearchWithQuery = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setMessage("");

    try {
      /*const response = await fetch(
        `http://localhost:5000/search-attendance?q=${encodeURIComponent(searchQuery)}`
      );*/
      const response = await api.get(`/search-attendance?q=${searchQuery}`);
      const data = response.data;
      /*const data = await response.json();*/

      

      if (data.length === 0) {
        setMessage("No attendance found");
        setResults([]);
      } else {
        setResults(data);
        setMessage("");
      }
    } catch (err) {
      setMessage("Server error or no connection");
    }
    setLoading(false);
  };

  const handleSearch = () => handleSearchWithQuery(query);

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e3c72, #2a5298, #4facfe)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Arial, sans-serif",
      color: "white",
    }}>
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "rgba(255,255,255,0.15)",
          border: "none",
          borderRadius: "50%",
          width: "56px",
          height: "56px",
          cursor: "pointer",
          color: "white",
          fontSize: "22px",
        }}
      >
        ←
      </button>

      <div style={{
        width: "650px",
        padding: "40px",
        background: "rgba(255,255,255,0.15)",
        borderRadius: "20px",
        backdropFilter: "blur(15px)",
        boxShadow: "0 15px 35px rgba(0,0,0,0.3)",
        textAlign: "center",
      }}>
        <h1 style={{ marginBottom: "20px" }}>Search Attendance</h1>

        <div style={{ marginBottom: "25px", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Search by name or subject (e.g. komal, dbms)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            style={{
              padding: "15px 20px",
              width: "70%",
              fontSize: "16px",
              borderRadius: "30px",
              border: "none",
              background: "rgba(255,255,255,0.2)",
              color: "white",
              outline: "none",
            }}
          />

          {/* Microphone Button */}
          <button
            onClick={startVoiceSearch}
            style={{
              padding: "15px",
              marginLeft: "10px",
              background: isListening ? "#ff4444" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: "55px",
              height: "55px",
              fontSize: "24px",
              cursor: "pointer",
            }}
          >
            🎤
          </button>

          <button
            onClick={handleSearch}
            style={{
              padding: "12px 25px",
              marginLeft: "10px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "30px",
              cursor: "pointer",
            }}
          >
            Search
          </button>
        </div>

        {loading && <p>Loading...</p>}
        {message && <p style={{ color: message.includes("No") ? "#ff6b6b" : "#60a5fa" }}>{message}</p>}

        {results.length > 0 && (
          <div style={{ marginTop: "20px", background: "rgba(255,255,255,0.15)", borderRadius: "12px", padding: "15px" }}>
            <table style={{ width: "100%", color: "white" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.3)" }}>
                  <th style={{ padding: "10px" }}>Name</th>
                  <th style={{ padding: "10px" }}>Subject</th>
                  <th style={{ padding: "10px" }}>Date</th>
                  <th style={{ padding: "10px" }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row, index) => (
                  <tr key={index}>
                    <td style={{ padding: "10px" }}>{row.student_name}</td>
                    <td style={{ padding: "10px" }}>{row.subject || "Auto"}</td>
                    <td style={{ padding: "10px" }}>{row.date}</td>
                    <td style={{ padding: "10px" }}>{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}