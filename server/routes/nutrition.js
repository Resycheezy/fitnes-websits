// server/routes/nutrition.js — Nutrition tips read-only routes
const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /tips — Get all nutrition tips, with optional category and search filters
router.get('/tips', (req, res) => {
  try {
    let sql = 'SELECT * FROM nutrition_tips';
    const params = [];
    const conditions = [];

    // Optional category filter
    if (req.query.category) {
      conditions.push('category = ?');
      params.push(req.query.category);
    }

    // Optional search filter (searches title and content)
    if (req.query.search) {
      conditions.push('(title LIKE ? OR content LIKE ?)');
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY id ASC';

    const tips = db.prepare(sql).all(...params);

    res.json({ tips });
  } catch (err) {
    console.error('Fehler beim Abrufen der Ernährungstipps:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen der Ernährungstipps.' });
  }
});

// GET /tips/:id — Get a single nutrition tip by id
router.get('/tips/:id', (req, res) => {
  try {
    const tipId = Number(req.params.id);

    const tip = db.prepare('SELECT * FROM nutrition_tips WHERE id = ?').get(tipId);
    if (!tip) {
      return res.status(404).json({ error: 'Ernährungstipp nicht gefunden.' });
    }

    res.json({ tip });
  } catch (err) {
    console.error('Fehler beim Abrufen des Ernährungstipps:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen des Ernährungstipps.' });
  }
});

// GET /categories — Get distinct tip categories
router.get('/categories', (req, res) => {
  try {
    const rows = db.prepare('SELECT DISTINCT category FROM nutrition_tips ORDER BY category ASC').all();
    const categories = rows.map(row => row.category);

    res.json({ categories });
  } catch (err) {
    console.error('Fehler beim Abrufen der Kategorien:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen der Kategorien.' });
  }
});

module.exports = router;
