// server/middleware/auth.js — JWT authentication middleware
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Express middleware: verifies JWT from Authorization header.
 * Sets req.user on success. Returns 401/403 on failure.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ error: 'Zugriff verweigert. Kein Token bereitgestellt.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Ungültiges oder abgelaufenes Token.' });
  }
}

/**
 * Generate a JWT for the given user object.
 * @param {{ id: number, username: string, email: string }} user
 * @returns {string} signed JWT (30 min expiry)
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: '30m' }
  );
}

module.exports = { authenticateToken, generateToken };
