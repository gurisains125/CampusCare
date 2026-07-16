import React, { useState } from 'react';

export default function NoticeModal({ currentUser, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Maintenance');
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onSubmit({
      title: title.trim(),
      category,
      content: content.trim(),
      authorId: currentUser._id
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title">📢 Post Campus Notice</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Notice Headline *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Scheduled Power Outage in Boys Hostel B"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="Maintenance">Maintenance</option>
                <option value="Urgent Notice">Urgent Notice</option>
                <option value="Facility Update">Facility Update</option>
                <option value="Advisory">Advisory</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Notice Details *</label>
              <textarea
                className="form-control"
                placeholder="Explain the scheduled timing, affected areas, and contingency arrangements..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-header" style={{ justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-blue">Publish Notice</button>
          </div>
        </form>
      </div>
    </div>
  );
}
