# Day 12 — 2026-07-07

## Topic: CSV Data Export & Live Campus Notice Broadcasts

Implemented `GET /api/export` generating formatted CSV spreadsheets of all complaints for departmental audit meetings. Developed `GET` and `POST /api/announcements` allowing administrators and wardens to publish maintenance notices (e.g. water tank cleaning, router upgrades) directly to the campus feed ticker.

**What I learned today:** Streaming formatted CSV headers from Express allows instant spreadsheet downloads without third-party Excel dependencies.

**Plan for tomorrow:** Initialize React + Vite frontend and set up design system.
