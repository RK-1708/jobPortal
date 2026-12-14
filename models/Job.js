const mongoose = require('mongoose');

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];
const JOB_STATUSES = ['ACTIVE', 'INACTIVE'];

const jobSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Employer ID is required'],
  },
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Job location is required'],
    trim: true,
  },
  employmentType: {
    type: String,
    required: [true, 'Employment type is required'],
    enum: {
      values: EMPLOYMENT_TYPES,
      message: `Employment type must be one of: ${EMPLOYMENT_TYPES.join(', ')}`,
    },
  },
  salary: {
    type: String,
    trim: true,
  },
  requiredSkills: {
    type: [String],
    default: [],
  },
  experienceRequirement: {
    type: String,
    trim: true,
  },
  applicationDeadline: {
    type: Date,
  },
  jobStatus: {
    type: String,
    enum: {
      values: JOB_STATUSES,
      message: `Job status must be one of: ${JOB_STATUSES.join(', ')}`,
    },
    default: 'ACTIVE',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Job', jobSchema);
module.exports.EMPLOYMENT_TYPES = EMPLOYMENT_TYPES;
module.exports.JOB_STATUSES = JOB_STATUSES;
