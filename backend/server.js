const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname, '../')));
app.use(bodyParser.urlencoded({ extended: false }));

// Session setup
app.use(session({
  secret: process.env.SESSION_SECRET || 'shecan_secret_key',
  resave: false,
  saveUninitialized: true
}));

// DB connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shecan',
  port: process.env.DB_PORT || 3306
});

db.connect(err => {
  if (err) {
    console.error('❌ DB connection error:', err);
    return;
  }
  console.log('✅ MySQL connected!');
});

// Home - Login/Signup Page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../signup_login.html'));
});

//  Login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.query(
    'SELECT * FROM users WHERE username = ? AND password = ?',
    [username, password],
    (err, results) => {
      if (err) {
        console.error('❌ Login query error:', err);
        return res.status(500).send('Login failed');
      }
      if (results.length > 0) {
        req.session.username = results[0].username;
        res.redirect('/dashboard');
      } else {
        res.send('Invalid credentials!');
      }
    }
  );
});

//  Signup
app.post('/signup', (req, res) => {
  const { username, password } = req.body;

  // Check if user already exists
  db.query(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, results) => {
      if (err) {
        console.error('❌ Signup check error:', err);
        return res.status(500).send('Signup failed');
      }

      if (results.length > 0) {
        return res.send('Username already taken!');
      }

      // Insert user
      db.query(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [username, password],
        (err, result) => {
          if (err) {
            console.error('❌ Signup insert error:', err);
            return res.status(500).send('Signup failed');
          }

          req.session.username = username;
          res.redirect('/dashboard');
        }
      );
    }
  );
});

//  Dashboard
app.get('/dashboard', (req, res) => {
  if (!req.session.username) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, '../dashboard.html'));
});

//  User info API
app.get('/api/user', (req, res) => {
  if (req.session.username) {
    res.json({ username: req.session.username });
  } else {
    res.status(401).json({ message: 'Not logged in' });
  }
});

//  Donations Count
app.get('/donation-count', (req, res) => {
  const query = 'SELECT SUM(amount) AS total FROM donations';
  db.query(query, (err, results) => {
    if (err) {
      console.error('❌ Error fetching donation total:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
    const total = results[0].total || 0;
    res.json({ count: total });
  });
});

//  Start Server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});

// Leaderboard API
app.get('/leaderboard', (req, res) => {
    const sql = `
        SELECT user_email, SUM(amount) AS total_donation
        FROM donations
        GROUP BY user_email
        ORDER BY total_donation DESC
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.error("Leaderboard query error:", err);
            return res.status(500).json({ error: "Internal server error" });
        }
        res.json(result);
    });
});

