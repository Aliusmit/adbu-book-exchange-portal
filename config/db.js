const mysql = require("mysql2")

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "adbubooks",
  connectTimeout: 10000
})

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL Connection Error:", err.message)
    console.error("Please make sure:")
    console.error("  1. MySQL server is running")
    console.error("  2. Database 'adbu_books' exists (run database.sql)")
    console.error("  3. Username and password are correct")
    return
  }
  console.log("✅ MySQL Connected successfully!")
})

db.on("error", (err) => {
  console.error("MySQL Error:", err.message)
  if (err.code === "PROTOCOL_CONNECTION_LOST") {
    console.error("Database connection was lost. Attempting to reconnect...")
  }
})

module.exports = db
