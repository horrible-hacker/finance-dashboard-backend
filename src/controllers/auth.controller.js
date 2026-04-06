const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/db');
const { success, error } = require('../utils/response');

const register = (req, res) => {
  const { name, email, password, role = 'viewer' } = req.body;

  if (!name || !email || !password)
    return error(res, 'Name, email and password are required');

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return error(res, 'Email already exists');

  const password_hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, password_hash, role);

  return success(res, { id: result.lastInsertRowid, name, email, role }, 201);
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return error(res, 'Email and password are required');

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return error(res, 'Invalid credentials', 401);

  if (user.status === 'inactive')
    return error(res, 'Account is inactive', 403);

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) return error(res, 'Invalid credentials', 401);

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return success(res, { token, role: user.role, name: user.name });
};

const me = (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, status FROM users WHERE id = ?').get(req.user.id);
  return success(res, user);
};

module.exports = { register, login, me };