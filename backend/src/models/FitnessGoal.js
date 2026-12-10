import mongoose from 'mongoose';

const fitnessGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: [
      'Workout Frequency', 
      'Daily Activity', 
      'Running Distance', 
      'Strength Performance', 
      'Nutrition Tracking', 
      'Weight Loss', 
      'Muscle Gain'
    ],
    default: 'Workout Frequency'
  },
  targetValue: { type: Number, required: true, min: 0 },
  currentValue: { type: Number, default: 0, min: 0 },
  unit: { type: String, default: 'workouts' },
  deadline: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  status: { type: String, enum: ['active', 'completed', 'paused'], default: 'active' },
  progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

fitnessGoalSchema.pre('save', function(next) {
  if (this.targetValue > 0) {
    this.progressPercentage = Math.min(100, Math.round((this.currentValue / this.targetValue) * 100));
    if (this.progressPercentage >= 100 && this.status === 'active') {
      this.status = 'completed';
    }
  }
  next();
});

export const FitnessGoal = mongoose.models.FitnessGoal || mongoose.model('FitnessGoal', fitnessGoalSchema);
export default FitnessGoal;

