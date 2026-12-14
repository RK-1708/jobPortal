const express = require('express');
const {
  getMyApplications,
  getEmployerApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/my', protect, authorize('JOB_SEEKER'), getMyApplications);
router.get('/employer', protect, authorize('EMPLOYER'), getEmployerApplications);
router.put('/:id/status', protect, authorize('EMPLOYER'), updateApplicationStatus);

module.exports = router;
