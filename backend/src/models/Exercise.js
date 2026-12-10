import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Strength', 'Cardio', 'HIIT', 'Flexibility', 'Endurance'],
    default: 'Strength'
  },
  muscleGroup: { 
    type: String, 
    required: true, 
    enum: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'],
    default: 'Full Body'
  },
  equipment: { 
    type: String, 
    enum: ['Barbell', 'Dumbbell', 'Machine', 'Bodyweight', 'Cable', 'Kettlebell', 'Cardio Machine', 'None'],
    default: 'Bodyweight'
  },
  difficulty: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  instructions: [{ type: String }],
  defaultSets: { type: Number, default: 3 },
  defaultReps: { type: Number, default: 10 },
  caloriesPerMinute: { type: Number, default: 8 },
  imageUrl: { type: String, default: '' },
  isCustom: { type: Boolean, default: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, {
  timestamps: true
});

export const Exercise = mongoose.models.Exercise || mongoose.model('Exercise', exerciseSchema);
export default Exercise;

