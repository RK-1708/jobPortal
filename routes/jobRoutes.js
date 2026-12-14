const express = require('express');
const {
  getAllJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { applyForJob } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public job listing
router.get('/', getAllJobs);

// Employer-specific routes (placed before /:id to avoid route conflict)
router.get('/my', protect, authorize('EMPLOYER'), getMyJobs);
router.post('/', protect, authorize('EMPLOYER'), createJob);

// Public single job detail
router.get('/:id', getJobById);

// Employer update & delete
router.put('/:id', protect, authorize('EMPLOYER'), updateJob);
router.delete('/:id', protect, authorize('EMPLOYER'), deleteJob);

// Job seeker apply route
router.post('/:id/apply', protect, authorize('JOB_SEEKER'), applyForJob);

module.exports = router;
