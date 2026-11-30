import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Edit3, Eye, Search, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import EmptyState from '../../components/common/EmptyState';

export default function AdminQuestionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    questions,
    setQuestions,
    questionReports,
    updateQuestionReportStatus,
    logAdminAction
  } = useApp();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'reported' ? 'reported' : 'all');
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [reportStatusFilter, setReportStatusFilter] = useState('All');
  const [reportSearch, setReportSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [editing, setEditing] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    setActiveTab(searchParams.get('tab') === 'reported' ? 'reported' : 'all');
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'reported') setSearchParams({ tab: 'reported' });
    else setSearchParams({});
  };

  const openReports = questionReports.filter((r) => r.status === 'Open');
  const openReportCountByQuestion = openReports.reduce((acc, r) => {
    acc[r.questionId] = (acc[r.questionId] || 0) + 1;
    return acc;
  }, {});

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

  const filteredReports = questionReports.filter((r) => {
    const q = reportSearch.toLowerCase();
    const matchesSearch =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.questionId.toLowerCase().includes(q) ||
      (r.questionText || '').toLowerCase().includes(q) ||
      (r.reason || '').toLowerCase().includes(q) ||
      (r.comment || '').toLowerCase().includes(q) ||
      (r.reportedBy || '').toLowerCase().includes(q);
    const matchesStatus = reportStatusFilter === 'All' || r.status === reportStatusFilter;
    return matchesSearch && matchesStatus;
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

  const openQuestionEditor = (questionId) => {
    const target = questions.find((q) => q.id === questionId);
    if (!target) return;
    setEditing({ ...target });
    setPreviewMode(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Question Bank ({questions.length})</h1>
          <p className="page-description">Search, filter, bulk-manage, edit, preview questions, and review student-reported issues.</p>
        </div>
        <Link to="/admin/upload" className="btn btn-primary"><Upload size={15} /> Upload CSV / Excel</Link>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex flex-wrap gap-sm mb-lg">
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => switchTab('all')}
        >
          All Questions ({questions.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'reported' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => switchTab('reported')}
        >
          <AlertCircle size={14} /> Reported Questions
          <span className={`badge ${openReports.length > 0 ? 'badge-danger' : 'badge-neutral'}`} style={{ marginLeft: 4 }}>
            {openReports.length} Open
          </span>
        </button>
      </div>

      {activeTab === 'all' ? (
        <>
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
                    <td className="font-semibold text-xs">
                      <div className="flex gap-sm" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <span>{q.id}</span>
                        {openReportCountByQuestion[q.id] > 0 && (
                          <span className="badge badge-danger" title="Open student report(s)">
                            {openReportCountByQuestion[q.id]} Reported
                          </span>
                        )}
                      </div>
                    </td>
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
        </>
      ) : (
        <>
          <div className="card card-compact mb-lg flex flex-wrap gap-sm" style={{ alignItems: 'center' }}>
            <div className="input-with-icon" style={{ flex: 1, minWidth: 220 }}>
              <Search size={15} />
              <input
                className="form-input"
                placeholder="Search report ID, question ID, reason, comment, or student..."
                value={reportSearch}
                onChange={(e) => setReportSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 150 }}
              value={reportStatusFilter}
              onChange={(e) => setReportStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Fixed">Fixed</option>
              <option value="Dismissed">Dismissed</option>
            </select>
          </div>

          {filteredReports.length === 0 ? (
            <EmptyState
              icon={AlertCircle}
              title="No reported questions"
              description="Student question reports submitted from the Exam Screen will appear here for content review."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Report</th>
                    <th>Question</th>
                    <th>Reason &amp; Comment</th>
                    <th>Reported By</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((r) => {
                    const existsInBank = questions.some((q) => q.id === r.questionId);
                    return (
                      <tr key={r.id}>
                        <td>
                          <div className="font-semibold text-xs">{r.id}</div>
                          <div className="text-xs text-muted">{r.createdAt}</div>
                        </td>
                        <td style={{ maxWidth: 280 }}>
                          <div className="text-xs font-semibold">{r.questionId} · {r.exam}</div>
                          <div className="text-xs text-muted">{r.topic}</div>
                          <div className="text-sm mt-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {r.questionText}
                          </div>
                        </td>
                        <td style={{ maxWidth: 280 }}>
                          <span className="badge badge-warning">{r.reason}</span>
                          {r.comment && <p className="text-xs text-secondary mt-sm">{r.comment}</p>}
                          <div className="text-xs text-muted mt-sm">{r.testTitle} ({r.mode})</div>
                        </td>
                        <td>
                          <div className="text-xs font-semibold">{r.reportedBy}</div>
                          <div className="text-xs text-muted">{r.reporterEmail}</div>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            style={{ width: 130 }}
                            value={r.status}
                            onChange={(e) => updateQuestionReportStatus(r.id, e.target.value)}
                          >
                            <option value="Open">Open</option>
                            <option value="Reviewed">Reviewed</option>
                            <option value="Fixed">Fixed</option>
                            <option value="Dismissed">Dismissed</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={!existsInBank}
                            title={existsInBank ? 'Edit this question in Question Bank' : 'Question is not in the main Question Bank'}
                            onClick={() => openQuestionEditor(r.questionId)}
                          >
                            <Edit3 size={13} /> Edit Q
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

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
