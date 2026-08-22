require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { User } = require('./models/user.service');
const { CatagoryModel } = require('./models/catagory.service');
const { TransectionModel } = require('./models/transaction.service');

const exportData = async () => {
  try {
    console.log('🔄 Connecting to MongoDB to export database contents...');
    await connectDB();

    const users = await User.find().lean();
    const categories = await CatagoryModel.find().lean();
    const transactions = await TransectionModel.find().lean();

    console.log(`📦 Found: ${users.length} Users, ${categories.length} Categories, ${transactions.length} Transactions.`);

    const exportObject = {
      exportedAt: new Date().toISOString(),
      counts: {
        users: users.length,
        categories: categories.length,
        transactions: transactions.length,
      },
      users,
      categories,
      transactions,
    };

    const filePath = path.join(__dirname, 'seedData.json');
    fs.writeFileSync(filePath, JSON.stringify(exportObject, null, 2), 'utf-8');

    console.log(`✅ Database exported successfully to: ${filePath}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error exporting data:', err.message);
    process.exit(1);
  }
};

exportData();
