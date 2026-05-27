// server/routes/auth.js — Authentication routes (register, login, me)
const express = require('express');
const bcrypt = require('bcrypt');
const db = require('../db/database');
const { authenticateToken, generateToken } = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validator');

const router = express.Router();

const SALT_ROUNDS = 12;

// POST /register — Create a new user account
router.post('/register', validateRegister, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if email already exists
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingEmail) {
      return res.status(409).json({ error: 'Diese E-Mail-Adresse ist bereits registriert.' });
    }

    // Check if username already exists
    const existingUsername = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUsername) {
      return res.status(409).json({ error: 'Dieser Benutzername ist bereits vergeben.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Insert user
    const result = db.prepare(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
    ).run(username, email, passwordHash);

    const user = { id: result.lastInsertRowid, username, email };
    const token = generateToken(user);

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Fehler bei der Registrierung:', err);
    res.status(500).json({ error: 'Interner Serverfehler bei der Registrierung.' });
  }
});

// POST /login — Authenticate user and return token
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = db.prepare('SELECT id, username, email, password_hash FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Ungültige E-Mail-Adresse oder Passwort.' });
    }

    // Compare password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Ungültige E-Mail-Adresse oder Passwort.' });
    }

    const token = generateToken({ id: user.id, username: user.username, email: user.email });

    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error('Fehler bei der Anmeldung:', err);
    res.status(500).json({ error: 'Interner Serverfehler bei der Anmeldung.' });
  }
});

// GET /me — Get current authenticated user data
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Benutzer nicht gefunden.' });
    }

    res.json({ user });
  } catch (err) {
    console.error('Fehler beim Abrufen der Benutzerdaten:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen der Benutzerdaten.' });
  }
});

module.exports = router;
