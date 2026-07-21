// CampusCare Lightweight Native Chart Visualizer (Zero external dependencies)
const CampusCharts = {
  // Render horizontal bar chart
  renderBarChart(containerId, data, labelKey = 'category', valueKey = 'count', color = '#3b82f6') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
      container.innerHTML = '<div style="color:#94a3b8;text-align:center;padding:2rem;">No data available</div>';
      return;
    }

    const maxVal = Math.max(...data.map(d => d[valueKey]), 1);

    let html = '<div style="display:flex;flex-direction:column;gap:0.75rem;">';
    data.forEach(item => {
      const label = item[labelKey];
      const val = item[valueKey];
      const pct = Math.round((val / maxVal) * 100);

      html += `
        <div style="display:flex;flex-direction:column;gap:0.25rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#475569;">
            <span style="font-weight:600;">${label}</span>
            <span style="font-weight:700;color:#0f172a;">${val}</span>
          </div>
          <div style="background:#e2e8f0;border-radius:9999px;height:10px;width:100%;overflow:hidden;">
            <div style="background:${color};height:100%;width:${pct}%;border-radius:9999px;transition:width 0.5s ease-out;"></div>
          </div>
        </div>
      `;
    });
    html += '</div>';

    container.innerHTML = html;
  },

  // Render Donut chart using SVG
  renderDonutChart(containerId, data, labelKey = 'status', valueKey = 'count') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
      container.innerHTML = '<div style="color:#94a3b8;text-align:center;padding:2rem;">No data available</div>';
      return;
    }

    const colors = {
      'Submitted': '#64748b',
      'Under Review': '#8b5cf6',
      'Assigned': '#3b82f6',
      'In Progress': '#f59e0b',
      'Resolved': '#10b981',
      'Rejected': '#ef4444',
      'Critical': '#e11d48',
      'High': '#ea580c',
      'Medium': '#0284c7',
      'Low': '#64748b'
    };

    const total = data.reduce((acc, curr) => acc + curr[valueKey], 0);
    if (total === 0) {
      container.innerHTML = '<div style="color:#94a3b8;text-align:center;padding:2rem;">0 Records</div>';
      return;
    }

    let cumulativeAngle = 0;
    const slices = [];

    data.forEach(item => {
      const val = item[valueKey];
      if (val === 0) return;
      const angle = (val / total) * 360;
      slices.push({
        label: item[labelKey],
        value: val,
        color: colors[item[labelKey]] || '#3b82f6',
        startAngle: cumulativeAngle,
        endAngle: cumulativeAngle + angle,
        pct: Math.round((val / total) * 100)
      });
      cumulativeAngle += angle;
    });

    // Helper to calculate SVG arc
    const radius = 60;
    const innerRadius = 38;
    const cx = 80;
    const cy = 80;

    function polarToCartesian(centerX, centerY, rad, angleInDegrees) {
      const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
      return {
        x: centerX + (rad * Math.cos(angleInRadians)),
        y: centerY + (rad * Math.sin(angleInRadians))
      };
    }

    function describeArc(x, y, r, innerR, startAngle, endAngle) {
      // If 360 degrees full circle
      if (endAngle - startAngle >= 359.99) {
        endAngle = 359.99;
      }
      const start = polarToCartesian(x, y, r, endAngle);
      const end = polarToCartesian(x, y, r, startAngle);
      const innerStart = polarToCartesian(x, y, innerR, endAngle);
      const innerEnd = polarToCartesian(x, y, innerR, startAngle);

      const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

      return [
        'M', start.x, start.y,
        'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
        'L', innerEnd.x, innerEnd.y,
        'A', innerR, innerR, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
        'Z'
      ].join(' ');
    }

    let svgPaths = '';
    slices.forEach(s => {
      const pathData = describeArc(cx, cy, radius, innerRadius, s.startAngle, s.endAngle);
      svgPaths += `<path d="${pathData}" fill="${s.color}"><title>${s.label}: ${s.value} (${s.pct}%)</title></path>`;
    });

    let legendHtml = '<div style="display:flex;flex-direction:column;gap:0.4rem;font-size:0.8rem;">';
    slices.forEach(s => {
      legendHtml += `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;">
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${s.color};"></span>
            <span style="color:#334155;">${s.label}</span>
          </div>
          <span style="font-weight:600;color:#0f172a;">${s.value} <span style="font-weight:normal;color:#94a3b8;">(${s.pct}%)</span></span>
        </div>
      `;
    });
    legendHtml += '</div>';

    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-around;gap:1.5rem;flex-wrap:wrap;">
        <div style="position:relative;width:160px;height:160px;display:flex;align-items:center;justify-content:center;">
          <svg width="160" height="160" viewBox="0 0 160 160">
            ${svgPaths}
          </svg>
          <div style="position:absolute;text-align:center;pointer-events:none;">
            <div style="font-size:1.4rem;font-weight:700;color:#0f172a;">${total}</div>
            <div style="font-size:0.65rem;text-transform:uppercase;color:#94a3b8;font-weight:600;">Total</div>
          </div>
        </div>
        ${legendHtml}
      </div>
    `;
  }
};
