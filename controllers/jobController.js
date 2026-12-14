const Job = require('../models/Job');
const Application = require('../models/Application');

// Escape regex special characters for safe search queries
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all active jobs with optional search and filters
// @route   GET /api/jobs
// @access  Public
const getAllJobs = async (req, res, next) => {
  try {
    const { keyword, search, title, location, employmentType } = req.query;
    const filter = { jobStatus: 'ACTIVE' };

    const searchTerm = keyword || search || title;
    if (searchTerm) {
      const regex = new RegExp(escapeRegex(String(searchTerm).trim()), 'i');
      filter.$or = [
        { title: regex },
        { company: regex },
        { description: regex },
        { requiredSkills: regex },
      ];
    }

    if (location) {
      filter.location = new RegExp(escapeRegex(String(location).trim()), 'i');
    }

    if (employmentType) {
      filter.employmentType = new RegExp(`^${escapeRegex(String(employmentType).trim())}$`, 'i');
    }

    const jobs = await Job.find(filter)
      .populate('employerId', 'name email')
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

// @desc    Get jobs created by the logged-in employer
// @route   GET /api/jobs/my
// @access  Private (EMPLOYER)
const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ employerId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job by ID
// @route   GET /api/jobs/:id
// @access  Public (for active jobs)
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('employerId', 'name email phone');

    if (!job || job.jobStatus !== 'ACTIVE') {
      return res.status(404).json({
        success: false,
        message: 'Job not found or no longer active.',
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

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (EMPLOYER)
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      description,
      location,
      employmentType,
      salary,
      requiredSkills,
      experienceRequirement,
      applicationDeadline,
      jobStatus,
    } = req.body;

    if (!title || !company || !description || !location || !employmentType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, company, description, location, and employmentType.',
      });
    }

    const jobData = {
      employerId: req.user._id,
      title,
      company,
      description,
      location,
      employmentType,
      salary,
      experienceRequirement,
      applicationDeadline,
      jobStatus,
    };

    if (Array.isArray(requiredSkills)) {
      jobData.requiredSkills = requiredSkills.map((s) => String(s).trim()).filter(Boolean);
    }

    const job = await Job.create(jobData);

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an employer's own job posting
// @route   PUT /api/jobs/:id
// @access  Private (EMPLOYER - owner only)
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    if (job.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own job postings.',
      });
    }

    const updatableFields = [
      'title',
      'company',
      'description',
      'location',
      'employmentType',
      'salary',
      'experienceRequirement',
      'applicationDeadline',
      'jobStatus',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    if (req.body.requiredSkills !== undefined) {
      if (!Array.isArray(req.body.requiredSkills)) {
        return res.status(400).json({
          success: false,
          message: 'requiredSkills must be an array of strings.',
        });
      }
      job.requiredSkills = req.body.requiredSkills.map((s) => String(s).trim()).filter(Boolean);
    }

    const updatedJob = await job.save();

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      job: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an employer's own job posting
// @route   DELETE /api/jobs/:id
// @access  Private (EMPLOYER - owner only)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    if (job.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own job postings.',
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

module.exports = {
  getAllJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
