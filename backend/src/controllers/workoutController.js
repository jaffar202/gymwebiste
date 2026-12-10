import dbService from '../services/dataService.js';

// @desc    Get all workouts for logged-in user
// @route   GET /api/workouts
// @access  Private
export const getWorkouts = async (req, res) => {
  try {
    const { category, search, startDate, endDate, limit = 50, page = 1 } = req.query;
    const filter = { userId: req.user._id };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.workoutDate = {};
      if (startDate) filter.workoutDate.$gte = new Date(startDate);
      if (endDate) filter.workoutDate.$lte = new Date(endDate);
    }

    let workouts = await dbService.workouts.find(filter, { workoutDate: -1 });

    if (search) {
      const q = search.toLowerCase();
      workouts = workouts.filter(w => 
        (w.workoutName && w.workoutName.toLowerCase().includes(q)) ||
        (w.exerciseName && w.exerciseName.toLowerCase().includes(q)) ||
        (w.category && w.category.toLowerCase().includes(q)) ||
        (w.notes && w.notes.toLowerCase().includes(q))
      );
    }

    const total = workouts.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = workouts.slice(startIndex, startIndex + Number(limit));

    return res.status(200).json({
      success: true,
      count: paginated.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      workouts: paginated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single workout
// @route   GET /api/workouts/:id
// @access  Private
export const getWorkoutById = async (req, res) => {
  try {
    const workout = await dbService.workouts.findById(req.params.id);
    if (!workout) {
      return res.status(404).json({ success: false, message: 'Workout not found' });
    }
    if (String(workout.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this workout' });
    }
    return res.status(200).json({ success: true, workout });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create workout
// @route   POST /api/workouts
// @access  Private
export const createWorkout = async (req, res) => {
  try {
    const { 
      workoutName, 
      exerciseName, 
      category, 
      sets, 
      repetitions, 
      weight, 
      duration, 
      caloriesBurned, 
      distance, 
      intensity, 
      notes, 
      workoutDate 
    } = req.body;

    if (!workoutName || !exerciseName) {
      return res.status(400).json({ success: false, message: 'Please provide Workout Name and Exercise Name.' });
    }

    // Auto-calculate approximate calories if not supplied
    let computedCalories = Number(caloriesBurned) || 0;
    if (!computedCalories) {
      const dur = Number(duration) || 45;
      const rateMap = { Strength: 7.5, Cardio: 10, HIIT: 12, Flexibility: 4.5, Endurance: 9 };
      computedCalories = Math.round(dur * (rateMap[category] || 8));
    }

    const newWorkout = await dbService.workouts.create({
      userId: req.user._id,
      workoutName,
      exerciseName,
      category: category || 'Strength',
      sets: Number(sets) || 3,
      repetitions: Number(repetitions) || 10,
      weight: Number(weight) || 0,
      duration: Number(duration) || 45,
      caloriesBurned: computedCalories,
      distance: Number(distance) || 0,
      intensity: intensity || 'High',
      notes: notes || '',
      workoutDate: workoutDate ? new Date(workoutDate) : new Date(),
      completed: true
    });

    // Check goals for workout frequency
    const goals = await dbService.goals.find({ userId: req.user._id, status: 'active' });
    for (const goal of goals) {
      if (goal.category === 'Workout Frequency' || goal.category === 'Daily Activity') {
        const updatedVal = (goal.currentValue || 0) + 1;
        const progressPct = Math.min(100, Math.round((updatedVal / goal.targetValue) * 100));
        const isCompleted = progressPct >= 100;
        await dbService.goals.findByIdAndUpdate(goal._id, {
          currentValue: updatedVal,
          progressPercentage: progressPct,
          status: isCompleted ? 'completed' : 'active'
        });

        if (isCompleted) {
          await dbService.notifications.create({
            userId: req.user._id,
            title: `Goal Achieved: ${goal.title}!`,
            message: `Congratulations! You have reached 100% of your ${goal.title} target. Keep the momentum going!`,
            type: 'goal',
            link: '/app/goals'
          });
        }
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Workout logged successfully',
      workout: newWorkout
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update workout
// @route   PUT /api/workouts/:id
// @access  Private
export const updateWorkout = async (req, res) => {
  try {
    const existing = await dbService.workouts.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Workout not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to edit this workout' });
    }

    const updated = await dbService.workouts.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Workout updated successfully',
      workout: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete workout
// @route   DELETE /api/workouts/:id
// @access  Private
export const deleteWorkout = async (req, res) => {
  try {
    const existing = await dbService.workouts.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Workout not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this workout' });
    }

    await dbService.workouts.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Workout deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get summary statistics for user workouts
// @route   GET /api/workouts/stats/overview
// @access  Private
export const getWorkoutStats = async (req, res) => {
  try {
    const workouts = await dbService.workouts.find({ userId: req.user._id });

    const totalWorkouts = workouts.length;
    const totalMinutes = workouts.reduce((sum, w) => sum + (Number(w.duration) || 0), 0);
    const totalCaloriesBurned = workouts.reduce((sum, w) => sum + (Number(w.caloriesBurned) || 0), 0);
    const totalWeightLifted = workouts.reduce((sum, w) => sum + ((Number(w.weight) || 0) * (Number(w.sets) || 1) * (Number(w.repetitions) || 1)), 0);

    const categoryBreakdown = {
      Strength: workouts.filter(w => w.category === 'Strength').length,
      Cardio: workouts.filter(w => w.category === 'Cardio').length,
      HIIT: workouts.filter(w => w.category === 'HIIT').length,
      Flexibility: workouts.filter(w => w.category === 'Flexibility').length,
      Endurance: workouts.filter(w => w.category === 'Endurance').length,
    };

    return res.status(200).json({
      success: true,
      stats: {
        totalWorkouts,
        totalMinutes,
        totalCaloriesBurned,
        totalWeightLifted,
        categoryBreakdown
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

