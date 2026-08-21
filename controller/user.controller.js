const bcrypt = require('bcryptjs');
const { User, userValidationSchema } = require('../models/user.service');

// Helper: strip password before returning user object
const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl || null,
  role: user.role || 'user',
  isApproved: Boolean(user.isApproved),
  isDeleted: Boolean(user.isDeleted),
  deletedAt: user.deletedAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// GET users with status filter: status=active | status=pending | status=deleted | status=all
const GET = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};

    if (status === 'pending') {
      query = { isDeleted: false, isApproved: false };
    } else if (status === 'deleted') {
      query = { isDeleted: true };
    } else if (status === 'active') {
      query = { isDeleted: false, isApproved: true };
    } else if (status !== 'all') {
      query = { isDeleted: false };
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).lean();
    res.status(200).json(users);
  } catch (err) {
    console.error('GET /users error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

const GETBYID = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Register / Create user
const POST = async (req, res) => {
  try {
    const body = {
      name: String(req.body.name || '').trim(),
      email: String(req.body.email || '').trim().toLowerCase(),
      password: String(req.body.password || ''),
    };

    const existUser = await User.findOne({ email: body.email });
    if (existUser) {
      return res.status(400).json({ error: 'Email-kani horay ayaa loo isticmaalay' });
    }

    const { error } = userValidationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Check total count: First user in database becomes Super Admin & auto-approved!
    const totalUsers = await User.countDocuments();
    const isFirstUser = totalUsers === 0;

    const role = req.body.role || (isFirstUser ? 'admin' : 'user');
    const isApproved = isFirstUser ? true : (req.body.isApproved !== undefined ? req.body.isApproved : false);

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(body.password, saltRounds);

    const newUser = new User({
      name: body.name,
      email: body.email,
      password: hashedPassword,
      avatarUrl: req.body.avatarUrl || null,
      role,
      isApproved,
      isDeleted: false,
    });

    await newUser.save();

    res.status(201).json({
      status: true,
      message: isApproved
        ? 'Account cusub ayaa la abuuray'
        : 'Account-kaaga waa la diwaan geliyay! Wuxuu sugaayaa approval-ka Admin-ka.',
      user: sanitizeUser(newUser),
    });
  } catch (err) {
    console.error('POST /users error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Login user
const LOGIN = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email iyo Password-ka waa loo baahan yahay' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Email-kan ma diwaan gashan' });
    }

    // Check soft-delete status (Recycle Bin)
    if (user.isDeleted) {
      return res.status(403).json({
        error: 'Account-kaaga waxaa loo diray Recycle Bin (Waa la tirtiray). La xiriir admin-ka si loo restore gareeyo.',
      });
    }

    // Check approval status
    if (!user.isApproved) {
      return res.status(403).json({
        error: 'Account-kaaga wuxuu sugaayaa approval-ka Admin-ka. Fadlan sug inta lagu xaqiijinayo.',
      });
    }

    // Compare bcrypt password
    let passwordMatch = false;
    if (user.password && user.password.startsWith('$2')) {
      passwordMatch = await bcrypt.compare(password, user.password);
    } else {
      passwordMatch = user.password === password;
      if (passwordMatch) {
        user.password = await bcrypt.hash(password, 12);
        await user.save();
      }
    }

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Password-ka waa khalad' });
    }

    res.status(200).json({
      status: true,
      message: 'Soo dhawoow! Login si guul leh ayaa loo sameyay',
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('POST /users/login error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Update user details or profile picture (avatarUrl)
const PUT = async (req, res) => {
  try {
    const updateData = {};

    if (req.body.name) updateData.name = String(req.body.name).trim();
    if (req.body.email) {
      const email = String(req.body.email).trim().toLowerCase();
      const existUser = await User.findOne({ email });
      if (existUser && String(existUser._id) !== String(req.params.id)) {
        return res.status(400).json({ error: 'Email-kani horay ayaa loo isticmaalay' });
      }
      updateData.email = email;
    }
    if (req.body.password) {
      updateData.password = await bcrypt.hash(String(req.body.password), 12);
    }
    if (req.body.avatarUrl !== undefined) {
      updateData.avatarUrl = req.body.avatarUrl;
    }
    if (req.body.role) {
      updateData.role = req.body.role;
    }
    if (req.body.isApproved !== undefined) {
      updateData.isApproved = req.body.isApproved;
    }

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, { returnDocument: 'after' }).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ status: true, user: sanitizeUser(updatedUser) });
  } catch (err) {
    console.error('PUT /users/:id error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Approve user
const APPROVE = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { returnDocument: 'after' }
    ).select('-password');

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.status(200).json({ status: true, message: 'User-ka waa la approved gareeyay', user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Soft delete user (moves to Recycle Bin)
const SOFT_DELETE = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, deletedAt: new Date() },
      { returnDocument: 'after' }
    ).select('-password');

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.status(200).json({ status: true, message: 'User-ka waxaa loo diray Recycle Bin', user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Restore user from Recycle Bin
const RESTORE = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false, deletedAt: null },
      { returnDocument: 'after' }
    ).select('-password');

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.status(200).json({ status: true, message: 'User-ka waa la soo celiyay (Restored)', user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Permanent delete from DB
const PERMANENT_DELETE = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.status(200).json({ status: true, message: 'User-ka si buuxda ayaa looga tirtiray database-ka' });
  } catch (err) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  GET,
  GETBYID,
  POST,
  PUT,
  LOGIN,
  APPROVE,
  SOFT_DELETE,
  RESTORE,
  PERMANENT_DELETE,
};