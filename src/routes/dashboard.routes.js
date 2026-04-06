const express = require('express');
const router = express.Router();
const { getSummary, getByCategory, getTrends, getRecent } = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// All roles
router.get('/summary', authenticate, getSummary);
router.get('/recent', authenticate, getRecent);

// Analyst + Admin only
router.get('/by-category', authenticate, authorize('analyst', 'admin'), getByCategory);
router.get('/trends', authenticate, authorize('analyst', 'admin'), getTrends);

module.exports = router;