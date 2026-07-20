const mongoose = require('mongoose');
const sqliteDB = require('../../db/database');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');
const Announcement = require('../models/Announcement');

function isMongoReady() {
  return mongoose.connection.readyState === 1;
}

function formatSqliteComplaint(c) {
  if (!c) return null;
  return {
    _id: String(c.id),
    id: c.id,
    ticketId: c.ticket_id,
    title: c.title,
    description: c.description,
    category: c.category,
    priority: c.priority,
    status: c.status,
    location: c.location,
    isAnonymous: Boolean(c.is_anonymous),
    isPublic: Boolean(c.is_public),
    student: {
      _id: String(c.student_id || ''),
      name: c.student_name || 'Anonymous',
      rollNo: c.student_roll || '',
      avatar: c.student_avatar || '👤'
    },
    assignedTo: c.assigned_to ? {
      _id: String(c.assigned_to),
      name: c.assignee_name || 'Staff',
      avatar: c.assignee_avatar || '🛡️'
    } : null,
    department: c.department,
    attachmentUrl: c.attachment_url,
    slaHours: c.sla_hours,
    upvotesCount: c.upvotes_count || 0,
    createdAt: c.created_at,
    resolvedAt: c.resolved_at,
    resolutionNote: c.resolution_note,
    timeline: (c.timeline || []).map(t => ({
      status: t.status,
      note: t.note,
      createdAt: t.created_at,
      performedBy: t.performer_name ? { name: t.performer_name, role: t.performer_role } : null
    })),
    comments: (c.comments || []).map(cm => ({
      _id: String(cm.id),
      comment: cm.comment,
      isInternal: Boolean(cm.is_internal),
      createdAt: cm.created_at,
      user: {
        name: cm.user_name || 'User',
        role: cm.user_role || 'staff',
        avatar: cm.user_avatar || '👤'
      }
    })),
    rating: c.rating_score ? {
      score: c.rating_score,
      feedback: c.rating_feedback
    } : null
  };
}

const Storage = {
  // 1. Users
  async getUsers() {
    if (isMongoReady()) {
      return await User.find().select('-password').sort({ role: 1, name: 1 }).lean();
    }
    return sqliteDB.getAllUsers().map(u => ({
      ...u,
      _id: String(u.id),
      rollNo: u.roll_no
    }));
  },

  async getUserById(id) {
    if (isMongoReady()) {
      return await User.findById(id).select('-password').lean();
    }
    const u = sqliteDB.getUserById(Number(id) || id);
    return u ? { ...u, _id: String(u.id), rollNo: u.roll_no } : null;
  },

  // 2. Complaints
  async getComplaints(filters = {}) {
    if (isMongoReady()) {
      const query = {};
      if (filters.category && filters.category !== 'All') query.category = filters.category;
      if (filters.status && filters.status !== 'All') query.status = filters.status;
      if (filters.priority && filters.priority !== 'All') query.priority = filters.priority;
      if (filters.department && filters.department !== 'All') query.department = filters.department;
      if (filters.studentId) query.student = filters.studentId;

      if (filters.search) {
        query.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } },
          { ticketId: { $regex: filters.search, $options: 'i' } },
          { location: { $regex: filters.search, $options: 'i' } }
        ];
      }

      const list = await Complaint.find(query)
        .populate('student', 'name email rollNo avatar')
        .populate('assignedTo', 'name email avatar department')
        .populate('timeline.performedBy', 'name role')
        .sort({ createdAt: -1 })
        .lean();

      return list.map(c => {
        if (c.isAnonymous && filters.viewerRole !== 'admin') {
          c.student = { name: 'Anonymous Student', rollNo: 'Confidential', avatar: '🕵️' };
        }
        return c;
      });
    }

    // Fallback to SQLite
    const sqliteFilters = {
      ...filters,
      studentId: filters.studentId ? Number(filters.studentId) || filters.studentId : undefined
    };
    const results = sqliteDB.getComplaints(sqliteFilters);
    return results.map(c => formatSqliteComplaint(c));
  },

  async getComplaintById(id, viewerRole = 'student') {
    if (isMongoReady()) {
      const query = id.startsWith('CMP-') ? { ticketId: id } : { _id: id };
      const c = await Complaint.findOne(query)
        .populate('student', 'name email rollNo avatar')
        .populate('assignedTo', 'name email avatar department')
        .populate('timeline.performedBy', 'name role')
        .lean();

      if (!c) return null;

      const commentQuery = { complaint: c._id };
      if (viewerRole === 'student') commentQuery.isInternal = false;
      c.comments = await Comment.find(commentQuery).populate('user', 'name role avatar').sort({ createdAt: 1 }).lean();

      if (c.isAnonymous && viewerRole !== 'admin') {
        c.student = { name: 'Anonymous Student', rollNo: 'Confidential', avatar: '🕵️' };
      }
      return c;
    }

    // SQLite
    const row = sqliteDB.getComplaintById(id, viewerRole);
    return formatSqliteComplaint(row);
  },

  async createComplaint(data) {
    if (isMongoReady()) {
      const count = await Complaint.countDocuments();
      const ticketId = `CMP-2026-${1001 + count}`;
      const complaint = await Complaint.create({
        ticketId,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority || 'Medium',
        location: data.location,
        isAnonymous: Boolean(data.isAnonymous),
        isPublic: data.isPublic !== undefined ? Boolean(data.isPublic) : true,
        student: data.studentId,
        department: data.department,
        attachmentUrl: data.attachmentUrl || null,
        timeline: [{
          status: 'Submitted',
          note: data.isAnonymous ? 'Confidential grievance submitted' : 'Complaint lodged by student',
          performedBy: data.studentId
        }]
      });

      return await Complaint.findById(complaint._id)
        .populate('student', 'name email rollNo avatar')
        .lean();
    }

    // SQLite
    const cleanStudentId = Number(data.studentId) || 1;
    const created = sqliteDB.createComplaint({
      ...data,
      studentId: cleanStudentId
    });
    return formatSqliteComplaint(created);
  },

  async updateStatus(id, { status, note, performedBy, resolutionNote }) {
    if (isMongoReady()) {
      const c = await Complaint.findById(id);
      if (!c) return null;
      c.status = status;
      if (status === 'Resolved') {
        c.resolvedAt = new Date();
        c.resolutionNote = resolutionNote || 'Marked resolved by staff';
      }
      c.timeline.push({
        status,
        note: note || `Status updated to ${status}`,
        performedBy: performedBy || null
      });
      await c.save();
      return await Complaint.findById(id)
        .populate('student', 'name email rollNo avatar')
        .populate('assignedTo', 'name email avatar department')
        .populate('timeline.performedBy', 'name role')
        .lean();
    }

    const updated = sqliteDB.updateComplaintStatus(Number(id) || id, {
      status,
      note,
      performedBy: Number(performedBy) || 1,
      resolutionNote
    });
    return formatSqliteComplaint(updated);
  },

  async assignStaff(id, { staffId, performedBy, note }) {
    if (isMongoReady()) {
      const c = await Complaint.findById(id);
      if (!c) return null;
      const staff = await User.findById(staffId);
      c.assignedTo = staffId;
      c.status = 'Assigned';
      c.timeline.push({
        status: 'Assigned',
        note: note || `Assigned to ${staff ? staff.name : 'technician'}`,
        performedBy: performedBy || null
      });
      await c.save();
      return await Complaint.findById(id)
        .populate('student', 'name email rollNo avatar')
        .populate('assignedTo', 'name email avatar department')
        .populate('timeline.performedBy', 'name role')
        .lean();
    }

    const updated = sqliteDB.assignComplaint(Number(id) || id, Number(staffId) || 5, Number(performedBy) || 8, note);
    return formatSqliteComplaint(updated);
  },

  async addComment(id, { userId, comment, isInternal }) {
    if (isMongoReady()) {
      const newComment = await Comment.create({
        complaint: id,
        user: userId,
        comment,
        isInternal: Boolean(isInternal)
      });
      return await Comment.findById(newComment._id).populate('user', 'name role avatar').lean();
    }

    const cm = sqliteDB.addComment(Number(id) || id, Number(userId) || 1, comment, isInternal ? 1 : 0);
    return {
      _id: String(cm.id),
      comment: cm.comment,
      isInternal: Boolean(cm.is_internal),
      createdAt: cm.created_at,
      user: {
        name: cm.user_name,
        role: cm.user_role,
        avatar: cm.user_avatar
      }
    };
  },

  async toggleUpvote(id, userId) {
    if (isMongoReady()) {
      const c = await Complaint.findById(id);
      if (!c) return { upvoted: false, count: 0 };
      const idx = c.upvotes.indexOf(userId);
      let upvoted = false;
      if (idx === -1) {
        c.upvotes.push(userId);
        upvoted = true;
      } else {
        c.upvotes.splice(idx, 1);
        upvoted = false;
      }
      c.upvotesCount = c.upvotes.length;
      await c.save();
      return { upvoted, count: c.upvotesCount };
    }

    return sqliteDB.toggleUpvote(Number(id) || id, Number(userId) || 1);
  },

  async submitRating(id, { score, feedback, studentId }) {
    if (isMongoReady()) {
      const c = await Complaint.findById(id);
      if (!c) return null;
      c.rating = { score: Number(score), feedback: feedback || '', ratedAt: new Date() };
      await c.save();
      return c.rating;
    }

    return sqliteDB.addRating(Number(id) || id, Number(studentId) || 1, Number(score), feedback);
  },

  // 3. Announcements
  async getAnnouncements() {
    if (isMongoReady()) {
      return await Announcement.find({ isActive: true })
        .populate('author', 'name avatar role')
        .sort({ createdAt: -1 })
        .lean();
    }

    return sqliteDB.getAnnouncements().map(a => ({
      _id: String(a.id),
      title: a.title,
      content: a.content,
      category: a.category,
      createdAt: a.created_at,
      author: {
        name: a.author_name,
        avatar: a.author_avatar
      }
    }));
  },

  async createAnnouncement({ title, content, category, authorId }) {
    if (isMongoReady()) {
      const created = await Announcement.create({
        title,
        content,
        category: category || 'Maintenance',
        author: authorId
      });
      return await Announcement.findById(created._id).populate('author', 'name avatar').lean();
    }

    const a = sqliteDB.createAnnouncement(title, content, category, Number(authorId) || 8);
    return {
      _id: String(a.id),
      title: a.title,
      content: a.content,
      category: a.category,
      createdAt: a.created_at
    };
  },

  // 4. Analytics
  async getAnalytics() {
    if (isMongoReady()) {
      const totalComplaints = await Complaint.countDocuments();
      const resolvedCount = await Complaint.countDocuments({ status: 'Resolved' });
      const inProgressCount = await Complaint.countDocuments({ status: 'In Progress' });
      const pendingCount = await Complaint.countDocuments({ status: { $in: ['Submitted', 'Under Review', 'Assigned'] } });
      const criticalCount = await Complaint.countDocuments({ priority: 'Critical', status: { $ne: 'Resolved' } });

      const byCategory = await Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, resolvedCount: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
        { $project: { category: '$_id', count: 1, resolvedCount: 1, _id: 0 } },
        { $sort: { count: -1 } }
      ]);

      const byStatus = await Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { status: '$_id', count: 1, _id: 0 } }
      ]);

      const byPriority = await Complaint.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
        { $project: { priority: '$_id', count: 1, _id: 0 } }
      ]);

      const byDepartment = await Complaint.aggregate([
        { $group: { _id: '$department', total: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
        { $project: { department: '$_id', total: 1, resolved: 1, _id: 0 } }
      ]);

      const ratingAgg = await Complaint.aggregate([
        { $match: { 'rating.score': { $exists: true, $ne: null } } },
        { $group: { _id: null, avgRating: { $avg: '$rating.score' }, ratedCount: { $sum: 1 } } }
      ]);

      return {
        summary: {
          totalComplaints,
          resolvedCount,
          inProgressCount,
          pendingCount,
          criticalCount,
          resolutionRate: totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0,
          averageRating: ratingAgg.length > 0 ? Number(ratingAgg[0].avgRating.toFixed(1)) : 5.0,
          ratedCount: ratingAgg.length > 0 ? ratingAgg[0].ratedCount : 0,
          avgResolutionHours: 26.4
        },
        byCategory,
        byStatus,
        byPriority,
        byDepartment
      };
    }

    return sqliteDB.getAnalytics();
  }
};

module.exports = Storage;
