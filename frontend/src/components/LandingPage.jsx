import React from 'react';

export default function LandingPage({ onGoToLogin, onOpenEmergency, analytics }) {
  const summary = analytics?.summary || {
    totalComplaints: '150+',
    resolutionRate: '96',
    averageRating: '4.9',
    avgResolutionHours: '24'
  };

  return (
    <div className="landing-wrapper">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-badge">
            <span className="pulse-dot"></span>
            <span>Official University Grievance & Facility Portal</span>
          </div>

          <h1 className="hero-title">
            Empowering Students. <br />
            <span className="hero-gradient">Resolving Campus Issues Fast.</span>
          </h1>

          <p className="hero-subtitle">
            A transparent, real-time grievance redressal system. Report hostel maintenance, WiFi drops, academic disputes, or emergency safety concerns with guaranteed SLA tracking.
          </p>

          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => onGoToLogin('student')}>
              <span>👨‍🎓</span>
              <span>Student Portal Login</span>
            </button>
            <button className="btn-hero-secondary" onClick={() => onGoToLogin('admin')}>
              <span>🏛️</span>
              <span>Admin & Staff Desk</span>
            </button>
            <button className="btn-hero-sos" onClick={onOpenEmergency}>
              <span>🚨</span>
              <span>24/7 Anti-Ragging SOS</span>
            </button>
          </div>

          {/* Quick Demo Credentials Pill */}
          <div className="demo-credentials-pill">
            <span className="pill-title">⚡ Instant Demo Access:</span>
            <button className="demo-chip" onClick={() => onGoToLogin('student')}>
              👨‍🎓 Student Demo (Aarav Sharma)
            </button>
            <span style={{ color: '#94a3b8' }}>&bull;</span>
            <button className="demo-chip" onClick={() => onGoToLogin('admin')}>
              🏛️ Admin Demo (Dean of Student Welfare)
            </button>
          </div>
        </div>
      </section>

      {/* Live Impact Stats Bar */}
      <section className="stats-strip">
        <div className="stats-strip-container">
          <div className="strip-item">
            <div className="strip-num">{summary.resolutionRate}%</div>
            <div className="strip-label">Resolution Efficiency</div>
          </div>
          <div className="strip-divider"></div>
          <div className="strip-item">
            <div className="strip-num">&lt; {summary.avgResolutionHours}h</div>
            <div className="strip-label">Average Turnaround</div>
          </div>
          <div className="strip-divider"></div>
          <div className="strip-item">
            <div className="strip-num">{summary.averageRating} ★</div>
            <div className="strip-label">Student Satisfaction</div>
          </div>
          <div className="strip-divider"></div>
          <div className="strip-item">
            <div className="strip-num">24/7</div>
            <div className="strip-label">Emergency Safety Cell</div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="features-section">
        <div className="section-head">
          <span className="section-badge">Everything You Need</span>
          <h2 className="section-title">Built for Modern Campus Accountability</h2>
          <p className="section-subtitle">No more chasing office rooms or lost paperwork. Track every step from submission to verified fix.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>⚡</div>
            <h3>Automated SLA Tracking</h3>
            <p>Every ticket is assigned a strict response deadline based on priority (12h Critical, 24h High, 48h Medium) with automatic escalation.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#fff1f2', color: '#e11d48' }}>🛡️</div>
            <h3>Anonymous Anti-Ragging Cell</h3>
            <p>Confidential whistleblowing mode conceals your name and roll number from peers and staff while routing directly to the Proctorial Board.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#ecfdf5', color: '#059669' }}>🌐</div>
            <h3>Community Upvoting ("Me Too")</h3>
            <p>Upvote shared issues like hostel WiFi drops or lab equipment defects to show volume and priority without filing duplicate tickets.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>📍</div>
            <h3>Location & Evidence Upload</h3>
            <p>Pinpoint hostel room, academic block, or lab numbers and attach photos of the defect so technicians arrive prepared.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#fef3c7', color: '#d97706' }}>💬</div>
            <h3>Live Dialogue & Private Notes</h3>
            <p>Communicate directly with assigned electricians, wardens, or IT admins. Staff can log private internal notes for administrative review.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#f1f5f9', color: '#334155' }}>⭐</div>
            <h3>Student Quality Feedback</h3>
            <p>Once a ticket is resolved, students rate the repair on a 1-5 star scale. Transparent accountability ensures high maintenance standards.</p>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="workflow-section">
        <div className="section-head">
          <span className="section-badge">How It Works</span>
          <h2 className="section-title">Resolving Issues in Three Simple Steps</h2>
        </div>

        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">01</div>
            <h4>Lodge Your Ticket</h4>
            <p>Select category, add location and details, choose priority, and optionally attach photos or submit anonymously.</p>
          </div>
          <div className="step-arrow">➔</div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h4>Assigned & Dispatched</h4>
            <p>Department supervisors review the request, dispatch technicians, and update the live status timeline.</p>
          </div>
          <div className="step-arrow">➔</div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h4>Verified Fix & Rating</h4>
            <p>Inspect the completed fix, receive resolution notes, and rate the service to ensure top quality across campus.</p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bottom-cta-section">
        <div className="bottom-cta-card">
          <h2>Ready to experience a better campus environment?</h2>
          <p>Join thousands of students and administrative staff working together for a safer, smoother university life.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-hero-primary" onClick={() => onGoToLogin('student')}>
              <span>🚀</span> Get Started as Student
            </button>
            <button className="btn-hero-secondary" onClick={() => onGoToLogin('admin')}>
              <span>🏛️</span> Open Admin Desk
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div>
          <strong>CampusCare</strong> &bull; College Complaint Management System
        </div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
          Equipped with 24x7 Anti-Ragging Cell &bull; Zero Tolerance Policy
        </div>
      </footer>
    </div>
  );
}
