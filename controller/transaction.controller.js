const {
  validateTransection,
  TransectionModel,
} = require("../models/transaction.service");

// GET /transection — supports ?userId=xxx for admin filtering
const Get = async (req, res) => {
  try {
    const filter = {};
    if (req.query.userId) {
      filter.userId = req.query.userId;
    }
    const transections = await TransectionModel.find(filter)
      .populate('categoryId', 'cat_name type amount')
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      status: true,
      message: "Transections retrieved successfully",
      data: transections,
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET /transection/stats — Admin system-wide stats + top users leaderboard
const GetStats = async (req, res) => {
  try {
    const { CategoryModel } = require("../models/catagory.service");
    const { User } = require("../models/user.service");

    const [totalTransactions, totalUsers, allCategories, allTransactions] = await Promise.all([
      TransectionModel.countDocuments().catch(() => 0),
      User.countDocuments({ isDeleted: { $ne: true } }).catch(() => 0),
      CategoryModel.find().lean().catch(() => []),
      TransectionModel.find().populate('categoryId').lean().catch(() => []),
    ]);

    // Calculate totals from actual transactions + categories
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSavings = 0;

    (allTransactions || []).forEach((tx) => {
      const type = tx.categoryId?.type || 'expense';
      const amt = Number(tx.amount) || 0;
      if (type === 'income') totalIncome += amt;
      else if (type === 'savings') totalSavings += amt;
      else totalExpense += amt;
    });

    // If transactions list is small, add category baseline totals
    if (totalIncome === 0 && totalExpense === 0) {
      (allCategories || []).forEach((c) => {
        const amt = Number(c.amount) || 0;
        if (c.type === 'income') totalIncome += amt;
        else if (c.type === 'savings') totalSavings += amt;
        else totalExpense += amt;
      });
    }

    const totalBalance = totalIncome + totalSavings - totalExpense;

    // Top users by transaction count / volume
    let userTransactionCounts = [];
    try {
      userTransactionCounts = await TransectionModel.aggregate([
        { $group: { _id: '$userId', count: { $sum: 1 }, totalAmount: { $sum: '$amount' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]);
    } catch (e) {}

    const topUserIds = (userTransactionCounts || []).map(u => u._id);
    const topUsersInfo = await User.find({ _id: { $in: topUserIds } }, 'name email avatarUrl role createdAt').lean().catch(() => []);

    const topUsers = (userTransactionCounts || []).map(u => {
      const info = (topUsersInfo || []).find(ui => String(ui._id) === String(u._id));
      return {
        userId: u._id,
        transactionCount: u.count,
        totalAmount: u.totalAmount,
        userInfo: info || null,
      };
    });

    // All users with their individual transaction & category summary
    const allUsers = await User.find({ isDeleted: { $ne: true } }, 'name email avatarUrl role isApproved createdAt').lean().catch(() => []);
    const userStats = await Promise.all(
      (allUsers || []).map(async (user) => {
        const userTxs = (allTransactions || []).filter(t => String(t.userId) === String(user._id) || String(t.userId?._id) === String(user._id));
        const cats = (allCategories || []).filter(c => String(c.userId) === String(user._id));


        let inc = 0;
        let exp = 0;
        let sav = 0;

        if (userTxs.length > 0) {
          userTxs.forEach(t => {
            const type = t.categoryId?.type || 'expense';
            const amt = Number(t.amount) || 0;
            if (type === 'income') inc += amt;
            else if (type === 'savings') sav += amt;
            else exp += amt;
          });
        } else {
          cats.forEach(c => {
            const amt = Number(c.amount) || 0;
            if (c.type === 'income') inc += amt;
            else if (c.type === 'savings') sav += amt;
            else exp += amt;
          });
        }

        return {
          ...user,
          transactionCount: userTxs.length,
          totalIncome: inc,
          totalExpense: exp,
          totalSavings: sav,
          balance: inc + sav - exp,
        };
      })
    );

    res.json({
      status: true,
      data: {
        totalTransactions,
        totalUsers,
        totalIncome,
        totalExpense,
        totalSavings,
        totalBalance,
        topUsers,
        userStats,
      },
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

const Post = async (req, res) => {
  try {
    const { error } = validateTransection(req.body);
    if (error) {
      return res.status(400).json({ status: false, message: error.details[0].message });
    }
    const newTransection = new TransectionModel({
      amount: req.body.amount,
      categoryId: req.body.categoryId,
      userId: req.body.userId,
    });
    await newTransection.save();
    res.status(201).json({
      status: true,
      message: "Transection created successfully",
      data: newTransection,
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

const Put = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedTransection = await TransectionModel.findByIdAndUpdate(
      id,
      {
        amount: req.body.amount,
        categoryId: req.body.categoryId,
        userId: req.body.userId,
      },
      { new: true }
    );
    res.json({
      status: true,
      message: "Transection updated successfully",
      data: updatedTransection,
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

const Delete = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedTransection = await TransectionModel.findByIdAndDelete(id);
    if (!deletedTransection) {
      return res.status(404).json({ status: false, message: "Transection lama helin" });
    }
    res.json({
      status: true,
      message: "Transection deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

module.exports = { Get, GetStats, Post, Put, Delete };