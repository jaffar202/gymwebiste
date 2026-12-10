import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, trim: true, unique: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  height: { type: Number, default: 178 }, // in cm
  currentWeight: { type: Number, default: 78.5 }, // in kg
  targetWeight: { type: Number, default: 75.0 }, // in kg
  unitPreference: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
  fitnessLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Elite'], default: 'Intermediate' },
  bio: { type: String, default: 'Pushing boundaries every day. Consistent action creates greatness.' },
  isActive: { type: Boolean, default: true },
  notificationsEnabled: { type: Boolean, default: true },
  emailAlerts: { type: Boolean, default: true },
  theme: { type: String, default: 'dark-red' },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date }
}, {
  timestamps: true
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;

