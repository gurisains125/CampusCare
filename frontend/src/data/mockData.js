export const DEFAULT_USERS = [
  {
    _id: '1',
    id: '1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@campus.edu',
    role: 'student',
    department: 'Computer Science',
    rollNo: '2023CS1042',
    phone: '+91 98765 43210',
    avatar: '👨‍🎓'
  },
  {
    _id: '2',
    id: '2',
    name: 'Priya Patel',
    email: 'priya.patel@campus.edu',
    role: 'student',
    department: 'Electrical Engg',
    rollNo: '2023EE1019',
    phone: '+91 98765 43211',
    avatar: '👩‍🎓'
  },
  {
    _id: '3',
    id: '3',
    name: 'Rohan Sen',
    email: 'rohan.sen@campus.edu',
    role: 'student',
    department: 'Mechanical Engg',
    rollNo: '2024ME1088',
    phone: '+91 98765 43212',
    avatar: '👨‍🎓'
  },
  {
    _id: '4',
    id: '4',
    name: 'Dr. K. Verma (Hostel Warden)',
    email: 'warden.verma@campus.edu',
    role: 'staff',
    department: 'Hostel & Facilities',
    phone: '+91 98765 11001',
    avatar: '🏢'
  },
  {
    _id: '5',
    id: '5',
    name: 'Rohit Roy (Network Admin)',
    email: 'it.rohit@campus.edu',
    role: 'staff',
    department: 'Campus WiFi & IT',
    phone: '+91 98765 11002',
    avatar: '💻'
  },
  {
    _id: '6',
    id: '6',
    name: 'S. Murthy (Chief Electrician)',
    email: 'maintenance.murthy@campus.edu',
    role: 'staff',
    department: 'Infrastructure & Maintenance',
    phone: '+91 98765 11003',
    avatar: '🔧'
  },
  {
    _id: '7',
    id: '7',
    name: 'Dr. Ananya Iyer (Academic Dean Office)',
    email: 'academic.dean@campus.edu',
    role: 'staff',
    department: 'Academic & Exams',
    phone: '+91 98765 11004',
    avatar: '📚'
  },
  {
    _id: '8',
    id: '8',
    name: 'Dean of Student Welfare',
    email: 'dean.sw@campus.edu',
    role: 'admin',
    department: 'Student Affairs',
    phone: '+91 98765 00001',
    avatar: '🏛️'
  }
];

export const DEFAULT_COMPLAINTS = [
  {
    _id: 'cmp_1001',
    id: 1,
    ticketId: 'CMP-2026-1001',
    title: 'Continuous water leakage in 3rd floor washroom corridor',
    description: 'The overhead pipeline fitting is leaking water causing severe slipping hazard and water wastage since yesterday morning in the east wing corridor.',
    category: 'Hostel & Mess',
    priority: 'High',
    status: 'In Progress',
    location: 'Boys Hostel Block B, 3rd Floor East Wing',
    department: 'Infrastructure & Maintenance',
    isAnonymous: false,
    isPublic: true,
    slaHours: 24,
    upvotesCount: 24,
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    student: {
      _id: '1',
      name: 'Aarav Sharma',
      rollNo: '2023CS1042',
      avatar: '👨‍🎓'
    },
    assignedTo: {
      _id: '6',
      name: 'S. Murthy (Chief Electrician)',
      avatar: '🔧'
    },
    timeline: [
      { status: 'Submitted', note: 'Complaint filed by student Aarav Sharma', createdAt: new Date(Date.now() - 36 * 3600000).toISOString() },
      { status: 'Under Review', note: 'Verified by Hostel Warden Dr. K. Verma', createdAt: new Date(Date.now() - 34 * 3600000).toISOString() },
      { status: 'Assigned', note: 'Work order dispatched to S. Murthy (Maintenance)', createdAt: new Date(Date.now() - 30 * 3600000).toISOString() },
      { status: 'In Progress', note: 'Replacement valve procured; technician dispatched on site.', createdAt: new Date(Date.now() - 10 * 3600000).toISOString() }
    ],
    comments: [
      {
        _id: 'cm_1',
        comment: 'Plumber visited the site today at 11 AM. Replacement valve is being installed.',
        isInternal: false,
        createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
        user: { name: 'S. Murthy (Chief Electrician)', role: 'staff', avatar: '🔧' }
      }
    ]
  },
  {
    _id: 'cmp_1002',
    id: 2,
    ticketId: 'CMP-2026-1002',
    title: 'Eduroam WiFi signal dropping repeatedly in Central Library 2nd Floor',
    description: 'Students are unable to access IEEE research portal and NPTEL course videos during peak study hours before examinations.',
    category: 'Campus WiFi & IT',
    priority: 'Medium',
    status: 'Resolved',
    location: 'Central Library, 2nd Floor Reference Section D',
    department: 'Campus WiFi & IT',
    isAnonymous: false,
    isPublic: true,
    slaHours: 48,
    upvotesCount: 18,
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    resolutionNote: 'Replaced malfunctioning PoE switch on rack 4 and increased RF transmit power on Cisco AP-LIB-02.',
    student: {
      _id: '2',
      name: 'Priya Patel',
      rollNo: '2023EE1019',
      avatar: '👩‍🎓'
    },
    assignedTo: {
      _id: '5',
      name: 'Rohit Roy (Network Admin)',
      avatar: '💻'
    },
    rating: {
      score: 5,
      feedback: 'Fixed promptly! The library internet speed is now super smooth and 100Mbps stable throughput verified.'
    },
    timeline: [
      { status: 'Submitted', note: 'Filed by Priya Patel', createdAt: new Date(Date.now() - 72 * 3600000).toISOString() },
      { status: 'Assigned', note: 'Forwarded to Rohit Roy (Network Admin)', createdAt: new Date(Date.now() - 70 * 3600000).toISOString() },
      { status: 'In Progress', note: 'Spectrum analysis underway across 5GHz channels', createdAt: new Date(Date.now() - 48 * 3600000).toISOString() },
      { status: 'Resolved', note: 'PoE switch replaced and 100Mbps stable throughput verified.', createdAt: new Date(Date.now() - 12 * 3600000).toISOString() }
    ],
    comments: [
      {
        _id: 'cm_2',
        comment: 'Access point rebooted and antenna angles adjusted for floor coverage.',
        isInternal: false,
        createdAt: new Date(Date.now() - 14 * 3600000).toISOString(),
        user: { name: 'Rohit Roy (Network Admin)', role: 'staff', avatar: '💻' }
      }
    ]
  },
  {
    _id: 'cmp_1003',
    id: 3,
    ticketId: 'CMP-2026-1003',
    title: 'Verbal harassment and late night intimidation near Sports Complex',
    description: 'A group of senior students approached 1st year freshers returning from late lab session and forced them to perform physical drills outside cafeteria.',
    category: 'Anti-Ragging & Harassment',
    priority: 'Critical',
    status: 'Under Review',
    location: 'Sports Complex pathway near Gate 3',
    department: 'Student Affairs',
    isAnonymous: true,
    isPublic: false,
    slaHours: 12,
    upvotesCount: 0,
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    student: {
      _id: '3',
      name: 'Anonymous Student',
      rollNo: 'Confidential',
      avatar: '🕵️'
    },
    assignedTo: {
      _id: '8',
      name: 'Dean of Student Welfare',
      avatar: '🏛️'
    },
    timeline: [
      { status: 'Submitted', note: 'Confidential anonymous grievance registered with Anti-Ragging Squad.', createdAt: new Date(Date.now() - 4 * 3600000).toISOString() },
      { status: 'Under Review', note: 'Security footage from Gate 3 requested by Proctorial Board.', createdAt: new Date(Date.now() - 3 * 3600000).toISOString() }
    ],
    comments: [
      {
        _id: 'cm_3',
        comment: 'CCTV footage timestamp 22:30-23:15 retrieved. Proctor committee summoning security guards on duty.',
        isInternal: true,
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        user: { name: 'Dean of Student Welfare', role: 'admin', avatar: '🏛️' }
      }
    ]
  },
  {
    _id: 'cmp_1004',
    id: 4,
    ticketId: 'CMP-2026-1004',
    title: 'Mid-term evaluation score missing in Student Portal for CS301',
    description: 'The mid-term scores for lab batch B2 were uploaded yesterday but 8 students show 0 marks despite submitting physical answer sheets and code repository links.',
    category: 'Academic & Exams',
    priority: 'Medium',
    status: 'Assigned',
    location: 'Department of Computer Science & Engg, Room 402',
    department: 'Academic & Exams',
    isAnonymous: false,
    isPublic: true,
    slaHours: 48,
    upvotesCount: 9,
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    student: {
      _id: '1',
      name: 'Aarav Sharma',
      rollNo: '2023CS1042',
      avatar: '👨‍🎓'
    },
    assignedTo: {
      _id: '7',
      name: 'Dr. Ananya Iyer (Academic Dean Office)',
      avatar: '📚'
    },
    timeline: [
      { status: 'Submitted', note: 'Filed by student Aarav Sharma', createdAt: new Date(Date.now() - 18 * 3600000).toISOString() },
      { status: 'Assigned', note: 'Forwarded to Dr. Ananya Iyer (Academic Dean Office) for grade sheet audit', createdAt: new Date(Date.now() - 14 * 3600000).toISOString() }
    ],
    comments: []
  },
  {
    _id: 'cmp_1005',
    id: 5,
    ticketId: 'CMP-2026-1005',
    title: 'Uncovered food items and stale bread used in Girls Hostel Night Canteen',
    description: 'Noticeable foul smell and insects spotted near food display counters. Several hostellers reported mild stomach discomfort after eating sandwiches on Sunday night.',
    category: 'Canteen & Food',
    priority: 'High',
    status: 'Submitted',
    location: 'Girls Hostel 1 Night Canteen',
    department: 'Hostel & Facilities',
    isAnonymous: false,
    isPublic: true,
    slaHours: 24,
    upvotesCount: 35,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    student: {
      _id: '2',
      name: 'Priya Patel',
      rollNo: '2023EE1019',
      avatar: '👩‍🎓'
    },
    assignedTo: null,
    timeline: [
      { status: 'Submitted', note: 'Grievance submitted by Priya Patel (Awaiting warden triage)', createdAt: new Date(Date.now() - 2 * 3600000).toISOString() }
    ],
    comments: [
      {
        _id: 'cm_5',
        comment: 'Hostel mess committee has notified the food safety inspector for immediate audit.',
        isInternal: false,
        createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
        user: { name: 'Priya Patel', role: 'student', avatar: '👩‍🎓' }
      }
    ]
  },
  {
    _id: 'cmp_1006',
    id: 6,
    ticketId: 'CMP-2026-1006',
    title: 'Broken bench and non-functional electrical switchboard in LH-102',
    description: 'Row 4 wooden bench has a cracked support leg and the electrical plug points for laptops spark when plugged in during afternoon lectures.',
    category: 'Infrastructure & Maintenance',
    priority: 'Low',
    status: 'Resolved',
    location: 'Lecture Hall Complex, Room 102',
    department: 'Infrastructure & Maintenance',
    isAnonymous: false,
    isPublic: true,
    slaHours: 72,
    upvotesCount: 5,
    createdAt: new Date(Date.now() - 80 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    resolutionNote: 'Bench support leg re-welded and modular 3-pin switchboard installed with ground fault protection.',
    student: {
      _id: '3',
      name: 'Rohan Sen',
      rollNo: '2024ME1088',
      avatar: '👨‍🎓'
    },
    assignedTo: {
      _id: '6',
      name: 'S. Murthy (Chief Electrician)',
      avatar: '🔧'
    },
    rating: {
      score: 4,
      feedback: 'Good repair work, thank you.'
    },
    timeline: [
      { status: 'Submitted', note: 'Logged by Rohan Sen', createdAt: new Date(Date.now() - 80 * 3600000).toISOString() },
      { status: 'Assigned', note: 'Assigned to S. Murthy', createdAt: new Date(Date.now() - 60 * 3600000).toISOString() },
      { status: 'In Progress', note: 'Carpentry and electrical tools on site', createdAt: new Date(Date.now() - 40 * 3600000).toISOString() },
      { status: 'Resolved', note: 'Bench repaired and switchboard replaced.', createdAt: new Date(Date.now() - 24 * 3600000).toISOString() }
    ],
    comments: []
  },
  {
    _id: 'cmp_1007',
    id: 7,
    ticketId: 'CMP-2026-1007',
    title: 'Request to extend central library air-conditioned study hall till 2 AM',
    description: 'Hostel rooms get very humid and noisy during exam weeks; extending library AC study hall timings to 2:00 AM would help serious aspirants.',
    category: 'Library & Lab',
    priority: 'Low',
    status: 'Rejected',
    location: 'Main Library Reading Hall',
    department: 'Academic & Exams',
    isAnonymous: false,
    isPublic: true,
    slaHours: 72,
    upvotesCount: 14,
    createdAt: new Date(Date.now() - 90 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 30 * 3600000).toISOString(),
    resolutionNote: 'Campus security regulations mandate central library closure at 11:00 PM. The 24/7 night reading room in Student Activity Center (SAC) remains available with air conditioning.',
    student: {
      _id: '1',
      name: 'Aarav Sharma',
      rollNo: '2023CS1042',
      avatar: '👨‍🎓'
    },
    assignedTo: {
      _id: '7',
      name: 'Dr. Ananya Iyer (Academic Dean Office)',
      avatar: '📚'
    },
    timeline: [
      { status: 'Submitted', note: 'Submitted by Aarav Sharma', createdAt: new Date(Date.now() - 90 * 3600000).toISOString() },
      { status: 'Under Review', note: 'Reviewed by Library Advisory Committee', createdAt: new Date(Date.now() - 50 * 3600000).toISOString() },
      { status: 'Rejected', note: 'Campus security regulations mandate closure at 11 PM. Night reading hall in SAC is open.', createdAt: new Date(Date.now() - 30 * 3600000).toISOString() }
    ],
    comments: []
  }
];

export const DEFAULT_ANNOUNCEMENTS = [
  {
    _id: 'ann_1',
    title: 'Scheduled WiFi Router Upgrade in Boys Hostel B',
    content: 'The campus IT team will be upgrading high-density access points on floors 2 & 3 between 6:00 PM and 8:30 PM today.',
    category: 'Maintenance',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'ann_2',
    title: 'Mess Committee Meeting & Menu Revision Feedback',
    content: 'Monthly mess food quality review meeting will be held on Friday at 5 PM in Student Activity Center. All hostel representatives are invited.',
    category: 'Advisory',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'ann_3',
    title: 'Zero Tolerance Anti-Ragging Hotline Active 24/7',
    content: 'For any emergency or intimidation reports, reach out via the portal anonymous grievance form or call toll-free 1800-CAMPUS-SAFE.',
    category: 'Urgent Notice',
    createdAt: new Date().toISOString()
  }
];
