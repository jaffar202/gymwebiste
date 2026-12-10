import dbService from '../services/dataService.js';

// @desc    Get comprehensive analytics for user dashboard and analytics page
// @route   GET /api/analytics/dashboard
// @access  Private
export const getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch user records
    const [workouts, nutrition, progress, goals, reminders, notifications] = await Promise.all([
      dbService.workouts.find({ userId }),
      dbService.nutrition.find({ userId }),
      dbService.progress.find({ userId }, { date: 1 }),
      dbService.goals.find({ userId }),
      dbService.reminders.find({ userId, isActive: true }),
      dbService.notifications.find({ userId, read: false })
    ]);

    // Overview numbers
    const totalWorkouts = workouts.length;
    const totalCaloriesBurned = workouts.reduce((s, w) => s + (Number(w.caloriesBurned) || 0), 0);
    const currentWeight = req.user.currentWeight || (progress.length > 0 ? progress[progress.length - 1].weight : 75);
    const activeGoals = goals.filter(g => g.status === 'active').length;
    const completedGoals = goals.filter(g => g.status === 'completed').length;

    // Weekly activity (Last 7 Days)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const last7Days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = dayNames[d.getDay()];

      const dayWorkouts = workouts.filter(w => {
        const wDate = new Date(w.workoutDate).toISOString().split('T')[0];
        return wDate === dateStr;
      });

      const dayCaloriesBurned = dayWorkouts.reduce((s, w) => s + (Number(w.caloriesBurned) || 0), 0);
      const dayDuration = dayWorkouts.reduce((s, w) => s + (Number(w.duration) || 0), 0);

      const dayNutrition = nutrition.filter(n => {
        const nDate = new Date(n.date).toISOString().split('T')[0];
        return nDate === dateStr;
      });

      const dayCaloriesConsumed = dayNutrition.reduce((s, n) => s + (Number(n.calories) || 0), 0);

      last7Days.push({
        date: dateStr,
        day: dayLabel,
        workouts: dayWorkouts.length,
        caloriesBurned: dayCaloriesBurned,
        caloriesConsumed: dayCaloriesConsumed,
        duration: dayDuration
      });
    }

    // Category breakdown
    const categories = ['Strength', 'Cardio', 'HIIT', 'Flexibility', 'Endurance'];
    const categoryDistribution = categories.map(cat => ({
      name: cat,
      count: workouts.filter(w => w.category === cat).length
    }));

    // Macronutrient totals across recent logs
    const totalProtein = nutrition.reduce((s, n) => s + (Number(n.protein) || 0), 0);
    const totalCarbs = nutrition.reduce((s, n) => s + (Number(n.carbohydrates) || 0), 0);
    const totalFats = nutrition.reduce((s, n) => s + (Number(n.fats) || 0), 0);
    const macroSum = (totalProtein * 4) + (totalCarbs * 4) + (totalFats * 9) || 1;

    const macroPercentages = {
      protein: Math.round(((totalProtein * 4) / macroSum) * 100),
      carbs: Math.round(((totalCarbs * 4) / macroSum) * 100),
      fats: Math.round(((totalFats * 9) / macroSum) * 100)
    };

    // Weight progression series (chronological)
    const weightTrend = progress.map(p => ({
      date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weight: p.weight,
      chest: p.chest,
      waist: p.waist,
      arm: p.arm,
      liftWeight: p.liftWeight
    }));

    // Recent activities (top 5)
    const recentWorkouts = workouts.slice(0, 5);
    const recentNutrition = nutrition.slice(0, 5);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalWorkouts,
          totalCaloriesBurned,
          currentWeight,
          activeGoals,
          completedGoals,
          unreadNotifications: notifications.length,
          activeReminders: reminders.length
        },
        weeklyActivity: last7Days,
        categoryDistribution,
        macros: {
          totalProtein,
          totalCarbs,
          totalFats,
          macroPercentages
        },
        weightTrend,
        recentWorkouts,
        recentNutrition,
        goals: goals.slice(0, 4)
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

