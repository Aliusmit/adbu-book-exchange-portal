const express = require("express")
const router = express.Router()
const db = require("../config/db")
const bcrypt = require("bcrypt")

// Register API
router.post("/register", async(req, res) => {
  try {
    const { name, email, phone, password, universityId, university } = req.body
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" })
    }

    // Password strength validation
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" })
    }

    // Check if email already exists
    db.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          console.error(err)
          return res.status(500).json({ message: "Server error" })
        }
        
        if (results.length > 0) {
          return res.status(400).json({ message: "Email already registered" })
        }
        
        const hashed = await bcrypt.hash(password, 10)

        // Insert with all new fields
        db.query(
          "INSERT INTO users(name, email, phone, password, university, university_id, is_verified) VALUES(?, ?, ?, ?, ?, ?, ?)",
          [name, email, phone || '', hashed, university || 'Assam Don Bosco University', universityId || '', true],
          (err, result) => {
            if (err) {
              console.error(err)
              return res.status(500).json({ message: "Error registering user" })
            }
            res.json({ success: true, message: "Registration successful", redirect: "/login" })
          }
        )
      }
    )
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error" })
  }
})

// Login API
router.post("/login", (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" })
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ message: "Server error" })
      }

      if (result.length === 0) {
        return res.status(401).json({ message: "User not found" })
      }

      const user = result[0]

      const match = await bcrypt.compare(password, user.password)

      if (match) {
        req.session.user = user
        return res.json({ 
          success: true, 
          redirect: "/dashboard", 
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            university: user.university,
            university_id: user.university_id
          }
        })
      } else {
        return res.status(401).json({ message: "Wrong password" })
      }
    }
  )
})

// Logout
router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session destroy error:", err)
    }
    // Clear client-side session storage
    res.clearCookie('connect.sid')
    res.json({ success: true, redirect: "/index.html" })
  })
})

// Session check - returns current user info
router.get("/session", (req, res) => {
  if (req.session && req.session.user) {
    const user = req.session.user
    res.json({
      isLoggedIn: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        university: user.university,
        university_id: user.university_id,
        phone: user.phone
      }
    })
  } else {
    res.json({ isLoggedIn: false })
  }
})

module.exports = router

