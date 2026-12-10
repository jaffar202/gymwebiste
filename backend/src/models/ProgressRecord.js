import mongoose from 'mongoose';

const progressRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: Date, default: Date.now, index: true },
  weight: { type: Number, required: true, min: 20, max: 300 }, // in kg
  height: { type: Number, default: 178 }, // in cm
  chest: { type: Number, default: 0 }, // in cm
  waist: { type: Number, default: 0 }, // in cm
  arm: { type: Number, default: 0 }, // in cm
  hip: { type: Number, default: 0 }, // in cm
  runTime: { type: Number, default: 0 }, // 5k time in mins
  liftWeight: { type: Number, default: 0 }, // bench press or max lift kg
  notes: { type: String, default: '' },
  photoUrl: { type: String, default: '' }
}, {
  timestamps: true
});

export const ProgressRecord = mongoose.models.ProgressRecord || mongoose.model('ProgressRecord', progressRecordSchema);
export default ProgressRecord;

