import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TimetableSearch() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);

  // ✅ YOUR FULL TIMETABLE (24-hour format)
  const timetable = {
    Monday: [
      { time: "08:30", subject: "DWDM", teacher: "Dr. Sandip Patil" },
      { time: "11:30", subject: "B4-FANNL", teacher: "Ms. Diksha Gupta" },
      { time: "14:00", subject: "FANN", teacher: "Ms. Diksha Gupta" },
      { time: "15:00", subject: "DS", teacher: "Ms. Archana Chitte" },
      { time: "16:00", subject: "B1-FANNL , B2-DSL", teacher: "Ms. Diksha Gupta , Ms. Archana Chitte" }
    ],
    Tuesday: [
      { time: "08:30", subject: "DWDM", teacher: "Dr. Sandip Patil" },
      { time: "10:30", subject: "B2-FANNL & B3-CCL", teacher: "Ms. Diksha Gupta , Prof. S. D. Cheke" },
      { time: "12:30", subject: "DS", teacher: "Ms. Archana Chitte" },
      { time: "14:00", subject: "CC", teacher: "Prof. S. D. Cheke" },
      { time: "16:00", subject: "B4-DSL , B2-CCL", teacher: "Ms. Archana Chitte , Prof. S. D. Cheke" }
    ],
    Wednesday: [
      { time: "08:30", subject: "DWDM", teacher: "Dr. Sandip Patil" },
      { time: "12:30", subject: "FANN", teacher: "Ms. Diksha Gupta" },
      { time: "14:00", subject: "FANN", teacher: "Ms. Diksha Gupta" },
      { time: "15:00", subject: "CC", teacher: "Prof. S. D. Cheke" },
      { time: "16:00", subject: "B4-CCL , B1-DSL , B3-FANNL", teacher: "Prof. S. D. Cheke , Ms. Diksha Gupta , Ms. Archana Chitte" }
    ],
    Thursday: [
      { time: "11:30", subject: "B1-CCL , B3-DSL", teacher: "Prof. S. D. Cheke , Ms. Archana Chitte" },
      { time: "14:00", subject: "PROJECT II", teacher: "All Guides" },
      { time: "16:00", subject: "PROJECT II", teacher: "All Guides" }
    ],
    Friday: [
      { time: "11:30", subject: "CC", teacher: "Prof. S. D. Cheke" },
      { time: "12:30", subject: "DS", teacher: "Ms. Archana Chitte" },
      { time: "14:00", subject: "PROJECT II", teacher: "All Guides" }
    ]
  };

  // Voice Search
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
      setSearchTerm(transcript);
      handleSearchWithQuery(transcript);
    };

    recognition.start();
  };

  // Multi-keyword Search
  const handleSearchWithQuery = (term) => {
    if (!term.trim()) {
      setError("Please enter something to search");
      return;
    }

    setError("");
    const terms = term.toLowerCase().split(" ").filter(t => t !== "");

    const results = [];

    Object.keys(timetable).forEach((day) => {
      timetable[day].forEach((lec) => {
        const fullText = `${day} ${lec.time} ${lec.subject} ${lec.teacher}`.toLowerCase();
        const isMatch = terms.every((t) => fullText.includes(t));

        if (isMatch) {
          results.push(`${day} ${lec.time} - ${lec.subject} (${lec.teacher})`);
        }
      });
    });

    setSearchResults(results.length ? results : ["No match found"]);
  };

  const handleSearch = () => handleSearchWithQuery(searchTerm);

  // Current Lecture Function
  const getCurrentLecture = () => {
    const now = new Date();
    const day = now.toLocaleString("en-US", { weekday: "long" });
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayLectures = timetable[day];
    if (!todayLectures) return "No class today";

    for (let i = 0; i < todayLectures.length; i++) {
      const lec = todayLectures[i];
      const next = todayLectures[i + 1];

      const [h, m] = lec.time.split(":").map(Number);
      const lecStart = h * 60 + m;

      let lecEnd = lecStart + 60;
      if (next) {
        const [nh, nm] = next.time.split(":").map(Number);
        lecEnd = nh * 60 + nm;
      }

      if (currentMinutes >= lecStart && currentMinutes < lecEnd) {
        return `${lec.subject} by ${lec.teacher}`;
      }
    }

    return "No lecture right now";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1e3c72, #2a5298, #4facfe)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial, sans-serif",
        color: "white"
      }}
    >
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
          fontSize: "22px"
        }}
      >
        ←
      </button>

      <div
        style={{
          width: "700px",
          padding: "40px",
          background: "rgba(255,255,255,0.15)",
          borderRadius: "20px",
          backdropFilter: "blur(15px)",
          textAlign: "center"
        }}
      >
        <h1>Smart Timetable Search</h1>
        <p>Government College of Engineering, Jalgaon</p>

        {/* Current Lecture Button */}
        <button
          onClick={() => {
            const result = getCurrentLecture();
            setSearchResults([result]);
          }}
          style={{
            padding: "10px 20px",
            background: "#10b981",
            color: "white",
            border: "none",
            borderRadius: "20px",
            margin: "20px 0",
            cursor: "pointer"
          }}
        >
          Current Lecture
        </button>

        {/* Search Bar with Microphone */}
        <div style={{ marginBottom: "30px", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <input
            placeholder="Search subject, teacher, time or day (e.g. FANN Monday)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            style={{
              padding: "15px 20px",
              width: "70%",
              fontSize: "16px",
              borderRadius: "50px",
              border: "none",
              background: "rgba(255,255,255,0.2)",
              color: "white"
            }}
          />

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
              cursor: "pointer"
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
              cursor: "pointer"
            }}
          >
            Search
          </button>
        </div>

        {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}

        {searchResults.length > 0 && (
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: "12px", padding: "15px" }}>
            <table style={{ width: "100%", color: "white" }}>
              <tbody>
                {searchResults.map((line, index) => (
                  <tr key={index}>
                    <td style={{ padding: "10px" }}>{line}</td>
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