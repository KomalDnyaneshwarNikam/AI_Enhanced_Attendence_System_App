const mysql = require("mysql2");
const bcrypt = require("bcryptjs");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "komal",
    database: "attendance_system"
});

const username = "admin";
const password = "12345";

bcrypt.hash(password, 10, (err, hash) => {
    if (err) throw err;

    const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.query(sql, [username, hash], (err) => {
        if (err) throw err;
        console.log("User Created Successfully!");
        process.exit();
    });
});
