const Storage = require('../backend/services/storage');

async function testStorageFlow() {
  console.log('🧪 Testing Full MERN Complaint Flow & Storage Engine...\n');

  let passed = 0;
  let failed = 0;

  function assert(desc, cond) {
    if (cond) {
      console.log(`  ✅ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${desc}`);
      failed++;
    }
  }

  // 1. Users
  const users = await Storage.getUsers();
  assert('Storage returns seeded users', users && users.length >= 8);
  const student = users.find(u => u.role === 'student');
  const staff = users.find(u => u.role === 'staff');
  assert('Student found', !!student);
  assert('Staff found', !!staff);

  // 2. Ticket Creation with Attachment
  const newTicket = await Storage.createComplaint({
    title: 'Water Cooler Cooling Malfunction in Block A',
    description: 'The drinking water cooler is dispensing warm water on the 1st floor.',
    category: 'Hostel & Mess',
    priority: 'High',
    location: 'Hostel Block A, 1st Floor',
    isAnonymous: false,
    isPublic: true,
    studentId: student._id || student.id,
    department: 'Hostel & Facilities',
    attachmentUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
  });

  assert('Ticket created with formatted ticketId', !!newTicket && (newTicket.ticketId || newTicket.ticket_id).startsWith('CMP-2026-'));
  assert('Attachment URL preserved', !!newTicket.attachmentUrl || !!newTicket.attachment_url);
  assert('SLA target set', (newTicket.slaHours || newTicket.sla_hours) === 24);

  const ticketId = newTicket._id || newTicket.id;

  // 3. Ticket Detail
  const detail = await Storage.getComplaintById(ticketId, 'student');
  assert('Retrieved detail matches title', detail && detail.title.includes('Water Cooler'));
  assert('Timeline events exist', detail.timeline && detail.timeline.length >= 1);

  // 4. Staff Assignment
  const assigned = await Storage.assignStaff(ticketId, {
    staffId: staff._id || staff.id,
    performedBy: 8,
    note: 'Assigned to warden'
  });
  assert('Status changed to Assigned', assigned && assigned.status === 'Assigned');

  // 5. Discussion Comments
  const comment = await Storage.addComment(ticketId, {
    userId: staff._id || staff.id,
    comment: 'Compressor refrigerant inspected. Part ordered.',
    isInternal: false
  });
  assert('Comment added', comment && comment.comment.includes('refrigerant'));

  // 6. Status Resolution
  const resolved = await Storage.updateStatus(ticketId, {
    status: 'Resolved',
    performedBy: staff._id || staff.id,
    resolutionNote: 'Thermostat sensor replaced and cooling verified at 12°C.'
  });
  assert('Status marked Resolved', resolved && resolved.status === 'Resolved');

  // 7. Upvoting
  const upvote = await Storage.toggleUpvote(ticketId, student._id || student.id);
  assert('Upvote toggled', upvote && typeof upvote.count === 'number');

  // 8. Rating
  const rating = await Storage.submitRating(ticketId, {
    score: 5,
    feedback: 'Prompt repair by hostel maintenance team!',
    studentId: student._id || student.id
  });
  assert('Rating recorded', rating && rating.score === 5);

  // 9. Analytics
  const analytics = await Storage.getAnalytics();
  assert('Analytics returns total count', analytics && analytics.summary.totalComplaints > 0);
  assert('Analytics returns categories', analytics.byCategory && analytics.byCategory.length > 0);

  console.log(`\n📊 Verification Result: ${passed} Passed, ${failed} Failed.`);
  if (failed > 0) process.exit(1);
}

testStorageFlow().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
