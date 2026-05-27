// server/routes/training.js — Training plans & exercises CRUD routes
const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');
const { validateTrainingPlan, validateExercise } = require('../middleware/validator');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// ──────────────────────────── Training Plans ────────────────────────────

// GET /plans — Get all training plans for the current user (with exercise count)
router.get('/plans', (req, res) => {
  try {
    const plans = db.prepare(`
      SELECT
        tp.id, tp.name, tp.description, tp.day_of_week, tp.created_at,
        COUNT(e.id) AS exercise_count
      FROM training_plans tp
      LEFT JOIN exercises e ON e.plan_id = tp.id
      WHERE tp.user_id = ?
      GROUP BY tp.id
      ORDER BY tp.created_at DESC
    `).all(req.user.id);

    res.json({ plans });
  } catch (err) {
    console.error('Fehler beim Abrufen der Trainingspläne:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen der Trainingspläne.' });
  }
});

// POST /plans — Create a new training plan
router.post('/plans', validateTrainingPlan, (req, res) => {
  try {
    const { name, description, day_of_week } = req.body;

    const result = db.prepare(
      'INSERT INTO training_plans (user_id, name, description, day_of_week) VALUES (?, ?, ?, ?)'
    ).run(req.user.id, name, description || null, day_of_week);

    const plan = db.prepare('SELECT * FROM training_plans WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ plan });
  } catch (err) {
    console.error('Fehler beim Erstellen des Trainingsplans:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Erstellen des Trainingsplans.' });
  }
});

// PUT /plans/:id — Update a training plan (verify ownership)
router.put('/plans/:id', validateTrainingPlan, (req, res) => {
  try {
    const planId = Number(req.params.id);
    const { name, description, day_of_week } = req.body;

    // Verify ownership
    const existing = db.prepare('SELECT id FROM training_plans WHERE id = ? AND user_id = ?').get(planId, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Trainingsplan nicht gefunden oder keine Berechtigung.' });
    }

    db.prepare(
      'UPDATE training_plans SET name = ?, description = ?, day_of_week = ? WHERE id = ? AND user_id = ?'
    ).run(name, description || null, day_of_week, planId, req.user.id);

    const updated = db.prepare('SELECT * FROM training_plans WHERE id = ?').get(planId);

    res.json({ plan: updated });
  } catch (err) {
    console.error('Fehler beim Aktualisieren des Trainingsplans:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Aktualisieren des Trainingsplans.' });
  }
});

// DELETE /plans/:id — Delete a training plan (CASCADE deletes exercises)
router.delete('/plans/:id', (req, res) => {
  try {
    const planId = Number(req.params.id);

    // Verify ownership
    const existing = db.prepare('SELECT id FROM training_plans WHERE id = ? AND user_id = ?').get(planId, req.user.id);
    if (!existing) {
      return res.status(404).json({ error: 'Trainingsplan nicht gefunden oder keine Berechtigung.' });
    }

    db.prepare('DELETE FROM training_plans WHERE id = ? AND user_id = ?').run(planId, req.user.id);

    res.json({ message: 'Trainingsplan erfolgreich gelöscht.' });
  } catch (err) {
    console.error('Fehler beim Löschen des Trainingsplans:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Löschen des Trainingsplans.' });
  }
});

// ──────────────────────────── Exercises ────────────────────────────

/**
 * Helper: verify that a training plan belongs to the authenticated user.
 * Returns the plan row or null.
 */
function verifyPlanOwnership(planId, userId) {
  return db.prepare('SELECT id FROM training_plans WHERE id = ? AND user_id = ?').get(planId, userId);
}

// GET /plans/:id/exercises — Get all exercises for a plan (ordered by order_index)
router.get('/plans/:id/exercises', (req, res) => {
  try {
    const planId = Number(req.params.id);

    if (!verifyPlanOwnership(planId, req.user.id)) {
      return res.status(404).json({ error: 'Trainingsplan nicht gefunden oder keine Berechtigung.' });
    }

    const exercises = db.prepare(
      'SELECT * FROM exercises WHERE plan_id = ? ORDER BY order_index ASC'
    ).all(planId);

    res.json({ exercises });
  } catch (err) {
    console.error('Fehler beim Abrufen der Übungen:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Abrufen der Übungen.' });
  }
});

// POST /plans/:id/exercises — Add an exercise to a plan
router.post('/plans/:id/exercises', validateExercise, (req, res) => {
  try {
    const planId = Number(req.params.id);

    if (!verifyPlanOwnership(planId, req.user.id)) {
      return res.status(404).json({ error: 'Trainingsplan nicht gefunden oder keine Berechtigung.' });
    }

    const { name, sets, reps, weight, rest_seconds } = req.body;
    const orderIndex = req.body.order_index !== undefined ? Number(req.body.order_index) : 0;

    const result = db.prepare(
      'INSERT INTO exercises (plan_id, name, sets, reps, weight, rest_seconds, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(planId, name, sets, reps, weight, rest_seconds, orderIndex);

    const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ exercise });
  } catch (err) {
    console.error('Fehler beim Hinzufügen der Übung:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Hinzufügen der Übung.' });
  }
});

// PUT /exercises/:id — Update an exercise (verify plan ownership)
router.put('/exercises/:id', validateExercise, (req, res) => {
  try {
    const exerciseId = Number(req.params.id);

    // Get exercise to find its plan
    const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(exerciseId);
    if (!exercise) {
      return res.status(404).json({ error: 'Übung nicht gefunden.' });
    }

    // Verify plan ownership
    if (!verifyPlanOwnership(exercise.plan_id, req.user.id)) {
      return res.status(403).json({ error: 'Keine Berechtigung zum Bearbeiten dieser Übung.' });
    }

    const { name, sets, reps, weight, rest_seconds } = req.body;
    const orderIndex = req.body.order_index !== undefined ? Number(req.body.order_index) : exercise.order_index;

    db.prepare(
      'UPDATE exercises SET name = ?, sets = ?, reps = ?, weight = ?, rest_seconds = ?, order_index = ? WHERE id = ?'
    ).run(name, sets, reps, weight, rest_seconds, orderIndex, exerciseId);

    const updated = db.prepare('SELECT * FROM exercises WHERE id = ?').get(exerciseId);

    res.json({ exercise: updated });
  } catch (err) {
    console.error('Fehler beim Aktualisieren der Übung:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Aktualisieren der Übung.' });
  }
});

// DELETE /exercises/:id — Delete an exercise (verify plan ownership)
router.delete('/exercises/:id', (req, res) => {
  try {
    const exerciseId = Number(req.params.id);

    // Get exercise to find its plan
    const exercise = db.prepare('SELECT * FROM exercises WHERE id = ?').get(exerciseId);
    if (!exercise) {
      return res.status(404).json({ error: 'Übung nicht gefunden.' });
    }

    // Verify plan ownership
    if (!verifyPlanOwnership(exercise.plan_id, req.user.id)) {
      return res.status(403).json({ error: 'Keine Berechtigung zum Löschen dieser Übung.' });
    }

    db.prepare('DELETE FROM exercises WHERE id = ?').run(exerciseId);

    res.json({ message: 'Übung erfolgreich gelöscht.' });
  } catch (err) {
    console.error('Fehler beim Löschen der Übung:', err);
    res.status(500).json({ error: 'Interner Serverfehler beim Löschen der Übung.' });
  }
});

module.exports = router;
