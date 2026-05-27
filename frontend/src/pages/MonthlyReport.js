import React, { useState } from "react";

export default function MonthlyReport() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [subject, setSubject] = useState("");

  const downloadReport = () => {
   if (!month || !year) {
    alert("Select month and year");
    return;
   }

   let url = `http://localhost:5000/monthly-report?month=${month}&year=${year}&subject=${subject}`;

   /*if (subject) {
    url += `&subject=${subject}`;
   }*/

   window.open(url);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e3c72, #2a5298, #4facfe)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      color: "white"
    }}>
      <div style={{
        background: "rgba(255,255,255,0.15)",
        padding: "40px",
        borderRadius: "20px",
        backdropFilter: "blur(15px)",
        textAlign: "center"
      }}>
        <h2>Monthly Report</h2>

        <input
          type="number"
          placeholder="Month (1-12)"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        <input
          type="number"
          placeholder="Year (e.g. 2026)"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        {/* ✅ NEW SUBJECT DROPDOWN */}
         <select
           value={subject}
           onChange={(e) => setSubject(e.target.value)}
           style={{ padding: "10px", margin: "10px" }}
        >
  <option value="">All Subjects</option>
  <option value="FANN">FANN</option>
  <option value="DS">DS</option>
  <option value="CC">CC</option>
  <option value="DWDM">DWDM</option>
</select>
        <br />

        <button onClick={downloadReport} style={{
          padding: "12px 30px",
          background: "#10b981",
          border: "none",
          borderRadius: "10px",
          color: "white",
          cursor: "pointer"
        }}>
          Download Excel
        </button>
      </div>
    </div>
  );
}