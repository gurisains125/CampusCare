const API_BASE = '/api';

export const api = {
  // Users
  getUsers: async () => {
    const res = await fetch(`${API_BASE}/users`);
    return res.json();
  },

  // Announcements
  getAnnouncements: async () => {
    const res = await fetch(`${API_BASE}/announcements`);
    return res.json();
  },

  createAnnouncement: async (data) => {
    const res = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Complaints
  getComplaints: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== 'All') {
        query.append(key, val);
      }
    });
    const res = await fetch(`${API_BASE}/complaints?${query.toString()}`);
    return res.json();
  },

  getComplaintById: async (id, viewerRole = 'student') => {
    const res = await fetch(`${API_BASE}/complaints/${id}?viewerRole=${viewerRole}`);
    return res.json();
  },

  createComplaint: async (data) => {
    const res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  updateStatus: async (id, data) => {
    const res = await fetch(`${API_BASE}/complaints/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  assignStaff: async (id, data) => {
    const res = await fetch(`${API_BASE}/complaints/${id}/assign`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  addComment: async (id, data) => {
    const res = await fetch(`${API_BASE}/complaints/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  toggleUpvote: async (id, userId) => {
    const res = await fetch(`${API_BASE}/complaints/${id}/upvote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return res.json();
  },

  submitRating: async (id, data) => {
    const res = await fetch(`${API_BASE}/complaints/${id}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Analytics
  getAnalytics: async () => {
    const res = await fetch(`${API_BASE}/analytics`);
    return res.json();
  }
};
