import mongoose from 'mongoose';

const workoutSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  workoutName: { type: String, required: true, trim: true },
  exerciseName: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Strength', 'Cardio', 'HIIT', 'Flexibility', 'Endurance'],
    default: 'Strength',
    index: true
  },
  sets: { type: Number, default: 3, min: 1 },
  repetitions: { type: Number, default: 10, min: 0 },
  weight: { type: Number, default: 0, min: 0 }, // in kg
  duration: { type: Number, default: 45, min: 1 }, // in minutes
  caloriesBurned: { type: Number, default: 350, min: 0 },
  distance: { type: Number, default: 0 }, // in km
  intensity: { type: String, enum: ['Low', 'Moderate', 'High', 'Maximum'], default: 'High' },
  notes: { type: String, default: '' },
  workoutDate: { type: Date, default: Date.now, index: true },
  completed: { type: Boolean, default: true }
}, {
  timestamps: true
});

export const Workout = mongoose.models.Workout || mongoose.model('Workout', workoutSchema);
export default Workout;

