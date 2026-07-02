# Day 9 — 2026-07-02

## Topic: Discussion Thread & Confidential Staff Notes Feature

Created `POST /api/complaints/:id/comments` for active communication between students and assigned staff. Implemented role-based visibility: staff members can flag comments with `isInternal: true` to log confidential inspection remarks or spare parts requisition notes that remain completely hidden from student views.

**What I learned today:** Granular field-level role filtering in API responses allows staff to collaborate privately while maintaining transparency with students.

**Plan for tomorrow:** Build community upvoting and student rating endpoints.
