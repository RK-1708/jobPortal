const mongoose = require('mongoose');

const APPLICATION_STATUSES = ['Applied', 'Reviewed', 'Accepted', 'Rejected'];

const applicationSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job ID is required'],
  },
  applicantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Applicant ID is required'],
  },
  applicationStatus: {
    type: String,
    enum: {
      values: APPLICATION_STATUSES,
      message: `Application status must be one of: ${APPLICATION_STATUSES.join(', ')}`,
    },
    default: 'Applied',
  },
  appliedAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate applications from the same job seeker for the same job
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
