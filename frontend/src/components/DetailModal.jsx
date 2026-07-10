import React, { useState } from 'react';

export default function DetailModal({
  complaint,
  currentUser,
  staffList,
  onClose,
  onUpdateStatus,
  onAssignStaff,
  onAddComment,
  onSubmitRating
}) {
  const [newStatus, setNewStatus] = useState(complaint?.status || 'Submitted');
  const [selectedStaff, setSelectedStaff] = useState(complaint?.assignedTo?._id || '');
  const [triageNote, setTriageNote] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState('');

  if (!complaint) return null;

  const isStaffOrAdmin = currentUser?.role === 'staff' || currentUser?.role === 'admin';
  const isOwner = currentUser?._id === complaint.student?._id;

  const handleStatusSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus(complaint._id, {
      status: newStatus,
      note: triageNote,
      resolutionNote: newStatus === 'Resolved' ? resolutionNote : undefined,
      performedBy: currentUser._id
    });
    setTriageNote('');
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    if (!selectedStaff) return;
    onAssignStaff(complaint._id, {
      staffId: selectedStaff,
      performedBy: currentUser._id,
      note: triageNote || 'Assigned to technician'
    });
    setTriageNote('');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(complaint._id, {
      userId: currentUser._id,
      comment: commentText.trim(),
      isInternal
    });
    setCommentText('');
    setIsInternal(false);
  };

  const handleRatingSubmit = (e) => {
    e.preventDefault();
    onSubmitRating(complaint._id, {
      score: ratingScore,
      feedback: ratingFeedback.trim()
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ maxWidth: '780px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="ticket-tag">{complaint.ticketId}</span>
            <span className={`badge badge-priority-${complaint.priority}`}>{complaint.priority}</span>
            <span className={`badge badge-status-${complaint.status.replace(/\s+/g, '')}`}>{complaint.status}</span>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.35 }}>
            {complaint.title}
          </h3>

          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.25rem',
            fontSize: '0.82rem'
          }}>
            <div><strong>Category:</strong> {complaint.category}</div>
            <div><strong>Location:</strong> {complaint.location}</div>
            <div><strong>Filed by:</strong> {complaint.student?.name} ({complaint.student?.rollNo || 'Student'})</div>
            <div><strong>Department:</strong> {complaint.department}</div>
            <div><strong>Assigned To:</strong> <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{complaint.assignedTo?.name || 'Unassigned'}</span></div>
            <div><strong>SLA Target:</strong> {complaint.slaHours} Hours</div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <div style={{
              fontSize: '0.92rem',
              lineHeight: 1.5,
              color: 'var(--text-secondary)',
              background: 'white',
              padding: '0.85rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)'
            }}>
              {complaint.description}
            </div>
          </div>

          {complaint.attachmentUrl && (
            <div className="form-group">
              <label className="form-label">Attached Evidence / Photo</label>
              {complaint.attachmentUrl.startsWith('data:image') ? (
                <div style={{ marginTop: '0.25rem' }}>
                  <img
                    src={complaint.attachmentUrl}
                    alt="Defect Evidence"
                    style={{ maxHeight: '240px', maxWidth: '100%', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              ) : (
                <a href={complaint.attachmentUrl} target="_blank" rel="noreferrer" className="btn-outline" style={{ display: 'inline-flex', marginTop: '0.25rem' }}>
                  📎 View Attached Document
                </a>
              )}
            </div>
          )}

          {/* Resolution summary if resolved */}
          {complaint.status === 'Resolved' && complaint.resolutionNote && (
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 'var(--radius-sm)', padding: '0.85rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#065f46', marginBottom: '0.25rem' }}>
                ✅ Resolution Summary
              </div>
              <div style={{ fontSize: '0.88rem', color: '#047857' }}>
                {complaint.resolutionNote}
              </div>
            </div>
          )}

          {/* Student satisfaction rating widget */}
          {complaint.status === 'Resolved' && isOwner && !complaint.rating && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-sm)', padding: '0.85rem' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#92400e', marginBottom: '0.35rem' }}>
                Rate Your Satisfaction
              </div>
              <div className="rating-stars" style={{ marginBottom: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`rating-star ${star <= ratingScore ? 'selected' : ''}`}
                    onClick={() => setRatingScore(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
              <form onSubmit={handleRatingSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional comments on resolution quality/speed..."
                  value={ratingFeedback}
                  onChange={(e) => setRatingFeedback(e.target.value)}
                />
                <button type="submit" className="btn-blue">Submit Review</button>
              </form>
            </div>
          )}

          {/* Staff Triage Controls */}
          {isStaffOrAdmin && (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span>🛠️</span> Staff Triage & Work Order
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label className="form-label">Update Status</label>
                  <select
                    className="form-control"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Assign Technician</label>
                  <select
                    className="form-control"
                    value={selectedStaff}
                    onChange={(e) => setSelectedStaff(e.target.value)}
                  >
                    <option value="">-- Choose Staff Member --</option>
                    {staffList.map((s) => (
                      <option key={s._id} value={s._id}>{s.name} ({s.department})</option>
                    ))}
                  </select>
                </div>
              </div>

              {newStatus === 'Resolved' && (
                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label className="form-label">Resolution Details (Visible to Student)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Describe how the problem was rectified..."
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Status Change Note / Remark</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Parts dispatched with electrician..."
                  value={triageNote}
                  onChange={(e) => setTriageNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn-outline" onClick={handleAssignSubmit}>
                  Assign Staff
                </button>
                <button type="button" className="btn-blue" onClick={handleStatusSubmit}>
                  Update Status
                </button>
              </div>
            </div>
          )}

          {/* Audit Timeline */}
          <div className="form-group">
            <label className="form-label">Status Progression Timeline</label>
            <div className="timeline-track">
              {complaint.timeline?.map((t, idx) => (
                <div key={idx} className="timeline-node">
                  <div className="timeline-dot"></div>
                  <div className="timeline-header">
                    <span className="timeline-status">{t.status}</span>
                    <span className="timeline-time">
                      {new Date(t.createdAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="timeline-note">
                    {t.note} {t.performedBy && <em>&bull; by {t.performedBy.name}</em>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Discussion Thread */}
          <div className="form-group">
            <label className="form-label">Discussion & Messages</label>
            <div className="comments-list">
              {complaint.comments?.length === 0 ? (
                <div style={{ color: '#94a3b8', fontSize: '0.85rem', padding: '0.5rem 0' }}>
                  No messages yet. Start the conversation below.
                </div>
              ) : (
                complaint.comments?.map((cm) => (
                  <div key={cm._id} className={`comment-bubble ${cm.isInternal ? 'internal' : ''}`}>
                    <div className="comment-head">
                      <span className="comment-user">
                        {cm.user?.avatar || '👤'} {cm.user?.name} ({cm.user?.role})
                        {cm.isInternal && <span style={{ color: '#ca8a04', fontWeight: 700, marginLeft: '0.4rem' }}>[STAFF ONLY]</span>}
                      </span>
                      <span style={{ color: '#94a3b8' }}>
                        {new Date(cm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="comment-text">{cm.comment}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSubmit} style={{ marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Write a message or reply..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="btn-blue">Send</button>
              </div>

              {isStaffOrAdmin && (
                <div style={{ marginTop: '0.35rem', fontSize: '0.75rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', color: '#854d0e' }}>
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                    />
                    <span>🔒 Internal Staff Note (Concealed from students)</span>
                  </label>
                </div>
              )}
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
