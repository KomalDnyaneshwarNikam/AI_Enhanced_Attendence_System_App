import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <div style={{ padding: 30 }}>
      <h1>AI Attendance System</h1>

      <Link to="/search"><button>Search Attendance</button></Link>
      <br /><br />

      <Link to="/camera"><button>Live Camera Attendance</button></Link>
      <br /><br />

      <Link to="/monthly"><button>Monthly Report (Excel)</button></Link>
      <br /><br />

      <Link to="/timetable"><button>Check Timetable</button></Link>
      <br /><br />

      <div className="dashboard-actions">
      <button onClick={() => window.location.href="/register"} className="dashboard-btn">
    Register New Student
  </button>
</div>

    </div>
  );
}
