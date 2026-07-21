# 🎓 CampusCare - College Complaint Management System (MERN Stack)

A modern, full-stack **Grievance Redressal and Facility Complaint Management System** for colleges and universities built using the **MERN Stack**:
- 🍃 **MongoDB** with **Mongoose** (Document database with embedded audit timelines, comments, and ratings)
- ⚡ **Express.js** (REST API with CORS, JWT authentication, and SLA routing)
- ⚛️ **React** with **Vite** (Single Page Application with responsive components, modals, filters, and native SVG charts)
- 🟢 **Node.js** (Backend runtime with live `--watch` reload)

> 📘 **Training Daily Diary:** The full 22-day daily progress log (22 June 2026 – 21 July 2026) in GNDEC institutional format is documented in [DAILY_DIARY.md](DAILY_DIARY.md).

---

## 🌟 Key Highlights & Features

### 1. 🏠 Engaging Public Landing Page
* **Hero Overview**: Inspiring university portal landing page showcasing the institution's commitment to student life and transparency.
* **Live Campus Impact Metrics**: Live resolution efficiency %, average response time (< 24h), student satisfaction rating, and 24/7 safety indicators.
* **Feature Cards**: Automated SLA response, anonymous whistleblower protection, community "Me Too" upvoting, photo evidence attachments, and live dialogue.
* **3-Step How It Works**: Clear step-by-step visual roadmap for students (Lodge ➔ Triage & Dispatch ➔ Verified Resolution & Feedback).

### 2. 🔐 Authentication & Dedicated Login Page
* **One-Click Instant Demo Access**:
  * 👨‍🎓 **Student Demo**: Pre-configured for **Aarav Sharma** (`aarav.sharma@campus.edu`).
  * 🏛️ **Admin Demo**: Pre-configured for **Dean of Student Welfare** (`dean.sw@campus.edu`).
* **Manual Credentials Login**: Allows any student or faculty member to sign in with their university email and password.
* **Session Persistence & Logout**: Easily sign out and return to the home landing page anytime.

### 3. 👨‍🎓 Student Grievance Portal
* **Structured Complaint Lodging**:
  * Categories: *Hostel & Mess*, *Campus WiFi & IT*, *Academic & Exams*, *Infrastructure & Maintenance*, *Anti-Ragging & Harassment*, *Canteen & Food*, *Library & Lab*, and *Transport*.
  * Automatic SLA deadlines by priority:
    * **Critical** (12-hour SLA response target)
    * **High** (24-hour SLA response target)
    * **Medium** (48-hour SLA response target)
    * **Low** (72-hour SLA response target)
  * Location context mapping (Hostel Block, Room Number, Department, Floor, Lab).
* **🚨 24/7 Anti-Ragging & SOS Quick Action**:
  * Direct access to Campus Security, Proctorial Board, and National UGC Anti-Ragging Helpline.
  * **Anonymous Reporting Safeguard**: Conceals student identity and roll number from peers and department staff while routing directly to the Dean / Anti-Ragging Squad.
* **🌐 Public Campus Feed & Community Upvoting**:
  * Browse campus-wide issues (e.g. *"Library 2nd Floor WiFi dropping"*).
  * **"▲ Upvote" button** so students can endorse issues to show volume without lodging duplicate complaints.
* **🙋‍♂️ Personal Dashboard ("My Complaints")**:
  * Filter active vs. resolved grievances.
  * Real-time status badges with interactive detail view.
* **⭐ Post-Resolution Feedback & Rating**:
  * Once a ticket is marked *Resolved*, students can rate the fix (1 to 5 stars) and submit feedback.

### 2. 🛡️ Staff & Department Triage Desk
* **Department-filtered queues**: Customized for Hostel Wardens, Network Admins, Electricians/Plumbers, and Academic Officers.
* **Status Progression & Work Orders**: Move tickets across `Submitted` ➔ `Under Review` ➔ `Assigned` ➔ `In Progress` ➔ `Resolved` / `Rejected`.
* **Technician Assignment**: Assign tasks to designated staff members.
* **Two-Way Discussion with Internal Notes**: Chat with students directly, with a toggle for **🔒 Internal Staff Notes** hidden from students.

### 3. 📊 Analytics, SLA & Administrative Oversight
* **Real-time KPI Metrics**: Total Complaints, Resolution Rate %, In-Progress Count, Critical/SLA Escalations, and Average Satisfaction Rating.
* **Interactive Visualizations** *(Built with native SVG/Canvas - 100% offline)*:
  * Category volume distribution (Bar charts).
  * Resolution status distribution.
  * Department efficiency rankings.
  * Priority distribution.
* **CSV Export**: One-click download of all complaint records into `campus_complaints_export.csv`.
* **Campus Announcements**: Publish live notices directly to the top ticker.

---

## 🏗️ MERN Architecture & Project Layout

```
Complaint/
├── backend/                  # Express & Node.js API with Mongoose
│   ├── config/
│   │   └── db.js             # MongoDB connection logic
│   ├── controllers/
│   │   ├── authController.js         # User switching, login, registration
│   │   ├── complaintController.js    # CRUD, status triage, comments, upvotes, ratings
│   │   ├── announcementController.js # Campus notices
│   │   └── analyticsController.js    # Aggregations & CSV export
│   ├── models/
│   │   ├── User.js           # Student, Staff, Admin schemas
│   │   ├── Complaint.js      # Complaint schema with embedded timeline & rating
│   │   ├── Comment.js        # Discussion & internal notes schema
│   │   └── Announcement.js   # Campus notices schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   ├── announcementRoutes.js
│   │   └── analyticsRoutes.js
│   ├── seeder.js             # Realistic sample data seeder
│   ├── server.js             # Express entrypoint
│   ├── .env                  # Backend environment variables
│   └── package.json
│
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Brand, SOS button, role switcher
│   │   │   ├── ComplaintCard.jsx     # Card with tags, location, upvotes
│   │   │   ├── DetailModal.jsx       # Modal with timeline, comments, triage
│   │   │   ├── NewComplaintModal.jsx # Form with anonymous toggle & SLA preview
│   │   │   ├── EmergencyModal.jsx    # 24/7 hotline numbers & quick SOS
│   │   │   ├── NoticeModal.jsx       # Post campus notice modal
│   │   │   └── AnalyticsView.jsx     # KPI cards & SVG charts
│   │   ├── services/
│   │   │   └── api.js                # API client
│   │   ├── App.jsx                   # Main React app & router
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Responsive design system
│   ├── vite.config.js        # Vite config with backend proxy
│   ├── index.html
│   └── package.json
│
├── package.json              # Monorepo scripts ('dev', 'server', 'client', 'seed', 'test')
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. MongoDB Setup
You can connect CampusCare to either a local MongoDB instance or MongoDB Atlas:

* **Option A: Local MongoDB (Homebrew / macOS)**:
  ```bash
  brew services start mongodb-community
  ```
  *(or via Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`)*

* **Option B: MongoDB Atlas (Cloud)**:
  Open `backend/.env` and set your connection URI:
  ```env
  MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/campuscare?retryWrites=true&w=majority
  ```

### 2. Seed the Database
Populate the database with sample students, wardens, technicians, and realistic complaints in various stages:
```bash
npm run seed
```

### 3. Run the Development Server
* **Start Backend (Express API on port 5000 with auto-reload)**:
  ```bash
  npm run dev
  ```
  *(or `npm run server`)*

* **Start React Frontend (Vite on port 3000)**:
  ```bash
  npm run client
  ```

* Open your browser at **`http://localhost:3000`** (or `http://localhost:5000`).

---

## 🧪 Running Automated Tests

Run the built-in test suite covering all 33 unit and business logic checks:
```bash
npm test
```

Expected output:
```
🧪 Running CampusCare Comprehensive Unit & Logic Test Suite...

  ✅ PASS: Database contains seeded users (students, staff, admin)
  ✅ PASS: Student user exists
  ✅ PASS: Staff user exists
  ✅ PASS: Admin user exists
  ✅ PASS: Ticket created with formatted ticket_id
  ✅ PASS: Ticket priority is High
  ✅ PASS: Ticket SLA is 24 hours for High priority
  ✅ PASS: Initial timeline event created
  ✅ PASS: Status changes to Assigned
  ✅ PASS: Assigned staff matches
  ✅ PASS: Timeline records assignment event
  ✅ PASS: Comment added successfully
  ✅ PASS: Internal staff-only comment added
  ✅ PASS: Student view does not see internal comment
  ✅ PASS: Staff view sees internal comment
  ✅ PASS: Status updated to In Progress
  ✅ PASS: Status updated to Resolved
  ✅ PASS: Resolution note recorded
  ✅ PASS: Resolved timestamp populated
  ✅ PASS: Upvote increments count
  ✅ PASS: Upvote toggles off on second click
  ✅ PASS: Rating recorded with score 5
  ✅ PASS: Anonymous ticket conceals student name from students
  ✅ PASS: Anonymous ticket conceals roll number
  ✅ PASS: Anonymous ticket nulls student ID
  ✅ PASS: Admin can see true student details for investigation
  ✅ PASS: Notice created
  ✅ PASS: Active announcements list includes new notice
  ✅ PASS: Analytics computes total count
  ✅ PASS: Analytics computes resolved count
  ✅ PASS: Analytics computes categories breakdown
  ✅ PASS: Analytics computes departments breakdown
  ✅ PASS: Analytics computes average rating

📊 Test Suite Complete: 33 Passed, 0 Failed.
```

---

## 🎭 Pre-seeded Personas for Testing

Use the **Active User** dropdown in the top navbar to seamlessly switch between roles and test different perspective views:

| Name | Role | Department / Description |
| :--- | :--- | :--- |
| **Aarav Sharma** | Student | 3rd Year CSE student (Roll: `2023CS1042`) |
| **Priya Patel** | Student | 2nd Year EE student (Roll: `2023EE1019`) |
| **Rohan Sen** | Student | 1st Year ME student (Roll: `2024ME1088`) |
| **Dr. K. Verma** | Staff | Hostel Warden (Hostel & Facilities) |
| **Rohit Roy** | Staff | Network & Campus IT Administrator |
| **S. Murthy** | Staff | Maintenance Supervisor & Chief Electrician |
| **Dr. Ananya Iyer** | Staff | Academic Dean Office Officer |
| **Dean of Student Welfare** | Admin | Executive oversight, SLA monitoring, and Anti-Ragging cell head |

---

## 📄 License
MIT License. Created for college and university student welfare administration.
