import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Play, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import EmptyState from '../../components/common/EmptyState';
import { SUBJECTS_WITH_SUBTOPICS } from '../../data/mockData';

const PYQ_PAPERS = [
  { id: 'pyq-gatb-2025', exam: 'GAT-B', year: 2025, title: 'GAT-B 2025 Official Question Paper', count: 60, duration: 90 },
  { id: 'pyq-gatb-2024', exam: 'GAT-B', year: 2024, title: 'GAT-B 2024 Official Question Paper', count: 60, duration: 90 },
  { id: 'pyq-jam-2025', exam: 'IIT JAM BT', year: 2025, title: 'IIT JAM Biotechnology 2025 Paper', count: 60, duration: 120 },
  { id: 'pyq-csir-2024', exam: 'CSIR NET LS', year: 2024, title: 'CSIR NET Life Sciences Dec 2024', count: 50, duration: 90 },
  { id: 'pyq-gate-2024', exam: 'GATE XL', year: 2024, title: 'GATE Life Sciences XL 2024', count: 45, duration: 90 }
];

const DEFAULT_SUBJECTS = SUBJECTS_WITH_SUBTOPICS.map((s) => s.name);

// Accepts ['Immunology', ...] or [{ id, name }, ...]; drops blanks and duplicates.
function normalizeSubjects(list) {
  if (!Array.isArray(list)) return [];
  const names = list
    .map((s) => (typeof s === 'string' ? s : s?.name))
    .filter((n) => typeof n === 'string' && n.trim())
    .map((n) => n.trim());
  return [...new Set(names)];
}

/**
 * @param {Array<string|{name:string}>} [subjects] Subjects to show in the
 *   topic-wise filter. If omitted or empty, the default subjects are used.
 */
export default function PyqsPage({ subjects }) {
  const navigate = useNavigate();
  const { questions, setActiveExamConfig } = useApp();
  const [tab, setTab] = useState('papers'); // 'papers' | 'topic'
  const [examFilter, setExamFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All Subjects');

  const subjectList = useMemo(() => {
    const given = normalizeSubjects(subjects);
    return given.length ? given : DEFAULT_SUBJECTS;
  }, [subjects]);

  // If the list of subjects changes and the active one disappears, fall back to all
  useEffect(() => {
    if (subjectFilter !== 'All Subjects' && !subjectList.includes(subjectFilter)) {
      setSubjectFilter('All Subjects');
    }
  }, [subjectList, subjectFilter]);

  const subjectCounts = useMemo(() => {
    const counts = {};
    subjectList.forEach((name) => {
      counts[name] = questions.filter((q) => q.subject === name || q.topic === name).length;
    });
    return counts;
  }, [subjectList, questions]);

  const filteredPapers = PYQ_PAPERS.filter((p) => {
    const examOk = examFilter === 'All' || p.exam === examFilter;
    const searchOk = p.title.toLowerCase().includes(search.toLowerCase()) || String(p.year).includes(search);
    return examOk && searchOk;
  });

  const filteredQuestions = questions.filter((q) => {
    const examOk = examFilter === 'All' || q.exam === examFilter;
    const subjectOk =
      subjectFilter === 'All Subjects'
        ? subjectList.some((name) => q.subject === name || q.topic === name)
        : q.subject === subjectFilter || q.topic === subjectFilter;
    const searchOk =
      q.question.toLowerCase().includes(search.toLowerCase()) ||
      q.topic.toLowerCase().includes(search.toLowerCase()) ||
      String(q.year).includes(search);
    return examOk && subjectOk && searchOk;
  });

  const launchPaper = (paper) => {
    const pool = questions.filter((q) => q.exam === paper.exam);
    const picked = pool.length >= 8 ? pool.slice(0, 20) : questions.slice(0, 20);
    setActiveExamConfig({
      id: paper.id,
      title: paper.title,
      mode: 'custom',
      durationMinutes: paper.duration,
      questions: picked
    });
    navigate('/exam-instructions?mode=custom');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Previous Year Questions (PYQs)</h1>
          <p className="page-description">Solve full official past papers or browse topic-wise PYQs across GAT-B, IIT JAM BT, CSIR NET, and GATE XL.</p>
        </div>
        <div className="tabs">
          <button type="button" className={`tab-btn ${tab === 'papers' ? 'active' : ''}`} onClick={() => setTab('papers')}>Year-wise Papers</button>
          <button type="button" className={`tab-btn ${tab === 'topic' ? 'active' : ''}`} onClick={() => setTab('topic')}>Topic-wise PYQs</button>
        </div>
      </div>

      <div className="flex-between flex-wrap gap-md mb-lg">
        <div className="input-with-icon" style={{ minWidth: 260, flex: 1, maxWidth: 400 }}>
          <Search size={16} />
          <input className="form-input" placeholder="Search year, topic, or question..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-sm">
          {['All', 'GAT-B', 'IIT JAM BT', 'CSIR NET LS', 'GATE XL'].map((ex) => (
            <button key={ex} type="button" className={`btn btn-sm ${examFilter === ex ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setExamFilter(ex)}>
              {ex}
            </button>
          ))}
        </div>
      </div>

      {tab === 'topic' && (
        <div className="flex flex-wrap gap-sm mb-lg" role="group" aria-label="Filter by subject">
          {['All Subjects', ...subjectList].map((name) => (
            <button
              key={name}
              type="button"
              className={`btn btn-sm ${subjectFilter === name ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setSubjectFilter(name)}
            >
              {name}
              {name !== 'All Subjects' && <span className="text-xs" style={{ opacity: 0.75, marginLeft: 6 }}>{subjectCounts[name]}</span>}
            </button>
          ))}
        </div>
      )}

      {tab === 'papers' ? (
        <div className="grid grid-3">
          {filteredPapers.map((paper) => (
            <div key={paper.id} className="card">
              <div className="flex-between mb-sm">
                <span className="badge badge-primary">{paper.exam}</span>
                <span className="badge badge-neutral">{paper.year}</span>
              </div>
              <h3 style={{ fontSize: 17 }}>{paper.title}</h3>
              <p className="text-xs text-muted mt-sm">{paper.count} questions · {paper.duration} minutes · MCQ / MSQ / NAT</p>
              <button type="button" className="btn btn-primary btn-sm mt-lg" style={{ width: '100%' }} onClick={() => launchPaper(paper)}>
                <Play size={14} /> Attempt Paper
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex" style={{ flexDirection: 'column', gap: 14 }}>
          {filteredQuestions.length === 0 && (
            <EmptyState
              icon={BookOpen}
              title="No PYQs match your filters"
              description="Try another subject, exam or search term."
            />
          )}
          {filteredQuestions.slice(0, 15).map((q) => (
            <div key={q.id} className="card card-compact">
              <div className="flex-between flex-wrap gap-sm mb-sm">
                <div className="flex gap-sm">
                  <span className="badge badge-primary">{q.exam} {q.year}</span>
                  <span className="badge badge-info">{q.questionType}</span>
                  <span className="badge badge-neutral">{q.topic}</span>
                </div>
                <span className="text-xs text-muted">{q.id}</span>
              </div>
              <p className="text-sm font-semibold mb-sm">{q.question}</p>
              <div className="flex-between flex-wrap gap-sm">
                <span className="text-xs text-secondary flex-center"><BookOpen size={13} /> Answer: {q.correctAnswer}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setActiveExamConfig({
                      id: `pyq-topic-${q.topic}`,
                      title: `${q.topic} — PYQ Practice`,
                      mode: 'practice',
                      durationMinutes: 20,
                      questions: questions.filter((x) => x.topic === q.topic).slice(0, 15)
                    });
                    navigate('/exam-instructions?mode=practice');
                  }}
                >
                  Practice Topic PYQs
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
