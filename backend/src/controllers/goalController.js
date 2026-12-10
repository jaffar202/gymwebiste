import dbService from '../services/dataService.js';

// @desc    Get all fitness goals for user
// @route   GET /api/goals
// @access  Private
export const getGoals = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const goals = await dbService.goals.find(filter, { createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: goals.length,
      goals
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new fitness goal
// @route   POST /api/goals
// @access  Private
export const createGoal = async (req, res) => {
  try {
    const { title, category, targetValue, currentValue, unit, deadline, notes } = req.body;

    if (!title || targetValue === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide Title and Target Value.' });
    }

    const target = Number(targetValue);
    const current = Number(currentValue) || 0;
    const progressPercentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
    const isCompleted = progressPercentage >= 100;

    const newGoal = await dbService.goals.create({
      userId: req.user._id,
      title,
      category: category || 'Workout Frequency',
      targetValue: target,
      currentValue: current,
      unit: unit || 'workouts',
      deadline: deadline ? new Date(deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: isCompleted ? 'completed' : 'active',
      progressPercentage,
      notes: notes || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Fitness goal created successfully',
      goal: newGoal
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update fitness goal / progress
// @route   PUT /api/goals/:id
// @access  Private
export const updateGoal = async (req, res) => {
  try {
    const existing = await dbService.goals.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updates = { ...req.body };
    const target = updates.targetValue !== undefined ? Number(updates.targetValue) : existing.targetValue;
    const current = updates.currentValue !== undefined ? Number(updates.currentValue) : existing.currentValue;

    if (target > 0) {
      updates.progressPercentage = Math.min(100, Math.round((current / target) * 100));
      if (updates.progressPercentage >= 100 && existing.status === 'active') {
        updates.status = 'completed';
        // Send notification
        await dbService.notifications.create({
          userId: req.user._id,
          title: `Goal Achieved: ${existing.title}!`,
          message: `Incredible dedication! You have successfully achieved your target of ${target} ${existing.unit}.`,
          type: 'goal',
          link: '/app/goals'
        });
      }
    }

    const updated = await dbService.goals.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Goal updated successfully',
      goal: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete fitness goal
// @route   DELETE /api/goals/:id
// @access  Private
export const deleteGoal = async (req, res) => {
  try {
    const existing = await dbService.goals.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await dbService.goals.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

