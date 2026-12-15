const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  // Optional: Google sign-up users have no local password.
  password: { type: String, select: false },
  googleId: { type: String, unique: true, sparse: true, index: true },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  role: { type: String, enum: ['superadmin', 'admin', 'user'], default: 'user', index: true },
  // New sign-ups start pending and cannot sign in until a superadmin approves.
  // Default stays 'approved' only so pre-existing accounts keep working;
  // every sign-up route sets 'pending' explicitly.
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved', index: true },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (this.password && this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});
userSchema.methods.comparePassword = function (candidate) {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};
userSchema.methods.toPublic = function () {
  return { id: this._id, name: this.name, email: this.email, role: this.role, status: this.status, authProvider: this.authProvider, createdAt: this.createdAt };
};

module.exports = mongoose.model('User', userSchema);
