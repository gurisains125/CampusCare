# Day 7 — 2026-06-30

## Topic: Building Complaint CRUD & Filtering API Endpoints

Implemented `POST /api/complaints` and `GET /api/complaints`. Added dynamic filtering support across category (Hostel, IT, Academics, Infrastructure), priority (Critical, High, Medium, Low), status (Submitted, In Progress, Resolved), and department. Added case-insensitive regex search across ticket titles, locations, and descriptions. Created ticket ID auto-generation logic (e.g., CMP-2026-1001).

**What I learned today:** Efficient query parameter parsing in Express allows rich multi-faceted filtering on the frontend with minimal server load.

**Plan for tomorrow:** Implement staff assignment and status transition controllers.
