const express = require("express")
const session = require("express-session")
const path = require("path")

const authRoutes = require("./routes/auth")
const bookRoutes = require("./routes/books")

const app = express()

app.use(express.json())
app.use(express.urlencoded({extended:true}))

app.use(session({
  secret:"booksecret",
  resave:false,
  saveUninitialized:false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}))

// Serve static files from public directory
app.use("/uploads",express.static("uploads"))
app.use(express.static("public"))

// Session check endpoint - returns current session status with more user info
app.get("/api/session", (req, res) => {
  if (req.session.user) {
    res.json({ 
      isLoggedIn: true, 
      user: { 
        id: req.session.user.id, 
        name: req.session.user.name, 
        email: req.session.user.email,
        university: req.session.user.university || 'Assam Don Bosco University',
        university_id: req.session.user.university_id || '',
        phone: req.session.user.phone || ''
      }
    })
  } else {
    res.json({ isLoggedIn: false })
  }
})

// Serve HTML pages directly (public pages - no auth required)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"))
})

app.get("/login", (req, res) => {
  // If already logged in, redirect to dashboard
  if (req.session.user) {
    return res.redirect("/dashboard")
  }
  res.sendFile(path.join(__dirname, "public", "login.html"))
})

app.get("/login.html", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard")
  }
  res.sendFile(path.join(__dirname, "public", "login.html"))
})

app.get("/register", (req, res) => {
  // If already logged in, redirect to dashboard
  if (req.session.user) {
    return res.redirect("/dashboard")
  }
  res.sendFile(path.join(__dirname, "public", "register.html"))
})

app.get("/register.html", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard")
  }
  res.sendFile(path.join(__dirname, "public", "register.html"))
})

// Protected routes - check authentication BEFORE serving static files
app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login")
  }
  res.sendFile(path.join(__dirname, "public", "dashboard.html"))
})

app.get("/dashboard.html", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login")
  }
  res.sendFile(path.join(__dirname, "public", "dashboard.html"))
})

app.get("/addBook", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login")
  }
  res.sendFile(path.join(__dirname, "public", "addBook.html"))
})

app.get("/addBook.html", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login")
  }
  res.sendFile(path.join(__dirname, "public", "addBook.html"))
})

// API routes
app.use("/api/auth", authRoutes)
app.use("/api", bookRoutes)

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000")
})

