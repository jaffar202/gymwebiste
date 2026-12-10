import dbService from '../services/dataService.js';

// @desc    Get reminders for user
// @route   GET /api/reminders
// @access  Private
export const getReminders = async (req, res) => {
  try {
    const reminders = await dbService.reminders.find({ userId: req.user._id });
    return res.status(200).json({
      success: true,
      count: reminders.length,
      reminders
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create reminder
// @route   POST /api/reminders
// @access  Private
export const createReminder = async (req, res) => {
  try {
    const { title, type, time, days, notes } = req.body;

    if (!title || !time) {
      return res.status(400).json({ success: false, message: 'Please provide Title and Time.' });
    }

    const newReminder = await dbService.reminders.create({
      userId: req.user._id,
      title,
      type: type || 'workout',
      time,
      days: days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      isActive: true,
      notes: notes || ''
    });

    return res.status(201).json({
      success: true,
      message: 'Reminder scheduled successfully',
      reminder: newReminder
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update reminder
// @route   PUT /api/reminders/:id
// @access  Private
export const updateReminder = async (req, res) => {
  try {
    const existing = await dbService.reminders.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const updated = await dbService.reminders.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Reminder updated',
      reminder: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete reminder
// @route   DELETE /api/reminders/:id
// @access  Private
export const deleteReminder = async (req, res) => {
  try {
    const existing = await dbService.reminders.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Reminder not found' });
    }
    if (String(existing.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await dbService.reminders.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Reminder deleted'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

