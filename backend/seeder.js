const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
const Comment = require('./models/Comment');
const Announcement = require('./models/Announcement');

dotenv.config();

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campuscare';

const seedData = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log('🍃 Connected to MongoDB for seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Complaint.deleteMany();
    await Comment.deleteMany();
    await Announcement.deleteMany();
    console.log('🧹 Purged existing collections.');

    // 1. Seed Users
    const users = await User.insertMany([
      { name: 'Aarav Sharma', email: 'aarav.sharma@campus.edu', role: 'student', department: 'Computer Science', rollNo: '2023CS1042', phone: '+91 98765 43210', avatar: '👨‍🎓' },
      { name: 'Priya Patel', email: 'priya.patel@campus.edu', role: 'student', department: 'Electrical Engg', rollNo: '2023EE1019', phone: '+91 98765 43211', avatar: '👩‍🎓' },
      { name: 'Rohan Sen', email: 'rohan.sen@campus.edu', role: 'student', department: 'Mechanical Engg', rollNo: '2024ME1088', phone: '+91 98765 43212', avatar: '👨‍🎓' },
      { name: 'Dr. K. Verma (Hostel Warden)', email: 'warden.verma@campus.edu', role: 'staff', department: 'Hostel & Facilities', phone: '+91 98765 11001', avatar: '🏢' },
      { name: 'Rohit Roy (Network Admin)', email: 'it.rohit@campus.edu', role: 'staff', department: 'Campus WiFi & IT', phone: '+91 98765 11002', avatar: '💻' },
      { name: 'S. Murthy (Chief Electrician)', email: 'maintenance.murthy@campus.edu', role: 'staff', department: 'Infrastructure & Maintenance', phone: '+91 98765 11003', avatar: '🔧' },
      { name: 'Dr. Ananya Iyer (Academic Dean Office)', email: 'academic.dean@campus.edu', role: 'staff', department: 'Academic & Exams', phone: '+91 98765 11004', avatar: '📚' },
      { name: 'Dean of Student Welfare', email: 'dean.sw@campus.edu', role: 'admin', department: 'Student Affairs', phone: '+91 98765 00001', avatar: '🏛️' }
    ]);
    console.log(`✅ Seeded ${users.length} Users.`);

    // 2. Seed Announcements
    await Announcement.insertMany([
      {
        title: 'Scheduled WiFi Router Upgrade in Boys Hostel B',
        content: 'Campus IT team will be upgrading high-density access points on floors 2 & 3 between 6:00 PM and 8:30 PM today.',
        category: 'Maintenance',
        author: users[4]._id
      },
      {
        title: 'Mess Committee Meeting & Menu Revision Feedback',
        content: 'Monthly mess food quality review meeting will be held on Friday at 5 PM in Student Activity Center. All hostel representatives are invited.',
        category: 'Advisory',
        author: users[3]._id
      },
      {
        title: 'Zero Tolerance Anti-Ragging Hotline Active 24/7',
        content: 'For any emergency or intimidation reports, reach out via the portal anonymous grievance form or call toll-free 1800-CAMPUS-SAFE.',
        category: 'Urgent Notice',
        author: users[7]._id
      }
    ]);
    console.log('✅ Seeded Announcements.');

    // 3. Seed Complaints
    const c1 = await Complaint.create({
      ticketId: 'CMP-2026-1001',
      title: 'Continuous water leakage in 3rd floor washroom corridor',
      description: 'The overhead pipeline fitting is leaking water causing severe slipping hazard and water wastage since yesterday morning.',
      category: 'Hostel & Mess',
      priority: 'High',
      status: 'In Progress',
      location: 'Boys Hostel Block B, 3rd Floor East Wing',
      isAnonymous: false,
      isPublic: true,
      student: users[0]._id,
      assignedTo: users[5]._id,
      department: 'Infrastructure & Maintenance',
      slaHours: 24,
      upvotes: [users[1]._id, users[2]._id],
      upvotesCount: 2,
      timeline: [
        { status: 'Submitted', note: 'Complaint filed by student Aarav Sharma', performedBy: users[0]._id, createdAt: new Date(Date.now() - 36 * 3600000) },
        { status: 'Under Review', note: 'Verified by Hostel Warden', performedBy: users[3]._id, createdAt: new Date(Date.now() - 34 * 3600000) },
        { status: 'Assigned', note: 'Assigned to S. Murthy (Maintenance)', performedBy: users[3]._id, createdAt: new Date(Date.now() - 30 * 3600000) },
        { status: 'In Progress', note: 'Replacement valve procured; technician dispatched on site.', performedBy: users[5]._id, createdAt: new Date(Date.now() - 10 * 3600000) }
      ]
    });

    await Comment.create([
      { complaint: c1._id, user: users[0]._id, comment: 'Plumber came to inspect in the morning and turned off the main valve. Awaiting replacement part.', isInternal: false },
      { complaint: c1._id, user: users[5]._id, comment: 'Heavy duty brass connector is being installed. Will be fully tested by 4 PM.', isInternal: false }
    ]);

    const c2 = await Complaint.create({
      ticketId: 'CMP-2026-1002',
      title: 'Eduroam WiFi signal dropping repeatedly in Central Library 2nd Floor',
      description: 'Students sitting near Section D lose connection every 5-10 minutes during peak study hours before examinations.',
      category: 'Campus WiFi & IT',
      priority: 'Medium',
      status: 'Resolved',
      location: 'Central Library, 2nd Floor Reference Section D',
      isAnonymous: false,
      isPublic: true,
      student: users[1]._id,
      assignedTo: users[4]._id,
      department: 'Campus WiFi & IT',
      slaHours: 48,
      upvotes: [users[0]._id, users[2]._id],
      upvotesCount: 2,
      resolvedAt: new Date(Date.now() - 12 * 3600000),
      resolutionNote: 'Replaced malfunctioning PoE switch on rack 4 and increased RF transmit power on Cisco AP-LIB-02.',
      rating: {
        score: 5,
        feedback: 'Fixed promptly! The library internet speed is now super smooth.',
        ratedAt: new Date(Date.now() - 10 * 3600000)
      },
      timeline: [
        { status: 'Submitted', note: 'Filed by Priya Patel', performedBy: users[1]._id, createdAt: new Date(Date.now() - 72 * 3600000) },
        { status: 'Assigned', note: 'Assigned to Rohit Roy (Network Admin)', performedBy: users[7]._id, createdAt: new Date(Date.now() - 70 * 3600000) },
        { status: 'In Progress', note: 'Spectrum analysis underway', performedBy: users[4]._id, createdAt: new Date(Date.now() - 48 * 3600000) },
        { status: 'Resolved', note: 'PoE switch replaced and 100Mbps stable throughput verified.', performedBy: users[4]._id, createdAt: new Date(Date.now() - 12 * 3600000) }
      ]
    });

    const c3 = await Complaint.create({
      ticketId: 'CMP-2026-1003',
      title: 'Verbal harassment and late night intimidation near Sports Complex',
      description: 'A group of senior students approached 1st year freshers returning from late lab session and forced them to perform physical drills outside cafeteria.',
      category: 'Anti-Ragging & Harassment',
      priority: 'Critical',
      status: 'Under Review',
      location: 'Sports Complex pathway near Gate 3',
      isAnonymous: true,
      isPublic: false,
      student: users[2]._id,
      assignedTo: users[7]._id,
      department: 'Student Affairs',
      slaHours: 12,
      timeline: [
        { status: 'Submitted', note: 'Confidential anonymous grievance registered with Anti-Ragging Squad.', performedBy: users[2]._id, createdAt: new Date(Date.now() - 4 * 3600000) },
        { status: 'Under Review', note: 'Security footage from Gate 3 requested by Proctorial Board.', performedBy: users[7]._id, createdAt: new Date(Date.now() - 3 * 3600000) }
      ]
    });

    await Comment.create({
      complaint: c3._id,
      user: users[7]._id,
      comment: 'Internal: CCTV timestamp 22:30-23:15 retrieved. Proctor committee summoning security guards on duty.',
      isInternal: true
    });

    const c4 = await Complaint.create({
      ticketId: 'CMP-2026-1004',
      title: 'Mid-term evaluation score missing in Student Portal for CS301',
      description: 'The mid-term scores for lab batch B2 were uploaded yesterday but 8 students show 0 marks despite submitting physical answer sheets.',
      category: 'Academic & Exams',
      priority: 'Medium',
      status: 'Assigned',
      location: 'Department of Computer Science & Engg',
      isAnonymous: false,
      isPublic: true,
      student: users[0]._id,
      assignedTo: users[6]._id,
      department: 'Academic & Exams',
      slaHours: 48,
      upvotes: [users[1]._id],
      upvotesCount: 1,
      timeline: [
        { status: 'Submitted', note: 'Filed by student Aarav Sharma', performedBy: users[0]._id, createdAt: new Date(Date.now() - 18 * 3600000) },
        { status: 'Assigned', note: 'Forwarded to Dr. Ananya Iyer (Academic Dean Office)', performedBy: users[7]._id, createdAt: new Date(Date.now() - 14 * 3600000) }
      ]
    });

    const c5 = await Complaint.create({
      ticketId: 'CMP-2026-1005',
      title: 'Uncovered food items and stale bread used in Girls Hostel Night Canteen',
      description: 'Noticeable foul smell and insects spotted near food display counters. Several hostellers reported mild stomach discomfort.',
      category: 'Canteen & Food',
      priority: 'High',
      status: 'Submitted',
      location: 'Girls Hostel 1 Night Canteen',
      isAnonymous: false,
      isPublic: true,
      student: users[1]._id,
      department: 'Hostel & Facilities',
      slaHours: 24,
      upvotes: [users[0]._id, users[2]._id],
      upvotesCount: 2,
      timeline: [
        { status: 'Submitted', note: 'Grievance submitted by Priya Patel', performedBy: users[1]._id, createdAt: new Date(Date.now() - 2 * 3600000) }
      ]
    });

    console.log(`✅ Seeded 5 Complaints with realistic timelines and dialogues.`);
    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
