import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import CameraAttendance from "./pages/CameraAttendance";
import SearchAttendance from "./pages/SearchAttendance";
import MonthlyReport from "./pages/MonthlyReport";
import TimetableSearch from "./pages/TimetableSearch";
import RegisterStudent from "./pages/RegisterStudent";
import TimetablePage from "./pages/TimetablePage";

function App() {
  const isLoggedIn = localStorage.getItem("token");

  return (
    <Router>
      <Routes>

        {/* Default: Always go to Login first */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Login Page */}
        <Route path="/login" element={<Login />} />

        {/* Protected Pages */}
        <Route
          path="/home"
          element={isLoggedIn ? <Home /> : <Navigate to="/login" />}
        />

        <Route
          path="/dashboard"
          element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />}
        />

        <Route
          path="/camera"
          element={isLoggedIn ? <CameraAttendance /> : <Navigate to="/login" />}
        />

        <Route
          path="/search"
          element={isLoggedIn ? <SearchAttendance /> : <Navigate to="/login" />}
        />

        <Route
          path="/monthly"
          element={isLoggedIn ? <MonthlyReport /> : <Navigate to="/login" />}
        />

        <Route
          path="/timetable"
          element={isLoggedIn ? <TimetableSearch /> : <Navigate to="/login" />}
        />

        <Route path="/register" element={<RegisterStudent />} />
        
         <Route
           path="/timetable"
           element={isLoggedIn ? <TimetablePage /> : <Navigate to="/login" />}
/>

      </Routes>
    </Router>
  );
}

export default App;
