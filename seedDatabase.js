require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { User } = require('./models/user.service');
const { CatagoryModel } = require('./models/catagory.service');
const { TransectionModel } = require('./models/transaction.service');

const seedDatabase = async () => {
  try {
    console.log('🚀 Connecting to target MongoDB to seed data...');
    await connectDB();

    const filePath = path.join(__dirname, 'seedData.json');
    if (!fs.existsSync(filePath)) {
      console.error('❌ seedData.json not found! Please run node exportData.js first.');
      process.exit(1);
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);

    console.log(`🧹 Clearing existing data...`);
    await User.deleteMany({});
    await CatagoryModel.deleteMany({});
    await TransectionModel.deleteMany({});

    console.log(`🌱 Seeding ${data.users?.length || 0} Users...`);
    if (data.users && data.users.length > 0) {
      await User.insertMany(data.users);
    }

    console.log(`🌱 Seeding ${data.categories?.length || 0} Categories...`);
    if (data.categories && data.categories.length > 0) {
      await CatagoryModel.insertMany(data.categories);
    }

    console.log(`🌱 Seeding ${data.transactions?.length || 0} Transactions...`);
    if (data.transactions && data.transactions.length > 0) {
      await TransectionModel.insertMany(data.transactions);
    }

    console.log('🎉 Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding database:', err.message);
    process.exit(1);
  }
};

seedDatabase();
