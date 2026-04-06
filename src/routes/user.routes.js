const express = require('express');
const router = express.Router();
const { getAllUsers, updateRole, updateStatus, deleteUser } = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// All routes — admin only
router.use(authenticate, authorize('admin'));

router.get('/', getAllUsers);
router.patch('/:id/role', updateRole);
router.patch('/:id/status', updateStatus);
router.delete('/:id', deleteUser);

module.exports = router;