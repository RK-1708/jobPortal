const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (ADMIN)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user details
// @route   GET /api/admin/users/:id
// @access  Private (ADMIN)
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user and their associated jobs/applications
// @route   DELETE /api/admin/users/:id
// @access  Private (ADMIN)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admin cannot delete their own account.',
      });
    }

    // Clean up jobs posted by this user (if employer) and applications to those jobs
    const userJobs = await Job.find({ employerId: user._id }).select('_id');
    const userJobIds = userJobs.map((j) => j._id);

    if (userJobIds.length > 0) {
      await Application.deleteMany({ jobId: { $in: userJobIds } });
      await Job.deleteMany({ employerId: user._id });
    }

    // Clean up applications submitted by this user (if job seeker)
    await Application.deleteMany({ applicantId: user._id });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all job postings (active and inactive)
// @route   GET /api/admin/jobs
// @access  Private (ADMIN)
const getAllJobsAdmin = async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate('employerId', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job details (active or inactive)
// @route   GET /api/admin/jobs/:id
// @access  Private (ADMIN)
const getJobByIdAdmin = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('employerId', 'name email phone');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete any job posting
// @route   DELETE /api/admin/jobs/:id
// @access  Private (ADMIN)
const deleteJobAdmin = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    await Application.deleteMany({ jobId: job._id });
    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications across the platform
// @route   GET /api/admin/applications
// @access  Private (ADMIN)
const getAllApplicationsAdmin = async (req, res, next) => {
  try {
    const applications = await Application.find()
      .populate('jobId', 'title company location employmentType jobStatus')
      .populate('applicantId', 'name email role')
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  deleteUser,
  getAllJobsAdmin,
  getJobByIdAdmin,
  deleteJobAdmin,
  getAllApplicationsAdmin,
};
