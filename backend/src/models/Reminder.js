import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  type: { 
    type: String, 
    enum: ['workout', 'meal', 'goal', 'water', 'sleep'], 
    default: 'workout' 
  },
  time: { type: String, default: '08:00' }, // HH:mm format
  days: [{ type: String }], // e.g. ['Mon', 'Wed', 'Fri']
  isActive: { type: Boolean, default: true },
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

export const Reminder = mongoose.models.Reminder || mongoose.model('Reminder', reminderSchema);
export default Reminder;

