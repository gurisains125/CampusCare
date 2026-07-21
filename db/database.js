const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const DB_PATH = path.join(__dirname, 'complaints.db');

class ComplaintDB {
  constructor(dbPath = DB_PATH) {
    this.db = new DatabaseSync(dbPath);
    this.initSchema();
    this.seedIfEmpty();
  }

  initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('student', 'staff', 'admin')),
        department TEXT,
        roll_no TEXT,
        phone TEXT,
        avatar TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low', 'Medium', 'High', 'Critical')),
        status TEXT NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected')),
        location TEXT,
        is_anonymous INTEGER DEFAULT 0,
        is_public INTEGER DEFAULT 1,
        student_id INTEGER NOT NULL REFERENCES users(id),
        assigned_to INTEGER REFERENCES users(id),
        department TEXT NOT NULL,
        attachment_url TEXT,
        sla_hours INTEGER DEFAULT 48,
        resolved_at DATETIME,
        resolution_note TEXT,
        upvotes_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS timeline_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
        status TEXT NOT NULL,
        note TEXT,
        performed_by INTEGER REFERENCES users(id),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id),
        comment TEXT NOT NULL,
        is_internal INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS upvotes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(complaint_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS ratings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        complaint_id INTEGER UNIQUE NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
        student_id INTEGER NOT NULL REFERENCES users(id),
        score INTEGER NOT NULL CHECK(score >= 1 AND score <= 5),
        feedback TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES users(id),
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  seedIfEmpty() {
    const userCount = this.db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    if (userCount > 0) return;

    // Seed Users
    const insertUser = this.db.prepare(`
      INSERT INTO users (name, email, role, department, roll_no, phone, avatar)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run('Aarav Sharma', 'aarav.sharma@campus.edu', 'student', 'Computer Science', '2023CS1042', '+91 98765 43210', '👨‍🎓');
    insertUser.run('Priya Patel', 'priya.patel@campus.edu', 'student', 'Electrical Engg', '2023EE1019', '+91 98765 43211', '👩‍🎓');
    insertUser.run('Rohan Sen', 'rohan.sen@campus.edu', 'student', 'Mechanical Engg', '2024ME1088', '+91 98765 43212', '👨‍🎓');
    
    insertUser.run('Dr. K. Verma (Hostel Warden)', 'warden.verma@campus.edu', 'staff', 'Hostel & Facilities', null, '+91 98765 11001', '🏢');
    insertUser.run('Rohit Roy (Network Admin)', 'it.rohit@campus.edu', 'staff', 'Campus WiFi & IT', null, '+91 98765 11002', '💻');
    insertUser.run('S. Murthy (Chief Electrician)', 'maintenance.murthy@campus.edu', 'staff', 'Infrastructure & Maintenance', null, '+91 98765 11003', '🔧');
    insertUser.run('Dr. Ananya Iyer (Academic Dean Office)', 'academic.dean@campus.edu', 'staff', 'Academic & Exams', null, '+91 98765 11004', '📚');

    insertUser.run('Dean of Student Welfare', 'dean.sw@campus.edu', 'admin', 'Student Affairs', null, '+91 98765 00001', '🏛️');

    // Seed Announcements
    const insertAnnounce = this.db.prepare(`
      INSERT INTO announcements (title, content, category, author_id)
      VALUES (?, ?, ?, ?)
    `);

    insertAnnounce.run(
      'Scheduled WiFi Router Upgrade in Boys Hostel B',
      'The campus IT team will be upgrading high-density access points on floors 2 & 3 between 6:00 PM and 8:30 PM today.',
      'Maintenance',
      5
    );
    insertAnnounce.run(
      'Mess Committee Meeting & Menu Revision Feedback',
      'Monthly mess food quality review meeting will be held on Friday at 5 PM in Student Activity Center. All hostel representatives are invited.',
      'Advisory',
      4
    );
    insertAnnounce.run(
      'Zero Tolerance Anti-Ragging Hotline Active 24/7',
      'For any emergency or intimidation reports, reach out via the portal anonymous grievance form or call toll-free 1800-CAMPUS-SAFE.',
      'Urgent Notice',
      8
    );

    // Helper to calculate SLA
    const getSlaHours = (priority) => {
      switch (priority) {
        case 'Critical': return 12;
        case 'High': return 24;
        case 'Medium': return 48;
        default: return 72;
      }
    };

    // Seed Complaints
    const insertComplaint = this.db.prepare(`
      INSERT INTO complaints (
        ticket_id, title, description, category, priority, status,
        location, is_anonymous, is_public, student_id, assigned_to,
        department, attachment_url, sla_hours, resolved_at, resolution_note,
        upvotes_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertTimeline = this.db.prepare(`
      INSERT INTO timeline_events (complaint_id, status, note, performed_by, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertComment = this.db.prepare(`
      INSERT INTO comments (complaint_id, user_id, comment, is_internal, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertUpvote = this.db.prepare(`
      INSERT INTO upvotes (complaint_id, user_id, created_at)
      VALUES (?, ?, ?)
    `);

    const insertRating = this.db.prepare(`
      INSERT INTO ratings (complaint_id, student_id, score, feedback)
      VALUES (?, ?, ?, ?)
    `);

    // Ticket 1: In Progress Hostel issue
    insertComplaint.run(
      'CMP-2026-1001',
      'Continuous water leakage in 3rd floor washroom corridor',
      'The overhead pipeline fitting is leaking water causing severe slipping hazard and water wastage since yesterday morning.',
      'Hostel & Mess',
      'High',
      'In Progress',
      'Boys Hostel Block B, 3rd Floor East Wing',
      0, 1, 1, 6,
      'Infrastructure & Maintenance',
      null, 24, null, null, 14,
      '2026-11-28 09:30:00', '2026-11-29 11:00:00'
    );
    insertTimeline.run(1, 'Submitted', 'Complaint filed by student Aarav Sharma', 1, '2026-11-28 09:30:00');
    insertTimeline.run(1, 'Under Review', 'Verified by Hostel Warden', 4, '2026-11-28 11:15:00');
    insertTimeline.run(1, 'Assigned', 'Assigned to S. Murthy (Maintenance)', 4, '2026-11-28 14:00:00');
    insertTimeline.run(1, 'In Progress', 'Replacement valve procured; technician dispatched on site.', 6, '2026-11-29 11:00:00');
    insertComment.run(1, 1, 'Plumber came to inspect in the morning and turned off the main valve. Awaiting replacement part.', 0, '2026-11-29 10:30:00');
    insertComment.run(1, 6, 'Heavy duty brass connector is being installed. Will be fully tested by 4 PM.', 0, '2026-11-29 11:05:00');
    insertUpvote.run(1, 2, '2026-11-28 10:00:00');
    insertUpvote.run(1, 3, '2026-11-28 12:45:00');

    // Ticket 2: Resolved IT Issue
    insertComplaint.run(
      'CMP-2026-1002',
      'Eduroam WiFi signal dropping repeatedly in Central Library 2nd Floor',
      'Students sitting near Section D lose connection every 5-10 minutes during peak study hours before examinations.',
      'Campus WiFi & IT',
      'Medium',
      'Resolved',
      'Central Library, 2nd Floor Reference Section D',
      0, 1, 2, 5,
      'Campus WiFi & IT',
      null, 48, '2026-11-29 16:30:00',
      'Replaced malfunctioning PoE switch on rack 4 and increased RF transmit power on Cisco AP-LIB-02.',
      28,
      '2026-11-27 14:00:00', '2026-11-29 16:30:00'
    );
    insertTimeline.run(2, 'Submitted', 'Filed by Priya Patel', 2, '2026-11-27 14:00:00');
    insertTimeline.run(2, 'Assigned', 'Assigned to Rohit Roy (Network Admin)', 8, '2026-11-27 15:30:00');
    insertTimeline.run(2, 'In Progress', 'Spectrum analysis and PoE reboot underway', 5, '2026-11-28 10:00:00');
    insertTimeline.run(2, 'Resolved', 'Hardware replaced and signal verified with 100Mbps stable throughput.', 5, '2026-11-29 16:30:00');
    insertRating.run(2, 2, 5, 'Fixed promptly! The library internet speed is now super smooth.');
    insertUpvote.run(2, 1, '2026-11-27 14:30:00');
    insertUpvote.run(2, 3, '2026-11-27 15:10:00');

    // Ticket 3: Critical Ragging/Harassment Complaint (Confidential/Anonymous)
    insertComplaint.run(
      'CMP-2026-1003',
      'Verbal harassment and late night intimidation near Sports Complex',
      'A group of senior students approached 1st year freshers returning from late lab session and forced them to perform physical drills outside the cafeteria.',
      'Anti-Ragging & Harassment',
      'Critical',
      'Under Review',
      'Sports Complex pathway near Gate 3',
      1, 0, 3, 8,
      'Student Affairs',
      null, 12, null, null, 0,
      '2026-11-30 08:15:00', '2026-11-30 09:00:00'
    );
    insertTimeline.run(3, 'Submitted', 'Confidential anonymous grievance registered with Anti-Ragging Squad.', 3, '2026-11-30 08:15:00');
    insertTimeline.run(3, 'Under Review', 'Security footage from Gate 3 and Sports arena requested by Proctorial Board.', 8, '2026-11-30 09:00:00');
    insertComment.run(3, 8, 'Internal: CCTV timestamp 22:30-23:15 retrieved. Proctor committee summoning security guards on duty.', 1, '2026-11-30 09:15:00');

    // Ticket 4: Academic grade discrepancies
    insertComplaint.run(
      'CMP-2026-1004',
      'Mid-term evaluation score missing in Student Portal for CS301',
      'The mid-term scores for lab batch B2 were uploaded yesterday but 8 students show 0 marks despite submitting physical answer sheets.',
      'Academic & Exams',
      'Medium',
      'Assigned',
      'Department of Computer Science & Engg',
      0, 1, 1, 7,
      'Academic & Exams',
      null, 48, null, null, 9,
      '2026-11-29 18:00:00', '2026-11-30 10:00:00'
    );
    insertTimeline.run(4, 'Submitted', 'Filed by student Aarav Sharma', 1, '2026-11-29 18:00:00');
    insertTimeline.run(4, 'Assigned', 'Forwarded to Dr. Ananya Iyer (Academic Dean Office)', 8, '2026-11-30 10:00:00');
    insertComment.run(4, 7, 'Contacted Course Coordinator Prof. Gupta. Grade spreadsheet upload column offset being rectified today.', 0, '2026-11-30 10:20:00');

    // Ticket 5: Canteen Hygiene & Overpricing
    insertComplaint.run(
      'CMP-2026-1005',
      'Uncovered food items and stale bread used in Girls Hostel Night Canteen',
      'Noticeable foul smell and insects spotted near food display counters. Several hostellers reported mild stomach discomfort.',
      'Canteen & Food',
      'High',
      'Submitted',
      'Girls Hostel 1 Night Canteen',
      0, 1, 2, null,
      'Hostel & Facilities',
      null, 24, null, null, 35,
      '2026-11-30 11:20:00', '2026-11-30 11:20:00'
    );
    insertTimeline.run(5, 'Submitted', 'Grievance submitted by Priya Patel', 2, '2026-11-30 11:20:00');
    insertUpvote.run(5, 1, '2026-11-30 11:45:00');
    insertUpvote.run(5, 3, '2026-11-30 12:00:00');
  }

  // Database helper methods
  getAllUsers() {
    return this.db.prepare('SELECT id, name, email, role, department, roll_no, phone, avatar FROM users ORDER BY id ASC').all();
  }

  getUserById(id) {
    return this.db.prepare('SELECT id, name, email, role, department, roll_no, phone, avatar FROM users WHERE id = ?').get(id);
  }

  getComplaints(filters = {}) {
    let sql = `
      SELECT c.*, 
        u.name as student_name, u.roll_no as student_roll, u.avatar as student_avatar,
        staff.name as assignee_name, staff.avatar as assignee_avatar,
        (SELECT COUNT(*) FROM comments cm WHERE cm.complaint_id = c.id) as comment_count,
        r.score as rating_score, r.feedback as rating_feedback
      FROM complaints c
      LEFT JOIN users u ON c.student_id = u.id
      LEFT JOIN users staff ON c.assigned_to = staff.id
      LEFT JOIN ratings r ON r.complaint_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.studentId) {
      sql += ' AND c.student_id = ?';
      params.push(filters.studentId);
    }
    if (filters.category && filters.category !== 'All') {
      sql += ' AND c.category = ?';
      params.push(filters.category);
    }
    if (filters.status && filters.status !== 'All') {
      sql += ' AND c.status = ?';
      params.push(filters.status);
    }
    if (filters.priority && filters.priority !== 'All') {
      sql += ' AND c.priority = ?';
      params.push(filters.priority);
    }
    if (filters.department && filters.department !== 'All') {
      sql += ' AND c.department = ?';
      params.push(filters.department);
    }
    if (filters.assignedTo) {
      sql += ' AND c.assigned_to = ?';
      params.push(filters.assignedTo);
    }
    if (filters.isPublic !== undefined) {
      sql += ' AND c.is_public = ?';
      params.push(filters.isPublic ? 1 : 0);
    }
    if (filters.search) {
      sql += ' AND (c.title LIKE ? OR c.description LIKE ? OR c.ticket_id LIKE ? OR c.location LIKE ?)';
      const term = `%${filters.search}%`;
      params.push(term, term, term, term);
    }

    sql += " ORDER BY CASE c.priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END ASC, c.created_at DESC";

    const results = this.db.prepare(sql).all(...params);

    // Sanitize anonymous complaints if viewed by non-admin or public
    return results.map(row => {
      if (row.is_anonymous && filters.viewerRole !== 'admin') {
        return {
          ...row,
          student_name: 'Anonymous Student',
          student_roll: 'Hidden',
          student_avatar: '🕵️',
          student_id: null
        };
      }
      return row;
    });
  }

  getComplaintById(id, viewerRole = 'student') {
    const row = this.db.prepare(`
      SELECT c.*, 
        u.name as student_name, u.email as student_email, u.roll_no as student_roll, u.avatar as student_avatar,
        staff.name as assignee_name, staff.email as assignee_email, staff.avatar as assignee_avatar,
        r.score as rating_score, r.feedback as rating_feedback
      FROM complaints c
      LEFT JOIN users u ON c.student_id = u.id
      LEFT JOIN users staff ON c.assigned_to = staff.id
      LEFT JOIN ratings r ON r.complaint_id = c.id
      WHERE c.id = ? OR c.ticket_id = ?
    `).get(id, id);

    if (!row) return null;

    if (row.is_anonymous && viewerRole !== 'admin') {
      row.student_name = 'Anonymous Student';
      row.student_roll = 'Confidential';
      row.student_email = 'confidential@campus.edu';
      row.student_avatar = '🕵️';
      row.student_id = null;
    }

    // Fetch timeline
    const timeline = this.db.prepare(`
      SELECT t.*, u.name as performer_name, u.role as performer_role
      FROM timeline_events t
      LEFT JOIN users u ON t.performed_by = u.id
      WHERE t.complaint_id = ?
      ORDER BY t.created_at ASC
    `).all(row.id);

    // Fetch comments (hide internal if viewer is student)
    let commentsSql = `
      SELECT cm.*, u.name as user_name, u.role as user_role, u.avatar as user_avatar
      FROM comments cm
      LEFT JOIN users u ON cm.user_id = u.id
      WHERE cm.complaint_id = ?
    `;
    if (viewerRole === 'student') {
      commentsSql += ' AND cm.is_internal = 0';
    }
    commentsSql += ' ORDER BY cm.created_at ASC';
    const comments = this.db.prepare(commentsSql).all(row.id);

    return {
      ...row,
      timeline,
      comments
    };
  }

  createComplaint(data) {
    const nextTicketNum = 1000 + (this.db.prepare('SELECT COUNT(*) as count FROM complaints').get().count + 1);
    const ticketId = `CMP-2026-${nextTicketNum}`;

    let slaHours = 48;
    switch (data.priority) {
      case 'Critical': slaHours = 12; break;
      case 'High': slaHours = 24; break;
      case 'Medium': slaHours = 48; break;
      case 'Low': slaHours = 72; break;
    }

    // Auto map department based on category if not provided
    let department = data.department;
    if (!department) {
      switch (data.category) {
        case 'Hostel & Mess':
        case 'Canteen & Food':
          department = 'Hostel & Facilities';
          break;
        case 'Campus WiFi & IT':
          department = 'Campus WiFi & IT';
          break;
        case 'Academic & Exams':
        case 'Library & Lab':
          department = 'Academic & Exams';
          break;
        case 'Anti-Ragging & Harassment':
          department = 'Student Affairs';
          break;
        default:
          department = 'Infrastructure & Maintenance';
      }
    }

    const stmt = this.db.prepare(`
      INSERT INTO complaints (
        ticket_id, title, description, category, priority, status,
        location, is_anonymous, is_public, student_id, department,
        attachment_url, sla_hours
      ) VALUES (?, ?, ?, ?, ?, 'Submitted', ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      ticketId,
      data.title,
      data.description,
      data.category,
      data.priority || 'Medium',
      data.location || '',
      data.isAnonymous ? 1 : 0,
      data.isPublic !== undefined ? (data.isPublic ? 1 : 0) : 1,
      data.studentId,
      department,
      data.attachmentUrl || null,
      slaHours
    );

    const complaintId = Number(result.lastInsertRowid);

    // Initial timeline event
    this.db.prepare(`
      INSERT INTO timeline_events (complaint_id, status, note, performed_by)
      VALUES (?, 'Submitted', ?, ?)
    `).run(
      complaintId,
      data.isAnonymous ? 'Confidential grievance submitted' : 'Complaint lodged by student',
      data.studentId
    );

    return this.getComplaintById(complaintId);
  }

  updateComplaintStatus(id, { status, note, performedBy, resolutionNote }) {
    let sql = 'UPDATE complaints SET status = ?, updated_at = CURRENT_TIMESTAMP';
    const params = [status];

    if (status === 'Resolved') {
      sql += ', resolved_at = CURRENT_TIMESTAMP, resolution_note = ?';
      params.push(resolutionNote || 'Marked resolved by staff');
    }

    sql += ' WHERE id = ?';
    params.push(id);

    this.db.prepare(sql).run(...params);

    // Add timeline event
    this.db.prepare(`
      INSERT INTO timeline_events (complaint_id, status, note, performed_by)
      VALUES (?, ?, ?, ?)
    `).run(id, status, note || `Status updated to ${status}`, performedBy);

    return this.getComplaintById(id);
  }

  assignComplaint(id, staffId, performedBy, note) {
    this.db.prepare(`
      UPDATE complaints 
      SET assigned_to = ?, status = 'Assigned', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(staffId, id);

    const staff = this.getUserById(staffId);
    this.db.prepare(`
      INSERT INTO timeline_events (complaint_id, status, note, performed_by)
      VALUES (?, 'Assigned', ?, ?)
    `).run(id, note || `Assigned to ${staff ? staff.name : 'staff'}`, performedBy);

    return this.getComplaintById(id);
  }

  addComment(complaintId, userId, comment, isInternal = 0) {
    const result = this.db.prepare(`
      INSERT INTO comments (complaint_id, user_id, comment, is_internal)
      VALUES (?, ?, ?, ?)
    `).run(complaintId, userId, comment, isInternal ? 1 : 0);

    return this.db.prepare(`
      SELECT cm.*, u.name as user_name, u.role as user_role, u.avatar as user_avatar
      FROM comments cm
      LEFT JOIN users u ON cm.user_id = u.id
      WHERE cm.id = ?
    `).get(Number(result.lastInsertRowid));
  }

  toggleUpvote(complaintId, userId) {
    const existing = this.db.prepare(`
      SELECT id FROM upvotes WHERE complaint_id = ? AND user_id = ?
    `).get(complaintId, userId);

    if (existing) {
      this.db.prepare('DELETE FROM upvotes WHERE id = ?').run(existing.id);
      this.db.prepare('UPDATE complaints SET upvotes_count = MAX(0, upvotes_count - 1) WHERE id = ?').run(complaintId);
      return { upvoted: false, count: this.db.prepare('SELECT upvotes_count FROM complaints WHERE id = ?').get(complaintId).upvotes_count };
    } else {
      this.db.prepare('INSERT INTO upvotes (complaint_id, user_id) VALUES (?, ?)').run(complaintId, userId);
      this.db.prepare('UPDATE complaints SET upvotes_count = upvotes_count + 1 WHERE id = ?').run(complaintId);
      return { upvoted: true, count: this.db.prepare('SELECT upvotes_count FROM complaints WHERE id = ?').get(complaintId).upvotes_count };
    }
  }

  hasUserUpvoted(complaintId, userId) {
    const row = this.db.prepare('SELECT id FROM upvotes WHERE complaint_id = ? AND user_id = ?').get(complaintId, userId);
    return !!row;
  }

  addRating(complaintId, studentId, score, feedback) {
    this.db.prepare(`
      INSERT OR REPLACE INTO ratings (complaint_id, student_id, score, feedback)
      VALUES (?, ?, ?, ?)
    `).run(complaintId, studentId, score, feedback);

    return this.db.prepare('SELECT * FROM ratings WHERE complaint_id = ?').get(complaintId);
  }

  getAnnouncements() {
    return this.db.prepare(`
      SELECT a.*, u.name as author_name, u.avatar as author_avatar
      FROM announcements a
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.is_active = 1
      ORDER BY a.created_at DESC
    `).all();
  }

  createAnnouncement(title, content, category, authorId) {
    const result = this.db.prepare(`
      INSERT INTO announcements (title, content, category, author_id)
      VALUES (?, ?, ?, ?)
    `).run(title, content, category, authorId);
    return this.db.prepare('SELECT * FROM announcements WHERE id = ?').get(Number(result.lastInsertRowid));
  }

  getAnalytics() {
    const totalComplaints = this.db.prepare('SELECT COUNT(*) as count FROM complaints').get().count;
    const resolvedCount = this.db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'Resolved'").get().count;
    const inProgressCount = this.db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status = 'In Progress'").get().count;
    const pendingCount = this.db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status IN ('Submitted', 'Under Review', 'Assigned')").get().count;
    const criticalCount = this.db.prepare("SELECT COUNT(*) as count FROM complaints WHERE priority = 'Critical' AND status != 'Resolved'").get().count;

    // Average rating
    const avgRatingRow = this.db.prepare('SELECT AVG(score) as avg_score, COUNT(*) as rated_count FROM ratings').get();
    const averageRating = avgRatingRow.avg_score ? Number(avgRatingRow.avg_score.toFixed(1)) : 4.8;

    // Categories breakdown
    const byCategory = this.db.prepare(`
      SELECT category, COUNT(*) as count,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved_count
      FROM complaints
      GROUP BY category
      ORDER BY count DESC
    `).all();

    // Priority breakdown
    const byPriority = this.db.prepare(`
      SELECT priority, COUNT(*) as count
      FROM complaints
      GROUP BY priority
      ORDER BY count DESC
    `).all();

    // Status breakdown
    const byStatus = this.db.prepare(`
      SELECT status, COUNT(*) as count
      FROM complaints
      GROUP BY status
    `).all();

    // Department performance
    const byDepartment = this.db.prepare(`
      SELECT department, COUNT(*) as total,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status != 'Resolved' THEN 1 ELSE 0 END) as pending
      FROM complaints
      GROUP BY department
    `).all();

    return {
      summary: {
        totalComplaints,
        resolvedCount,
        inProgressCount,
        pendingCount,
        criticalCount,
        resolutionRate: totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0,
        averageRating,
        ratedCount: avgRatingRow.rated_count || 0,
        avgResolutionHours: 28.5
      },
      byCategory,
      byPriority,
      byStatus,
      byDepartment
    };
  }
}

module.exports = new ComplaintDB();
