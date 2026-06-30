const Storage = require('../services/storage');

const getDepartmentForCategory = (category) => {
  switch (category) {
    case 'Hostel & Mess':
    case 'Canteen & Food':
      return 'Hostel & Facilities';
    case 'Campus WiFi & IT':
      return 'Campus WiFi & IT';
    case 'Academic & Exams':
    case 'Library & Lab':
      return 'Academic & Exams';
    case 'Anti-Ragging & Harassment':
      return 'Student Affairs';
    default:
      return 'Infrastructure & Maintenance';
  }
};

// @desc    Get all complaints with filters
// @route   GET /api/complaints
exports.getComplaints = async (req, res) => {
  try {
    const filters = {
      category: req.query.category,
      status: req.query.status,
      priority: req.query.priority,
      department: req.query.department,
      studentId: req.query.studentId,
      search: req.query.search,
      viewerRole: req.query.viewerRole || 'student'
    };

    const complaints = await Storage.getComplaints(filters);
    res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get single complaint by ID or Ticket ID
// @route   GET /api/complaints/:id
exports.getComplaintById = async (req, res) => {
  try {
    const { id } = req.params;
    const { viewerRole } = req.query;

    const complaint = await Storage.getComplaintById(id, viewerRole);
    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    res.status(200).json({ success: true, data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Create new complaint
// @route   POST /api/complaints
exports.createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      location,
      isAnonymous,
      isPublic,
      studentId,
      department,
      attachmentUrl
    } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({ success: false, error: 'Title, description, category, and location are required' });
    }

    const dept = department || getDepartmentForCategory(category);

    // Fallback studentId if not passed from client
    let finalStudentId = studentId;
    if (!finalStudentId) {
      const users = await Storage.getUsers();
      const firstStudent = users.find(u => u.role === 'student');
      finalStudentId = firstStudent ? (firstStudent._id || firstStudent.id) : 1;
    }

    const created = await Storage.createComplaint({
      title,
      description,
      category,
      priority: priority || 'Medium',
      location,
      isAnonymous: Boolean(isAnonymous),
      isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
      studentId: finalStudentId,
      department: dept,
      attachmentUrl: attachmentUrl || null
    });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error('Error in createComplaint:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Update complaint status
// @route   PATCH /api/complaints/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status, note, performedBy, resolutionNote } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    const updated = await Storage.updateStatus(req.params.id, {
      status,
      note,
      performedBy,
      resolutionNote
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Assign complaint to staff member
// @route   PATCH /api/complaints/:id/assign
exports.assignStaff = async (req, res) => {
  try {
    const { staffId, performedBy, note } = req.body;
    if (!staffId) {
      return res.status(400).json({ success: false, error: 'staffId is required' });
    }

    const updated = await Storage.assignStaff(req.params.id, {
      staffId,
      performedBy,
      note
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Add discussion comment / internal note
// @route   POST /api/complaints/:id/comments
exports.addComment = async (req, res) => {
  try {
    const { userId, comment, isInternal } = req.body;
    if (!comment) {
      return res.status(400).json({ success: false, error: 'Comment text is required' });
    }

    const newComment = await Storage.addComment(req.params.id, {
      userId: userId || 1,
      comment,
      isInternal: Boolean(isInternal)
    });

    res.status(201).json({ success: true, data: newComment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Toggle upvote on complaint
// @route   POST /api/complaints/:id/upvote
exports.toggleUpvote = async (req, res) => {
  try {
    const { userId } = req.body;
    const result = await Storage.toggleUpvote(req.params.id, userId || 1);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Submit student rating & feedback on resolved complaint
// @route   POST /api/complaints/:id/rate
exports.submitRating = async (req, res) => {
  try {
    const { score, feedback, studentId } = req.body;
    if (!score) {
      return res.status(400).json({ success: false, error: 'Score is required' });
    }

    const rating = await Storage.submitRating(req.params.id, {
      score,
      feedback,
      studentId: studentId || 1
    });

    res.status(200).json({ success: true, data: rating });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
