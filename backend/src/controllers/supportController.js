import dbService from '../services/dataService.js';

// @desc    Get tickets for current user
// @route   GET /api/support
// @access  Private
export const getUserTickets = async (req, res) => {
  try {
    const tickets = await dbService.support.find(
      { userId: req.user._id },
      { createdAt: -1 }
    );

    return res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create support ticket
// @route   POST /api/support
// @access  Private
export const createTicket = async (req, res) => {
  try {
    const { subject, category, priority, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Please provide Subject and Message.' });
    }

    const newTicket = await dbService.support.create({
      userId: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      subject,
      category: category || 'General',
      priority: priority || 'Medium',
      message,
      status: 'Open',
      replies: []
    });

    return res.status(201).json({
      success: true,
      message: 'Support ticket submitted successfully. Our team will review it promptly.',
      ticket: newTicket
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add reply to ticket
// @route   POST /api/support/:id/reply
// @access  Private
export const addReply = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Reply message cannot be empty.' });
    }

    const ticket = await dbService.support.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (String(ticket.userId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const reply = {
      sender: req.user.name,
      role: req.user.role,
      message,
      createdAt: new Date()
    };

    const updatedReplies = [...(ticket.replies || []), reply];
    const newStatus = req.user.role === 'admin' ? 'In Progress' : ticket.status;

    const updated = await dbService.support.findByIdAndUpdate(
      req.params.id,
      { replies: updatedReplies, status: newStatus },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Reply posted',
      ticket: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

