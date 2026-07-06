const Storage = require('../services/storage');

// @desc    Get grievance KPI metrics and aggregation charts
// @route   GET /api/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const analytics = await Storage.getAnalytics();
    res.status(200).json({ success: true, data: analytics });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Export complaints to CSV
// @route   GET /api/export
exports.exportCSV = async (req, res) => {
  try {
    const complaints = await Storage.getComplaints({ viewerRole: 'admin' });

    const headers = ['Ticket ID', 'Title', 'Category', 'Priority', 'Status', 'Department', 'Location', 'Student', 'Assignee', 'Created At', 'Resolved At', 'Upvotes'];
    const rows = complaints.map(c => [
      c.ticketId,
      `"${(c.title || '').replace(/"/g, '""')}"`,
      c.category,
      c.priority,
      c.status,
      c.department,
      `"${(c.location || '').replace(/"/g, '""')}"`,
      `"${(c.student?.name || 'Anonymous').replace(/"/g, '""')}"`,
      `"${(c.assignedTo?.name || 'Unassigned').replace(/"/g, '""')}"`,
      c.createdAt || '',
      c.resolvedAt || '',
      c.upvotesCount || 0
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="campus_complaints_export.csv"'
    });
    res.end(csvContent);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
