import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileCheck2, Plus, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminTestSeriesPage() {
  const { questions, testSeries, setTestSeries, logAdminAction } = useApp();

  const [seriesId, setSeriesId] = useState(testSeries[0]?.id || 'ts-gatb-2027');
  const [testName, setTestName] = useState('');
  const [liveWindow, setLiveWindow] = useState('Dec 5 – Dec 9, 2026');
  const [duration, setDuration] = useState(90);
  const [mcqCount, setMcqCount] = useState(20);
  const [msqCount, setMsqCount] = useState(5);
  const [natCount, setNatCount] = useState(5);
  const [mcqMarks, setMcqMarks] = useState(1);
  const [mcqNeg, setMcqNeg] = useState(0.25);
  const [msqMarks, setMsqMarks] = useState(2);
  const [natMarks, setNatMarks] = useState(2);
  const [msg, setMsg] = useState('');

  const availMcq = questions.filter((q) => q.questionType === 'MCQ').length;
  const availMsq = questions.filter((q) => q.questionType === 'MSQ').length;
  const availNat = questions.filter((q) => q.questionType === 'NAT').length;
  const bankOk = availMcq >= mcqCount && availMsq >= msqCount && availNat >= natCount;

  const handleAddTest = (e) => {
    e.preventDefault();
    if (!bankOk) return;
    const newTest = {
      id: `mock-${Date.now().toString().slice(-4)}`,
      name: testName.trim() || 'Scheduled All-India Mock',
      status: 'Live Now',
      liveWindow,
      durationMinutes: duration,
      questionCount: mcqCount + msqCount + natCount,
      sections: ['Molecular Biology', 'Immunology', 'Biochemistry', 'Genetics'],
      marking: {
        MCQ: { marks: mcqMarks, negative: mcqNeg },
        MSQ: { marks: msqMarks, negative: 0 },
        NAT: { marks: natMarks, negative: 0 }
      },
      attemptsUsed: 0
    };

    setTestSeries((prev) =>
      prev.map((s) =>
        s.id === seriesId
          ? { ...s, totalTests: s.totalTests + 1, tests: [newTest, ...s.tests] }
          : s
      )
    );
    logAdminAction('Super Admin', `Scheduled "${newTest.name}" with custom marking (+${mcqMarks}/-${mcqNeg} MCQ, +${msqMarks} MSQ, +${natMarks} NAT)`);
    setTestName('');
    setMsg(`Test "${newTest.name}" added to Test Series and live for students!`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Test Series (Admin)</h1>
          <p className="page-description">Configure blueprint by MCQ/MSQ/NAT counts, customize per-test marking schemes, schedule live windows, and verify bank stock.</p>
        </div>
        <Link to="/test-series" className="btn btn-secondary">Preview Student Test Series</Link>
      </div>

      {msg && <div className="alert alert-success mb-lg">{msg}</div>}

      <div className="grid-sidebar-split">
        <form onSubmit={handleAddTest} className="card flex" style={{ flexDirection: 'column', gap: 16 }}>
          <h2 className="card-title flex gap-sm" style={{ alignItems: 'center' }}><Plus size={17} className="text-primary" /> Schedule New Test Paper</h2>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Target Test Series</label>
              <select className="form-select" value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
                {testSeries.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Test Name</label>
              <input className="form-input" placeholder="e.g. Full Mock 10 — Final Revision" value={testName} onChange={(e) => setTestName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Live Ranking Window</label>
              <input className="form-input" value={liveWindow} onChange={(e) => setLiveWindow(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Duration (minutes)</label>
              <input type="number" min={15} className="form-input" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            </div>
          </div>

          <h3 style={{ fontSize: 14 }}>Blueprint by Question Type</h3>
          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">MCQ (Avail: {availMcq})</label>
              <input type="number" min={0} className="form-input" value={mcqCount} onChange={(e) => setMcqCount(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">MSQ (Avail: {availMsq})</label>
              <input type="number" min={0} className="form-input" value={msqCount} onChange={(e) => setMsqCount(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">NAT (Avail: {availNat})</label>
              <input type="number" min={0} className="form-input" value={natCount} onChange={(e) => setNatCount(Number(e.target.value))} />
            </div>
          </div>

          <h3 style={{ fontSize: 14 }}>Configurable Marking Scheme (Editable Per Test)</h3>
          <div className="grid grid-4">
            <div className="form-group">
              <label className="form-label">MCQ (+)</label>
              <input type="number" step="0.5" className="form-input" value={mcqMarks} onChange={(e) => setMcqMarks(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">MCQ (-)</label>
              <input type="number" step="0.25" className="form-input" value={mcqNeg} onChange={(e) => setMcqNeg(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">MSQ (+)</label>
              <input type="number" step="0.5" className="form-input" value={msqMarks} onChange={(e) => setMsqMarks(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">NAT (+)</label>
              <input type="number" step="0.5" className="form-input" value={natMarks} onChange={(e) => setNatMarks(Number(e.target.value))} />
            </div>
          </div>

          <div className={`alert ${bankOk ? 'alert-success' : 'alert-danger'} text-sm`}>
            {bankOk ? (
              <><CheckCircle2 size={17} /> Bank Check Passed ({mcqCount + msqCount + natCount} total questions ready).</>
            ) : (
              <><XCircle size={17} /> Insufficient MCQ, MSQ, or NAT questions in bank for this blueprint.</>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={!bankOk}>Publish Scheduled Test</button>
        </form>

        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><FileCheck2 size={17} className="text-primary" /> Active Series</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 12 }}>
            {testSeries.map((s) => (
              <div key={s.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex-between mb-sm">
                  <span className="badge badge-primary">{s.exam}</span>
                  <span className="text-xs text-muted">{s.tests.length} scheduled</span>
                </div>
                <div className="font-semibold text-sm">{s.title}</div>
                <div className="text-xs text-muted mt-sm">₹{s.price} · {s.aspirantsEnrolled.toLocaleString()} enrolled</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
