// CampusCare Application Core Logic
const App = {
  currentUser: null,
  users: [],
  complaints: [],
  announcements: [],
  analytics: null,
  activeTab: 'feed',
  currentTicket: null,
  selectedRating: 5,

  async init() {
    await this.loadUsers();
    await this.loadAnnouncements();
    await this.loadComplaints();
    await this.loadAnalytics();
    this.renderActiveView();
  },

  // Toast Notification
  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${type === 'success' ? '✓' : '⚠'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // 1. Users & Auth Simulation
  useFallbackUsers() {
    this.users = [
      { id: 1, name: 'Aarav Sharma', role: 'student', department: 'Computer Science', avatar: '👨‍🎓' },
      { id: 2, name: 'Priya Patel', role: 'student', department: 'Electrical Engg', avatar: '👩‍🎓' },
      { id: 3, name: 'Rohan Sen', role: 'student', department: 'Mechanical Engg', avatar: '👨‍🎓' },
      { id: 4, name: 'Dr. K. Verma (Hostel Warden)', role: 'staff', department: 'Hostel & Facilities', avatar: '🏢' },
      { id: 5, name: 'Rohit Roy (Network Admin)', role: 'staff', department: 'Campus WiFi & IT', avatar: '💻' },
      { id: 6, name: 'S. Murthy (Chief Electrician)', role: 'staff', department: 'Infrastructure & Maintenance', avatar: '🔧' },
      { id: 7, name: 'Dr. Ananya Iyer (Academic Dean Office)', role: 'staff', department: 'Academic & Exams', avatar: '📚' },
      { id: 8, name: 'Dean of Student Welfare', role: 'admin', department: 'Student Affairs', avatar: '🏛️' }
    ];
    const selector = document.getElementById('userSelector');
    if (selector) {
      selector.innerHTML = this.users.map(u => `
        <option value="${u.id}">
          ${u.avatar} ${u.name} (${u.role.toUpperCase()}${u.department ? ' - ' + u.department : ''})
        </option>
      `).join('');
      const savedUserId = localStorage.getItem('campuscare_user_id');
      const found = this.users.find(u => u.id == savedUserId);
      this.currentUser = found || this.users[0];
      selector.value = this.currentUser.id;
    }
    const triageAssignee = document.getElementById('triageAssignee');
    if (triageAssignee) {
      const staffMembers = this.users.filter(u => u.role === 'staff' || u.role === 'admin');
      triageAssignee.innerHTML = '<option value="">-- Choose Staff Member --</option>' +
        staffMembers.map(s => `<option value="${s.id}">${s.name} (${s.department})</option>`).join('');
    }
  },

  async loadUsers() {
    try {
      const res = await fetch('/api/users');
      const json = await res.json();
      if (json.success && json.data && json.data.length > 0) {
        this.users = json.data;
        const selector = document.getElementById('userSelector');
        selector.innerHTML = this.users.map(u => `
          <option value="${u.id}">
            ${u.avatar} ${u.name} (${u.role.toUpperCase()}${u.department ? ' - ' + u.department : ''})
          </option>
        `).join('');

        // Default to student Aarav Sharma or saved preference
        const savedUserId = localStorage.getItem('campuscare_user_id');
        const found = this.users.find(u => u.id == savedUserId);
        this.currentUser = found || this.users[0];
        selector.value = this.currentUser.id;

        // Populate staff triage dropdown
        const triageAssignee = document.getElementById('triageAssignee');
        if (triageAssignee) {
          const staffMembers = this.users.filter(u => u.role === 'staff' || u.role === 'admin');
          triageAssignee.innerHTML = '<option value="">-- Choose Staff Member --</option>' +
            staffMembers.map(s => `<option value="${s.id}">${s.name} (${s.department})</option>`).join('');
        }
      } else {
        this.useFallbackUsers();
      }
    } catch (err) {
      console.warn('API unavailable, using fallback users:', err);
      this.useFallbackUsers();
    }
  },

  handleUserChange(userId) {
    this.currentUser = this.users.find(u => u.id == userId);
    localStorage.setItem('campuscare_user_id', this.currentUser.id);
    this.showToast(`Switched user to: ${this.currentUser.name} (${this.currentUser.role})`, 'success');

    // Update UI elements based on role
    this.updateRoleUI();
    this.loadComplaints();
    if (this.activeTab === 'analytics') this.loadAnalytics();
  },

  updateRoleUI() {
    const isStaffOrAdmin = this.currentUser.role === 'staff' || this.currentUser.role === 'admin';
    const deskTab = document.getElementById('tab-desk');
    if (deskTab) {
      deskTab.style.display = isStaffOrAdmin ? 'inline-flex' : 'none';
      if (!isStaffOrAdmin && this.activeTab === 'desk') {
        this.switchTab('feed');
      }
    }

    const myHeading = document.getElementById('myComplaintsHeading');
    if (myHeading) {
      myHeading.textContent = `Complaints Filed by ${this.currentUser.name}`;
    }

    const internalCommentCheck = document.getElementById('internalCommentCheck');
    if (internalCommentCheck) {
      internalCommentCheck.style.display = isStaffOrAdmin ? 'block' : 'none';
    }
  },

  // 2. Announcements
  async loadAnnouncements() {
    try {
      const res = await fetch('/api/announcements');
      const json = await res.json();
      if (json.success && json.data.length > 0) {
        this.announcements = json.data;
        const banner = document.getElementById('announcementBanner');
        const text = document.getElementById('announcementText');
        const date = document.getElementById('announcementDate');

        const latest = this.announcements[0];
        text.innerHTML = `<strong>${latest.title}</strong>: ${latest.content}`;
        date.textContent = new Date(latest.created_at).toLocaleDateString();
        banner.style.display = 'flex';
      }
    } catch (err) {
      console.error('Error loading announcements:', err);
    }
  },

  // 3. Complaints
  useFallbackComplaints() {
    this.complaints = [
      {
        id: 1,
        ticket_id: 'CMP-2026-1001',
        title: 'Continuous water leakage in 3rd floor washroom corridor',
        description: 'The overhead pipeline fitting is leaking water causing severe slipping hazard and water wastage since yesterday morning in the east wing corridor.',
        category: 'Hostel & Mess',
        priority: 'High',
        status: 'In Progress',
        location: 'Boys Hostel Block B, 3rd Floor East Wing',
        department: 'Infrastructure & Maintenance',
        is_anonymous: 0,
        is_public: 1,
        student_id: 1,
        student_name: 'Aarav Sharma',
        student_roll: '2023CS1042',
        student_avatar: '👨‍🎓',
        assignee_name: 'S. Murthy (Chief Electrician)',
        assignee_avatar: '🔧',
        sla_hours: 24,
        upvotes_count: 24,
        comment_count: 1,
        created_at: new Date(Date.now() - 36 * 3600000).toISOString()
      },
      {
        id: 2,
        ticket_id: 'CMP-2026-1002',
        title: 'Eduroam WiFi signal dropping repeatedly in Central Library 2nd Floor',
        description: 'Students are unable to access IEEE research portal and NPTEL course videos during peak study hours before examinations.',
        category: 'Campus WiFi & IT',
        priority: 'Medium',
        status: 'Resolved',
        location: 'Central Library, 2nd Floor Reference Section D',
        department: 'Campus WiFi & IT',
        is_anonymous: 0,
        is_public: 1,
        student_id: 2,
        student_name: 'Priya Patel',
        student_roll: '2023EE1019',
        student_avatar: '👩‍🎓',
        assignee_name: 'Rohit Roy (Network Admin)',
        assignee_avatar: '💻',
        sla_hours: 48,
        upvotes_count: 18,
        comment_count: 1,
        rating_score: 5,
        rating_feedback: 'Fixed promptly! The library internet speed is now super smooth.',
        created_at: new Date(Date.now() - 72 * 3600000).toISOString(),
        resolved_at: new Date(Date.now() - 12 * 3600000).toISOString(),
        resolution_note: 'Replaced malfunctioning PoE switch on rack 4 and increased RF transmit power.'
      },
      {
        id: 3,
        ticket_id: 'CMP-2026-1003',
        title: 'Verbal harassment and late night intimidation near Sports Complex',
        description: 'A group of senior students approached 1st year freshers returning from late lab session and forced them to perform physical drills outside cafeteria.',
        category: 'Anti-Ragging & Harassment',
        priority: 'Critical',
        status: 'Under Review',
        location: 'Sports Complex pathway near Gate 3',
        department: 'Student Affairs',
        is_anonymous: 1,
        is_public: 0,
        student_id: 3,
        student_name: 'Anonymous Student',
        student_roll: 'Confidential',
        student_avatar: '🕵️',
        assignee_name: 'Dean of Student Welfare',
        assignee_avatar: '🏛️',
        sla_hours: 12,
        upvotes_count: 0,
        comment_count: 1,
        created_at: new Date(Date.now() - 4 * 3600000).toISOString()
      },
      {
        id: 4,
        ticket_id: 'CMP-2026-1004',
        title: 'Mid-term evaluation score missing in Student Portal for CS301',
        description: 'The mid-term scores for lab batch B2 were uploaded yesterday but 8 students show 0 marks despite submitting physical answer sheets.',
        category: 'Academic & Exams',
        priority: 'Medium',
        status: 'Assigned',
        location: 'Department of Computer Science & Engg, Room 402',
        department: 'Academic & Exams',
        is_anonymous: 0,
        is_public: 1,
        student_id: 1,
        student_name: 'Aarav Sharma',
        student_roll: '2023CS1042',
        student_avatar: '👨‍🎓',
        assignee_name: 'Dr. Ananya Iyer (Academic Dean Office)',
        assignee_avatar: '📚',
        sla_hours: 48,
        upvotes_count: 9,
        comment_count: 0,
        created_at: new Date(Date.now() - 18 * 3600000).toISOString()
      },
      {
        id: 5,
        ticket_id: 'CMP-2026-1005',
        title: 'Uncovered food items and stale bread used in Girls Hostel Night Canteen',
        description: 'Noticeable foul smell and insects spotted near food display counters. Several hostellers reported mild stomach discomfort after eating sandwiches.',
        category: 'Canteen & Food',
        priority: 'High',
        status: 'Submitted',
        location: 'Girls Hostel 1 Night Canteen',
        department: 'Hostel & Facilities',
        is_anonymous: 0,
        is_public: 1,
        student_id: 2,
        student_name: 'Priya Patel',
        student_roll: '2023EE1019',
        student_avatar: '👩‍🎓',
        sla_hours: 24,
        upvotes_count: 35,
        comment_count: 1,
        created_at: new Date(Date.now() - 2 * 3600000).toISOString()
      },
      {
        id: 6,
        ticket_id: 'CMP-2026-1006',
        title: 'Broken bench and non-functional electrical switchboard in LH-102',
        description: 'Row 4 wooden bench has a cracked support leg and the electrical plug points for laptops spark when plugged in during afternoon lectures.',
        category: 'Infrastructure & Maintenance',
        priority: 'Low',
        status: 'Resolved',
        location: 'Lecture Hall Complex, Room 102',
        department: 'Infrastructure & Maintenance',
        is_anonymous: 0,
        is_public: 1,
        student_id: 3,
        student_name: 'Rohan Sen',
        student_roll: '2024ME1088',
        student_avatar: '👨‍🎓',
        assignee_name: 'S. Murthy (Chief Electrician)',
        assignee_avatar: '🔧',
        sla_hours: 72,
        upvotes_count: 5,
        comment_count: 0,
        rating_score: 4,
        rating_feedback: 'Good repair work, thank you.',
        created_at: new Date(Date.now() - 80 * 3600000).toISOString(),
        resolved_at: new Date(Date.now() - 24 * 3600000).toISOString(),
        resolution_note: 'Bench support leg re-welded and modular switchboard installed.'
      },
      {
        id: 7,
        ticket_id: 'CMP-2026-1007',
        title: 'Request to extend central library air-conditioned study hall till 2 AM',
        description: 'Hostel rooms get very humid and noisy during exam weeks; extending library AC study hall timings to 2:00 AM would help serious aspirants.',
        category: 'Library & Lab',
        priority: 'Low',
        status: 'Rejected',
        location: 'Main Library Reading Hall',
        department: 'Academic & Exams',
        is_anonymous: 0,
        is_public: 1,
        student_id: 1,
        student_name: 'Aarav Sharma',
        student_roll: '2023CS1042',
        student_avatar: '👨‍🎓',
        assignee_name: 'Dr. Ananya Iyer (Academic Dean Office)',
        assignee_avatar: '📚',
        sla_hours: 72,
        upvotes_count: 14,
        comment_count: 0,
        created_at: new Date(Date.now() - 90 * 3600000).toISOString(),
        resolved_at: new Date(Date.now() - 30 * 3600000).toISOString(),
        resolution_note: 'Campus security regulations mandate central library closure at 11:00 PM. Night reading hall in SAC is available.'
      }
    ];
    this.updateBadges();
    this.renderActiveView();
  },

  async loadComplaints() {
    try {
      const viewerRole = this.currentUser ? this.currentUser.role : 'student';
      const res = await fetch(`/api/complaints?viewerRole=${viewerRole}`);
      const json = await res.json();
      if (json.success && json.data && json.data.length > 0) {
        this.complaints = json.data;
        this.updateBadges();
        this.renderActiveView();
      } else {
        this.useFallbackComplaints();
      }
    } catch (err) {
      console.warn('API unavailable, using fallback complaints:', err);
      this.useFallbackComplaints();
    }
  },

  updateBadges() {
    // Feed badge (public complaints)
    const feedCount = this.complaints.filter(c => c.is_public).length;
    document.getElementById('badge-feed').textContent = feedCount;

    // My complaints badge
    if (this.currentUser) {
      const myCount = this.complaints.filter(c => c.student_id === this.currentUser.id).length;
      document.getElementById('badge-my').textContent = myCount;
    }

    // Desk badge (unresolved complaints for staff)
    const deskCount = this.complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected').length;
    document.getElementById('badge-desk').textContent = deskCount;
  },

  // Tabs Navigation
  switchTab(tabName) {
    this.activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.view-section').forEach(sec => sec.style.display = 'none');

    const tabBtn = document.getElementById(`tab-${tabName}`);
    if (tabBtn) tabBtn.classList.add('active');

    const view = document.getElementById(`view-${tabName}`);
    if (view) view.style.display = 'block';

    if (tabName === 'analytics') {
      this.loadAnalytics();
    } else {
      this.renderActiveView();
    }
  },

  renderActiveView() {
    if (this.activeTab === 'feed') this.renderFeed();
    else if (this.activeTab === 'my') this.renderMyComplaints();
    else if (this.activeTab === 'desk') this.renderDeskComplaints();
  },

  // 4. Render Campus Feed
  renderFeed() {
    const grid = document.getElementById('complaintsGrid');
    if (!grid) return;

    const searchTerm = (document.getElementById('feedSearch')?.value || '').toLowerCase();
    const category = document.getElementById('feedCategory')?.value || 'All';
    const status = document.getElementById('feedStatus')?.value || 'All';
    const priority = document.getElementById('feedPriority')?.value || 'All';

    const filtered = this.complaints.filter(c => {
      if (!c.is_public) return false;
      if (category !== 'All' && c.category !== category) return false;
      if (status !== 'All' && c.status !== status) return false;
      if (priority !== 'All' && c.priority !== priority) return false;
      if (searchTerm) {
        const text = `${c.title} ${c.description} ${c.location} ${c.ticket_id}`.toLowerCase();
        if (!text.includes(searchTerm)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <div class="empty-title">No Complaints Found</div>
          <div class="empty-text">No active campus issues match your search criteria or category filter.</div>
          <button class="btn-blue" onclick="App.openNewComplaintModal()">Lodge a Complaint</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(c => this.renderComplaintCard(c)).join('');
  },

  // 5. Render My Complaints
  renderMyComplaints() {
    const grid = document.getElementById('myComplaintsGrid');
    if (!grid) return;

    if (!this.currentUser) return;

    const statusFilter = document.getElementById('myStatusFilter')?.value || 'All';

    const filtered = this.complaints.filter(c => {
      if (c.student_id !== this.currentUser.id) return false;
      if (statusFilter === 'Active' && (c.status === 'Resolved' || c.status === 'Rejected')) return false;
      if (statusFilter === 'Resolved' && c.status !== 'Resolved') return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🎉</div>
          <div class="empty-title">You Have No Complaints Here</div>
          <div class="empty-text">Have an issue in your hostel room, WiFi, academics, or library? Lodge it now to get it resolved!</div>
          <button class="btn-blue" onclick="App.openNewComplaintModal()">Lodge Your First Ticket</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(c => this.renderComplaintCard(c)).join('');
  },

  // 6. Render Desk (Authority triage)
  loadDeskComplaints() {
    this.renderDeskComplaints();
  },

  renderDeskComplaints() {
    const grid = document.getElementById('deskComplaintsGrid');
    if (!grid) return;

    const dept = document.getElementById('deskDepartment')?.value || 'All';
    const stat = document.getElementById('deskStatus')?.value || 'All';

    const filtered = this.complaints.filter(c => {
      if (dept !== 'All' && c.department !== dept) return false;
      if (stat !== 'All' && c.status !== stat) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">✨</div>
          <div class="empty-title">Desk Clear!</div>
          <div class="empty-text">All tickets in this department view have been addressed or resolved. Great job!</div>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(c => this.renderComplaintCard(c, true)).join('');
  },

  // HTML Component for a Complaint Card
  renderComplaintCard(c, isDesk = false) {
    const formattedDate = new Date(c.created_at).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const statusClass = c.status.replace(/\s+/g, '');
    const priorityClass = c.priority;

    return `
      <div class="complaint-card" onclick="App.openDetailModal('${c.ticket_id}')">
        <div>
          <div class="card-top">
            <span class="ticket-tag">${c.ticket_id}</span>
            <div class="badge-group">
              <span class="badge badge-priority-${priorityClass}">${c.priority}</span>
              <span class="badge badge-status-${statusClass}">${c.status}</span>
            </div>
          </div>

          <h4 class="card-title">${this.escapeHTML(c.title)}</h4>
          <p class="card-desc">${this.escapeHTML(c.description)}</p>

          <div class="card-meta">
            <div class="meta-row">
              <span>📍</span>
              <span class="meta-location">${this.escapeHTML(c.location || 'Campus')}</span>
            </div>
            <div class="meta-row">
              <span>🏷️</span>
              <span>${c.category} &bull; ${c.department}</span>
            </div>
            ${c.assignee_name ? `
              <div class="meta-row" style="color:#2563eb;font-weight:600;">
                <span>👤</span>
                <span>Assigned to: ${c.assignee_name}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="card-footer" onclick="event.stopPropagation()">
          <div class="author-info">
            <span class="author-avatar">${c.student_avatar || '👤'}</span>
            <div>
              <div class="author-name">${this.escapeHTML(c.student_name || 'Anonymous')}</div>
              <div style="font-size:0.7rem;color:#94a3b8;">${formattedDate}</div>
            </div>
          </div>

          <div class="card-actions">
            <button class="upvote-btn" onclick="App.handleUpvote(event, ${c.id})">
              <span>▲</span>
              <span>${c.upvotes_count || 0}</span>
            </button>
            <div class="comments-count" title="${c.comment_count || 0} comments">
              <span>💬</span>
              <span>${c.comment_count || 0}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // 7. Interactive Modals
  openNewComplaintModal() {
    document.getElementById('complaintForm').reset();
    document.getElementById('attachmentPreview').style.display = 'none';
    document.getElementById('newComplaintModal').classList.add('open');
  },

  openEmergencyModal() {
    document.getElementById('emergencyModal').classList.add('open');
  },

  openEmergencyLodge() {
    this.closeModals();
    this.openNewComplaintModal();
    document.getElementById('formCategory').value = 'Anti-Ragging & Harassment';
    document.getElementById('formPriority').value = 'Critical';
    document.getElementById('formAnonymous').checked = true;
    document.getElementById('formPublic').checked = false;
    document.getElementById('formTitle').value = 'Urgent: Harassment / Ragging Report';
    document.getElementById('formTitle').focus();
  },

  openNoticeModal() {
    document.getElementById('noticeModal').classList.add('open');
  },

  closeModals() {
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
  },

  handleCategoryChange(cat) {
    if (cat === 'Anti-Ragging & Harassment') {
      document.getElementById('formPriority').value = 'Critical';
      document.getElementById('formAnonymous').checked = true;
    }
  },

  handleFilePreview(input) {
    const preview = document.getElementById('attachmentPreview');
    if (input.files && input.files[0]) {
      preview.textContent = `Attached: ${input.files[0].name} (${Math.round(input.files[0].size / 1024)} KB)`;
      preview.style.display = 'block';
    } else {
      preview.style.display = 'none';
    }
  },

  // 8. Submit New Complaint
  async handleComplaintSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('formTitle').value.trim();
    const description = document.getElementById('formDescription').value.trim();
    const category = document.getElementById('formCategory').value;
    const priority = document.getElementById('formPriority').value;
    const location = document.getElementById('formLocation').value.trim();
    const isAnonymous = document.getElementById('formAnonymous').checked;
    const isPublic = document.getElementById('formPublic').checked;

    if (!title || !description || !location) {
      this.showToast('Please fill all required fields.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          priority,
          location,
          isAnonymous,
          isPublic,
          studentId: this.currentUser.id
        })
      });

      const json = await res.json();
      if (json.success) {
        this.showToast(`Ticket ${json.data.ticket_id} submitted successfully!`, 'success');
        this.closeModals();
        await this.loadComplaints();
        await this.loadAnalytics();
        this.switchTab('my');
      } else {
        this.showToast(json.error || 'Failed to submit complaint', 'error');
      }
    } catch (err) {
      console.error(err);
      this.showToast('Server error while lodging ticket', 'error');
    }
  },

  // 9. Complaint Detail & Timeline View
  async openDetailModal(ticketId) {
    try {
      const viewerRole = this.currentUser ? this.currentUser.role : 'student';
      const res = await fetch(`/api/complaints/${ticketId}?viewerRole=${viewerRole}`);
      const json = await res.json();
      if (!json.success) return;

      const c = json.data;
      this.currentTicket = c;

      document.getElementById('detailTicketId').textContent = c.ticket_id;
      document.getElementById('detailTitle').textContent = c.title;
      document.getElementById('detailDescription').textContent = c.description;
      document.getElementById('detailCategory').textContent = c.category;
      document.getElementById('detailLocation').textContent = c.location || 'Campus';
      document.getElementById('detailStudent').textContent = `${c.student_name} (${c.student_roll || 'Confidential'})`;
      document.getElementById('detailDepartment').textContent = c.department;
      document.getElementById('detailAssignee').textContent = c.assignee_name || 'Unassigned (Awaiting Review)';
      document.getElementById('detailSLA').textContent = `${c.sla_hours} Hours Target`;

      // Priority & Status Badges
      const pBadge = document.getElementById('detailPriorityBadge');
      pBadge.className = `badge badge-priority-${c.priority}`;
      pBadge.textContent = c.priority;

      const sBadge = document.getElementById('detailStatusBadge');
      sBadge.className = `badge badge-status-${c.status.replace(/\s+/g, '')}`;
      sBadge.textContent = c.status;

      // Resolution Box
      const resBox = document.getElementById('detailResolutionBox');
      if (c.status === 'Resolved' && c.resolution_note) {
        document.getElementById('detailResolutionText').textContent = c.resolution_note;
        resBox.style.display = 'block';
      } else {
        resBox.style.display = 'none';
      }

      // Rating Box for Student
      const ratingBox = document.getElementById('detailRatingBox');
      const isOwner = this.currentUser && c.student_id === this.currentUser.id;
      if (c.status === 'Resolved' && isOwner && !c.rating_score) {
        ratingBox.style.display = 'block';
        this.setRatingScore(5);
      } else {
        ratingBox.style.display = 'none';
      }

      // Staff Triage Controls
      const isStaffOrAdmin = this.currentUser && (this.currentUser.role === 'staff' || this.currentUser.role === 'admin');
      const staffActions = document.getElementById('detailStaffActions');
      if (isStaffOrAdmin) {
        staffActions.style.display = 'block';
        document.getElementById('triageStatus').value = c.status;
        document.getElementById('triageAssignee').value = c.assigned_to || '';
        document.getElementById('triageNote').value = '';
        this.handleTriageStatusChange(c.status);
      } else {
        staffActions.style.display = 'none';
      }

      // Render Timeline
      const timelineTrack = document.getElementById('detailTimeline');
      timelineTrack.innerHTML = (c.timeline || []).map(t => {
        const timeStr = new Date(t.created_at).toLocaleString(undefined, {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        return `
          <div class="timeline-node">
            <div class="timeline-dot"></div>
            <div class="timeline-header">
              <span class="timeline-status">${t.status}</span>
              <span class="timeline-time">${timeStr}</span>
            </div>
            <div class="timeline-note">${this.escapeHTML(t.note || '')} ${t.performer_name ? `&bull; <em>by ${t.performer_name}</em>` : ''}</div>
          </div>
        `;
      }).join('');

      // Render Comments
      this.renderComments(c.comments || []);

      document.getElementById('detailModal').classList.add('open');
    } catch (err) {
      console.error('Error fetching ticket details:', err);
    }
  },

  renderComments(comments) {
    const list = document.getElementById('detailComments');
    if (!comments || comments.length === 0) {
      list.innerHTML = '<div style="color:#94a3b8;font-size:0.85rem;padding:0.5rem 0;">No comments yet. Start the conversation below.</div>';
      return;
    }

    list.innerHTML = comments.map(cm => `
      <div class="comment-bubble ${cm.is_internal ? 'internal' : ''}">
        <div class="comment-head">
          <span class="comment-user">
            ${cm.user_avatar || '👤'} ${cm.user_name} (${cm.user_role})
            ${cm.is_internal ? '<span style="color:#ca8a04;font-weight:700;">[STAFF ONLY NOTE]</span>' : ''}
          </span>
          <span style="color:#94a3b8;">${new Date(cm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div class="comment-text">${this.escapeHTML(cm.comment)}</div>
      </div>
    `).join('');
    list.scrollTop = list.scrollHeight;
  },

  // 10. Upvoting
  async handleUpvote(e, complaintId) {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/complaints/${complaintId}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.currentUser.id })
      });
      const json = await res.json();
      if (json.success) {
        // Update local object
        const target = this.complaints.find(c => c.id === complaintId);
        if (target) {
          target.upvotes_count = json.data.count;
          this.renderActiveView();
        }
      }
    } catch (err) {
      console.error('Upvote failed:', err);
    }
  },

  // 11. Add Comment
  async submitComment() {
    const input = document.getElementById('newCommentInput');
    const comment = input.value.trim();
    if (!comment || !this.currentTicket) return;

    const isInternal = document.getElementById('commentIsInternal')?.checked || false;

    try {
      const res = await fetch(`/api/complaints/${this.currentTicket.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.currentUser.id,
          comment,
          isInternal
        })
      });
      const json = await res.json();
      if (json.success) {
        input.value = '';
        if (document.getElementById('commentIsInternal')) {
          document.getElementById('commentIsInternal').checked = false;
        }
        // Refresh ticket details
        this.openDetailModal(this.currentTicket.ticket_id);
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to post comment', 'error');
    }
  },

  // 12. Rating System
  setRatingScore(score) {
    this.selectedRating = score;
    const stars = document.querySelectorAll('#detailRatingStars .rating-star');
    stars.forEach((star, idx) => {
      star.classList.toggle('selected', idx < score);
    });
  },

  async submitRating() {
    if (!this.currentTicket) return;
    const feedback = document.getElementById('ratingFeedback').value.trim();

    try {
      const res = await fetch(`/api/complaints/${this.currentTicket.id}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: this.currentUser.id,
          score: this.selectedRating,
          feedback
        })
      });
      const json = await res.json();
      if (json.success) {
        this.showToast('Thank you! Your feedback helps improve campus services.', 'success');
        document.getElementById('detailRatingBox').style.display = 'none';
        this.loadComplaints();
        this.loadAnalytics();
      }
    } catch (err) {
      console.error(err);
    }
  },

  // 13. Staff Triage Updates
  handleTriageStatusChange(status) {
    const resGroup = document.getElementById('triageResolutionGroup');
    if (resGroup) {
      resGroup.style.display = status === 'Resolved' ? 'block' : 'none';
    }
  },

  async updateTicketStatus() {
    if (!this.currentTicket) return;
    const status = document.getElementById('triageStatus').value;
    const note = document.getElementById('triageNote').value.trim();
    const resolutionNote = document.getElementById('triageResolutionNote')?.value.trim();

    try {
      const res = await fetch(`/api/complaints/${this.currentTicket.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          note,
          performedBy: this.currentUser.id,
          resolutionNote
        })
      });

      const json = await res.json();
      if (json.success) {
        this.showToast(`Ticket status updated to "${status}"`, 'success');
        this.openDetailModal(this.currentTicket.ticket_id);
        this.loadComplaints();
        this.loadAnalytics();
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to update status', 'error');
    }
  },

  async assignStaffToTicket() {
    if (!this.currentTicket) return;
    const staffId = document.getElementById('triageAssignee').value;
    const note = document.getElementById('triageNote').value.trim();

    if (!staffId) {
      this.showToast('Please select a staff member first', 'error');
      return;
    }

    try {
      const res = await fetch(`/api/complaints/${this.currentTicket.id}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId,
          performedBy: this.currentUser.id,
          note: note || 'Technician assigned to work order'
        })
      });

      const json = await res.json();
      if (json.success) {
        this.showToast('Staff member successfully assigned!', 'success');
        this.openDetailModal(this.currentTicket.ticket_id);
        this.loadComplaints();
      }
    } catch (err) {
      console.error(err);
      this.showToast('Failed to assign staff', 'error');
    }
  },

  // 14. Analytics & SLA Dashboard
  async loadAnalytics() {
    try {
      const res = await fetch('/api/analytics');
      const json = await res.json();
      if (json.success) {
        this.analytics = json.data;
        const s = this.analytics.summary;

        document.getElementById('stat-total').textContent = s.totalComplaints;
        document.getElementById('stat-resolved').textContent = s.resolvedCount;
        document.getElementById('stat-rate').textContent = `${s.resolutionRate}%`;
        document.getElementById('stat-progress').textContent = s.inProgressCount;
        document.getElementById('stat-critical').textContent = s.criticalCount;
        document.getElementById('stat-rating').textContent = `${s.averageRating}★`;

        // Render Charts using CampusCharts
        CampusCharts.renderBarChart('categoryChart', this.analytics.byCategory, 'category', 'count', '#2563eb');
        CampusCharts.renderDonutChart('statusChart', this.analytics.byStatus, 'status', 'count');
        CampusCharts.renderBarChart('departmentChart', this.analytics.byDepartment, 'department', 'total', '#10b981');
        CampusCharts.renderDonutChart('priorityChart', this.analytics.byPriority, 'priority', 'count');
      }
    } catch (err) {
      console.error('Error loading analytics:', err);
    }
  },

  // 15. Create Notice
  async handleNoticeSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('noticeTitle').value.trim();
    const content = document.getElementById('noticeContent').value.trim();
    const category = document.getElementById('noticeCategory').value;

    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          category,
          authorId: this.currentUser.id
        })
      });

      const json = await res.json();
      if (json.success) {
        this.showToast('Campus notice published successfully!', 'success');
        this.closeModals();
        this.loadAnnouncements();
      }
    } catch (err) {
      console.error(err);
    }
  },

  // 16. CSV Export
  exportCSV() {
    window.location.href = '/api/export';
    this.showToast('Exporting complaints CSV report...', 'success');
  },

  // Filter & Search Helpers
  applyFilters() {
    this.renderFeed();
  },

  resetFilters() {
    const s = document.getElementById('feedSearch');
    const c = document.getElementById('feedCategory');
    const st = document.getElementById('feedStatus');
    const p = document.getElementById('feedPriority');
    if (s) s.value = '';
    if (c) c.value = 'All';
    if (st) st.value = 'All';
    if (p) p.value = 'All';
    this.renderFeed();
  },

  escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }
};

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
