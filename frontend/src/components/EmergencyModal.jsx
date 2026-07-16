import React from 'react';

export default function EmergencyModal({ onClose, onOpenEmergencyLodge }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card" style={{ borderTop: '4px solid #e11d48' }}>
        <div className="modal-header">
          <div className="modal-title" style={{ color: '#be123c', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🚨</span> Campus Emergency & Anti-Ragging Cell
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            Our university enforces a strict <strong>Zero Tolerance Policy</strong> against ragging, harassment, cyber-bullying, or physical intimidation. Reach out directly using these emergency hotlines or submit a confidential grievance.
          </p>

          <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 'var(--radius-sm)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#9f1239' }}>24x7 Campus Security Control Room</div>
                <div style={{ fontSize: '0.8rem', color: '#be123c' }}>Main Security Post & Proctorial Squad</div>
              </div>
              <a href="tel:1800226787" style={{ fontWeight: 700, color: '#e11d48', textDecoration: 'none', background: 'white', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #fecdd3' }}>📞 1800-22-6787</a>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#9f1239' }}>Dean of Student Welfare (Direct Desk)</div>
                <div style={{ fontSize: '0.8rem', color: '#be123c' }}>Confidential Redressal Officer</div>
              </div>
              <a href="tel:9876500001" style={{ fontWeight: 700, color: '#e11d48', textDecoration: 'none', background: 'white', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #fecdd3' }}>📞 98765-00001</a>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#9f1239' }}>National Anti-Ragging Helpline</div>
                <div style={{ fontSize: '0.8rem', color: '#be123c' }}>UGC Govt of India Toll Free</div>
              </div>
              <a href="tel:18001805522" style={{ fontWeight: 700, color: '#e11d48', textDecoration: 'none', background: 'white', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #fecdd3' }}>📞 1800-180-5522</a>
            </div>
          </div>

          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <button
              className="btn-blue"
              style={{ background: '#be123c', width: '100%', justifyContent: 'center', padding: '0.8rem' }}
              onClick={onOpenEmergencyLodge}
            >
              <span>🛡️</span> Lodge Urgent Anonymous Harassment Grievance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
