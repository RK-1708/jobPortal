const express = require('express');
const {
  getAllUsers,
  getUserById,
  deleteUser,
  getAllJobsAdmin,
  getJobByIdAdmin,
  deleteJobAdmin,
  getAllApplicationsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All admin routes require authentication and ADMIN role
router.use(protect, authorize('ADMIN'));

router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.delete('/users/:id', deleteUser);

router.get('/jobs', getAllJobsAdmin);
router.get('/jobs/:id', getJobByIdAdmin);
router.delete('/jobs/:id', deleteJobAdmin);

router.get('/applications', getAllApplicationsAdmin);

module.exports = router;
