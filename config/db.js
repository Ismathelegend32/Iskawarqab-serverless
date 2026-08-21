const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

let cachedConnection = null;

const autoSeedAdmin = async (User) => {
  try {
    const adminUser = await User.findOne({ role: 'admin', isDeleted: false });
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('AdminPassword123!', 12);
      await User.create({
        name: 'Super Admin',
        email: 'admin@iskawarqab.com',
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
        isDeleted: false,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      });
      console.log('✅ Default Super Admin created: admin@iskawarqab.com / AdminPassword123!');
    }
  } catch (err) {
    console.error('Error auto-seeding admin:', err.message);
  }
};

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/iskawarqab';

  try {
    const conn = await mongoose.connect(mongoURI, {
      bufferCommands: false,
    });

    cachedConnection = conn;
    console.log('✅ Connected to MongoDB (Cached Connection)');

    // Lazy load User model for auto-seeding
    try {
      const { User } = require('../models/user.service');
      await autoSeedAdmin(User);
    } catch (seedErr) {
      console.warn('Auto-seed warning:', seedErr.message);
    }

    return cachedConnection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

module.exports = connectDB;
