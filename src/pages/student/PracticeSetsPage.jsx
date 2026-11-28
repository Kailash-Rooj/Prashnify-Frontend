import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Info, Layers, Play } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DNA_REPLICATION_QUESTIONS } from '../../data/mockQuestions';

export default function PracticeSetsPage() {
  const navigate = useNavigate();
  const { practiceSets, questions, setActiveExamConfig } = useApp();

  const handleStartPracticeSet = (setItem) => {
    const topicQs =
      setItem.topic === 'DNA Replication'
        ? DNA_REPLICATION_QUESTIONS
        : questions.filter(
            (q) =>
              q.topic.toLowerCase() === setItem.topic.toLowerCase() ||
              q.subject.toLowerCase() === setItem.subject.toLowerCase()
          );
    const finalQs = topicQs.length > 0 ? topicQs : DNA_REPLICATION_QUESTIONS.slice(0, 15);
    setActiveExamConfig({
      id: setItem.id,
      title: setItem.title,
      mode: 'practice',
      durationMinutes: setItem.estimatedMinutes || 45,
      questions: finalQs,
      marking: { MCQ: { marks: 1, negative: 0.25 }, MSQ: { marks: 2, negative: 0 }, NAT: { marks: 2, negative: 0 } }
    });
    navigate(`/exam-instructions?mode=practice&setId=${setItem.id}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Topic Practice Sets</h1>
          <p className="page-description">One topic per set in stress-free learning mode. Pause anytime, check answers immediately, and review explanations.</p>
        </div>
        <Link to="/test-series" className="btn btn-secondary">Switch to Test Series (Real Exam)</Link>
      </div>

      {/* Practice Set vs Test Series Comparison */}
      <div className="grid grid-2 mb-lg">
        <div className="card card-compact" style={{ borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' }}>
          <div className="font-bold text-sm mb-sm flex gap-sm" style={{ alignItems: 'center' }}><Layers size={16} className="text-primary" /> Practice Set (Learning Mode)</div>
          <p className="text-xs text-secondary">
            Only <strong>ONE topic</strong> per set (e.g. DNA Replication — 50 Qs). Timer can be paused, <strong>Check Answer</strong> shows the explanation right away, and all answers are reviewable at the end.
          </p>
        </div>
        <div className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
          <div className="font-bold text-sm mb-sm flex gap-sm" style={{ alignItems: 'center' }}><Info size={16} className="text-warning" /> Test Series (Real Exam Conditions)</div>
          <p className="text-xs text-secondary">
            All topics mixed by subject section. Timer cannot be paused, leaving the window records warnings (auto-submit after 3), and only your first live-window attempt counts for All-India Rank.
          </p>
        </div>
      </div>

      <div className="grid grid-2">
        {practiceSets.map((item) => {
          const pct = Math.round(((item.completedCount || 0) / Math.max(1, item.questionCount)) * 100);
          return (
            <div key={item.id} className="card flex" style={{ flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
              <div>
                <div className="flex-between mb-sm">
                  <span className="badge badge-primary">{item.exam} · One Topic: {item.topic}</span>
                  <span className="text-xs text-muted">{item.questionCount} Qs · ~{item.estimatedMinutes} min</span>
                </div>
                <h2 style={{ fontSize: 18 }}>{item.title}</h2>
                <p className="text-sm text-secondary mt-sm">{item.description}</p>
                <div className="flex flex-wrap gap-sm mt-md">
                  <span className="badge badge-success">Easy: {item.difficultyMix?.Easy ?? 0}</span>
                  <span className="badge badge-warning">Moderate: {item.difficultyMix?.Moderate ?? 0}</span>
                  <span className="badge badge-danger">Difficult: {item.difficultyMix?.Difficult ?? 0}</span>
                </div>
                <div className="mt-md">
                  <div className="flex-between text-xs text-muted mb-sm">
                    <span>Mastery progress</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => handleStartPracticeSet(item)}>
                <Play size={15} /> Open Instructions &amp; Practice
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
