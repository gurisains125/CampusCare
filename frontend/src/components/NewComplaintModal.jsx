import React, { useState } from 'react';

export default function NewComplaintModal({ currentUser, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Hostel & Mess');
  const [priority, setPriority] = useState('Medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');

  const handleCategoryChange = (val) => {
    setCategory(val);
    if (val === 'Anti-Ragging & Harassment') {
      setPriority('Critical');
      setIsAnonymous(true);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAttachmentName(file.name);
    // Convert to base64 preview for persistence
    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachmentUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) return;

    onSubmit({
      title: title.trim(),
      category,
      priority,
      location: location.trim(),
      description: description.trim(),
      isAnonymous,
      isPublic,
      studentId: currentUser?._id || currentUser?.id,
      attachmentUrl: attachmentUrl || null
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title">✍️ Lodge a New Campus Complaint</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">
                <span>Title / Subject *</span>
                <span className="form-hint">Brief summary of the issue</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Broken water tap in Hostel 2 Room 104"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-control"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  required
                >
                  <option value="Hostel & Mess">Hostel & Mess</option>
                  <option value="Campus WiFi & IT">Campus WiFi & IT</option>
                  <option value="Academic & Exams">Academic & Exams</option>
                  <option value="Infrastructure & Maintenance">Infrastructure & Maintenance</option>
                  <option value="Anti-Ragging & Harassment">Anti-Ragging & Harassment</option>
                  <option value="Canteen & Food">Canteen & Food</option>
                  <option value="Library & Lab">Library & Lab</option>
                  <option value="Transport & Bus">Transport & Bus</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level *</label>
                <select
                  className="form-control"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  required
                >
                  <option value="Medium">Medium (SLA: 48 hrs)</option>
                  <option value="High">High (SLA: 24 hrs)</option>
                  <option value="Critical">Critical (SLA: 12 hrs)</option>
                  <option value="Low">Low (SLA: 72 hrs)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Specific Location *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Boys Hostel Block B - Room 304 / Lab 2"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description *</label>
              <textarea
                className="form-control"
                placeholder="Provide complete context, what you observed, when it started, and specific urgency..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            {/* Photo / Evidence Upload */}
            <div className="form-group">
              <label className="form-label">
                <span>Photo / Document Evidence (Optional)</span>
                <span className="form-hint">Attach screenshot or camera photo</span>
              </label>
              <input
                type="file"
                className="form-control"
                accept="image/*,.pdf"
                onChange={handleFileChange}
              />
              {attachmentName && (
                <div style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>📎 Attached: {attachmentName}</span>
                </div>
              )}
              {attachmentUrl && attachmentUrl.startsWith('data:image') && (
                <div style={{ marginTop: '0.5rem' }}>
                  <img
                    src={attachmentUrl}
                    alt="Preview"
                    style={{ maxHeight: '120px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <div>
                  <div className="checkbox-title">🕵️ Submit Anonymously</div>
                  <div className="checkbox-desc">
                    Your name and roll number will be concealed from public feed and department staff. Recommended for sensitive harassment or whistleblower reports.
                  </div>
                </div>
              </label>

              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                <div>
                  <div className="checkbox-title">📢 Share to Campus Feed</div>
                  <div className="checkbox-desc">
                    Allows other students to view and upvote this issue to show campus-wide demand.
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="modal-header" style={{ justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-blue">Submit Ticket</button>
          </div>
        </form>
      </div>
    </div>
  );
}
