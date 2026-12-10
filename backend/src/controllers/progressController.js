import dbService from '../services/dataService.js';

// @desc    Get all progress records for user
// @route   GET /api/progress
// @access  Private
export const getRecords = async (req, res) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;
    const filter = { userId: req.user._id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await dbService.progress.find(filter, { date: 1 }); // chronological for charts

    return res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create progress record
// @route   POST /api/progress
// @access  Private
export const createRecord = async (req, res) => {
  try {
    const { weight, height, chest, waist, arm, hip, runTime, liftWeight, notes, photoUrl, date } = req.body;

    if (!weight) {
      return res.status(400).json({ success: false, message: 'Please provide body weight.' });
    }

    const newRecord = await dbService.progress.create({
      userId: req.user._id,
      weight: Number(weight),
      height: Number(height) || req.user.height || 178,
      chest: Number(chest) || 0,
      waist: Number(waist) || 0,
      arm: Number(arm) || 0,
      hip: Number(hip) || 0,
      runTime: Number(runTime) || 0,
      liftWeight: Number(liftWeight) || 0,
      notes: notes || '',
      photoUrl: photoUrl || '',
      date: date ? new Date(date) : new Date()
    });

    // Update current weight in user profile
    await dbService.users.findByIdAndUpdate(req.user._id, { currentWeight: Number(weight) });

    // Check goals for Weight Loss or Muscle Gain
    const goals = await dbService.goals.find({ userId: req.user._id, status: 'active' });
    for (const goal of goals) {
      if (goal.category === 'Weight Loss' || goal.category === 'Muscle Gain') {
        const currentW = Number(weight);
        const progressPct = Math.min(100, Math.max(0, Math.round((currentW / goal.targetValue) * 100)));
        await dbService.goals.findByIdAndUpdate(goal._id, {
          currentValue: currentW,
          progressPercentage: progressPct
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Body progress record saved',
      record: newRecord
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update progress record
// @route   PUT /api/progress/:id
// @access  Private
export const updateRecord = async (req, res) => {
  try {
    const existing = await dbService.progress.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Progress record not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updated = await dbService.progress.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Progress record updated',
      record: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete progress record
// @route   DELETE /api/progress/:id
// @access  Private
export const deleteRecord = async (req, res) => {
  try {
    const existing = await dbService.progress.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Progress record not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await dbService.progress.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Progress record deleted'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Compare initial vs current progress
// @route   GET /api/progress/compare
// @access  Private
export const compareProgress = async (req, res) => {
  try {
    const records = await dbService.progress.find({ userId: req.user._id }, { date: 1 });
    if (records.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No progress records found for comparison',
        initial: null,
        current: null,
        delta: null
      });
    }

    const initial = records[0];
    const current = records[records.length - 1];

    const delta = {
      weight: (current.weight - initial.weight).toFixed(1),
      chest: ((current.chest || 0) - (initial.chest || 0)).toFixed(1),
      waist: ((current.waist || 0) - (initial.waist || 0)).toFixed(1),
      arm: ((current.arm || 0) - (initial.arm || 0)).toFixed(1),
      hip: ((current.hip || 0) - (initial.hip || 0)).toFixed(1),
      liftWeight: ((current.liftWeight || 0) - (initial.liftWeight || 0)).toFixed(1),
      daysBetween: Math.round((new Date(current.date) - new Date(initial.date)) / (1000 * 60 * 60 * 24))
    };

    return res.status(200).json({
      success: true,
      initial,
      current,
      delta
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

