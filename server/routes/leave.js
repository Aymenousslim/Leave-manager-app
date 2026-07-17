const express = require('express');
const router = express.Router();
const {
  createLeaveRequest,
  getLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest,
  deleteLeaveRequest,
} = require('../controllers/leaveController');

router.post('/', createLeaveRequest);
router.get('/', getLeaveRequests);
router.patch('/:id/approve', approveLeaveRequest);
router.patch('/:id/reject', rejectLeaveRequest);
router.delete('/:id', deleteLeaveRequest);

module.exports = router;