import React from 'react';

export default function ComplaintCard({ complaint, onClick, onUpvote }) {
  const c = complaint;
  const formattedDate = new Date(c.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const statusClass = c.status.replace(/\s+/g, '');
  const priorityClass = c.priority;

  return (
    <div className="complaint-card" onClick={() => onClick(c)}>
      <div>
        <div className="card-top">
          <span className="ticket-tag">{c.ticketId}</span>
          <div className="badge-group">
            <span className={`badge badge-priority-${priorityClass}`}>{c.priority}</span>
            <span className={`badge badge-status-${statusClass}`}>{c.status}</span>
          </div>
        </div>

        <h4 className="card-title">{c.title}</h4>
        <p className="card-desc">{c.description}</p>

        <div className="card-meta">
          <div className="meta-row">
            <span>📍</span>
            <span className="meta-location">{c.location || 'Campus'}</span>
          </div>
          <div className="meta-row">
            <span>🏷️</span>
            <span>{c.category} &bull; {c.department}</span>
          </div>
          {c.assignedTo && (
            <div className="meta-row" style={{ color: '#2563eb', fontWeight: 600 }}>
              <span>👤</span>
              <span>Assigned: {c.assignedTo.name}</span>
            </div>
          )}
          {c.attachmentUrl && (
            <div className="meta-row" style={{ color: '#0284c7', fontSize: '0.75rem', fontWeight: 600 }}>
              <span>📎</span>
              <span>Photo Evidence Attached</span>
            </div>
          )}
        </div>
      </div>

      <div className="card-footer" onClick={(e) => e.stopPropagation()}>
        <div className="author-info">
          <span className="author-avatar">{c.student?.avatar || '👤'}</span>
          <div>
            <div className="author-name">{c.student?.name || 'Anonymous'}</div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{formattedDate}</div>
          </div>
        </div>

        <div className="card-actions">
          <button className="upvote-btn" onClick={(e) => onUpvote(e, c._id)}>
            <span>▲</span>
            <span>{c.upvotesCount || 0}</span>
          </button>
          <div className="comments-count" title="Comments">
            <span>💬</span>
            <span>{c.comments?.length || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
