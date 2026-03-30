# 📘 Book Exchange Portal - ADBU

## 📌 Project Description

The Book Exchange Portal is a full-stack web application designed for Assam Don Bosco University students and faculty to buy, sell, and exchange textbooks.

The platform enables users to register, log in, list books with details and images, browse available listings, and manage their own books through a dashboard.

---

## ✨ Features

* User Registration & Login system
* Dashboard to manage listings
* Add books with image, price, and condition
* Browse books with filtering options
* Sell or exchange functionality
* Responsive UI design

---

## 🛠️ Prerequisites

Make sure you have installed:

* Node.js (v18 or higher)
* MySQL (v8 or higher)
* Git
* Code Editor (e.g., VS Code)

---

## 🚀 Installation Steps

### 1. Clone Repository

```bash
git clone 
cd adbu-book-exchange-portal
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Setup Database

* Start MySQL server
* Run:

```bash
mysql -u root -p < database.sql
```

OR import `database.sql` using MySQL Workbench / phpMyAdmin

---

### 4. Configure Environment Variables

* Copy `.env.example` → `.env`
* Update database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=adbubooks
SESSION_SECRET=your_secret_key
```

---

### 5. Run Application

```bash
npm start
```

---

### 6. Open in Browser

```
http://localhost:3000
```

---

## 🎥 Video Demo

👉 Watch Demo: 

---

## 📂 Project Structure

```
├── public/
├── routes/
├── config/
├── middleware/
├── uploads/
├── database.sql
├── server.js
├── README.md
```

---

## ⚠️ Notes

* Do NOT upload `.env` file (security reasons)
* Ensure MySQL server is running before starting the app

---

## 👨‍💻 Author

Aliusmit Surin
MCA-2 Student
