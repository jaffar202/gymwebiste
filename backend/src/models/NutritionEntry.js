import mongoose from 'mongoose';

const nutritionEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  foodName: { type: String, required: true, trim: true },
  mealType: { 
    type: String, 
    required: true, 
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snacks'],
    default: 'Breakfast',
    index: true
  },
  quantity: { type: Number, default: 1, min: 0.1 },
  unit: { type: String, default: 'serving' },
  calories: { type: Number, required: true, min: 0 },
  protein: { type: Number, default: 0, min: 0 }, // in grams
  carbohydrates: { type: Number, default: 0, min: 0 }, // in grams
  fats: { type: Number, default: 0, min: 0 }, // in grams
  date: { type: Date, default: Date.now, index: true },
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

export const NutritionEntry = mongoose.models.NutritionEntry || mongoose.model('NutritionEntry', nutritionEntrySchema);
export default NutritionEntry;

