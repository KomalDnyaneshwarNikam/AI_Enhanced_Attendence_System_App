const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const fileUpload = require("express-fileupload");

const app = express();
app.use(fileUpload());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(express.static("public"));

// Serve known_faces folder
app.use("/known_faces", express.static(path.join(__dirname, "ai_model", "known_faces")));

// MySQL Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "komal",
    database: "attendance_system"
});

db.connect((err) => {
    if (err) throw err;
    console.log("MySQL Connected");
});

// ✅ Start Server
app.listen(5000, "0.0.0.0", () => {
  console.log("Backend running on port 5000");
});

// LOGIN API
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username = ?";
    db.query(sql, [username], async (err, result) => {
        if (err || result.length === 0) return res.json({ success: false, message: "Invalid login" });
        const user = result[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.json({ success: false, message: "Wrong password" });
        const token = jwt.sign({ id: user.id }, "secret123", { expiresIn: "1d" });
        res.json({ success: true, token });
    });
});

// REGISTER STUDENT
app.post("/register-student", (req, res) => {
    if (!req.files || !req.files.photo) {
        return res.json({ success: false, message: "No photo uploaded" });
    }

    const { name } = req.body;
    const photo = req.files.photo;

    const folder = path.join(__dirname, "ai_model", "known_faces");
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

    const fileName = `${name.trim().replace(/\s+/g, '')}.jpg`;
    const filePath = path.join(folder, fileName);

    photo.mv(filePath, (err) => {
        if (err) {
            console.error(err);
            return res.json({ success: false, message: "Save failed" });
        }
        res.json({ success: true, message: `${name} registered successfully!` });
    });
});

// SEND REGISTERED STUDENTS
app.get("/api/known-faces", (req, res) => {
    const folder = path.join(__dirname, "ai_model", "known_faces");
    fs.readdir(folder, (err, files) => {
        if (err) return res.json({ students: [] });
        const images = files.filter(f => /\.(jpg|jpeg|png)$/i.test(f));
        console.log("Sending photos to camera:", images);
        res.json({ students: images });
    });
});

// ✅ FIXED: MARK ATTENDANCE WITH SUBJECT
app.post("/ai/mark-attendance", (req, res) => {
    const { students = [], subject = "Auto Detected" } = req.body;

    if (students.length === 0) {
        return res.json({ success: true, message: "No known students detected" });
    }

    // ✅ Remove duplicates from array
    const uniqueStudents = [...new Set(students)];

    const now = new Date();
    const date = now.toISOString().split("T")[0];
    const time = now.toTimeString().split(" ")[0];

    let insertedCount = 0;

    // 🔁 Process each student one by one
    uniqueStudents.forEach((name) => {

        const checkSql = `
            SELECT * FROM attendance 
            WHERE student_name = ? AND subject = ? AND date = ?
        `;

        db.query(checkSql, [name, subject, date], (err, result) => {
            if (err) {
                console.log("Check error:", err);
                return;
            }

            // ❌ Skip if already exists
            if (result.length > 0) {
                console.log(`${name} already marked`);
                return;
            }

            // ✅ Insert if not exists
            const insertSql = `
                INSERT INTO attendance (student_name, subject, date, time)
                VALUES (?, ?, ?, ?)
            `;

            db.query(insertSql, [name, subject, date, time], (err2) => {
                if (err2) {
                    console.log("Insert error:", err2);
                } else {
                    insertedCount++;
                }
            });
        });
    });

    res.json({
        success: true,
        message: "Attendance processed (duplicates removed)"
    });
});

// ✅ IMPROVED SEARCH
app.get("/search-attendance", (req, res) => {
    const q = req.query.q?.trim() || "";
    if (!q) return res.json([]);

    const sql = `
        SELECT student_name, 
               subject, 
               DATE_FORMAT(date, '%d-%m-%Y') as date, 
               time 
        FROM attendance 
        WHERE student_name LIKE ? 
           OR subject LIKE ? 
           OR date LIKE ?
        ORDER BY date DESC, time DESC
    `;

    const term = `%${q}%`;
    db.query(sql, [term, term, term], (err, results) => {
        if (err) {
            console.log("Search error:", err);
            return res.json([]);
        }
        res.json(results);
    });
});

// TODAY'S ATTENDANCE
app.get("/today-attendance", (req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const sql = `SELECT student_name, subject, TIME_FORMAT(time, '%H:%i:%s') as time 
                 FROM attendance WHERE date = ? ORDER BY time DESC`;
    db.query(sql, [today], (err, results) => {
        if (err) return res.json([]);
        res.json(results);
    });
});

// TIMETABLE
app.get("/api/timetable", (req, res) => {
    res.json({ success: true, imageUrl: "/timetable.jpg" });
});

// 📊 MONTHLY REPORT (EXCEL DOWNLOAD)
const ExcelJS = require("exceljs");

app.get("/monthly-report", (req, res) => {
    const { month, year, subject } = req.query;

    if (!month || !year) {
        return res.status(400).json({ message: "Month and Year required" });
    }

    const sql = `
        SELECT student_name, subject, date, time
        FROM attendance
        WHERE MONTH(date) = ? AND YEAR(date) = ?  " AND subject = ?"
        ORDER BY date ASC
    `;

    db.query(sql, [month, year, subject], async (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "DB error" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "No data found" });
        }

        // Create Excel
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Monthly Report");

        sheet.columns = [
            { header: "Student Name", key: "student_name", width: 25 },
            { header: "Subject", key: "subject", width: 20 },
            { header: "Date", key: "date", width: 15 },
            { header: "Time", key: "time", width: 15 }
        ];

        results.forEach(row => {
            sheet.addRow(row);
        });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            `attachment; filename=attendance_${month}_${year}.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();
    });
});

// Start server
/*app.listen(5000, () => {
    console.log("Backend running on http://localhost:5000");
});*/