import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import ComplaintCard from './components/ComplaintCard';
import DetailModal from './components/DetailModal';
import NewComplaintModal from './components/NewComplaintModal';
import EmergencyModal from './components/EmergencyModal';
import NoticeModal from './components/NoticeModal';
import AnalyticsView from './components/AnalyticsView';
import { api } from './services/api';
import { DEFAULT_USERS, DEFAULT_COMPLAINTS, DEFAULT_ANNOUNCEMENTS } from './data/mockData';

function computeDefaultAnalytics(complaintList) {
  const total = complaintList.length;
  const resolved = complaintList.filter((c) => c.status === 'Resolved').length;
  const inProgress = complaintList.filter((c) => c.status === 'In Progress').length;
  const pending = complaintList.filter((c) => ['Submitted', 'Under Review', 'Assigned'].includes(c.status)).length;
  const critical = complaintList.filter((c) => c.priority === 'Critical' && c.status !== 'Resolved').length;

  return {
    summary: {
      totalComplaints: total,
      resolvedCount: resolved,
      inProgressCount: inProgress,
      pendingCount: pending,
      criticalCount: critical,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
      averageRating: 4.8,
      ratedCount: 2,
      avgResolutionHours: 24.5
    },
    byCategory: [
      { category: 'Hostel & Mess', count: 2, resolvedCount: 0 },
      { category: 'Campus WiFi & IT', count: 1, resolvedCount: 1 },
      { category: 'Anti-Ragging & Harassment', count: 1, resolvedCount: 0 },
      { category: 'Academic & Exams', count: 2, resolvedCount: 0 },
      { category: 'Infrastructure & Maintenance', count: 1, resolvedCount: 1 }
    ],
    byStatus: [
      { status: 'In Progress', count: 1 },
      { status: 'Resolved', count: 2 },
      { status: 'Under Review', count: 1 },
      { status: 'Assigned', count: 1 },
      { status: 'Submitted', count: 1 },
      { status: 'Rejected', count: 1 }
    ],
    byPriority: [
      { priority: 'Critical', count: 1 },
      { priority: 'High', count: 2 },
      { priority: 'Medium', count: 2 },
      { priority: 'Low', count: 2 }
    ],
    byDepartment: [
      { department: 'Infrastructure & Maintenance', total: 2, resolved: 1 },
      { department: 'Campus WiFi & IT', total: 1, resolved: 1 },
      { department: 'Student Affairs', total: 1, resolved: 0 },
      { department: 'Academic & Exams', total: 2, resolved: 0 },
      { department: 'Hostel & Facilities', total: 1, resolved: 0 }
    ]
  };
}

export default function App() {
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState(DEFAULT_USERS[0]);
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing' | 'login' | 'portal'
  const [loginInitialRole, setLoginInitialRole] = useState('student');
  const [activeTab, setActiveTab] = useState('feed');
  const [complaints, setComplaints] = useState(DEFAULT_COMPLAINTS);
  const [announcements, setAnnouncements] = useState(DEFAULT_ANNOUNCEMENTS);
  const [analytics, setAnalytics] = useState(computeDefaultAnalytics(DEFAULT_COMPLAINTS));
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Modals state
  const [showNewModal, setShowNewModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [deskDept, setDeskDept] = useState('All');
  const [deskStatus, setDeskStatus] = useState('All');

  // Toasts
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Initial data loading
  useEffect(() => {
    loadUsers();
    loadAnnouncements();
    loadAnalytics();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadComplaints();
    }
  }, [currentUser]);

  const loadUsers = async () => {
    try {
      const res = await api.getUsers();
      if (res && res.success && res.data && res.data.length > 0) {
        setUsers(res.data);
        const savedId = localStorage.getItem('campuscare_mern_user_id');
        const found = res.data.find((u) => u._id === savedId || u.id === savedId);
        if (found) {
          setCurrentUser(found);
        } else {
          setCurrentUser(res.data[0]);
        }
      }
    } catch (err) {
      console.warn('API unavailable, keeping default demo users:', err);
    }
  };

  const loadAnnouncements = async () => {
    try {
      const res = await api.getAnnouncements();
      if (res && res.success && res.data && res.data.length > 0) {
        setAnnouncements(res.data);
      }
    } catch (err) {
      console.warn('Announcements API unavailable, using default:', err);
    }
  };

  const loadComplaints = async () => {
    try {
      const res = await api.getComplaints({ viewerRole: currentUser?.role || 'student' });
      if (res && res.success && res.data && res.data.length > 0) {
        setComplaints(res.data);
      }
    } catch (err) {
      console.warn('Complaints API unavailable, keeping default demo tickets:', err);
    }
  };

  const loadAnalytics = async () => {
    try {
      const res = await api.getAnalytics();
      if (res && res.success && res.data) {
        setAnalytics(res.data);
      }
    } catch (err) {
      console.warn('Analytics API unavailable, using computed defaults:', err);
    }
  };

  const handleUserChange = (userId) => {
    const found = users.find((u) => u._id === userId || u.id === userId || String(u.id) === String(userId));
    if (found) {
      setCurrentUser(found);
      localStorage.setItem('campuscare_mern_user_id', found._id || found.id);
      showToast(`Switched active user to: ${found.name} (${found.role})`, 'success');
      if (found.role === 'student' && activeTab === 'desk') {
        setActiveTab('feed');
      }
    }
  };

  // Navigation Handlers
  const handleGoToLogin = (role = 'student') => {
    setLoginInitialRole(role);
    setCurrentPage('login');
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('campuscare_mern_user_id', user._id || user.id);
    setCurrentPage('portal');
    if (user.role === 'admin' || user.role === 'staff') {
      setActiveTab('desk');
    } else {
      setActiveTab('feed');
    }
    showToast(`Welcome back, ${user.name}! (${user.role.toUpperCase()})`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('campuscare_mern_user_id');
    setCurrentPage('landing');
    showToast('Signed out successfully. See you soon!', 'success');
  };

  const handleBrandClick = () => {
    if (currentPage === 'portal') {
      setActiveTab('feed');
    } else {
      setCurrentPage('landing');
    }
  };

  // Ticket Operations
  const handleCreateComplaint = async (data) => {
    try {
      const res = await api.createComplaint(data);
      if (res && res.success) {
        showToast(`Complaint ${res.data.ticketId} lodged successfully!`, 'success');
        setShowNewModal(false);
        await loadComplaints();
        await loadAnalytics();
        setActiveTab('my');
        return;
      }
    } catch (err) {
      console.warn('API error lodging ticket, saving to local state:', err);
    }

    // Local fallback creation so submission always succeeds
    const newId = 'cmp_' + Date.now();
    const newTicket = {
      _id: newId,
      id: Date.now(),
      ticketId: `CMP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority || 'Medium',
      status: 'Submitted',
      location: data.location,
      department: data.department || 'Infrastructure & Maintenance',
      isAnonymous: Boolean(data.isAnonymous),
      isPublic: data.isAnonymous ? false : true,
      attachmentUrl: data.attachmentUrl || null,
      slaHours: data.priority === 'Critical' ? 12 : data.priority === 'High' ? 24 : 48,
      upvotesCount: 0,
      createdAt: new Date().toISOString(),
      student: data.isAnonymous
        ? {
            _id: 'anon',
            name: 'Anonymous Student',
            rollNo: 'Confidential',
            avatar: '🕵️'
          }
        : {
            _id: currentUser?._id || '1',
            name: currentUser?.name || 'Student',
            rollNo: currentUser?.rollNo || '',
            avatar: currentUser?.avatar || '👨‍🎓'
          },
      timeline: [
        {
          status: 'Submitted',
          note: `Grievance submitted by ${data.isAnonymous ? 'Anonymous' : currentUser?.name || 'Student'}`,
          createdAt: new Date().toISOString()
        }
      ],
      comments: []
    };

    setComplaints((prev) => [newTicket, ...prev]);
    showToast(`Complaint ${newTicket.ticketId} lodged successfully!`, 'success');
    setShowNewModal(false);
    setActiveTab('my');
  };

  const handleOpenDetail = async (complaint) => {
    try {
      const res = await api.getComplaintById(complaint._id || complaint.id, currentUser?.role || 'student');
      if (res && res.success) {
        setSelectedTicket(res.data);
        return;
      }
    } catch (err) {
      console.warn('API error fetching details, viewing local ticket:', err);
    }
    setSelectedTicket(complaint);
  };

  const handleUpdateStatus = async (id, data) => {
    try {
      const res = await api.updateStatus(id, data);
      if (res && res.success) {
        showToast(`Ticket status updated to "${data.status}"`, 'success');
        setSelectedTicket(res.data);
        await loadComplaints();
        await loadAnalytics();
        return;
      }
    } catch (err) {
      console.warn('API error updating status, updating locally:', err);
    }

    setComplaints((prev) =>
      prev.map((c) => {
        if (c._id === id || c.id === id) {
          const updated = {
            ...c,
            status: data.status,
            resolutionNote: data.resolutionNote || c.resolutionNote,
            timeline: [
              ...(c.timeline || []),
              {
                status: data.status,
                note: data.note || `Status transitioned to ${data.status} by ${currentUser?.name || 'Staff'}`,
                createdAt: new Date().toISOString()
              }
            ]
          };
          if (selectedTicket && (selectedTicket._id === id || selectedTicket.id === id)) {
            setSelectedTicket(updated);
          }
          return updated;
        }
        return c;
      })
    );
    showToast(`Ticket status updated to "${data.status}"`, 'success');
  };

  const handleAssignStaff = async (id, data) => {
    try {
      const res = await api.assignStaff(id, data);
      if (res && res.success) {
        showToast('Technician assigned successfully!', 'success');
        setSelectedTicket(res.data);
        await loadComplaints();
        return;
      }
    } catch (err) {
      console.warn('API error assigning staff, updating locally:', err);
    }

    const assignedUser = users.find((u) => u._id === data.assignedTo || u.id === data.assignedTo);
    setComplaints((prev) =>
      prev.map((c) => {
        if (c._id === id || c.id === id) {
          const updated = {
            ...c,
            status: 'Assigned',
            assignedTo: assignedUser
              ? { _id: assignedUser._id, name: assignedUser.name, avatar: assignedUser.avatar || '🛡️' }
              : c.assignedTo,
            timeline: [
              ...(c.timeline || []),
              {
                status: 'Assigned',
                note: `Work order dispatched to ${assignedUser ? assignedUser.name : 'Department Staff'}`,
                createdAt: new Date().toISOString()
              }
            ]
          };
          if (selectedTicket && (selectedTicket._id === id || selectedTicket.id === id)) {
            setSelectedTicket(updated);
          }
          return updated;
        }
        return c;
      })
    );
    showToast('Technician assigned successfully!', 'success');
  };

  const handleAddComment = async (id, data) => {
    try {
      const res = await api.addComment(id, data);
      if (res && res.success) {
        const refreshed = await api.getComplaintById(id, currentUser?.role || 'student');
        if (refreshed.success) setSelectedTicket(refreshed.data);
        return;
      }
    } catch (err) {
      console.warn('API error adding comment, adding locally:', err);
    }

    const newComment = {
      _id: 'cm_' + Date.now(),
      comment: data.comment,
      isInternal: Boolean(data.isInternal),
      createdAt: new Date().toISOString(),
      user: {
        name: currentUser?.name || 'User',
        role: currentUser?.role || 'student',
        avatar: currentUser?.avatar || '👤'
      }
    };

    setComplaints((prev) =>
      prev.map((c) => {
        if (c._id === id || c.id === id) {
          const updated = {
            ...c,
            comments: [...(c.comments || []), newComment]
          };
          if (selectedTicket && (selectedTicket._id === id || selectedTicket.id === id)) {
            setSelectedTicket(updated);
          }
          return updated;
        }
        return c;
      })
    );
    showToast('Comment added to discussion thread', 'success');
  };

  const handleUpvote = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await api.toggleUpvote(id, currentUser?._id || currentUser?.id || '1');
      if (res && res.success) {
        setComplaints((prev) =>
          prev.map((c) => (c._id === id || c.id === id ? { ...c, upvotesCount: res.data.count } : c))
        );
        return;
      }
    } catch (err) {
      console.warn('API error upvoting, toggling locally:', err);
    }

    setComplaints((prev) =>
      prev.map((c) => {
        if (c._id === id || c.id === id) {
          const count = (c.upvotesCount || 0) + 1;
          showToast(`Upvoted! Total endorsements: ${count}`, 'success');
          return { ...c, upvotesCount: count };
        }
        return c;
      })
    );
  };

  const handleSubmitRating = async (id, data) => {
    try {
      const res = await api.submitRating(id, {
        ...data,
        studentId: currentUser?._id || currentUser?.id
      });
      if (res && res.success) {
        showToast('Thank you for rating our campus service!', 'success');
        const refreshed = await api.getComplaintById(id, currentUser?.role || 'student');
        if (refreshed.success) setSelectedTicket(refreshed.data);
        await loadAnalytics();
        return;
      }
    } catch (err) {
      console.warn('API error submitting rating, applying locally:', err);
    }

    setComplaints((prev) =>
      prev.map((c) => {
        if (c._id === id || c.id === id) {
          const updated = {
            ...c,
            rating: { score: data.score, feedback: data.feedback }
          };
          if (selectedTicket && (selectedTicket._id === id || selectedTicket.id === id)) {
            setSelectedTicket(updated);
          }
          return updated;
        }
        return c;
      })
    );
    showToast('Thank you for rating our campus service!', 'success');
  };

  const handleNoticeSubmit = async (data) => {
    try {
      const res = await api.createAnnouncement(data);
      if (res && res.success) {
        showToast('Campus announcement published!', 'success');
        setShowNoticeModal(false);
        loadAnnouncements();
        return;
      }
    } catch (err) {
      console.warn('API error creating notice, adding locally:', err);
    }

    const newNotice = {
      _id: 'ann_' + Date.now(),
      title: data.title,
      content: data.content,
      category: data.category,
      createdAt: new Date().toISOString()
    };
    setAnnouncements((prev) => [newNotice, ...prev]);
    showToast('Campus announcement published!', 'success');
    setShowNoticeModal(false);
  };

  // Filtered views
  const isStaffOrAdmin = currentUser?.role === 'staff' || currentUser?.role === 'admin';

  const feedComplaints = complaints.filter((c) => {
    if (!c.isPublic) return false;
    if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
    if (selectedStatus !== 'All' && c.status !== selectedStatus) return false;
    if (selectedPriority !== 'All' && c.priority !== selectedPriority) return false;
    if (searchTerm) {
      const t = `${c.title} ${c.description} ${c.location} ${c.ticketId}`.toLowerCase();
      if (!t.includes(searchTerm.toLowerCase())) return false;
    }
    return true;
  });

  const myComplaints = complaints.filter(
    (c) => (c.student?._id && c.student?._id === currentUser?._id) || c.student_id === currentUser?.id
  );

  const deskComplaints = complaints.filter((c) => {
    if (deskDept !== 'All' && c.department !== deskDept) return false;
    if (deskStatus !== 'All' && c.status !== deskStatus) return false;
    return true;
  });

  const staffMembers = users.filter((u) => u.role === 'staff' || u.role === 'admin');

  return (
    <div>
      <Navbar
        page={currentPage}
        users={users}
        currentUser={currentUser}
        onUserChange={handleUserChange}
        onOpenEmergency={() => setShowEmergencyModal(true)}
        onOpenNewComplaint={() => {
          if (currentPage !== 'portal') setCurrentPage('portal');
          setShowNewModal(true);
        }}
        onBrandClick={handleBrandClick}
        onGoToLogin={handleGoToLogin}
        onLogout={handleLogout}
      />

      {/* PAGE 1: LANDING PAGE */}
      {currentPage === 'landing' && (
        <LandingPage
          onGoToLogin={handleGoToLogin}
          onOpenEmergency={() => setShowEmergencyModal(true)}
          analytics={analytics}
        />
      )}

      {/* PAGE 2: LOGIN PAGE WITH DEMO ACCOUNTS */}
      {currentPage === 'login' && (
        <LoginPage
          users={users}
          initialRole={loginInitialRole}
          onLoginSuccess={handleLoginSuccess}
          onBackToHome={() => setCurrentPage('landing')}
        />
      )}

      {/* PAGE 3: DASHBOARD & GRIEVANCE PORTAL */}
      {currentPage === 'portal' && (
        <div>
          {/* Live Campus Announcement Banner */}
          {announcements.length > 0 && (
            <div className="announcement-bar">
              <div className="announcement-content">
                <span className="badge-notice">Campus Notice</span>
                <span style={{ flex: 1, fontWeight: 500 }}>
                  <strong>{announcements[0].title}</strong>: {announcements[0].content}
                </span>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {new Date(announcements[0].createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}

          <main className="main-wrapper">
            {/* Navigation Tabs */}
            <nav className="tabs-nav">
              <button
                className={`tab-btn ${activeTab === 'feed' ? 'active' : ''}`}
                onClick={() => setActiveTab('feed')}
              >
                <span>🌐</span>
                <span>Campus Feed</span>
                <span className="tab-badge">{feedComplaints.length}</span>
              </button>

              <button
                className={`tab-btn ${activeTab === 'my' ? 'active' : ''}`}
                onClick={() => setActiveTab('my')}
              >
                <span>🙋‍♂️</span>
                <span>My Complaints</span>
                <span className="tab-badge">{myComplaints.length}</span>
              </button>

              {isStaffOrAdmin && (
                <button
                  className={`tab-btn ${activeTab === 'desk' ? 'active' : ''}`}
                  onClick={() => setActiveTab('desk')}
                >
                  <span>🛡️</span>
                  <span>Staff Triage Desk</span>
                  <span className="tab-badge">{deskComplaints.length}</span>
                </button>
              )}

              <button
                className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setActiveTab('analytics')}
              >
                <span>📊</span>
                <span>Analytics & SLA</span>
              </button>
            </nav>

            {/* TAB 1: Campus Feed */}
            {activeTab === 'feed' && (
              <div>
                <div className="action-banner">
                  <div className="banner-text">
                    <h2>Student Grievance & Facility Portal</h2>
                    <p>Voice concerns transparently, upvote shared issues, and track verified resolutions in real-time.</p>
                  </div>
                  <button className="btn-primary" onClick={() => setShowNewModal(true)}>
                    <span>✍️</span> Submit a Complaint
                  </button>
                </div>

                {/* Filters */}
                <div className="filter-bar">
                  <div className="search-box">
                    <span>🔍</span>
                    <input
                      type="text"
                      placeholder="Search by title, location, ticket ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="filter-group">
                    <select
                      className="filter-select"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      <option value="All">All Categories</option>
                      <option value="Hostel & Mess">Hostel & Mess</option>
                      <option value="Campus WiFi & IT">Campus WiFi & IT</option>
                      <option value="Academic & Exams">Academic & Exams</option>
                      <option value="Infrastructure & Maintenance">Infrastructure & Maintenance</option>
                      <option value="Anti-Ragging & Harassment">Anti-Ragging & Harassment</option>
                      <option value="Canteen & Food">Canteen & Food</option>
                      <option value="Library & Lab">Library & Lab</option>
                    </select>

                    <select
                      className="filter-select"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <select
                      className="filter-select"
                      value={selectedPriority}
                      onChange={(e) => setSelectedPriority(e.target.value)}
                    >
                      <option value="All">All Priorities</option>
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>

                    <button
                      className="btn-outline"
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('All');
                        setSelectedStatus('All');
                        setSelectedPriority('All');
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {feedComplaints.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <div className="empty-title">No Complaints Found</div>
                    <div className="empty-text">No active campus issues match your current filters.</div>
                    <button className="btn-blue" onClick={() => setShowNewModal(true)}>Lodge a Complaint</button>
                  </div>
                ) : (
                  <div className="complaints-grid">
                    {feedComplaints.map((c) => (
                      <ComplaintCard key={c._id || c.id} complaint={c} onClick={handleOpenDetail} onUpvote={handleUpvote} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: My Complaints */}
            {activeTab === 'my' && (
              <div>
                <div className="filter-bar">
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                    📋 Complaints Lodged by {currentUser?.name}
                  </div>
                  <button className="btn-blue" onClick={() => setShowNewModal(true)}>
                    <span>➕</span> New Complaint
                  </button>
                </div>

                {myComplaints.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🎉</div>
                    <div className="empty-title">You Have No Active Complaints</div>
                    <div className="empty-text">Everything looks good! Have an issue with WiFi, hostel room, or labs? Lodge a ticket now.</div>
                    <button className="btn-blue" onClick={() => setShowNewModal(true)}>Lodge Your First Complaint</button>
                  </div>
                ) : (
                  <div className="complaints-grid">
                    {myComplaints.map((c) => (
                      <ComplaintCard key={c._id || c.id} complaint={c} onClick={handleOpenDetail} onUpvote={handleUpvote} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Staff Triage Desk */}
            {activeTab === 'desk' && isStaffOrAdmin && (
              <div>
                <div className="filter-bar">
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                    🛡️ Department Triage & Work Orders
                  </div>
                  <div className="filter-group">
                    <select className="filter-select" value={deskDept} onChange={(e) => setDeskDept(e.target.value)}>
                      <option value="All">All Departments</option>
                      <option value="Hostel & Facilities">Hostel & Facilities</option>
                      <option value="Campus WiFi & IT">Campus WiFi & IT</option>
                      <option value="Infrastructure & Maintenance">Infrastructure & Maintenance</option>
                      <option value="Academic & Exams">Academic & Exams</option>
                      <option value="Student Affairs">Student Affairs</option>
                    </select>

                    <select className="filter-select" value={deskStatus} onChange={(e) => setDeskStatus(e.target.value)}>
                      <option value="All">All Statuses</option>
                      <option value="Submitted">Submitted (Needs Action)</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>

                {deskComplaints.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">✨</div>
                    <div className="empty-title">All Caught Up!</div>
                    <div className="empty-text">No pending tickets in this department view.</div>
                  </div>
                ) : (
                  <div className="complaints-grid">
                    {deskComplaints.map((c) => (
                      <ComplaintCard key={c._id || c.id} complaint={c} onClick={handleOpenDetail} onUpvote={handleUpvote} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Analytics */}
            {activeTab === 'analytics' && (
              <AnalyticsView
                analytics={analytics}
                onExportCSV={() => {
                  window.location.href = '/api/export';
                  showToast('Exporting complaints report to CSV...', 'success');
                }}
                onOpenNoticeModal={() => setShowNoticeModal(true)}
              />
            )}
          </main>
        </div>
      )}

      {/* Modals */}
      {selectedTicket && (
        <DetailModal
          complaint={selectedTicket}
          currentUser={currentUser}
          staffList={staffMembers}
          onClose={() => setSelectedTicket(null)}
          onUpdateStatus={handleUpdateStatus}
          onAssignStaff={handleAssignStaff}
          onAddComment={handleAddComment}
          onSubmitRating={handleSubmitRating}
        />
      )}

      {showNewModal && (
        <NewComplaintModal
          currentUser={currentUser}
          onClose={() => setShowNewModal(false)}
          onSubmit={handleCreateComplaint}
        />
      )}

      {showEmergencyModal && (
        <EmergencyModal
          onClose={() => setShowEmergencyModal(false)}
          onOpenEmergencyLodge={() => {
            setShowEmergencyModal(false);
            if (currentPage !== 'portal') setCurrentPage('portal');
            setShowNewModal(true);
          }}
        />
      )}

      {showNoticeModal && (
        <NoticeModal
          currentUser={currentUser}
          onClose={() => setShowNoticeModal(false)}
          onSubmit={handleNoticeSubmit}
        />
      )}

      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{t.type === 'success' ? '✓' : '⚠'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
