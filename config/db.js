const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

let cachedConnection = null;

const autoSeedAdmin = async (User) => {
  try {
    const adminUser = await User.findOne({ role: 'admin', isDeleted: false });
    if (!adminUser) {
      const seedEmail = process.env.DEFAULT_ADMIN_EMAIL || (process.env.NODE_ENV === 'production' ? null : 'admin@iskawarqab.com');
      const seedPassword = process.env.DEFAULT_ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? null : 'AdminPassword123!');

      if (!seedEmail || !seedPassword) {
        console.log('ℹ️ Auto-seed skipped: No default admin credentials set in production environment variables.');
        return;
      }

      const hashedPassword = await bcrypt.hash(seedPassword, 12);
      await User.create({
        name: 'Super Admin',
        email: seedEmail,
        password: hashedPassword,
        role: 'admin',
        isApproved: true,
        isDeleted: false,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      });
      console.log(`✅ Default Super Admin created for: ${seedEmail}`);
    }
  } catch (err) {
    console.error('Error auto-seeding admin:', err.message);
  }
};

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const primaryURI = process.env.MONGODB_URI;
  const localFallbackURI = 'mongodb://127.0.0.1:27017/iskawarqab';
  const uriToUse = primaryURI || localFallbackURI;

  try {
    const conn = await mongoose.connect(uriToUse, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    });

    cachedConnection = conn;
    console.log(`✅ Connected to MongoDB (${primaryURI ? 'Online Atlas' : 'Local MongoDB'})`);

    // Lazy load User model for auto-seeding
    try {
      const { User } = require('../models/user.service');
      await autoSeedAdmin(User);
    } catch (seedErr) {
      console.warn('Auto-seed warning:', seedErr.message);
    }

    return cachedConnection;
  } catch (error) {
    console.warn(`⚠️ Primary MongoDB connection failed (${error.message}).`);

    // Fallback to local MongoDB in development if primary Atlas URI fails
    if (primaryURI && process.env.NODE_ENV !== 'production') {
      console.log('🔄 Attempting fallback to local MongoDB instance: mongodb://127.0.0.1:27017/iskawarqab');
      try {
        const conn = await mongoose.connect(localFallbackURI, {
          bufferCommands: false,
          serverSelectionTimeoutMS: 5000,
        });
        cachedConnection = conn;
        console.log('✅ Connected to Local MongoDB Fallback');
        return cachedConnection;
      } catch (localErr) {
        console.error('❌ Local MongoDB fallback also failed:', localErr.message);
      }
    }

    throw error;
  }
};

module.exports = connectDB;
