import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Target } from 'lucide-react';
import { SUBJECTS_WITH_SUBTOPICS } from '../../data/mockData';

function CircularAccuracyRing({ value, size = 86, strokeWidth = 8 }) {
  const clamped = Math.max(0, Math.min(100, value));
  const isDanger = clamped < 55;
  const strokeColor = isDanger ? 'var(--danger)' : 'var(--warning)';
  const glowColor = isDanger ? 'rgba(239, 68, 68, 0.35)' : 'rgba(245, 158, 11, 0.35)';
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="circular-progress"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${clamped}% accuracy`}
      style={{
        position: 'relative',
        width: size,
        height: size,
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-muted)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 0.5s ease',
            filter: `drop-shadow(0 0 0.5px ${glowColor})`
          }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          lineHeight: 1.1
        }}
      >
        <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em' }}>
          {clamped}%
        </span>
        <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', marginTop: 2 }}>
          accuracy
        </span>
      </div>
    </div>
  );
}

export default function WeakTopicsPage() {
  const [threshold, setThreshold] = useState(65);

  const weakItems = SUBJECTS_WITH_SUBTOPICS.flatMap((sub) =>
    sub.subtopics
      .filter((st) => st.accuracy < threshold)
      .map((st) => ({ ...st, subject: sub.name }))
  ).sort((a, b) => a.accuracy - b.accuracy);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Weak Topics</h1>
          <p className="page-description">Subtopics below your target accuracy threshold. Drill these directly to recover lost marks fastest.</p>
        </div>
        <div className="flex gap-sm" style={{ alignItems: 'center' }}>
          <span className="text-sm text-secondary">Threshold: &lt; {threshold}%</span>
          <select className="form-select" style={{ width: 130 }} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))}>
            <option value={55}>Below 55%</option>
            <option value={65}>Below 65%</option>
            <option value={75}>Below 75%</option>
          </select>
        </div>
      </div>

      {weakItems.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
          <h3 style={{ fontSize: 17 }}>No weak topics below {threshold}%</h3>
          <p className="text-sm text-muted mt-sm">All your subtopics are currently above this accuracy threshold.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {weakItems.map((item) => {
            const isCritical = item.accuracy < 55;
            return (
              <div
                key={item.id}
                className="card card-interactive weak-topic-card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex gap-sm" style={{ alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                      <span className="badge badge-neutral">{item.subject}</span>
                      <span className={`badge ${isCritical ? 'badge-danger' : 'badge-warning'}`}>
                        <AlertCircle size={13} /> {isCritical ? 'Critical' : 'Needs Review'}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 17, lineHeight: 1.35 }}>{item.name}</h3>
                    <p className="text-xs text-muted mt-sm">
                      {item.count} bank questions · Difficulty: {item.difficulty}
                    </p>
                  </div>

                  <CircularAccuracyRing value={item.accuracy} />
                </div>

                <div
                  className="flex-between"
                  style={{
                    paddingTop: 14,
                    borderTop: '1px solid var(--border)',
                    flexWrap: 'wrap'
                  }}
                >
                  <span className="text-xs text-secondary flex-center" style={{ gap: 6 }}>
                    <Target size={13} /> Recommended: 15 Q drill
                  </span>
                  <Link to={`/create-test?subject=${encodeURIComponent(item.subject)}`} className="btn btn-primary btn-sm">
                    Practice Now <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}