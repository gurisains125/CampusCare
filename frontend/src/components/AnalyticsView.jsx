import React from 'react';

export default function AnalyticsView({ analytics, onExportCSV, onOpenNoticeModal }) {
  if (!analytics) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading metrics...</div>;

  const { summary, byCategory, byStatus, byDepartment, byPriority } = analytics;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>Campus Grievance Analytics & SLA Performance</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Live metrics from MongoDB on resolution efficiency, category distributions, and response benchmarks.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-outline" onClick={onExportCSV}>
            <span>📥</span> Export CSV Report
          </button>
          <button className="btn-blue" onClick={onOpenNoticeModal}>
            <span>📢</span> Post Campus Notice
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <span>Total Lodged</span>
            <span>📝</span>
          </div>
          <div className="stat-num">{summary.totalComplaints}</div>
          <div className="stat-detail">Lifetime tickets recorded</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Resolved</span>
            <span>✅</span>
          </div>
          <div className="stat-num" style={{ color: 'var(--status-resolved)' }}>{summary.resolvedCount}</div>
          <div className="stat-detail"><span>{summary.resolutionRate}%</span> resolution rate</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>In Progress</span>
            <span>⚡</span>
          </div>
          <div className="stat-num" style={{ color: 'var(--status-progress)' }}>{summary.inProgressCount}</div>
          <div className="stat-detail">Under active work orders</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Critical / Escalated</span>
            <span>🚨</span>
          </div>
          <div className="stat-num" style={{ color: 'var(--priority-crit)' }}>{summary.criticalCount}</div>
          <div className="stat-detail">Emergency SLA &lt; 12-24h</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Student Rating</span>
            <span>⭐</span>
          </div>
          <div className="stat-num" style={{ color: '#d97706' }}>{summary.averageRating}★</div>
          <div className="stat-detail">Based on {summary.ratedCount || 0} reviews</div>
        </div>
      </div>

      {/* Category breakdown & Department performance */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title">
            <span>Volume by Category</span>
            <span>📊</span>
          </div>
          <div className="chart-box">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {byCategory?.map((item) => {
                const max = Math.max(...byCategory.map((b) => b.count), 1);
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.category} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
                      <span style={{ fontWeight: 600 }}>{item.category}</span>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.count} tickets</span>
                    </div>
                    <div style={{ background: '#e2e8f0', borderRadius: '9999px', height: '10px', width: '100%', overflow: 'hidden' }}>
                      <div style={{ background: '#2563eb', height: '100%', width: `${pct}%`, borderRadius: '9999px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-title">
            <span>Department Efficiency</span>
            <span>🏢</span>
          </div>
          <div className="chart-box">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {byDepartment?.map((dept) => {
                const pct = dept.total > 0 ? Math.round((dept.resolved / dept.total) * 100) : 0;
                return (
                  <div key={dept.department} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
                      <span style={{ fontWeight: 600 }}>{dept.department}</span>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>{dept.resolved} / {dept.total} resolved ({pct}%)</span>
                    </div>
                    <div style={{ background: '#e2e8f0', borderRadius: '9999px', height: '10px', width: '100%', overflow: 'hidden' }}>
                      <div style={{ background: '#10b981', height: '100%', width: `${pct}%`, borderRadius: '9999px', transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
