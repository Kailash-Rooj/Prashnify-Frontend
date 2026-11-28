import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Search, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminQuestionsPage() {
  const { questions, setQuestions, logAdminAction } = useApp();
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [editing, setEditing] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const filtered = questions.filter((q) => {
    const matchesSearch =
      q.id.toLowerCase().includes(search.toLowerCase()) ||
      q.question.toLowerCase().includes(search.toLowerCase()) ||
      q.topic.toLowerCase().includes(search.toLowerCase());
    const matchesExam = examFilter === 'All' || q.exam === examFilter;
    const matchesType = typeFilter === 'All' || q.questionType === typeFilter;
    const matchesDiff = diffFilter === 'All' || q.difficulty === diffFilter;
    return matchesSearch && matchesExam && matchesType && matchesDiff;
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setQuestions((prev) => prev.filter((q) => !selectedIds.includes(q.id)));
    logAdminAction('Content Manager', `Deleted ${selectedIds.length} question(s) from Question Bank`);
    setSelectedIds([]);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setQuestions((prev) => prev.map((q) => (q.id === editing.id ? editing : q)));
    logAdminAction('Content Manager', `Updated question ${editing.id}`);
    setEditing(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Question Bank ({questions.length})</h1>
          <p className="page-description">Search, filter, bulk-manage, edit, and preview questions exactly as students see them.</p>
        </div>
        <Link to="/admin/upload" className="btn btn-primary"><Upload size={15} /> Upload CSV / Excel</Link>
      </div>

      <div className="card card-compact mb-lg flex flex-wrap gap-sm" style={{ alignItems: 'center' }}>
        <div className="input-with-icon" style={{ flex: 1, minWidth: 220 }}>
          <Search size={15} />
          <input className="form-input" placeholder="Search ID, topic, or question text..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 140 }} value={examFilter} onChange={(e) => setExamFilter(e.target.value)}>
          <option value="All">All Exams</option>
          <option value="GAT-B">GAT-B</option>
          <option value="IIT JAM BT">IIT JAM BT</option>
          <option value="CSIR NET LS">CSIR NET LS</option>
          <option value="GATE XL">GATE XL</option>
        </select>
        <select className="form-select" style={{ width: 120 }} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="All">All Types</option>
          <option value="MCQ">MCQ</option>
          <option value="MSQ">MSQ</option>
          <option value="NAT">NAT</option>
        </select>
        <select className="form-select" style={{ width: 140 }} value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
          <option value="All">All Difficulty</option>
          <option value="Easy">Easy</option>
          <option value="Moderate">Moderate</option>
          <option value="Difficult">Difficult</option>
        </select>
        {selectedIds.length > 0 && (
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={handleBulkDelete}>
            <Trash2 size={14} /> Delete ({selectedIds.length})
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 36 }}></th>
              <th>ID</th>
              <th>Exam / Topic</th>
              <th>Type</th>
              <th>Difficulty</th>
              <th>Question</th>
              <th>Marks</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 40).map((q) => (
              <tr key={q.id}>
                <td>
                  <input type="checkbox" checked={selectedIds.includes(q.id)} onChange={() => toggleSelect(q.id)} />
                </td>
                <td className="font-semibold text-xs">{q.id}</td>
                <td>
                  <div className="text-xs font-semibold">{q.exam}</div>
                  <div className="text-xs text-muted">{q.topic}</div>
                </td>
                <td><span className="badge badge-info">{q.questionType}</span></td>
                <td>
                  <span className={`badge ${q.difficulty === 'Easy' ? 'badge-success' : q.difficulty === 'Moderate' ? 'badge-warning' : 'badge-danger'}`}>
                    {q.difficulty}
                  </span>
                </td>
                <td className="text-sm" style={{ maxWidth: 340, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {q.question}
                </td>
                <td className="text-xs">+{q.marks} / -{q.negativeMarks}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setEditing({ ...q }); setPreviewMode(false); }}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Question Drawer with Student Preview */}
      {editing && (
        <div className="drawer-backdrop" onClick={() => setEditing(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between">
              <div>
                <h3>Edit Question · {editing.id}</h3>
                <p className="text-xs text-muted">{editing.exam} · {editing.topic}</p>
              </div>
              <div className="flex gap-sm">
                <button type="button" className={`btn btn-sm ${previewMode ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPreviewMode((p) => !p)}>
                  <Eye size={14} /> {previewMode ? 'Edit Form' : 'Student Preview'}
                </button>
                <button type="button" className="btn btn-ghost btn-icon" onClick={() => setEditing(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="card" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex gap-sm mb-md">
                  <span className="badge badge-primary">{editing.questionType}</span>
                  <span className="badge badge-neutral">{editing.difficulty}</span>
                  <span className="text-xs text-muted">+{editing.marks} / -{editing.negativeMarks}</span>
                </div>
                <p className="font-semibold mb-md">{editing.question}</p>
                {editing.options?.length > 0 ? (
                  <div className="flex" style={{ flexDirection: 'column', gap: 8 }}>
                    {editing.options.map((opt) => (
                      <div key={opt.key} className="exam-option">
                        <span className="badge badge-neutral">{opt.key}</span>
                        <span className="text-sm">{opt.text}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <input className="form-input" disabled placeholder="Student enters numerical value (NAT)" />
                )}
                <div className="alert alert-success mt-md text-xs">
                  <strong>Answer ({editing.correctAnswer}):</strong> {editing.explanation}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveEdit} className="flex" style={{ flexDirection: 'column', gap: 14 }}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Difficulty</label>
                    <select className="form-select" value={editing.difficulty} onChange={(e) => setEditing({ ...editing, difficulty: e.target.value })}>
                      <option>Easy</option>
                      <option>Moderate</option>
                      <option>Difficult</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Correct Answer</label>
                    <input className="form-input" value={editing.correctAnswer} onChange={(e) => setEditing({ ...editing, correctAnswer: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Marks</label>
                    <input type="number" step="0.25" className="form-input" value={editing.marks} onChange={(e) => setEditing({ ...editing, marks: Number(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Negative Marks</label>
                    <input type="number" step="0.25" className="form-input" value={editing.negativeMarks} onChange={(e) => setEditing({ ...editing, negativeMarks: Number(e.target.value) })} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Question Text</label>
                  <textarea className="form-textarea" value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
                </div>

                <div className="form-group">
                  <label className="form-label">Explanation</label>
                  <textarea className="form-textarea" value={editing.explanation} onChange={(e) => setEditing({ ...editing, explanation: e.target.value })} />
                </div>

                <div className="flex gap-sm">
                  <button type="submit" className="btn btn-primary">Save Changes</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
