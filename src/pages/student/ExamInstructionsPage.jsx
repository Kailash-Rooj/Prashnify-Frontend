import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_MARKING } from '../../utils/examUtils';

export default function ExamInstructionsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { activeExamConfig } = useApp();

  const mode = searchParams.get('mode') || activeExamConfig?.mode || 'series';
  const isPractice = mode === 'practice';
  const isSeries = mode === 'series';

  const title =
    activeExamConfig?.title ||
    (isPractice ? 'DNA Replication — GAT-B Practice Set (50 Qs)' : 'Full Mock 8 — National Live Test');
  const duration = activeExamConfig?.durationMinutes || (isPractice ? 45 : 90);
  const qCount = activeExamConfig?.questions?.length || (isPractice ? 50 : 60);
  const marking = activeExamConfig?.marking || DEFAULT_MARKING;

  const [agreed, setAgreed] = useState(false);

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <Link to={isPractice ? '/practice-sets' : '/test-series'} className="text-sm text-muted flex gap-sm mb-md" style={{ alignItems: 'center' }}>
        <ArrowLeft size={14} /> Back
      </Link>

      <div className="card">
        <div className="flex-between flex-wrap gap-sm mb-md">
          <div>
            <span className={`badge ${isPractice ? 'badge-success' : 'badge-primary'}`}>
              {isPractice ? 'Practice Set · Learning Mode' : isSeries ? 'Test Series · Real Exam Mode' : 'Custom Timed Test'}
            </span>
            <h1 style={{ fontSize: 24, marginTop: 8 }}>{title}</h1>
          </div>
          <div className="flex gap-sm">
            <span className="badge badge-neutral"><Clock size={13} /> {duration} mins</span>
            <span className="badge badge-neutral">{qCount} Questions</span>
          </div>
        </div>

        {/* Marking Scheme Table */}
        <h2 style={{ fontSize: 16 }} className="mt-lg mb-sm">1. Marking Scheme</h2>
        <div className="table-wrap mb-lg">
          <table className="table">
            <thead>
              <tr>
                <th>Question Type</th>
                <th>Correct Marks</th>
                <th>Negative Marks</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-semibold">MCQ (Single Choice)</td>
                <td className="text-success font-bold">+{marking.MCQ.marks}</td>
                <td className="text-danger font-bold">-{marking.MCQ.negative}</td>
                <td className="text-sm text-secondary">One correct option out of four.</td>
              </tr>
              <tr>
                <td className="font-semibold">MSQ (Multiple Select)</td>
                <td className="text-success font-bold">+{marking.MSQ.marks}</td>
                <td className="text-muted">0</td>
                <td className="text-sm text-secondary">Awarded ONLY when ALL correct options are selected. No partial or negative marks.</td>
              </tr>
              <tr>
                <td className="font-semibold">NAT (Numerical Answer)</td>
                <td className="text-success font-bold">+{marking.NAT.marks}</td>
                <td className="text-muted">0</td>
                <td className="text-sm text-secondary">Type an exact number or value within the accepted range. No negative marks.</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Mode-specific Rules */}
        <h2 style={{ fontSize: 16 }} className="mb-sm">2. Exam Environment Rules</h2>
        {isPractice ? (
          <div className="alert alert-success mb-lg">
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <div className="text-sm">
              <strong>Learning Mode Active:</strong> Single topic only. You can pause the timer anytime, click <strong>Check Answer</strong> for instant explanations, and review every question at the end.
            </div>
          </div>
        ) : (
          <div className="alert alert-warning mb-lg">
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <div className="text-sm">
              <strong>Real Exam Conditions:</strong> The timer cannot be paused and auto-submits when time ends. Leaving the exam window/tab is recorded — <strong>after 3 warnings, the test submits automatically</strong>. All-India Rank counts only on your first attempt during the live window.
            </div>
          </div>
        )}

        {/* Palette Legend */}
        <h2 style={{ fontSize: 16 }} className="mb-sm">3. Question Palette Colour Legend</h2>
        <div className="grid grid-3 mb-lg" style={{ gap: 10 }}>
          {[
            { color: 'var(--palette-not-visited)', label: 'Not Visited' },
            { color: 'var(--palette-not-answered)', label: 'Not Answered' },
            { color: 'var(--palette-answered)', label: 'Answered' },
            { color: 'var(--palette-marked)', label: 'Marked for Review' },
            { color: 'var(--palette-answered-marked)', label: 'Answered & Marked' }
          ].map((p) => (
            <div key={p.label} className="card card-compact flex gap-sm text-sm" style={{ alignItems: 'center', background: 'var(--surface-muted)' }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, background: p.color, flexShrink: 0 }} />
              <span>{p.label}</span>
            </div>
          ))}
        </div>

        {/* Agreement Checkbox */}
        <label className="exam-option mb-lg" style={{ alignItems: 'center' }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span className="text-sm">
            I have read and understood the marking scheme, palette colours, and {isPractice ? 'learning mode' : 'proctoring & first-attempt ranking'} instructions.
          </span>
        </label>

        <div className="flex-between flex-wrap gap-sm">
          <span className="text-xs text-muted flex gap-sm" style={{ alignItems: 'center' }}>
            <AlertTriangle size={14} /> Tick the declaration box above to enable Start.
          </span>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={!agreed}
            onClick={() => navigate(`/exam?mode=${mode}`)}
          >
            Begin {isPractice ? 'Practice Set' : 'Exam'} <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
