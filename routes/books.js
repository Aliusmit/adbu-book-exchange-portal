const express = require("express")
const router = express.Router()
const multer = require("multer")
const db = require("../config/db")
const auth = require("../middleware/authMiddleware")

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname)
  }
})

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/
  const extname = allowedTypes.test(file.originalname.toLowerCase())
  const mimetype = allowedTypes.test(file.mimetype)

  if (extname && mimetype) {
    return cb(null, true)
  } else {
    cb(new Error("Only image files are allowed! (jpeg, jpg, png, gif, webp)"), false)
  }
}

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
})

router.post("/books", auth, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: "File too large. Maximum size is 5MB" })
      }
      return res.status(400).json({ error: err.message || "Invalid file type" })
    }

    const { title, author, isbn, subject, condition, listingType, price, description } = req.body

    if (!title || !author || !subject || !condition) {
      return res.status(400).json({ error: "Title, author, subject, and condition are required" })
    }

    const type = listingType || req.body.type || 'sell';

    if ((type === 'sell' || type === 'both') && !price) {
      return res.status(400).json({ error: "Price is required for items for sale" })
    }

    const image = req.file ? req.file.filename : null

    db.query(
      "INSERT INTO books(title, author, isbn, subject, `condition`, price, description, image, user_id, type, status) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')",
      [title, author, isbn || null, subject, condition, price || 0, description || '', image || null, req.session.user.id, type],
      (err, result) => {
        if (err) {
          console.error(err)
          return res.status(500).json({ error: "Error adding book" })
        }
        res.json({ message: "Book added successfully", id: result.insertId })
      }
    )
  })
})

router.get("/books", (req, res) => {
  const sql = `
    SELECT b.*, u.email as user_email, u.name as user_name, u.university as user_university
    FROM books b 
    LEFT JOIN users u ON b.user_id = u.id
    WHERE b.status = 'available'
    ORDER BY b.id DESC
  `
  db.query(sql, (err, result) => {
    if (err) {
      console.error(err)
      return res.status(500).json({ error: "Error fetching books" })
    }
    const books = result.map(book => ({
      id: book.id,
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      subject: book.subject,
      condition: book.condition,
      price: book.price,
      listing_type: book.type,
      description: book.description,
      image_url: book.image ? `/uploads/${book.image}` : null,
      seller_id: book.user_id,
      seller_name: book.user_name,
      seller_university: book.user_university,
      seller_email: book.user_email,
      seller_phone: book.phone,
      status: book.status,
      views: book.views || 0,
      listed_date: book.created_at
    }))
    res.json(books)
  })
})

router.get("/books/my-books", auth, (req, res) => {
  db.query(
    "SELECT * FROM books WHERE user_id = ? ORDER BY id DESC",
    [req.session.user.id],
    (err, result) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Error fetching books" })
      }
      const books = result.map(book => ({
        id: book.id,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        subject: book.subject,
        condition: book.condition,
        price: book.price,
        listing_type: book.type,
        description: book.description,
        image_url: book.image ? `/uploads/${book.image}` : null,
        seller_id: book.user_id,
        status: book.status,
        views: book.views || 0,
        listed_date: book.created_at
      }))
      res.json(books)
    }
  )
})

router.delete("/books/:id", auth, (req, res) => {
  const bookId = req.params.id
  const userId = req.session.user.id

  db.query(
    "SELECT user_id FROM books WHERE id = ?",
    [bookId],
    (err, result) => {
      if (err) {
        console.error(err)
        return res.status(500).json({ error: "Error deleting book" })
      }

      if (result.length === 0) {
        return res.status(404).json({ error: "Book not found" })
      }

      if (result[0].user_id !== userId) {
        return res.status(403).json({ error: "You can only delete your own books" })
      }

      db.query(
        "DELETE FROM books WHERE id = ?",
        [bookId],
        (err) => {
          if (err) {
            console.error(err)
            return res.status(500).json({ error: "Error deleting book" })
          }
          res.json({ message: "Book deleted successfully" })
        }
      )
    }
  )
})

module.exports = router