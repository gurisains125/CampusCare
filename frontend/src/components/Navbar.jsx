import React from 'react';

export default function Navbar({
  page,
  users,
  currentUser,
  onUserChange,
  onOpenEmergency,
  onOpenNewComplaint,
  onBrandClick,
  onGoToLogin,
  onLogout
}) {
  const isAuthPage = page === 'landing' || page === 'login';

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="brand" onClick={onBrandClick}>
          <div className="brand-icon">🎓</div>
          <div className="brand-title">
            <span>CampusCare</span>
            <span className="brand-sub">University Grievance Redressal</span>
          </div>
        </div>

        {isAuthPage ? (
          <div className="nav-actions">
            <button className="sos-btn" onClick={onOpenEmergency} title="24/7 Anti-Ragging Hotline">
              <span>🚨</span>
              <span>SOS Helpline</span>
            </button>
            <button className="btn-blue" onClick={() => onGoToLogin('student')}>
              <span>🔐</span>
              <span>Sign In / Demo Login</span>
            </button>
          </div>
        ) : (
          <div className="nav-actions">
            {/* Anti-Ragging SOS Hotline */}
            <button className="sos-btn" onClick={onOpenEmergency} title="24/7 Anti-Ragging Hotline">
              <span>🚨</span>
              <span>SOS / Anti-Ragging</span>
            </button>

            {/* User & Role Switcher */}
            <div className="role-switcher-box">
              <span className="role-label">User:</span>
              <select
                className="role-select"
                value={currentUser?._id || ''}
                onChange={(e) => onUserChange(e.target.value)}
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.avatar} {u.name} ({u.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            {/* Lodge Complaint Button */}
            <button className="btn-blue" onClick={onOpenNewComplaint}>
              <span>➕</span>
              <span>Lodge</span>
            </button>

            {/* Logout Button */}
            <button
              className="btn-outline"
              onClick={onLogout}
              title="Sign Out"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
            >
              <span>🚪</span>
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
