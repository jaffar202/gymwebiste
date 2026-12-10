import dbService from '../services/dataService.js';

// @desc    Get nutrition entries for user
// @route   GET /api/nutrition
// @access  Private
export const getEntries = async (req, res) => {
  try {
    const { date, mealType, startDate, endDate, search } = req.query;
    const filter = { userId: req.user._id };

    if (mealType && mealType !== 'All') {
      filter.mealType = mealType;
    }

    if (date) {
      // Single day filter
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      filter.date = { $gte: dayStart, $lte: dayEnd };
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    let entries = await dbService.nutrition.find(filter, { date: -1 });

    if (search) {
      const q = search.toLowerCase();
      entries = entries.filter(e => 
        e.foodName.toLowerCase().includes(q) ||
        e.mealType.toLowerCase().includes(q)
      );
    }

    return res.status(200).json({
      success: true,
      count: entries.length,
      entries
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create nutrition entry
// @route   POST /api/nutrition
// @access  Private
export const createEntry = async (req, res) => {
  try {
    const { foodName, mealType, quantity, unit, calories, protein, carbohydrates, carbs, fats, date, notes } = req.body;

    if (!foodName || calories === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide Food Name and Calories.' });
    }

    const newEntry = await dbService.nutrition.create({
      userId: req.user._id,
      foodName,
      mealType: mealType || 'Breakfast',
      quantity: Number(quantity) || 1,
      unit: unit || 'serving',
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbohydrates: Number(carbohydrates || carbs) || 0,
      fats: Number(fats) || 0,
      date: date ? new Date(date) : new Date(),
      notes: notes || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Nutrition entry logged successfully',
      entry: newEntry
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update nutrition entry
// @route   PUT /api/nutrition/:id
// @access  Private
export const updateEntry = async (req, res) => {
  try {
    const existing = await dbService.nutrition.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Nutrition entry not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updated = await dbService.nutrition.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Nutrition entry updated',
      entry: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete nutrition entry
// @route   DELETE /api/nutrition/:id
// @access  Private
export const deleteEntry = async (req, res) => {
  try {
    const existing = await dbService.nutrition.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Nutrition entry not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await dbService.nutrition.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Nutrition entry deleted'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get daily nutrition summary
// @route   GET /api/nutrition/daily-summary
// @access  Private
export const getDailySummary = async (req, res) => {
  try {
    const targetDate = req.query.date ? new Date(req.query.date) : new Date();
    const dayStart = new Date(targetDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(targetDate);
    dayEnd.setHours(23, 59, 59, 999);

    const entries = await dbService.nutrition.find({
      userId: req.user._id,
      date: { $gte: dayStart, $lte: dayEnd }
    });

    const targetCalories = 2400; // standard baseline or configurable
    const targetProtein = 180;
    const targetCarbs = 260;
    const targetFats = 70;

    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    const meals = {
      Breakfast: { calories: 0, items: [] },
      Lunch: { calories: 0, items: [] },
      Dinner: { calories: 0, items: [] },
      Snacks: { calories: 0, items: [] }
    };

    for (const item of entries) {
      const c = Number(item.calories) || 0;
      const p = Number(item.protein) || 0;
      const carb = Number(item.carbohydrates) || 0;
      const f = Number(item.fats) || 0;

      totalCalories += c;
      totalProtein += p;
      totalCarbs += carb;
      totalFats += f;

      const mType = item.mealType || 'Snacks';
      if (meals[mType]) {
        meals[mType].calories += c;
        meals[mType].items.push(item);
      }
    }

    return res.status(200).json({
      success: true,
      date: targetDate.toISOString().split('T')[0],
      summary: {
        totalCalories,
        targetCalories,
        calorieRemaining: Math.max(0, targetCalories - totalCalories),
        caloriePercentage: Math.min(100, Math.round((totalCalories / targetCalories) * 100)),
        totalProtein,
        targetProtein,
        totalCarbs,
        targetCarbs,
        totalFats,
        targetFats,
        meals
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

