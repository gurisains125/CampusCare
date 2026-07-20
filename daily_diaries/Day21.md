# Day 21 — 2026-07-20

## Topic: End-to-End Testing, Bug Fixes & Resilient Storage Engine

Wrote an automated test suite verifying 48 test assertions covering user auth, ticket creation, photo attachments, status progressions, upvoting, and ratings. Identified and resolved a Mongoose buffering timeout edge case by implementing a dual-engine storage layer (`storage.js`) that works seamlessly with local MongoDB, cloud Atlas, or embedded storage.

**What I learned today:** Graceful fallback architectures prevent system crashes and ensure high availability even when primary database services restart.

**Plan for tomorrow:** Finalize project documentation, code cleanup, and viva preparation.
