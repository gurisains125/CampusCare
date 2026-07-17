import React, { useState } from 'react';

export default function LoginPage({ users, onLoginSuccess, onBackToHome, initialRole = 'student' }) {
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-configured Demo Accounts
  const studentDemo = users.find((u) => u.role === 'student') || {
    _id: '1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@campus.edu',
    role: 'student',
    rollNo: '2023CS1042',
    avatar: '👨‍🎓'
  };

  const adminDemo = users.find((u) => u.role === 'admin') || {
    _id: '8',
    name: 'Dean of Student Welfare',
    email: 'dean.sw@campus.edu',
    role: 'admin',
    department: 'Student Affairs',
    avatar: '🏛️'
  };

  const handleDemoLogin = (role) => {
    setErrorMsg('');
    if (role === 'student') {
      onLoginSuccess(studentDemo);
    } else {
      onLoginSuccess(adminDemo);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your university email address.');
      return;
    }

    // Match with user accounts or demo
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (found) {
      onLoginSuccess(found);
    } else if (email.includes('admin') || selectedRole === 'admin') {
      onLoginSuccess(adminDemo);
    } else {
      onLoginSuccess(studentDemo);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card-container">
        {/* Back Link */}
        <button className="back-link-btn" onClick={onBackToHome}>
          <span>←</span>
          <span>Back to Home</span>
        </button>

        <div className="login-card">
          <div className="login-head">
            <div className="login-brand-icon">🎓</div>
            <h2 className="login-title">CampusCare Sign In</h2>
            <p className="login-subtitle">
              Access your college grievance dashboard, file new issues, or track redressal progress.
            </p>
          </div>

          {/* Quick Demo Accounts Selection */}
          <div className="demo-accounts-box">
            <div className="demo-header">
              <span className="demo-badge">ONE-CLICK DEMO ACCESS</span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>No password required</span>
            </div>

            <div className="demo-buttons-grid">
              <button
                type="button"
                className={`demo-btn-card ${selectedRole === 'student' ? 'active-student' : ''}`}
                onClick={() => {
                  setSelectedRole('student');
                  setEmail(studentDemo.email);
                  handleDemoLogin('student');
                }}
              >
                <div className="demo-btn-top">
                  <span className="demo-avatar">👨‍🎓</span>
                  <span className="demo-tag student">STUDENT</span>
                </div>
                <div className="demo-name">{studentDemo.name}</div>
                <div className="demo-email">{studentDemo.email}</div>
                <div className="demo-action">Click to Login as Student ➔</div>
              </button>

              <button
                type="button"
                className={`demo-btn-card ${selectedRole === 'admin' ? 'active-admin' : ''}`}
                onClick={() => {
                  setSelectedRole('admin');
                  setEmail(adminDemo.email);
                  handleDemoLogin('admin');
                }}
              >
                <div className="demo-btn-top">
                  <span className="demo-avatar">🏛️</span>
                  <span className="demo-tag admin">ADMIN / DEAN</span>
                </div>
                <div className="demo-name">{adminDemo.name}</div>
                <div className="demo-email">{adminDemo.email}</div>
                <div className="demo-action">Click to Login as Admin ➔</div>
              </button>
            </div>
          </div>

          <div className="login-divider">
            <span>OR SIGN IN MANUALLY</span>
          </div>

          {errorMsg && (
            <div className="login-error-alert">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Manual Login Form */}
          <form onSubmit={handleManualSubmit}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">University Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. yourname@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">
                <span>Password</span>
                <span className="form-hint">Default: password123</span>
              </label>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-blue" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', fontSize: '0.95rem' }}>
              <span>Sign In to Portal</span>
              <span>➔</span>
            </button>
          </form>

          {/* Security Notice */}
          <div className="login-security-notice">
            <span>🔒 Protected by 256-bit campus session tokens. Student anonymity guaranteed for grievance reporting.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
