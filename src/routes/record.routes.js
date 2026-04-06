const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getRecords, createRecord, updateRecord, deleteRecord } = require('../controllers/record.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const validate = require('../middleware/validate');

router.get('/', authenticate, getRecords);

router.post('/', authenticate, authorize('admin'), [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').isDate().withMessage('Valid date is required'),
], validate, createRecord);

router.patch('/:id', authenticate, authorize('admin'), updateRecord);
router.delete('/:id', authenticate, authorize('admin'), deleteRecord);

module.exports = router;