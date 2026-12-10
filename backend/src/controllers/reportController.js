import dbService from '../services/dataService.js';

// @desc    Get aggregated data for user report exports (PDF / CSV)
// @route   GET /api/reports/data
// @access  Private
export const getReportData = async (req, res) => {
  try {
    const { type = 'summary', startDate, endDate } = req.query;
    const userId = req.user._id;

    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);
    const hasDate = Boolean(startDate || endDate);

    let report = {};

    if (type === 'workouts' || type === 'summary' || type === 'all') {
      const wFilter = { userId };
      if (hasDate) wFilter.workoutDate = dateFilter;
      const workouts = await dbService.workouts.find(wFilter, { workoutDate: -1 });
      report.workouts = workouts;
    }

    if (type === 'nutrition' || type === 'summary' || type === 'all') {
      const nFilter = { userId };
      if (hasDate) nFilter.date = dateFilter;
      const nutrition = await dbService.nutrition.find(nFilter, { date: -1 });
      report.nutrition = nutrition;
    }

    if (type === 'progress' || type === 'summary' || type === 'all') {
      const pFilter = { userId };
      if (hasDate) pFilter.date = dateFilter;
      const progress = await dbService.progress.find(pFilter, { date: -1 });
      report.progress = progress;
    }

    if (type === 'goals' || type === 'summary' || type === 'all') {
      const goals = await dbService.goals.find({ userId });
      report.goals = goals;
    }

    // High level summary stats
    const totalWorkouts = (report.workouts || []).length;
    const totalCaloriesBurned = (report.workouts || []).reduce((s, w) => s + (Number(w.caloriesBurned) || 0), 0);
    const totalMealsLogged = (report.nutrition || []).length;
    const totalCaloriesConsumed = (report.nutrition || []).reduce((s, n) => s + (Number(n.calories) || 0), 0);
    const activeGoalsCount = (report.goals || []).filter(g => g.status === 'active').length;
    const completedGoalsCount = (report.goals || []).filter(g => g.status === 'completed').length;

    report.meta = {
      generatedAt: new Date().toISOString(),
      userName: req.user.name,
      userEmail: req.user.email,
      reportType: type,
      summary: {
        totalWorkouts,
        totalCaloriesBurned,
        totalMealsLogged,
        totalCaloriesConsumed,
        activeGoalsCount,
        completedGoalsCount
      }
    };

    return res.status(200).json({
      success: true,
      report
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

