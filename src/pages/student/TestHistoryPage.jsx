import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { History, Search, TrendingUp, TrendingDown, Target, BookOpen, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import EmptyState from '../../components/common/EmptyState';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend
} from 'recharts';

const accuracyOf = (subject) => Number(subject.accuracy ?? (
  subject.maxScore ? (subject.score / subject.maxScore) * 100 : 0
));

function getSubjectInsights(history) {
  const totals = new Map();
  history.forEach((test) => {
    (test.subjectBreakdown || []).forEach((subject) => {
      const current = totals.get(subject.subject) || { total: 0, count: 0 };
      current.total += accuracyOf(subject);
      current.count += 1;
      totals.set(subject.subject, current);
    });
  });
  return [...totals.entries()]
    .map(([subject, value]) => ({ subject, accuracy: Math.round(value.total / value.count) }))
    .sort((a, b) => b.accuracy - a.accuracy);
}

function SubjectPill({ subject, tone }) {
  return <span className={`history-subject-pill ${tone}`}>{subject}</span>;
}

export default function TestHistoryPage() {
  const navigate = useNavigate();
  const { testHistory = [] } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = testHistory.filter((item) => {
    const matchesSearch = `${item.title || ''} ${item.exam || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'All' || item.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const insights = useMemo(() => getSubjectInsights(testHistory), [testHistory]);
  const strongest = insights.filter((item) => item.accuracy >= 80).slice(0, 3);
  const weakest = insights.filter((item) => item.accuracy < 75).sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);
  const averageAccuracy = testHistory.length
    ? Math.round(testHistory.reduce((sum, item) => sum + Number(item.accuracy || 0), 0) / testHistory.length)
    : 0;
  const averageScore = testHistory.length
    ? (testHistory.reduce((sum, item) => sum + Number(item.score || 0), 0) / testHistory.length).toFixed(1)
    : '0';

  const performanceTrend = useMemo(() => (
    [...testHistory]
      .filter((item) => Number(item.maxScore) > 0)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((item, index) => ({
        testLabel: `Test ${index + 1}`,
        testTitle: item.title,
        date: item.date,
        scorePercentage: Math.round((Number(item.score) / Number(item.maxScore)) * 100),
        accuracy: Number(item.accuracy || 0)
      }))
  ), [testHistory]);

  return (
    <div className="test-history-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Test History</h1>
          <p className="page-description">Review your scores, accuracy, strongest subjects and areas that need more practice.</p>
        </div>
        <Link to="/create-test" className="btn btn-primary">New Custom Test</Link>
      </div>

      <section className="history-summary-grid">
        <article className="card history-summary-card">
          <span className="history-summary-icon"><History size={18} /></span>
          <span className="text-xs text-muted">Tests completed</span>
          <strong>{testHistory.length}</strong>
          <span className="text-xs text-secondary">Across all test types</span>
        </article>
        <article className="card history-summary-card">
          <span className="history-summary-icon"><Target size={18} /></span>
          <span className="text-xs text-muted">Average accuracy</span>
          <strong>{averageAccuracy}%</strong>
          <span className="text-xs text-secondary">Across completed tests</span>
        </article>
        <article className="card history-summary-card">
          <span className="history-summary-icon"><TrendingUp size={18} /></span>
          <span className="text-xs text-muted">Average score</span>
          <strong>{averageScore}</strong>
          <span className="text-xs text-secondary">Average marks per test</span>
        </article>
      </section>

      <section className="card history-trend-card">
        <div className="history-trend-heading">
          <div>
            <h2>Overall performance trend</h2>
            <p className="text-xs text-muted">Score percentage and accuracy across your completed tests, in date order.</p>
          </div>
          <span className="badge badge-primary">{performanceTrend.length} tests plotted</span>
        </div>
        {performanceTrend.length >= 2 ? (
          <div className="history-chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceTrend} margin={{ top: 12, right: 18, left: 0, bottom: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="testLabel" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={{ stroke: 'var(--border)' }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }}
                  formatter={(value, name) => [`${value}%`, name === 'scorePercentage' ? 'Score percentage' : 'Accuracy']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.testTitle || label}
                />
                <Legend formatter={(value) => value === 'scorePercentage' ? 'Score percentage' : 'Accuracy'} />
                <Line type="monotone" dataKey="scorePercentage" name="scorePercentage" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="accuracy" name="accuracy" stroke="var(--success)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted history-chart-empty">
            Complete at least two tests to see your performance trend graph.
          </p>
        )}
      </section>

      <section className="history-insights-grid">
        <article className="card history-insight-card">
          <div className="history-insight-heading">
            <span className="history-insight-icon is-strong"><TrendingUp size={18} /></span>
            <div><h2>Strong subjects</h2><p className="text-xs text-muted">Average accuracy of 80% or above</p></div>
          </div>
          {strongest.length ? strongest.map((item) => (
            <div className="history-subject-row" key={item.subject}>
              <span>{item.subject}</span>
              <div className="history-progress"><span style={{ width: `${Math.min(item.accuracy, 100)}%` }} /></div>
              <strong>{item.accuracy}%</strong>
            </div>
          )) : <p className="text-sm text-muted">Complete more tests to identify your strongest subjects.</p>}
        </article>

        <article className="card history-insight-card">
          <div className="history-insight-heading">
            <span className="history-insight-icon is-weak"><TrendingDown size={18} /></span>
            <div><h2>Needs improvement</h2><p className="text-xs text-muted">Average accuracy below 75%</p></div>
          </div>
          {weakest.length ? weakest.map((item) => (
            <div className="history-subject-row is-weak" key={item.subject}>
              <span>{item.subject}</span>
              <div className="history-progress"><span style={{ width: `${Math.min(item.accuracy, 100)}%` }} /></div>
              <strong>{item.accuracy}%</strong>
            </div>
          )) : <p className="text-sm text-muted">No weak subjects detected in the available results.</p>}
        </article>
      </section>

      <div className="flex-between flex-wrap gap-md mb-lg">
        <div className="input-with-icon" style={{ minWidth: 260, flex: 1, maxWidth: 400 }}>
          <Search size={16} />
          <input className="form-input" placeholder="Search test name or exam..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          {['All', 'Test Series', 'Custom Test', 'Practice Set'].map((type) => (
            <button key={type} type="button" className={`tab-btn ${typeFilter === type ? 'active' : ''}`} onClick={() => setTypeFilter(type)}>
              {type}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No matching tests found"
          description="Try clearing your filter or take your first test to see detailed performance insights here."
          actionLabel="Create a Test"
          onAction={() => navigate('/create-test')}
        />
      ) : (
        <div className="history-results-list">
          {filtered.map((item) => {
            const breakdown = item.subjectBreakdown || [];
            const strong = breakdown.filter((subject) => accuracyOf(subject) >= 80);
            const weak = breakdown.filter((subject) => accuracyOf(subject) < 75);
            const middle = breakdown.filter((subject) => accuracyOf(subject) >= 75 && accuracyOf(subject) < 80);
            return (
              <article className="card history-result-card" key={item.id}>
                <div className="history-result-top">
                  <div>
                    <div className="flex gap-sm flex-wrap" style={{ alignItems: 'center' }}>
                      <h2>{item.title}</h2>
                      <span className="badge badge-neutral">{item.type}</span>
                    </div>
                    <p className="text-xs text-muted">{item.exam} · {item.date} · Attempt #{item.attemptNumber || 1}</p>
                  </div>
                  <Link to={`/series-result/${item.id}`} className="btn btn-secondary btn-sm">Open Result <ArrowUpRight size={14} /></Link>
                </div>

                <div className="history-metrics">
                  <div><span>Score</span><strong>{item.score} <small>/ {item.maxScore}</small></strong></div>
                  <div><span>Accuracy</span><strong>{item.accuracy}%</strong></div>
                  <div><span>Correct</span><strong>{item.correctCount ?? '—'}</strong></div>
                  <div><span>Incorrect</span><strong>{item.incorrectCount ?? '—'}</strong></div>
                  <div><span>Unattempted</span><strong>{item.unattemptedCount ?? '—'}</strong></div>
                  <div><span>Rank</span><strong>{item.countedForRank && item.air ? `AIR ${item.air}` : 'Practice'}</strong></div>
                </div>

                <div className="history-breakdown">
                  <div>
                    <h3><TrendingUp size={15} /> Strong parts</h3>
                    <div className="history-pill-list">
                      {strong.length ? strong.map((subject) => <SubjectPill key={subject.subject} subject={`${subject.subject} · ${Math.round(accuracyOf(subject))}%`} tone="strong" />) : <span className="text-xs text-muted">No subject reached 80% yet.</span>}
                    </div>
                  </div>
                  <div>
                    <h3><TrendingDown size={15} /> Weak parts</h3>
                    <div className="history-pill-list">
                      {weak.length ? weak.map((subject) => <SubjectPill key={subject.subject} subject={`${subject.subject} · ${Math.round(accuracyOf(subject))}%`} tone="weak" />) : <span className="text-xs text-muted">No subject below 75% in this test.</span>}
                    </div>
                  </div>
                  {middle.length > 0 && (
                    <div>
                      <h3><BookOpen size={15} /> Keep practising</h3>
                      <div className="history-pill-list">
                        {middle.map((subject) => <SubjectPill key={subject.subject} subject={`${subject.subject} · ${Math.round(accuracyOf(subject))}%`} tone="developing" />)}
                      </div>
                    </div>
                  )}
                </div>
                {weak.length > 0 && (
                  <p className="history-recommendation">
                    <strong>Suggested next step:</strong> Revise {weak.map((subject) => subject.subject).join(', ')} and take a focused custom test.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
