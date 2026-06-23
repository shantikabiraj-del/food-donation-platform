const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();

app.use(express.static('public'));
app.use(bodyParser.json());

app.use(session({
    secret: process.env.SESSION_SECRET || "foodsecret",
    resave: false,
    saveUninitialized: true
}));

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "food_donation_db"
});

// Register
app.post('/api/register', async (req, res) => {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password || !role) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        const hash = await bcrypt.hash(password, 10);

        db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, hash, role],
            (err) => {
                if (err) {
                    return res.status(500).json({ error: "Email already exists" });
                }

                res.json({ message: "Registered successfully" });
            }
        );
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

// Login
// Login
app.post('/api/login', (req, res) => {
    const { email, password, role } = req.body;

    console.log("Login Data:", email, password, role);

    // Permanent Admin Login
    if (
        email.trim() === "admin@foodshare.com" &&
        password.trim() === "shanti@098" &&
        role.trim() === "admin"
    ) {
        req.session.userId = 0;
        req.session.role = "admin";

        return res.json({
            username: "Administrator",
            role: "admin"
        });
    }

    db.query(
        'SELECT * FROM users WHERE email = ? AND role = ?',
        [email, role],
        async (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (results.length === 0) {
                return res.status(401).json({ error: "User not found" });
            }

            const match = await bcrypt.compare(password, results[0].password);

            if (!match) {
                return res.status(401).json({ error: "Wrong password" });
            }

            req.session.userId = results[0].id;
            req.session.role = results[0].role;

            res.json({
                username: results[0].username,
                role: results[0].role
            });
        }
    );
});

// Post Donation
app.post('/api/donations', (req, res) => {
    const {
        food_item,
        quantity,
        food_type,
        expiry_date,
        contact,
        pickup_time,
        address
    } = req.body;

    if (!req.session.userId) {
        return res.status(401).json({ error: "Please login first" });
    }

    db.query(
        `INSERT INTO donations 
        (donor_id, food_item, quantity, food_type, expiry_date, contact, pickup_time, address)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            req.session.userId,
            food_item,
            quantity,
            food_type,
            expiry_date,
            contact,
            pickup_time,
            address
        ],
        (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Donation posted" });
        }
    );
});

// Get Donations
app.get('/api/donations', (req, res) => {
    db.query(
        `SELECT d.*, u.username AS donor_name 
         FROM donations d 
         JOIN users u ON d.donor_id = u.id
         ORDER BY d.id DESC`,
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(results);
        }
    );
});

// Claim Donation
app.patch('/api/donations/claim/:id', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: "Please login first" });
    }

    db.query(
        'UPDATE donations SET status = "Claimed", claimed_by_ngo = ? WHERE id = ?',
        [req.session.userId, req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Item claimed" });
        }
    );
});

// Delete Donation - Admin
app.delete('/api/donations/:id', (req, res) => {
    db.query(
        'DELETE FROM donations WHERE id = ?',
        [req.params.id],
        (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Donation deleted" });
        }
    );
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});