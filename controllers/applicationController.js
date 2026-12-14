const Application = require('../models/Application');
const { APPLICATION_STATUSES } = require('../models/Application');
const Job = require('../models/Job');

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private (JOB_SEEKER)
const applyForJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job || job.jobStatus !== 'ACTIVE') {
      return res.status(404).json({
        success: false,
        message: 'Job not found or is no longer accepting applications.',
      });
    }

    if (job.applicationDeadline && new Date() > new Date(job.applicationDeadline)) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this job has passed.',
      });
    }

    const existingApplication = await Application.findOne({
      jobId: job._id,
      applicantId: req.user._id,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    const application = await Application.create({
      jobId: job._id,
      applicantId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in job seeker's submitted applications
// @route   GET /api/applications/my
// @access  Private (JOB_SEEKER)
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title company location employmentType salary jobStatus')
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

// @desc    Get applications received for the logged-in employer's jobs
// @route   GET /api/applications/employer
// @access  Private (EMPLOYER)
const getEmployerApplications = async (req, res, next) => {
  try {
    const employerJobs = await Job.find({ employerId: req.user._id }).select('_id');
    const jobIds = employerJobs.map((job) => job._id);

    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('jobId', 'title company location employmentType')
      .populate('applicantId', 'name email phone skills education experience')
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

// @desc    Update application status (Employer for their own job only)
// @route   PUT /api/applications/:id/status
// @access  Private (EMPLOYER)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { applicationStatus } = req.body;

    if (!applicationStatus || !APPLICATION_STATUSES.includes(applicationStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed statuses: ${APPLICATION_STATUSES.join(', ')}`,
      });
    }

    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (!application.jobId) {
      return res.status(404).json({
        success: false,
        message: 'Associated job no longer exists.',
      });
    }

    if (application.jobId.employerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update applications for your own job postings.',
      });
    }

    application.applicationStatus = applicationStatus;
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getEmployerApplications,
  updateApplicationStatus,
};
