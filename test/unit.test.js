const db = require('../db/database.js');

function runUnitTests() {
  console.log('🧪 Running CampusCare Comprehensive Unit & Logic Test Suite...\n');

  let passed = 0;
  let failed = 0;

  function assert(desc, condition) {
    if (condition) {
      console.log(`  ✅ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${desc}`);
      failed++;
    }
  }

  // 1. Users
  const users = db.getAllUsers();
  assert('Database contains seeded users (students, staff, admin)', users.length >= 8);
  const student = users.find(u => u.role === 'student');
  const staff = users.find(u => u.role === 'staff');
  const admin = users.find(u => u.role === 'admin');
  assert('Student user exists', !!student);
  assert('Staff user exists', !!staff);
  assert('Admin user exists', !!admin);

  // 2. Complaint Creation
  const newTicket = db.createComplaint({
    title: 'Lab 203 Projector Lamp Burnout',
    description: 'The overhead HDMI projector lamp burned out midway through Operating Systems lecture.',
    category: 'Campus WiFi & IT',
    priority: 'High',
    location: 'Academic Block 1 - Room 203',
    isAnonymous: false,
    isPublic: true,
    studentId: student.id
  });

  assert('Ticket created with formatted ticket_id', !!newTicket && newTicket.ticket_id.startsWith('CMP-2026-'));
  assert('Ticket priority is High', newTicket.priority === 'High');
  assert('Ticket SLA is 24 hours for High priority', newTicket.sla_hours === 24);
  assert('Initial timeline event created', newTicket.timeline.length >= 1 && newTicket.timeline[0].status === 'Submitted');

  // 3. Assignment
  const assigned = db.assignComplaint(newTicket.id, staff.id, admin.id, 'Assigned to IT Admin');
  assert('Status changes to Assigned', assigned.status === 'Assigned');
  assert('Assigned staff matches', assigned.assigned_to === staff.id);
  assert('Timeline records assignment event', assigned.timeline.some(t => t.status === 'Assigned'));

  // 4. Comments
  const comment = db.addComment(newTicket.id, staff.id, 'Procuring replacement bulb from inventory.', 0);
  assert('Comment added successfully', comment && comment.comment.includes('replacement bulb'));
  
  const internalComment = db.addComment(newTicket.id, admin.id, 'Internal note: Vendor invoice approved.', 1);
  assert('Internal staff-only comment added', internalComment && internalComment.is_internal === 1);

  // Verify student view hides internal comments
  const studentView = db.getComplaintById(newTicket.id, 'student');
  const staffView = db.getComplaintById(newTicket.id, 'staff');
  assert('Student view does not see internal comment', !studentView.comments.some(c => c.is_internal === 1));
  assert('Staff view sees internal comment', staffView.comments.some(c => c.is_internal === 1));

  // 5. Status update to In Progress and Resolved
  db.updateComplaintStatus(newTicket.id, {
    status: 'In Progress',
    note: 'Technician on-site installing lamp',
    performedBy: staff.id
  });
  const inProg = db.getComplaintById(newTicket.id);
  assert('Status updated to In Progress', inProg.status === 'In Progress');

  db.updateComplaintStatus(newTicket.id, {
    status: 'Resolved',
    note: 'Lamp installed and color calibrated',
    performedBy: staff.id,
    resolutionNote: 'Successfully replaced Epson bulb and tested display'
  });
  const resolved = db.getComplaintById(newTicket.id);
  assert('Status updated to Resolved', resolved.status === 'Resolved');
  assert('Resolution note recorded', resolved.resolution_note.includes('Successfully replaced'));
  assert('Resolved timestamp populated', !!resolved.resolved_at);

  // 6. Upvotes
  const upvoteResult1 = db.toggleUpvote(newTicket.id, student.id);
  assert('Upvote increments count', upvoteResult1.upvoted === true && upvoteResult1.count === 1);
  const upvoteResult2 = db.toggleUpvote(newTicket.id, student.id);
  assert('Upvote toggles off on second click', upvoteResult2.upvoted === false && upvoteResult2.count === 0);

  // 7. Student Rating
  const rating = db.addRating(newTicket.id, student.id, 5, 'Super prompt repair!');
  assert('Rating recorded with score 5', rating.score === 5 && rating.feedback === 'Super prompt repair!');

  // 8. Anonymous grievance protection
  const anonTicket = db.createComplaint({
    title: 'Night curfew intimidation incident',
    description: 'Senior group blocking the hostel walkway.',
    category: 'Anti-Ragging & Harassment',
    priority: 'Critical',
    location: 'Hostel 1 Back gate',
    isAnonymous: true,
    isPublic: false,
    studentId: student.id
  });
  const anonPublicView = db.getComplaintById(anonTicket.id, 'student');
  assert('Anonymous ticket conceals student name from students', anonPublicView.student_name === 'Anonymous Student');
  assert('Anonymous ticket conceals roll number', anonPublicView.student_roll === 'Confidential');
  assert('Anonymous ticket nulls student ID', anonPublicView.student_id === null);

  const anonAdminView = db.getComplaintById(anonTicket.id, 'admin');
  assert('Admin can see true student details for investigation', anonAdminView.student_name === student.name);

  // 9. Announcements
  const notice = db.createAnnouncement('Exam Hall Power Grid Test', 'Power backup drill tomorrow 9 AM', 'Maintenance', admin.id);
  assert('Notice created', notice && notice.title.includes('Exam Hall'));
  const allNotices = db.getAnnouncements();
  assert('Active announcements list includes new notice', allNotices.some(n => n.id === notice.id));

  // 10. Analytics
  const analytics = db.getAnalytics();
  assert('Analytics computes total count', analytics.summary.totalComplaints > 0);
  assert('Analytics computes resolved count', analytics.summary.resolvedCount > 0);
  assert('Analytics computes categories breakdown', analytics.byCategory.length > 0);
  assert('Analytics computes departments breakdown', analytics.byDepartment.length > 0);
  assert('Analytics computes average rating', typeof analytics.summary.averageRating === 'number');

  console.log(`\n📊 Test Suite Complete: ${passed} Passed, ${failed} Failed.`);
  if (failed > 0) process.exit(1);
}

runUnitTests();
