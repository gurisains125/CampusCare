# CampusCare Training Daily Diary

**Student Name:** Gursahib Singh Sains  
**Department:** Computer Science & Engineering (B.Tech CSE)  
**Institution:** Guru Nanak Dev Engineering College (GNDEC), Ludhiana  
**Training Period:** 22 June 2026 – 21 July 2026  
**Diary Entries:** 22 documented workdays  
**Project:** CampusCare — College Complaint & Grievance Redressal Management System

## Training Overview

During this institutional training, I designed and implemented **CampusCare**, a full-stack College Complaint & Grievance Redressal Management System engineered using the MERN stack (MongoDB, Express.js, React, Node.js) with a resilient native SQLite embedded fallback engine. The system automates grievance lodging, departmental staff triage, SLA compliance tracking, whistleblower safety, community upvoting, and administrative resolution analytics.

The application supports Student and Department Administrator/Staff roles. My work focused on architecture planning, database modeling, Express REST APIs, resilient dual-engine persistence, photo attachment handling, real-time audit logs, confidential staff notes, campus announcements, interactive SVG metrics, landing page design, and demo authentication.

The project uses React 18, Vite, Tailwind-style modular CSS, and Lucide icons for the client; Node.js and Express for the REST API; and MongoDB with Mongoose and SQLite for zero-downtime persistence.

## Weekly Schedule

| Period | Dates | Focus |
|---|---|---|
| Week 1 | 22–26 June 2026 | Project orientation, grievance requirements, MERN architecture, database modeling, SLA rules, and whistleblower safety |
| Week 2 | 29 June–3 July 2026 | Backend setup, Express REST API, complaint CRUD, staff triage controllers, audit timelines, and community upvoting |
| Week 3 | 6–10 July 2026 | Analytics pipelines, CSV exports, campus announcements, React frontend setup, and campus feed cards |
| Week 4 | 13–17 July 2026 | Detail modal, photo evidence upload, staff triage desk, SVG analytics charts, landing page, and demo login |
| Final review | 20–21 July 2026 | Automated integration tests, resilient dual-storage engine, documentation, viva preparation, and project review |

## Detailed Daily Log

### Week 1: Orientation, Requirements, Architecture, and Database Modeling

#### Day 1 — Monday, 22 June 2026
**Focus:** Project orientation and grievance system requirements

- Reviewed typical campus grievance bottlenecks: manual paper registers, lack of status tracking for hostel maintenance, WiFi issues, and reluctance to report harassment without anonymity.
- Analyzed UGC (University Grants Commission) and statutory college grievance redressal guidelines to define role permissions and response deadlines.
- Formulated primary project modules: Student Grievance Portal, Department Triage Desk, Anti-Ragging Emergency Cell, and Dean Analytics.

**Learning:** Understanding institutional compliance and user privacy concerns is vital before writing any code for grievance software.

#### Day 2 — Tuesday, 23 June 2026
**Focus:** Technology stack selection and architecture planning

- Evaluated technology stacks for speed, real-time interactivity, and schema flexibility; selected MERN (MongoDB, Express.js, React, Node.js).
- Planned modular multi-tier architecture dividing concerns cleanly into Client SPA, REST API controllers, and data storage services.
- Established port configurations (configuring backend to port 5001 to prevent macOS AirPlay port 5000 collisions) and established environment variables.

**Learning:** Selecting appropriate network configurations and decoupling frontend presentation from backend logic avoids deployment friction.

#### Day 3 — Wednesday, 24 June 2026
**Focus:** Database schema modeling and relationships

- Designed Mongoose schemas for `User`, `Complaint`, `Comment`, and `Announcement` entities.
- Structured the `Complaint` model to store category, subcategory, priority, anonymous flag, status history, upvotes, and attachment URLs.
- Modeled embedded timeline audit sub-documents to capture state transitions with timestamps and performing user IDs.

**Learning:** Embedding audit history directly inside the complaint document ensures atomic writes and prevents orphaned log entries.

#### Day 4 — Thursday, 25 June 2026
**Focus:** Complaint lifecycle and priority SLA rules

- Defined strict state transition rules: `Submitted` → `Under Review` → `In Progress` → `Resolved` / `Rejected`.
- Established automated Service Level Agreement (SLA) turnaround windows: Critical (12 hours), High (24 hours), Medium (48 hours), and Low (72 hours).
- Formulated logic for computing SLA breach flags and overdue badges for institutional escalation.

**Learning:** Measurable SLA rules transform passive complaint portals into accountable administrative workflows.

#### Day 5 — Friday, 26 June 2026
**Focus:** Anonymous grievance lodging and safety design

- Designed safety-first architecture for whistleblower grievances such as ragging, discrimination, or harassment.
- Implemented data-masking rules to hide student identity (name, roll number, hostel room) from public campus feeds when `isAnonymous` is enabled.
- Outlined a dedicated 24/7 Anti-Ragging and Emergency SOS modal with direct authority contacts.

**Learning:** Whistleblower safety requires strict field-level redaction at both the API serialization layer and the database query layer.

---

### Week 2: REST APIs, Complaint Workflows, and Storage Engine

#### Day 6 — Monday, 29 June 2026
**Focus:** Backend setup and Express middleware configuration

- Initialized the Node.js project, configured `backend/server.js`, and installed dependencies: `express`, `cors`, `dotenv`, `morgan`, and `mongoose`.
- Configured JSON body-parsing limits up to 10MB to accommodate base64 image uploads.
- Implemented centralized error-handling middleware to return consistent JSON error envelopes.

**Learning:** Proper middleware sequencing (CORS → parsers → routes → error handler) ensures reliable API request lifecycle execution.

#### Day 7 — Tuesday, 30 June 2026
**Focus:** Complaint CRUD and multi-parameter filtering APIs

- Created Express routes and controllers in `complaintController.js` for lodging and querying grievances (`GET /api/complaints`, `POST /api/complaints`).
- Implemented query filter options for status, department category, priority, and date ranges.
- Built search indexing to allow students and staff to look up tickets by keywords in titles or descriptions.

**Learning:** Efficient query parameter parsing allows building rich, faceted user interfaces without excessive database round-trips.

#### Day 8 — Wednesday, 1 July 2026
**Focus:** Staff triage and work order status transitions

- Created API endpoints for administrative triage (`PATCH /api/complaints/:id/status`).
- Added verification logic ensuring only authorized staff can transition complaints to `In Progress` or `Resolved`.
- Automated timeline event recording on every status update with the staff member's ID and optional resolution remarks.

**Learning:** Immutable state transition logs eliminate ambiguity between department workers and students regarding when repairs occur.

#### Day 9 — Thursday, 2 July 2026
**Focus:** Discussion comments and confidential internal staff notes

- Implemented discussion API (`POST /api/complaints/:id/comments`) allowing students and staff to ask clarifying questions.
- Built an `isInternal` flag on comments so administrators and technicians can leave confidential investigation notes invisible to students.
- Enforced role-based data projection so student API requests never receive internal staff notes.

**Learning:** Granular visibility flags permit collaboration among administrative teams while preserving a clean student-facing interface.

#### Day 10 — Friday, 3 July 2026
**Focus:** Community upvoting ("Me Too") and 5-star satisfaction rating

- Implemented atomic upvoting API (`POST /api/complaints/:id/upvote`) allowing students to endorse common issues (e.g., library AC breakdown).
- Prevented duplicate votes by checking user IDs and enabled toggling upvotes on/off.
- Added a 5-star student satisfaction rating endpoint (`POST /api/complaints/:id/rate`) for tickets marked as `Resolved`.

**Learning:** Community upvoting helps administrators prioritize pervasive infrastructure failures affecting large student cohorts.

---

### Week 3: Analytics, Exports, Announcements, and React Frontend Setup

#### Day 11 — Monday, 6 July 2026
**Focus:** Analytics aggregation pipelines and KPI calculations

- Built analytics controller (`GET /api/analytics/overview`) computing total complaints, active count, resolution rate, and SLA breach percentages.
- Engineered aggregation logic to group complaint distributions by department (Hostel, Academic, IT, Transport, Canteen, Estate).
- Calculated average resolution turnaround times to provide objective institutional performance data.

**Learning:** Pre-aggregating dashboard metrics on the server reduces client computational load and keeps data visualizers instantaneous.

#### Day 12 — Tuesday, 7 July 2026
**Focus:** CSV data export and campus notice broadcasts

- Built a streaming CSV export endpoint (`GET /api/analytics/export`) generating downloadable audit spreadsheets for university accreditation committees.
- Built announcement model and routes (`GET/POST /api/announcements`) for broadcasting campus maintenance notices and emergency advisories.
- Added active-status and date-expiry checks so outdated notices expire automatically.

**Learning:** Administrative tools must provide frictionless data export formats for executive meetings and compliance reporting.

#### Day 13 — Wednesday, 8 July 2026
**Focus:** React + Vite frontend setup and design system

- Scaffolded the client application using Vite and React 18, configuring modern component directory structures.
- Created a comprehensive responsive CSS design system featuring university brand colors, elevation cards, pill badges, and accessible typography.
- Configured Vite development server proxy rules forwarding `/api` requests directly to backend port 5001.

**Learning:** A centralized CSS token system guarantees visual consistency across modals, tables, badges, and complex interactive forms.

#### Day 14 — Thursday, 9 July 2026
**Focus:** Public campus feed and complaint card components

- Built `ComplaintCard.jsx` displaying title, category badge, priority pill, timestamp, SLA indicators, and upvote counters.
- Added role-sensitive action buttons allowing quick triage for administrators and one-click upvoting for students.
- Implemented search input and category filter chips to filter the live complaint feed instantly.

**Learning:** Componentizing UI cards makes feed rendering performant, reusable, and straightforward to test with mock properties.

#### Day 15 — Friday, 10 July 2026
**Focus:** Ticket detail modal and audit timeline view

- Created `DetailModal.jsx` presenting complete complaint details, photo attachments, discussion messages, and timeline history.
- Rendered an intuitive vertical step-indicator displaying each phase from submission to final resolution with author timestamps.
- Added comment submission controls and interactive 5-star rating widgets for resolved tickets.

**Learning:** Visual audit timelines build student trust by clearly illustrating each step staff take toward resolving a grievance.

---

### Week 4: Lodging Forms, Staff Triage, Visual Charts, and Authentication

#### Day 16 — Monday, 13 July 2026
**Focus:** Grievance lodging modal and photo evidence upload

- Built `NewComplaintModal.jsx` with input validation for title, category, description, location (hostel/block/room), and urgency level.
- Integrated a client-side file reader converting uploaded maintenance photos into compressed base64 strings with live image previews.
- Added an anonymous checkbox ensuring whistleblowers can easily protect their identity when submitting sensitive claims.

**Learning:** Immediate image preview feedback confirms to students that crucial photographic evidence will be safely transmitted.

#### Day 17 — Tuesday, 14 July 2026
**Focus:** Staff triage desk and multi-role switching interface

- Implemented responsive `Navbar.jsx` with role badge indicators and quick switching between Student and Admin views.
- Created dedicated administrative quick filters (`Critical Attention`, `Awaiting Review`, `Breached SLA`).
- Added status dropdown controls inside the ticket view enabling instant state transitions by staff.

**Learning:** Streamlining triage workflows into single-click filter views helps maintenance teams prioritize urgent tasks without searching.

#### Day 18 — Wednesday, 15 July 2026
**Focus:** Visual analytics dashboard and native SVG charts

- Built `AnalyticsView.jsx` featuring high-level KPI cards (Total Tickets, Resolution Rate, SLA Breaches, Average Time).
- Engineered native SVG bar charts for department distribution and SVG donut charts for status breakdown without heavy external chart libraries.
- Added CSV download trigger button directly from the analytics dashboard.

**Learning:** Native SVG charts eliminate bloated third-party dependencies, render instantaneously, and adapt seamlessly to dark/light color palettes.

#### Day 19 — Thursday, 16 July 2026
**Focus:** Public landing page and 24/7 Anti-Ragging SOS cell

- Developed `LandingPage.jsx` highlighting the university grievance charter, core features, emergency SOS contacts, and FAQ accordion.
- Built `EmergencyModal.jsx` providing one-click phone dialers to the Chief Warden, Campus Security, Women's Safety Cell, and Anti-Ragging Squad.
- Added smooth navigation transitions linking the landing page to the application dashboard.

**Learning:** A public-facing portal establishes transparency and ensures emergency help contacts remain accessible without requiring login.

#### Day 20 — Friday, 17 July 2026
**Focus:** Authentication and one-click demo login page

- Developed `LoginPage.jsx` providing clean email/password authentication alongside 2 pre-configured one-click demo account buttons.
- Configured demo accounts for quick testing: **Student** (`aarav.sharma@campus.edu`) and **Admin / Dean** (`dean.sw@campus.edu`).
- Integrated local session storage persistence and seamless logout handlers.

**Learning:** One-click demo credentials drastically improve evaluation speed for professors, peers, and external reviewers.

---

### Final Review

#### Day 21 — Monday, 20 July 2026
**Focus:** Automated testing, bug fixes, and resilient storage engine

- Developed comprehensive unit and end-to-end test suites (`test/unit.test.js`, `test/e2e_mern.test.js`) verifying 48 test assertions.
- Engineered a resilient dual-engine persistence layer (`backend/services/storage.js`) that automatically connects to MongoDB when online, and seamlessly falls back to embedded SQLite (`db/database.js`) when MongoDB is unavailable.
- Resolved buffer timeouts and verified that all ticket lodging, photo uploads, and comment workflows function 100% offline and online.

**Learning:** Fallback architecture provides fault tolerance, guaranteeing that offline evaluation or database service disruptions never crash the system.

#### Day 22 — Tuesday, 21 July 2026
**Focus:** Documentation, code cleanup, and viva presentation preparation

- Performed complete code refactoring, removed orphaned debug logs, and verified clean npm scripts (`npm run dev`, `npm run server`, `npm run client`, `npm test`).
- Authored master `README.md` containing architectural diagrams, API route listings, and testing instructions.
- Prepared technical viva responses covering MERN stack architecture, security, SLA escalations, and database normalization.

**Learning:** Comprehensive documentation and systematic code cleanup are essential final steps for professional engineering deliverables.

---

## Project Summary

**CampusCare** is a modern, transparent College Complaint & Grievance Redressal System that bridges the communication gap between university students and campus administration.

**Key areas built during training:**
- **Student Grievance Portal:** Ticket lodging with image proof, anonymous reporting, live status tracking, and community upvoting.
- **Department Triage Desk:** Rapid ticket triage, work order assignment, SLA countdowns, and confidential internal staff notes.
- **Anti-Ragging SOS Emergency Cell:** 24/7 emergency contact dispatch with dedicated modal access.
- **Administrative Analytics:** Real-time KPI counters, native SVG distribution charts, and CSV report exports.
- **Resilient Dual Storage:** Seamless auto-detection of MongoDB with automatic fallback to embedded SQLite for zero-downtime reliability.
- **Authentication:** Dedicated login portal featuring one-click demo accounts for Student and Admin personas.

**Technologies used:**
- **Frontend:** React 18, Vite, Modular CSS Design System, Lucide Icons.
- **Backend:** Node.js, Express.js, CORS, Morgan, Dotenv.
- **Database & Storage:** MongoDB, Mongoose, Native SQLite (`node:sqlite`).
- **Testing:** Node.js Native Test Runner (`node:test`, `node:assert`).

## Conclusion

The institutional training period from 22 June 2026 to 21 July 2026 provided comprehensive hands-on experience designing and building an enterprise-grade full-stack web application. The work encompassed requirement engineering, schema design, RESTful API architecture, resilient storage mechanisms, responsive UI development, community interaction features, and rigorous automated testing. CampusCare successfully addresses real-world college administrative challenges while demonstrating production-ready MERN engineering practices.
