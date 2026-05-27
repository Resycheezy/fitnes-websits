// server/middleware/validator.js — Input validation middleware
const VALID_DAYS = [
  'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag',
  'Freitag', 'Samstag', 'Sonntag'
];

/**
 * Trim whitespace from a string value. Returns empty string for non-strings.
 */
function sanitize(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Validate registration input: username, email, password.
 */
function validateRegister(req, res, next) {
  const username = sanitize(req.body.username);
  const email = sanitize(req.body.email);
  const password = req.body.password || '';

  if (!username || username.length < 3 || username.length > 30) {
    return res.status(400).json({ error: 'Benutzername muss zwischen 3 und 30 Zeichen lang sein.' });
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).json({ error: 'Benutzername darf nur Buchstaben, Zahlen und Unterstriche enthalten.' });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Passwort muss mindestens 8 Zeichen lang sein.' });
  }

  if (!/[A-Z]/.test(password)) {
    return res.status(400).json({ error: 'Passwort muss mindestens einen Großbuchstaben enthalten.' });
  }

  if (!/[a-z]/.test(password)) {
    return res.status(400).json({ error: 'Passwort muss mindestens einen Kleinbuchstaben enthalten.' });
  }

  if (!/[0-9]/.test(password)) {
    return res.status(400).json({ error: 'Passwort muss mindestens eine Zahl enthalten.' });
  }

  // Store sanitized values back
  req.body.username = username;
  req.body.email = email.toLowerCase();
  next();
}

/**
 * Validate login input: email, password.
 */
function validateLogin(req, res, next) {
  const email = sanitize(req.body.email);
  const password = req.body.password || '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' });
  }

  if (!password) {
    return res.status(400).json({ error: 'Passwort ist erforderlich.' });
  }

  req.body.email = email.toLowerCase();
  next();
}

/**
 * Validate training plan input: name, day_of_week.
 */
function validateTrainingPlan(req, res, next) {
  const name = sanitize(req.body.name);
  const dayOfWeek = sanitize(req.body.day_of_week);

  if (!name || name.length < 1 || name.length > 100) {
    return res.status(400).json({ error: 'Planname muss zwischen 1 und 100 Zeichen lang sein.' });
  }

  if (!dayOfWeek || !VALID_DAYS.includes(dayOfWeek)) {
    return res.status(400).json({
      error: `Wochentag muss einer der folgenden sein: ${VALID_DAYS.join(', ')}.`
    });
  }

  req.body.name = name;
  req.body.day_of_week = dayOfWeek;
  next();
}

/**
 * Validate exercise input: name, sets, reps, weight, rest_seconds.
 */
function validateExercise(req, res, next) {
  const name = sanitize(req.body.name);

  if (!name || name.length < 1 || name.length > 100) {
    return res.status(400).json({ error: 'Übungsname muss zwischen 1 und 100 Zeichen lang sein.' });
  }

  const sets = req.body.sets !== undefined ? Number(req.body.sets) : 3;
  const reps = req.body.reps !== undefined ? Number(req.body.reps) : 10;
  const weight = req.body.weight !== undefined ? Number(req.body.weight) : 0;
  const restSeconds = req.body.rest_seconds !== undefined ? Number(req.body.rest_seconds) : 60;

  if (isNaN(sets) || !Number.isInteger(sets) || sets < 1 || sets > 99) {
    return res.status(400).json({ error: 'Sätze müssen eine Zahl zwischen 1 und 99 sein.' });
  }

  if (isNaN(reps) || !Number.isInteger(reps) || reps < 1 || reps > 999) {
    return res.status(400).json({ error: 'Wiederholungen müssen eine Zahl zwischen 1 und 999 sein.' });
  }

  if (isNaN(weight) || weight < 0 || weight > 9999) {
    return res.status(400).json({ error: 'Gewicht muss eine Zahl zwischen 0 und 9999 sein.' });
  }

  if (isNaN(restSeconds) || !Number.isInteger(restSeconds) || restSeconds < 0 || restSeconds > 600) {
    return res.status(400).json({ error: 'Pausenzeit muss eine Zahl zwischen 0 und 600 Sekunden sein.' });
  }

  req.body.name = name;
  req.body.sets = sets;
  req.body.reps = reps;
  req.body.weight = weight;
  req.body.rest_seconds = restSeconds;
  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateTrainingPlan,
  validateExercise
};
