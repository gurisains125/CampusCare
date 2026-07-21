const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');
const db = require('./db/database.js');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(res, filePath) {
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  try {
    // API Routes
    if (pathname.startsWith('/api/')) {
      // 1. Users
      if (pathname === '/api/users' && method === 'GET') {
        const users = db.getAllUsers();
        return sendJSON(res, 200, { success: true, data: users });
      }

      const userMatch = pathname.match(/^\/api\/users\/(\d+)$/);
      if (userMatch && method === 'GET') {
        const user = db.getUserById(Number(userMatch[1]));
        if (!user) return sendJSON(res, 404, { success: false, error: 'User not found' });
        return sendJSON(res, 200, { success: true, data: user });
      }

      // 2. Complaints List & Creation
      if (pathname === '/api/complaints' && method === 'GET') {
        const filters = {
          studentId: parsedUrl.query.studentId ? Number(parsedUrl.query.studentId) : undefined,
          category: parsedUrl.query.category,
          status: parsedUrl.query.status,
          priority: parsedUrl.query.priority,
          department: parsedUrl.query.department,
          assignedTo: parsedUrl.query.assignedTo ? Number(parsedUrl.query.assignedTo) : undefined,
          search: parsedUrl.query.search,
          isPublic: parsedUrl.query.isPublic !== undefined ? parsedUrl.query.isPublic === 'true' : undefined,
          viewerRole: parsedUrl.query.viewerRole || 'student'
        };
        const complaints = db.getComplaints(filters);
        return sendJSON(res, 200, { success: true, count: complaints.length, data: complaints });
      }

      if (pathname === '/api/complaints' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.title || !body.description || !body.category || !body.studentId) {
          return sendJSON(res, 400, { success: false, error: 'Missing required fields (title, description, category, studentId)' });
        }
        const created = db.createComplaint(body);
        return sendJSON(res, 201, { success: true, data: created });
      }

      // 3. Complaint Details by ID or Ticket ID
      const complaintMatch = pathname.match(/^\/api\/complaints\/([^/]+)$/);
      if (complaintMatch && method === 'GET') {
        const identifier = complaintMatch[1];
        const viewerRole = parsedUrl.query.viewerRole || 'student';
        const complaint = db.getComplaintById(identifier, viewerRole);
        if (!complaint) return sendJSON(res, 404, { success: false, error: 'Complaint not found' });
        return sendJSON(res, 200, { success: true, data: complaint });
      }

      // 4. Update Status
      const statusMatch = pathname.match(/^\/api\/complaints\/(\d+)\/status$/);
      if (statusMatch && method === 'PATCH') {
        const complaintId = Number(statusMatch[1]);
        const body = await parseBody(req);
        if (!body.status) {
          return sendJSON(res, 400, { success: false, error: 'Status is required' });
        }
        const updated = db.updateComplaintStatus(complaintId, body);
        return sendJSON(res, 200, { success: true, data: updated });
      }

      // 5. Assign Complaint
      const assignMatch = pathname.match(/^\/api\/complaints\/(\d+)\/assign$/);
      if (assignMatch && method === 'PATCH') {
        const complaintId = Number(assignMatch[1]);
        const body = await parseBody(req);
        if (!body.staffId) {
          return sendJSON(res, 400, { success: false, error: 'staffId is required' });
        }
        const updated = db.assignComplaint(complaintId, Number(body.staffId), body.performedBy, body.note);
        return sendJSON(res, 200, { success: true, data: updated });
      }

      // 6. Comments
      const commentMatch = pathname.match(/^\/api\/complaints\/(\d+)\/comments$/);
      if (commentMatch && method === 'POST') {
        const complaintId = Number(commentMatch[1]);
        const body = await parseBody(req);
        if (!body.userId || !body.comment) {
          return sendJSON(res, 400, { success: false, error: 'userId and comment are required' });
        }
        const comment = db.addComment(complaintId, Number(body.userId), body.comment, body.isInternal ? 1 : 0);
        return sendJSON(res, 201, { success: true, data: comment });
      }

      // 7. Upvote
      const upvoteMatch = pathname.match(/^\/api\/complaints\/(\d+)\/upvote$/);
      if (upvoteMatch && method === 'POST') {
        const complaintId = Number(upvoteMatch[1]);
        const body = await parseBody(req);
        if (!body.userId) {
          return sendJSON(res, 400, { success: false, error: 'userId is required' });
        }
        const result = db.toggleUpvote(complaintId, Number(body.userId));
        return sendJSON(res, 200, { success: true, data: result });
      }

      // 8. Rating
      const rateMatch = pathname.match(/^\/api\/complaints\/(\d+)\/rate$/);
      if (rateMatch && method === 'POST') {
        const complaintId = Number(rateMatch[1]);
        const body = await parseBody(req);
        if (!body.studentId || !body.score) {
          return sendJSON(res, 400, { success: false, error: 'studentId and score (1-5) are required' });
        }
        const rating = db.addRating(complaintId, Number(body.studentId), Number(body.score), body.feedback || '');
        return sendJSON(res, 200, { success: true, data: rating });
      }

      // 9. Announcements
      if (pathname === '/api/announcements' && method === 'GET') {
        const announcements = db.getAnnouncements();
        return sendJSON(res, 200, { success: true, data: announcements });
      }

      if (pathname === '/api/announcements' && method === 'POST') {
        const body = await parseBody(req);
        if (!body.title || !body.content || !body.authorId) {
          return sendJSON(res, 400, { success: false, error: 'title, content, and authorId are required' });
        }
        const announcement = db.createAnnouncement(body.title, body.content, body.category || 'General', Number(body.authorId));
        return sendJSON(res, 201, { success: true, data: announcement });
      }

      // 10. Analytics
      if (pathname === '/api/analytics' && method === 'GET') {
        const analytics = db.getAnalytics();
        return sendJSON(res, 200, { success: true, data: analytics });
      }

      // 11. CSV Export
      if (pathname === '/api/export' && method === 'GET') {
        const complaints = db.getComplaints({ viewerRole: 'admin' });
        const headers = ['Ticket ID', 'Title', 'Category', 'Priority', 'Status', 'Department', 'Location', 'Student', 'Assignee', 'Created At', 'Resolved At', 'Upvotes'];
        const rows = complaints.map(c => [
          c.ticket_id,
          `"${(c.title || '').replace(/"/g, '""')}"`,
          c.category,
          c.priority,
          c.status,
          c.department,
          `"${(c.location || '').replace(/"/g, '""')}"`,
          `"${(c.student_name || '').replace(/"/g, '""')}"`,
          `"${(c.assignee_name || 'Unassigned').replace(/"/g, '""')}"`,
          c.created_at,
          c.resolved_at || '',
          c.upvotes_count
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="campus_complaints_export.csv"'
        });
        return res.end(csvContent);
      }

      return sendJSON(res, 404, { success: false, error: 'Endpoint not found' });
    }

    // Static Files
    let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

    // Guard against path traversal
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('403 Forbidden');
    }

    // Fallback to index.html for client-side routing if file doesn't exist
    if (!fs.existsSync(filePath)) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    serveStatic(res, filePath);
  } catch (error) {
    console.error('Server error:', error);
    sendJSON(res, 500, { success: false, error: 'Internal Server Error', message: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`🎓 CampusCare - College Complaint Management System is running at http://localhost:${PORT}`);
});
