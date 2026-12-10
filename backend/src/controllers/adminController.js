import dbService from '../services/dataService.js';
import { getDBStatus } from '../config/db.js';

// @desc    Get administrator platform dashboard overview metrics
// @route   GET /api/admin/dashboard
// @access  Admin
export const getAdminDashboard = async (req, res) => {
  try {
    const [users, workouts, nutrition, tickets, goals] = await Promise.all([
      dbService.users.find({}, { createdAt: -1 }),
      dbService.workouts.find({}),
      dbService.nutrition.find({}),
      dbService.support.find({}, { createdAt: -1 }),
      dbService.goals.find({})
    ]);

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive !== false).length;
    const totalWorkouts = workouts.length;
    const totalNutrition = nutrition.length;
    const openTickets = tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length;
    const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;

    // Recent 5 users
    const recentUsers = users.slice(0, 5).map(u => {
      const { password, ...safe } = u;
      return safe;
    });

    // Recent 5 support tickets
    const recentTickets = tickets.slice(0, 5);

    // Platform system status
    const dbStatus = getDBStatus();

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalWorkouts,
        totalNutrition,
        openTickets,
        resolvedTickets,
        totalGoals: goals.length,
        dbStatus
      },
      recentUsers,
      recentTickets
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users with search and filter
// @route   GET /api/admin/users
// @access  Admin
export const getAllUsers = async (req, res) => {
  try {
    const { search, role, status, page = 1, limit = 50 } = req.query;
    let users = await dbService.users.find({}, { createdAt: -1 });

    if (role && role !== 'all') {
      users = users.filter(u => u.role === role);
    }

    if (status && status !== 'all') {
      const isActive = status === 'active';
      users = users.filter(u => (u.isActive !== false) === isActive);
    }

    if (search) {
      const q = search.toLowerCase();
      users = users.filter(u => 
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q))
      );
    }

    const total = users.length;
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginated = users.slice(startIndex, startIndex + Number(limit)).map(u => {
      const { password, ...safe } = u;
      return safe;
    });

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      users: paginated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user active/inactive status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Admin
export const toggleUserStatus = async (req, res) => {
  try {
    const targetUser = await dbService.users.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (String(targetUser._id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate your own administrator account' });
    }

    const currentStatus = targetUser.isActive !== false;
    const newStatus = !currentStatus;

    const updated = await dbService.users.findByIdAndUpdate(
      req.params.id,
      { isActive: newStatus },
      { new: true }
    );

    const { password, ...safe } = updated;
    return res.status(200).json({
      success: true,
      message: `User account ${newStatus ? 'activated' : 'deactivated'} successfully`,
      user: safe
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Admin
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role. Must be user or admin.' });
    }

    const targetUser = await dbService.users.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updated = await dbService.users.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    const { password, ...safe } = updated;
    return res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
      user: safe
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user account with safety checks
// @route   DELETE /api/admin/users/:id
// @access  Admin
export const deleteUser = async (req, res) => {
  try {
    const targetUser = await dbService.users.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (String(targetUser._id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own administrator account' });
    }

    // Cascade delete user data
    await Promise.all([
      dbService.users.findByIdAndDelete(req.params.id),
      dbService.workouts.deleteMany({ userId: req.params.id }),
      dbService.nutrition.deleteMany({ userId: req.params.id }),
      dbService.progress.deleteMany({ userId: req.params.id }),
      dbService.goals.deleteMany({ userId: req.params.id }),
      dbService.notifications.deleteMany({ userId: req.params.id }),
      dbService.reminders.deleteMany({ userId: req.params.id }),
      dbService.support.deleteMany({ userId: req.params.id })
    ]);

    return res.status(200).json({
      success: true,
      message: 'User account and associated records permanently deleted'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all support tickets across platform
// @route   GET /api/admin/support
// @access  Admin
export const getAllTickets = async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    let tickets = await dbService.support.find({}, { createdAt: -1 });

    if (status && status !== 'all') {
      tickets = tickets.filter(t => t.status === status);
    }
    if (category && category !== 'all') {
      tickets = tickets.filter(t => t.category === category);
    }
    if (priority && priority !== 'all') {
      tickets = tickets.filter(t => t.priority === priority);
    }

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update support ticket status and reply as Admin
// @route   PUT /api/admin/support/:id
// @access  Admin
export const updateTicket = async (req, res) => {
  try {
    const { status, replyMessage } = req.body;
    const ticket = await dbService.support.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const updates = {};
    if (status) updates.status = status;

    if (replyMessage) {
      const reply = {
        sender: req.user.name + ' (Support Admin)',
        role: 'admin',
        message: replyMessage,
        createdAt: new Date()
      };
      updates.replies = [...(ticket.replies || []), reply];
      if (!status) updates.status = 'In Progress';
    }

    const updated = await dbService.support.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Ticket updated successfully',
      ticket: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get system health and reports
// @route   GET /api/admin/reports
// @access  Admin
export const getSystemReports = async (req, res) => {
  try {
    const [users, workouts, nutrition, progress, goals, tickets] = await Promise.all([
      dbService.users.find({}),
      dbService.workouts.find({}),
      dbService.nutrition.find({}),
      dbService.progress.find({}),
      dbService.goals.find({}),
      dbService.support.find({})
    ]);

    const dbStatus = getDBStatus();
    const uptime = process.uptime();
    const memory = process.memoryUsage();

    return res.status(200).json({
      success: true,
      report: {
        generatedAt: new Date().toISOString(),
        system: {
          nodeVersion: process.version,
          platform: process.platform,
          uptimeSeconds: Math.round(uptime),
          memoryUsageMB: {
            rss: (memory.rss / (1024 * 1024)).toFixed(2),
            heapTotal: (memory.heapTotal / (1024 * 1024)).toFixed(2),
            heapUsed: (memory.heapUsed / (1024 * 1024)).toFixed(2)
          },
          database: dbStatus
        },
        collectionCounts: {
          users: users.length,
          workouts: workouts.length,
          nutrition: nutrition.length,
          progress: progress.length,
          goals: goals.length,
          supportTickets: tickets.length
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

