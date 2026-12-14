const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const parseArgs = () => {
  const args = {};
  process.argv.slice(2).forEach((arg) => {
    const [key, value] = arg.split('=');
    if (key && value) {
      args[key.replace(/^--/, '')] = value;
    }
  });
  return args;
};

const createAdmin = async () => {
  try {
    const args = parseArgs();
    const name = args.name || process.env.ADMIN_NAME || 'System Admin';
    const email = (args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = args.password || process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error(
        'Error: Admin email and password are required.\n' +
          'Supply them via environment variables (ADMIN_EMAIL, ADMIN_PASSWORD) or CLI flags:\n' +
          '  node scripts/createAdmin.js --email=admin@example.com --password=YourSecurePassword'
      );
      process.exit(1);
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log(`User with email "${email}" already exists (role: ${existingUser.role}).`);
      await mongoose.connection.close();
      process.exit(0);
    }

    const admin = await User.create({
      name,
      email,
      password,
      role: 'ADMIN',
    });

    console.log(`Admin account created successfully: ${admin.email} (ID: ${admin._id})`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Failed to create admin: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
};

createAdmin();
