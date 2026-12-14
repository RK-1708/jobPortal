const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

dotenv.config();

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'DemoPass@123';

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing non-admin data so seed script can be re-run cleanly
    await Application.deleteMany({});
    await Job.deleteMany({});
    await User.deleteMany({ role: { $ne: 'ADMIN' } });

    const seekers = await User.create([
      {
        name: 'Aarav Sharma',
        email: 'aarav.seeker@example.com',
        password: DEMO_PASSWORD,
        role: 'JOB_SEEKER',
        phone: '9000000001',
        skills: ['JavaScript', 'Node.js', 'Express', 'MongoDB'],
        education: [
          {
            degree: 'B.Tech in Computer Science',
            institution: 'Demo Institute of Technology',
            fieldOfStudy: 'Computer Science',
            startYear: 2021,
            endYear: 2025,
          },
        ],
        experience: [
          {
            title: 'Backend Intern',
            company: 'Sample Tech Labs',
            duration: '6 months',
            description: 'Built REST APIs using Node.js and Express.',
          },
        ],
      },
      {
        name: 'Priya Nair',
        email: 'priya.seeker@example.com',
        password: DEMO_PASSWORD,
        role: 'JOB_SEEKER',
        phone: '9000000002',
        skills: ['Python', 'SQL', 'Node.js', 'REST APIs'],
        education: [
          {
            degree: 'MCA',
            institution: 'Demo University',
            fieldOfStudy: 'Computer Applications',
            startYear: 2022,
            endYear: 2024,
          },
        ],
        experience: [],
      },
    ]);

    const employers = await User.create([
      {
        name: 'TechCorp HR',
        email: 'hr@techcorp.example.com',
        password: DEMO_PASSWORD,
        role: 'EMPLOYER',
        phone: '9000000010',
      },
      {
        name: 'CloudWorks Hiring',
        email: 'talent@cloudworks.example.com',
        password: DEMO_PASSWORD,
        role: 'EMPLOYER',
        phone: '9000000011',
      },
    ]);

    const jobs = await Job.create([
      {
        employerId: employers[0]._id,
        title: 'Junior Node.js Backend Developer',
        company: 'TechCorp Solutions',
        description: 'Develop and maintain RESTful APIs with Node.js, Express, and MongoDB.',
        location: 'Bengaluru',
        employmentType: 'Full-time',
        salary: '6-8 LPA',
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JavaScript'],
        experienceRequirement: '0-2 years',
        applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        jobStatus: 'ACTIVE',
      },
      {
        employerId: employers[0]._id,
        title: 'Software Engineering Intern',
        company: 'TechCorp Solutions',
        description: 'Assist the backend team with API testing and database modeling.',
        location: 'Hyderabad',
        employmentType: 'Internship',
        salary: '20,000/month',
        requiredSkills: ['JavaScript', 'Git', 'REST APIs'],
        experienceRequirement: 'Fresher',
        applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        jobStatus: 'ACTIVE',
      },
      {
        employerId: employers[1]._id,
        title: 'Remote API Engineer',
        company: 'CloudWorks Inc',
        description: 'Build scalable microservices and integrate third-party APIs.',
        location: 'Remote',
        employmentType: 'Remote',
        salary: '10-12 LPA',
        requiredSkills: ['Node.js', 'MongoDB', 'Docker'],
        experienceRequirement: '1-3 years',
        applicationDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        jobStatus: 'ACTIVE',
      },
      {
        employerId: employers[1]._id,
        title: 'Part-Time QA Tester',
        company: 'CloudWorks Inc',
        description: 'Write and execute Postman API test collections.',
        location: 'Pune',
        employmentType: 'Part-time',
        salary: '25,000/month',
        requiredSkills: ['Postman', 'API Testing'],
        experienceRequirement: '0-1 years',
        jobStatus: 'INACTIVE',
      },
    ]);

    await Application.create([
      {
        jobId: jobs[0]._id,
        applicantId: seekers[0]._id,
        applicationStatus: 'Applied',
      },
      {
        jobId: jobs[1]._id,
        applicantId: seekers[0]._id,
        applicationStatus: 'Reviewed',
      },
      {
        jobId: jobs[2]._id,
        applicantId: seekers[1]._id,
        applicationStatus: 'Applied',
      },
    ]);

    console.log('Sample data seeded successfully:');
    console.log(`- Job Seekers: ${seekers.length}`);
    console.log(`- Employers: ${employers.length}`);
    console.log(`- Jobs: ${jobs.length}`);
    console.log('- Applications: 3');
    console.log(`- Demo password for seeded accounts: ${DEMO_PASSWORD}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
