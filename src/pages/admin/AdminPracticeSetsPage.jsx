import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Layers, Plus, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminPracticeSetsPage() {
  const { questions, practiceSets, setPracticeSets, logAdminAction } = useApp();

  const topics = [...new Set(questions.map((q) => q.topic))];
  const [title, setTitle] = useState('');
  const [exam, setExam] = useState('GAT-B');
  const [topic, setTopic] = useState(topics[0] || 'DNA Replication');
  const [reqEasy, setReqEasy] = useState(2);
  const [reqMod, setReqMod] = useState(2);
  const [reqDiff, setReqDiff] = useState(1);
  const [msg, setMsg] = useState('');

  const topicPool = questions.filter((q) => q.topic === topic);
  const availEasy = topicPool.filter((q) => q.difficulty === 'Easy').length;
  const availMod = topicPool.filter((q) => q.difficulty === 'Moderate').length;
  const availDiff = topicPool.filter((q) => q.difficulty === 'Difficult').length;

  const bankCheckPass = availEasy >= reqEasy && availMod >= reqMod && availDiff >= reqDiff;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!bankCheckPass) return;
    const total = reqEasy + reqMod + reqDiff;
    const newSet = {
      id: `ps-admin-${Date.now().toString().slice(-4)}`,
      title: title.trim() || `${topic} — ${exam} Practice Set`,
      exam,
      topic,
      subject: topicPool[0]?.subject || topic,
      questionCount: total,
      difficultyMix: { Easy: reqEasy, Moderate: reqMod, Difficult: reqDiff },
      estimatedMinutes: Math.max(10, total),
      completedCount: 0,
      description: `Single-topic learning set (${topic}) created from verified Question Bank.`
    };
    setPracticeSets((prev) => [newSet, ...prev]);
    logAdminAction('Content Manager', `Created Practice Set "${newSet.title}" (${total} Qs)`);
    setTitle('');
    setMsg(`Practice Set "${newSet.title}" published to Student Practice Sets!`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Practice Sets (Admin)</h1>
          <p className="page-description">Build single-topic learning sets from the Question Bank with automatic Easy / Moderate / Difficult availability checks.</p>
        </div>
        <Link to="/practice-sets" className="btn btn-secondary">Preview Student Practice Sets</Link>
      </div>

      {msg && <div className="alert alert-success mb-lg">{msg}</div>}

      <div className="grid-sidebar-split">
        <form onSubmit={handleCreate} className="card flex" style={{ flexDirection: 'column', gap: 16 }}>
          <h2 className="card-title flex gap-sm" style={{ alignItems: 'center' }}><Plus size={17} className="text-primary" /> Create Single-Topic Practice Set</h2>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Set Title</label>
              <input className="form-input" placeholder="e.g. DNA Replication Mastery Set" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Target Exam</label>
              <select className="form-select" value={exam} onChange={(e) => setExam(e.target.value)}>
                <option>GAT-B</option>
                <option>IIT JAM BT</option>
                <option>CSIR NET LS</option>
                <option>GATE XL</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Topic (Strictly One Topic Per Set)</label>
            <select className="form-select" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {topics.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="grid grid-3">
            <div className="form-group">
              <label className="form-label">Easy (Avail: {availEasy})</label>
              <input type="number" min={0} className="form-input" value={reqEasy} onChange={(e) => setReqEasy(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Moderate (Avail: {availMod})</label>
              <input type="number" min={0} className="form-input" value={reqMod} onChange={(e) => setReqMod(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Difficult (Avail: {availDiff})</label>
              <input type="number" min={0} className="form-input" value={reqDiff} onChange={(e) => setReqDiff(Number(e.target.value))} />
            </div>
          </div>

          <div className={`alert ${bankCheckPass ? 'alert-success' : 'alert-danger'} text-sm`}>
            {bankCheckPass ? (
              <><CheckCircle2 size={17} /> Bank Check Passed: Enough Easy, Moderate, and Difficult questions exist for <strong>{topic}</strong>.</>
            ) : (
              <><XCircle size={17} /> Bank Check Failed: Reduce required counts or upload more <strong>{topic}</strong> questions.</>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={!bankCheckPass}>
            Publish Practice Set
          </button>
        </form>

        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Layers size={17} className="text-primary" /> Published Sets ({practiceSets.length})</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {practiceSets.map((ps) => (
              <div key={ps.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex-between mb-sm">
                  <span className="badge badge-primary">{ps.topic}</span>
                  <span className="text-xs text-muted">{ps.questionCount} Qs</span>
                </div>
                <div className="font-semibold text-sm">{ps.title}</div>
                <div className="text-xs text-muted mt-sm">{ps.exam} · Learning Mode</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
