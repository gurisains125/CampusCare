const express = require('express');
const router = express.Router();
const {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateStatus,
  assignStaff,
  addComment,
  toggleUpvote,
  submitRating
} = require('../controllers/complaintController');

router.route('/')
  .get(getComplaints)
  .post(createComplaint);

router.route('/:id')
  .get(getComplaintById);

router.patch('/:id/status', updateStatus);
router.patch('/:id/assign', assignStaff);
router.post('/:id/comments', addComment);
router.post('/:id/upvote', toggleUpvote);
router.post('/:id/rate', submitRating);

module.exports = router;
