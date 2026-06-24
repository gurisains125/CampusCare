# Day 3 — 2026-06-24

## Topic: Database Schema Modeling (Mongoose Schemas)

Drafted the MongoDB data models using Mongoose. Structured four primary collections: User (students, wardens, IT technicians, dean), Complaint (ticket ID, title, description, category, priority, status, location, SLA hours), Comment (discussion remarks & internal staff notes), and Announcement (campus broadcasts). Modeled embedded sub-documents for audit timeline events and 5-star student satisfaction ratings.

**What I learned today:** Embedding timeline events directly inside the complaint document ensures atomic updates and avoids expensive joins.

**Plan for tomorrow:** Define complaint lifecycle statuses, priority levels, and SLA calculation rules.
