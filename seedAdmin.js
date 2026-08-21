const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User } = require('./models/user.service');

const MONGO_URI = 'mongodb://127.0.0.1:27017/iskawarqab';

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Check if an admin user already exists
    const existingAdmin = await User.findOne({ role: 'admin', isDeleted: false });

    if (existingAdmin) {
      console.log(`✅ Admin user already exists: ${existingAdmin.email}`);
      process.exit(0);
    }

    // Default admin credentials
    const adminEmail = 'admin@iskawarqab.com';
    const adminPassword = 'AdminPassword123!';
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    const newAdmin = new User({
      name: 'Super Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isApproved: true,
      isDeleted: false,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    });

    await newAdmin.save();

    console.log('\n======================================================');
    console.log('🎉 Super Admin Seeded Successfully!');
    console.log('======================================================');
    console.log(`📧 Email:    ${adminEmail}`);
    console.log(`🔑 Password: ${adminPassword}`);
    console.log(`👑 Role:     admin`);
    console.log(`✅ Approved: true`);
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding Admin user:', err);
    process.exit(1);
  }
};

seedAdmin();
