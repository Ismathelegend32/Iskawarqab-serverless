const joi = require('joi');
const mongoose = require('mongoose');

const userValidationSchema = joi.object({
  name: joi.string().required(),
  email: joi.string().email().required(),
  password: joi.string().min(6).required(),
  role: joi.string().valid('admin', 'user').optional(),
  isApproved: joi.boolean().optional(),
  isDeleted: joi.boolean().optional(),
  avatarUrl: joi.string().allow(null, '').optional(),
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    avatarUrl: { type: String, default: null },
    role: { type: String, enum: ['admin', 'user'], default: 'user', index: true },
    isApproved: { type: Boolean, default: false, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Compound index for fast queries
userSchema.index({ isDeleted: 1, isApproved: 1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = { User, userValidationSchema };