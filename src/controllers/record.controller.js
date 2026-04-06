const db = require('../models/db');
const { success, error } = require('../utils/response');

// GET /api/records — with optional filters
const getRecords = (req, res) => {
  const { type, category, date_from, date_to } = req.query;

  let query = 'SELECT * FROM financial_records WHERE is_deleted = 0';
  const params = [];

  if (type) { query += ' AND type = ?'; params.push(type); }
  if (category) { query += ' AND category = ?'; params.push(category); }
  if (date_from) { query += ' AND date >= ?'; params.push(date_from); }
  if (date_to) { query += ' AND date <= ?'; params.push(date_to); }

  query += ' ORDER BY date DESC';

  const records = db.prepare(query).all(...params);
  return success(res, records);
};

// POST /api/records — create (admin only)
const createRecord = (req, res) => {
  const { amount, type, category, date, notes } = req.body;

  if (!amount || !type || !category || !date)
    return error(res, 'amount, type, category and date are required');

  if (!['income', 'expense'].includes(type))
    return error(res, 'type must be income or expense');

  const result = db.prepare(
    'INSERT INTO financial_records (user_id, amount, type, category, date, notes) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, amount, type, category, date, notes || null);

  return success(res, { id: result.lastInsertRowid }, 201);
};

// PATCH /api/records/:id — update (admin only)
const updateRecord = (req, res) => {
  const { amount, type, category, date, notes } = req.body;

  const record = db.prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0').get(req.params.id);
  if (!record) return error(res, 'Record not found', 404);

  db.prepare(`
    UPDATE financial_records 
    SET amount = ?, type = ?, category = ?, date = ?, notes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    amount ?? record.amount,
    type ?? record.type,
    category ?? record.category,
    date ?? record.date,
    notes ?? record.notes,
    req.params.id
  );

  return success(res, { message: 'Record updated' });
};

// DELETE /api/records/:id — soft delete (admin only)
const deleteRecord = (req, res) => {
  const record = db.prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0').get(req.params.id);
  if (!record) return error(res, 'Record not found', 404);

  db.prepare('UPDATE financial_records SET is_deleted = 1 WHERE id = ?').run(req.params.id);
  return success(res, { message: 'Record deleted' });
};

module.exports = { getRecords, createRecord, updateRecord, deleteRecord };