const db = require('../models/db');
const { success, error } = require('../utils/response');

// GET /api/users — list all users
const getAllUsers = (req, res) => {
  const users = db.prepare(
    'SELECT id, name, email, role, status, created_at FROM users'
  ).all();
  return success(res, users);
};

// PATCH /api/users/:id/role — change role
const updateRole = (req, res) => {
  const { role } = req.body;
  if (!['viewer', 'analyst', 'admin'].includes(role))
    return error(res, 'Invalid role');

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  return success(res, { message: 'Role updated' });
};

// PATCH /api/users/:id/status — activate or deactivate
const updateStatus = (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status))
    return error(res, 'Invalid status');

  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
  return success(res, { message: 'Status updated' });
};

// DELETE /api/users/:id
const deleteUser = (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  return success(res, { message: 'User deleted' });
};

module.exports = { getAllUsers, updateRole, updateStatus, deleteUser };