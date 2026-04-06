const db = require('../models/db');
const { success } = require('../utils/response');

// GET /api/dashboard/summary — total income, expenses, net balance
const getSummary = (req, res) => {
  const row = db.prepare(`
    SELECT
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expenses
    FROM financial_records WHERE is_deleted = 0
  `).get();

  return success(res, {
    total_income: row.total_income || 0,
    total_expenses: row.total_expenses || 0,
    net_balance: (row.total_income || 0) - (row.total_expenses || 0)
  });
};

// GET /api/dashboard/by-category — analyst + admin only
const getByCategory = (req, res) => {
  const rows = db.prepare(`
    SELECT category, type,
      SUM(amount) AS total
    FROM financial_records WHERE is_deleted = 0
    GROUP BY category, type
    ORDER BY total DESC
  `).all();

  return success(res, rows);
};

// GET /api/dashboard/trends — monthly totals last 6 months
const getTrends = (req, res) => {
  const rows = db.prepare(`
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
    FROM financial_records
    WHERE is_deleted = 0
      AND date >= date('now', '-6 months')
    GROUP BY month
    ORDER BY month ASC
  `).all();

  return success(res, rows);
};

// GET /api/dashboard/recent — last 10 transactions
const getRecent = (req, res) => {
  const rows = db.prepare(`
    SELECT id, amount, type, category, date, notes
    FROM financial_records
    WHERE is_deleted = 0
    ORDER BY created_at DESC
    LIMIT 10
  `).all();

  return success(res, rows);
};

module.exports = { getSummary, getByCategory, getTrends, getRecent };