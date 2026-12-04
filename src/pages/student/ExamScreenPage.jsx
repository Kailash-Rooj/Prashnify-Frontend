import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Pause,
  Play,
  Send,
  Calculator,
  NotebookPen,
  FileWarning,
  Volume2,
  VolumeX,
  Focus,
  StickyNote,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FULL_MOCK_8_QUESTIONS, DNA_REPLICATION_QUESTIONS } from '../../data/mockQuestions';
import { DEFAULT_MARKING, evaluateExamSubmission, evaluateQuestion, formatTimeMMSS } from '../../utils/examUtils';
import Modal from '../../components/common/Modal';
import ScientificCalculator from '../../components/common/ScientificCalculator';

export default function ExamScreenPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { activeExamConfig, questions, savedQuestions, toggleBookmark, recordTestResult, testSeries, scientificCalculatorEnabled } = useApp();

  const modeParam = searchParams.get('mode') || activeExamConfig?.mode || 'series';
  const isPracticeMode = modeParam === 'practice';
  const isTestSeriesMode = modeParam === 'series';

  const examQuestions = useMemo(() => {
    if (activeExamConfig?.questions?.length) return activeExamConfig.questions;
    if (isPracticeMode) return DNA_REPLICATION_QUESTIONS;
    if (isTestSeriesMode) return FULL_MOCK_8_QUESTIONS;
    return questions.slice(0, 15);
  }, [activeExamConfig, isPracticeMode, isTestSeriesMode, questions]);

  const examTitle =
    activeExamConfig?.title ||
    (isPracticeMode ? 'DNA Replication — GAT-B Practice Set (50 Qs)' : 'Full Mock 8 — National Live Test');
  const markingScheme = activeExamConfig?.marking || DEFAULT_MARKING;
  const initialSeconds = (activeExamConfig?.durationMinutes || (isPracticeMode ? 45 : 90)) * 60;

  const sections = useMemo(() => {
    const uniq = [...new Set(examQuestions.map((q) => q.subject || q.topic))];
    return uniq;
  }, [examQuestions]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [visited, setVisited] = useState({ 0: true });
  const [marked, setMarked] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [revealedMap, setRevealedMap] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [warnings, setWarnings] = useState(0);
  const [warningModal, setWarningModal] = useState(false);
  const [submitModal, setSubmitModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  // Learning tools are intentionally enabled only in Practice Set mode.
  const [showCalculator, setShowCalculator] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem('prashnify:exam-sound') !== 'false');
  const [showMistakes, setShowMistakes] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportCategory, setReportCategory] = useState('Incorrect Answer');
  const [reportDescription, setReportDescription] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [mistakes, setMistakes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('prashnify:practice-mistakes') || '{}'); } catch { return {}; }
  });
  const [practiceFeedback, setPracticeFeedback] = useState({});


  const currentQ = examQuestions[currentIdx] || examQuestions[0];
  const isBookmarked = savedQuestions.some((s) => s.questionId === currentQ?.id);
  useEffect(() => {
    if (!isPracticeMode || !currentQ) return;
    try {
      const notes = JSON.parse(localStorage.getItem('prashnify:practice-notes') || '{}');
      setNoteText(notes[currentQ.id] || '');
    } catch { setNoteText(''); }
  }, [currentQ?.id, isPracticeMode]);
  useEffect(() => {
    localStorage.setItem('prashnify:exam-sound', String(soundOn));
  }, [soundOn, isPracticeMode]);


  const finalizeSubmit = useCallback(
    (reason = 'manual') => {
      if (submitted) return;
      setSubmitted(true);
      const evaluation = evaluateExamSubmission(examQuestions, answers, markingScheme);

      // First-attempt live window rule
      let countedForRank = false;
      let attemptNumber = 1;
      if (isTestSeriesMode) {
        const series = testSeries.find((s) => s.id === (activeExamConfig?.seriesId || 'ts-gatb-2027'));
        const testMeta = series?.tests.find((t) => t.id === (activeExamConfig?.testId || 'full-mock-8'));
        const priorAttempts = testMeta?.attemptsUsed || 0;
        attemptNumber = priorAttempts + 1;
        countedForRank = priorAttempts === 0;
      }

      const resultId = `res-${Date.now().toString().slice(-6)}`;
      const resultObj = {
        id: resultId,
        testId: activeExamConfig?.testId || (isPracticeMode ? 'ps-dna-rep' : 'full-mock-8'),
        seriesId: isTestSeriesMode ? (activeExamConfig?.seriesId || 'ts-gatb-2027') : null,
        title: examTitle,
        type: isPracticeMode ? 'Practice Set' : isTestSeriesMode ? 'Test Series' : 'Custom Test',
        exam: currentQ?.exam || 'GAT-B',
        date: new Date().toISOString().slice(0, 10),
        score: evaluation.totalScore,
        maxScore: evaluation.maxScore,
        accuracy: evaluation.accuracy,
        correctCount: evaluation.correctCount,
        incorrectCount: evaluation.incorrectCount,
        unattemptedCount: evaluation.unattemptedCount,
        air: countedForRank ? evaluation.air : null,
        percentile: evaluation.percentile,
        countedForRank,
        attemptNumber,
        submitReason: reason,
        warningsRecorded: warnings,
        subjectBreakdown: evaluation.subjectBreakdown,
        questionResults: evaluation.questionResults
      };

      recordTestResult(resultObj);
      navigate(`/series-result/${resultId}`);
    },
    [submitted, examQuestions, answers, markingScheme, isTestSeriesMode, testSeries, activeExamConfig, examTitle, isPracticeMode, currentQ, warnings, recordTestResult, navigate]
  );

  // Countdown Timer (cannot pause in Test Series; auto-submits at 0)
  useEffect(() => {
    if (submitted || (isPracticeMode && isPaused)) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finalizeSubmit('time_expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, isPracticeMode, isPaused, finalizeSubmit]);

  // Proctoring window-leave monitor in Test Series mode (auto-submit after 3 warnings)
  useEffect(() => {
    if (!isTestSeriesMode || submitted) return undefined;
    const handleVisibility = () => {
      if (document.hidden) {
        setWarnings((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            finalizeSubmit('window_leave_3_warnings');
          } else {
            setWarningModal(true);
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isTestSeriesMode, submitted, finalizeSubmit]);

  const savePracticeNote = (value) => {
    setNoteText(value);
    try {
      const notes = JSON.parse(localStorage.getItem('prashnify:practice-notes') || '{}');
      if (value.trim()) notes[currentQ.id] = value; else delete notes[currentQ.id];
      localStorage.setItem('prashnify:practice-notes', JSON.stringify(notes));
    } catch { /* best-effort local persistence */ }
  };
  const submitPracticeReport = () => {
    if (reportCategory === 'Other' && !reportDescription.trim()) { setReportMessage('Please describe the problem.'); return; }
    try {
      const reports = JSON.parse(localStorage.getItem(`prashnify:${isPracticeMode ? 'practice' : 'test'}-reports`) || '[]');
      if (reports.some((r) => r.questionId === currentQ.id && r.category === reportCategory && r.status !== 'Resolved')) {
        setReportMessage('You have already reported this issue for this question.'); return;
      }
      reports.push({ questionId: currentQ.id, question: currentQ.question, category: reportCategory, description: reportDescription.trim(), status: 'Pending', createdAt: new Date().toISOString() });
      localStorage.setItem(`prashnify:${isPracticeMode ? 'practice' : 'test'}-reports`, JSON.stringify(reports));
      setReportMessage('Report saved. Thank you!');
    } catch { setReportMessage('Unable to save this report in this browser.'); }
  };
  const recordPracticeMistake = () => {
    if (!practiceEval || practiceEval.status === 'correct') return;
    const updated = { ...mistakes, [currentQ.id]: { questionId: currentQ.id, question: currentQ.question, topic: currentQ.topic, selectedAnswer: answers[currentQ.id], correctAnswer: currentQ.correctAnswer, explanation: currentQ.explanation || '', createdAt: new Date().toISOString() } };
    setMistakes(updated);
    localStorage.setItem('prashnify:practice-mistakes', JSON.stringify(updated));
  };
  const optionReason = (opt) => {
    const source = currentQ.optionExplanations || currentQ.incorrectExplanations || currentQ.whyWrong || {};
    if (Array.isArray(source)) {
      const found = source.find((item) => item?.key === opt.key || item?.option === opt.key);
      return found?.explanation || found?.reason || '';
    }
    return source[opt.key] || source[opt.key.toLowerCase()] || '';
  };

  const goToQuestion = (idx) => {
    setCurrentIdx(idx);
    setVisited((prev) => ({ ...prev, [idx]: true }));
  };

  const handleMcqSelect = (optKey) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optKey }));
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    setCheckedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    playPracticeTone('select');
  };

  const handleMsqToggle = (optKey) => {
    setAnswers((prev) => {
      const curr = Array.isArray(prev[currentQ.id]) ? prev[currentQ.id] : [];
      const next = curr.includes(optKey) ? curr.filter((k) => k !== optKey) : [...curr, optKey];
      return { ...prev, [currentQ.id]: next };
    });
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    setCheckedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    playPracticeTone('select');
  };

  const handleNatChange = (val) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    setCheckedMap((prev) => ({ ...prev, [currentQ.id]: false }));
  };

  const clearResponse = () => {
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    setCheckedMap((prev) => ({ ...prev, [currentQ.id]: false }));
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
  };

  const toggleMark = () => {
    setMarked((prev) => ({ ...prev, [currentIdx]: !prev[currentIdx] }));
    playPracticeTone('tick');
  };
  // Short, gentle UI sounds built with Web Audio; no external audio files required.
  const playPracticeTone = (kind = 'select') => {
    if (!soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const sequences = {
        // A bright two-part pop-ding for choosing an answer.
        select: [{ f: 740, t: 0, d: 0.075, v: 0.045 }, { f: 1046.5, t: 0.075, d: 0.12, v: 0.05 }],
        // Five ascending notes with a light, sparkling finish.
        correct: [
          { f: 659.3, t: 0, d: 0.11, v: 0.045 }, { f: 783.99, t: 0.095, d: 0.11, v: 0.045 },
          { f: 987.77, t: 0.19, d: 0.11, v: 0.045 }, { f: 1174.66, t: 0.285, d: 0.12, v: 0.04 },
          { f: 1567.98, t: 0.39, d: 0.2, v: 0.035 }
        ],
        // Two low, soft notes: encouraging rather than buzzer-like.
        wrong: [{ f: 392, t: 0, d: 0.16, v: 0.027 }, { f: 329.63, t: 0.17, d: 0.2, v: 0.024 }],
        // Tiny confirmation tick for review and bookmark actions.
        tick: [{ f: 1174.66, t: 0, d: 0.045, v: 0.025 }, { f: 1567.98, t: 0.045, d: 0.055, v: 0.022 }]
      };
      const notes = sequences[kind] || sequences.select;
      const start = ctx.currentTime + 0.015;
      notes.forEach(({ f, t, d, v }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, start + t);
        gain.gain.setValueAtTime(0.0001, start + t);
        gain.gain.exponentialRampToValueAtTime(v, start + t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + t + d);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(start + t); osc.stop(start + t + d + 0.015);
      });
      const last = notes.reduce((max, note) => Math.max(max, note.t + note.d), 0);
      window.setTimeout(() => ctx.close().catch(() => {}), (last + 0.12) * 1000);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch { /* audio is optional and must never interrupt the exam */ }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target?.matches?.('input, textarea, select') || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'n' && currentIdx < examQuestions.length - 1) goToQuestion(currentIdx + 1);
      else if (key === 'p' && currentIdx > 0) goToQuestion(currentIdx - 1);
      else if (['a', 'b', 'c', 'd'].includes(key) && currentQ.questionType === 'MCQ') {
        const opt = currentQ.options.find((item) => item.key === key.toUpperCase());
        if (opt) handleMcqSelect(opt.key);
      } else if (key === 'm') toggleMark();
      else if (key === 'f') setFocusMode((value) => !value);
      else if (key === ' ' && isPracticeMode && !showCalculator && !showNotes && !showMistakes && !showReport) { event.preventDefault(); setIsPaused((value) => !value); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPracticeMode, currentIdx, currentQ?.id, soundOn, showCalculator, showNotes, showMistakes, showReport]);


  const getPaletteStatus = (idx) => {
    const q = examQuestions[idx];
    const ans = answers[q.id];
    const hasAns = Array.isArray(ans) ? ans.length > 0 : ans !== undefined && String(ans).trim() !== '';
    const isMarked = Boolean(marked[idx]);
    if (hasAns && isMarked) return 'answered-marked';
    if (isMarked) return 'marked';
    if (hasAns) return 'answered';
    if (visited[idx]) return 'not-answered';
    return 'not-visited';
  };

  const answeredCount = examQuestions.filter((q) => {
    const ans = answers[q.id];
    return Array.isArray(ans) ? ans.length > 0 : ans !== undefined && String(ans).trim() !== '';
  }).length;

  const markedCount = Object.values(marked).filter(Boolean).length;
  const answerRevealed = Boolean(revealedMap[currentQ.id] || (isPracticeMode && checkedMap[currentQ.id]));
  const revealedEval = answerRevealed ? evaluateQuestion(currentQ, answers[currentQ.id], markingScheme) : null;
  const practiceEval = isPracticeMode && checkedMap[currentQ.id]
    ? evaluateQuestion(currentQ, answers[currentQ.id], markingScheme)
    : null;
  const correctOptionKeys = String(currentQ.correctAnswer || '').split(',').map((key) => key.trim());
  const revealCurrentAnswer = () => {
    const result = evaluateQuestion(currentQ, answers[currentQ.id], markingScheme);
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: true }));
    if (isPracticeMode) setCheckedMap((prev) => ({ ...prev, [currentQ.id]: true }));
    if (result.status === 'correct') playPracticeTone('correct');
    else if (result.status === 'incorrect') playPracticeTone('wrong');
  };
  useEffect(() => {
    if (isPracticeMode && practiceEval?.status === 'incorrect') recordPracticeMistake();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPracticeMode, currentQ?.id, checkedMap[currentQ?.id], practiceEval?.status]);


  return (
    <div className={`exam-shell ${isPracticeMode ? "practice-html-shell" : ""} ${focusMode ? "practice-focus-mode" : ""}`}>
      {/* Top Bar */}
      <header className="exam-topbar">
        <div className="flex gap-md" style={{ alignItems: 'center', minWidth: 0 }}>
          <span className="brand-mark" role="img" aria-label="Prashnify logo" />
          <div style={{ minWidth: 0 }}>
            <div className="font-bold text-sm" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {examTitle}
            </div>
            <div className="text-xs text-muted">
              {isPracticeMode ? 'Practice Set · Learning Mode (Pause Allowed)' : 'Test Series · Real Exam Conditions'}
            </div>
          </div>
        </div>

        <div className="flex gap-sm" style={{ alignItems: 'center' }}>
          {isTestSeriesMode && (
            <span className={`badge ${warnings > 0 ? 'badge-danger' : 'badge-neutral'}`}>
              <AlertTriangle size={13} /> Warnings: {warnings}/3
            </span>
          )}
          <span className={`badge ${secondsLeft < 300 ? 'badge-danger' : 'badge-primary'}`} style={{ fontSize: 14, padding: '6px 12px' }}>
            <Clock size={15} /> {formatTimeMMSS(secondsLeft)}
          </span>
          {isPracticeMode && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsPaused((p) => !p)}>
              {isPaused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
            </button>
          )}
          {scientificCalculatorEnabled && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCalculator((v) => !v)} title="Scientific calculator"><Calculator size={14} /> Calculator</button>}
          <>
            <button type="button" className={`btn btn-secondary btn-sm ${focusMode ? 'btn-primary' : ''}`} onClick={() => setFocusMode((v) => !v)} title="Focus mode"><Focus size={14} /> {focusMode ? 'Exit Focus' : 'Focus'}</button>
            {isPracticeMode && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowMistakes(true)} title="Mistake notebook"><NotebookPen size={14} /> Mistakes</button>}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSoundOn((v) => !v)} title="Sound on/off">{soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />} Sound {soundOn ? 'On' : 'Off'}</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setReportMessage(''); setShowReport(true); }} title="Report an error"><FileWarning size={14} /> Report</button>
          </>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setSubmitModal(true)}>
            <Send size={14} /> Submit
          </button>
        </div>
      </header>

      {/* Section Tabs (for mixed-subject Test Series) */}
      {sections.length > 1 && (
        <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-muted)', padding: '10px 24px' }}>
          <div className="flex flex-wrap gap-sm" style={{ maxWidth: 1440, margin: '0 auto' }}>
            {sections.map((sec) => {
              const firstIdx = examQuestions.findIndex((q) => (q.subject || q.topic) === sec);
              const isActive = (currentQ.subject || currentQ.topic) === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => goToQuestion(firstIdx)}
                >
                  {sec}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="practice-progress-strip">
        <div className="practice-progress-head"><span>{answeredCount} of {examQuestions.length} answered</span><span>{Math.round((answeredCount / Math.max(1, examQuestions.length)) * 100)}% complete</span></div>
        <div className="practice-progress-track"><span style={{ width: `${(answeredCount / Math.max(1, examQuestions.length)) * 100}%` }} /></div>
        <div className="practice-dots">{examQuestions.map((q, i) => <button key={q.id} type="button" title={`Question ${i + 1}`} className={`${i === currentIdx ? 'active' : ''} ${getPaletteStatus(i)}`} onClick={() => goToQuestion(i)} />)}</div>
      </div>
      {/* Main Body */}
      <div className="exam-body">
        {/* Question Card */}
        <div className="card flex exam-question-card" style={{ flexDirection: 'column', justifyContent: 'flex-start', gap: 16 }}>
          {isPracticeMode && isPaused ? (
            <div className="empty-state" style={{ margin: '40px 0' }}>
              <Pause size={30} className="text-primary" />
              <h3>Practice Set Paused</h3>
              <p className="text-sm text-secondary">Your timer is paused. Resume whenever you are ready to continue.</p>
              <button type="button" className="btn btn-primary" onClick={() => setIsPaused(false)}>
                <Play size={15} /> Resume Practice
              </button>
            </div>
          ) : (
            <div>
              <div className="flex-between flex-wrap gap-sm mb-md" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
                <div className="flex gap-sm flex-wrap" style={{ alignItems: 'center' }}>
                  <span className="badge badge-primary">Q {currentIdx + 1} of {examQuestions.length}</span>
                  <span className="badge badge-info">{currentQ.questionType}</span>
                  <span className="badge badge-neutral">{currentQ.difficulty}</span>
                  <span className="text-xs text-muted">{currentQ.topic} · {currentQ.subTopic}</span>
                </div>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  <span className="text-xs text-secondary">
                    +{currentQ.marks} / {currentQ.questionType === 'MCQ' ? `-${currentQ.negativeMarks}` : '0 neg'}
                  </span>
                  <button
                    type="button"
                    className={`btn btn-sm ${isBookmarked ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { toggleBookmark(currentQ.id); playPracticeTone('tick'); }}
                  >
                    <Bookmark size={14} /> {isBookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>

              <p style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.6 }} className="mb-lg">
                {currentQ.question}
              </p>

              {/* MCQ Options */}
              {currentQ.questionType === 'MCQ' && (
                <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
                  {currentQ.options.map((opt) => {
                    const selected = answers[currentQ.id] === opt.key;
                    let cls = 'exam-option';
                    if (answerRevealed) {
                      if (correctOptionKeys.includes(opt.key)) cls += ' correct';
                      else if (selected) cls += ' wrong';
                    } else if (selected) {
                      cls += ' selected';
                    }
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        className={cls}
                        style={{ width: '100%', textAlign: 'left' }}
                        onClick={() => handleMcqSelect(opt.key)}
                      >
                        <span className="badge badge-neutral">{opt.key}</span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* MSQ Options */}
              {currentQ.questionType === 'MSQ' && (
                <div>
                  <p className="text-xs text-muted mb-sm">MSQ — Select ALL correct options (+2 only if exact set selected, no negative or partial marks).</p>
                  <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
                    {currentQ.options.map((opt) => {
                      const curr = Array.isArray(answers[currentQ.id]) ? answers[currentQ.id] : [];
                      const selected = curr.includes(opt.key);
                      const correctKeys = currentQ.correctAnswer.split(',').map((s) => s.trim());
                      let cls = 'exam-option';
                      if (answerRevealed) {
                        if (correctKeys.includes(opt.key)) cls += ' correct';
                        else if (selected) cls += ' wrong';
                      } else if (selected) {
                        cls += ' selected';
                      }
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          className={cls}
                          style={{ width: '100%', textAlign: 'left' }}
                          onClick={() => handleMsqToggle(opt.key)}
                        >
                          <input type="checkbox" readOnly checked={selected} style={{ marginTop: 3 }} />
                          <span className="badge badge-neutral">{opt.key}</span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NAT Input */}
              {currentQ.questionType === 'NAT' && (
                <div className="card card-compact" style={{ background: 'var(--surface-muted)', maxWidth: 420 }}>
                  <label className="form-label mb-sm" style={{ display: 'block' }}>
                    Numerical Answer Type (NAT) — Enter numeric value (+2, no negative marks)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    className="form-input"
                    placeholder="Type numerical answer (e.g. 38 or 5.97)"
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => { handleNatChange(e.target.value); playPracticeTone(); }}
                  />
                </div>
              )}

              {isPracticeMode && <div className="practice-action-row">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowNotes((v) => !v)}><StickyNote size={14} /> {showNotes ? 'Hide Notes' : 'Notes'} {noteText.trim() ? '•' : ''}</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setShowReport(true); setReportMessage(''); setReportDescription(''); }}><FileWarning size={14} /> Report error</button>
              </div>}
              {isPracticeMode && showNotes && <div className="practice-notes-panel">
                <label htmlFor="practice-question-note">Your notes for this question</label>
                <textarea id="practice-question-note" value={noteText} onChange={(e) => savePracticeNote(e.target.value)} placeholder="Write formulas, concepts, or why you got this wrong… (auto-saved)" />
                <small>{noteText.trim() ? 'Saved in this browser' : 'Notes are saved automatically'}</small>
              </div>}
              {/* Answer reveal is a learning aid and is available only in Practice Set mode. */}
              {isPracticeMode && <div className="mt-lg">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={revealCurrentAnswer}
                  disabled={answerRevealed}
                >
                  <CheckCircle2 size={15} /> {answerRevealed ? 'Answer Revealed' : 'Show Answer'}
                </button>

                {answerRevealed && (
                  <div className={`alert mt-md ${revealedEval?.status === 'correct' ? 'alert-success' : 'alert-warning'}`}>
                    <div>
                      <div className="font-bold text-sm mb-sm">
                        {revealedEval?.status === 'correct'
                          ? `Correct! (+${revealedEval.score} marks)`
                          : `Correct Answer: ${currentQ.correctAnswer}`}
                      </div>
                      <p className="text-sm text-secondary">{currentQ.explanation || 'No detailed explanation has been added for this question yet.'}</p>
                      {revealedEval?.status === 'incorrect' && <div className="practice-wrong-explanations">
                        <strong>Why was your answer wrong?</strong>
                        {currentQ.options.filter((opt) => !correctOptionKeys.includes(opt.key) && (Array.isArray(answers[currentQ.id]) ? answers[currentQ.id].includes(opt.key) : opt.key === answers[currentQ.id])).map((opt) => (
                          <p key={opt.key}><b>{opt.key}. {opt.text}</b> — {optionReason(opt) || (currentQ.questionType === 'MSQ' ? 'This option is not part of the correct answer set.' : 'A question-specific reason for this incorrect option has not been provided yet.')}</p>
                        ))}
                      </div>}
                      <div className="practice-feedback"><span>Was this explanation helpful?</span>
                        {['Yes', 'Somewhat', 'No'].map((label) => <button key={label} type="button" className={practiceFeedback[currentQ.id] === label ? 'active' : ''} onClick={() => setPracticeFeedback((prev) => ({ ...prev, [currentQ.id]: label }))}>{label}</button>)}
                      </div>
                    </div>
                  </div>
                )}
              </div>}
            </div>
          )}

          {/* Bottom Controls */}
          <div className="flex-between flex-wrap gap-sm exam-bottom-controls" style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div className="flex gap-sm flex-wrap">
              <button type="button" className="btn btn-secondary btn-sm" disabled={currentIdx === 0} onClick={() => goToQuestion(currentIdx - 1)}>
                <ChevronLeft size={15} /> Previous
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={toggleMark}>
                <Flag size={14} /> {marked[currentIdx] ? 'Unmark Review' : 'Mark for Review'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearResponse}>
                Clear Response
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (currentIdx < examQuestions.length - 1) goToQuestion(currentIdx + 1);
                else setSubmitModal(true);
              }}
            >
              {currentIdx < examQuestions.length - 1 ? <>Save &amp; Next <ChevronRight size={15} /></> : 'Review & Submit'}
            </button>
          </div>
        </div>

        {/* Question Navigation Palette */}
        <aside className="exam-side-tools" style={{ alignSelf: 'start', display: 'grid', gap: 16 }}>
          <div className="card">
          <h3 className="card-title mb-sm">Question Palette</h3>
          <p className="text-xs text-muted mb-md">
            Answered: {answeredCount} / {examQuestions.length} · Marked: {markedCount}
          </p>

          <div className="palette-grid mb-lg" style={{ maxHeight: 340, overflowY: 'auto', padding: 2 }}>
            {examQuestions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                className={`palette-btn ${getPaletteStatus(idx)} ${idx === currentIdx ? 'current' : ''}`}
                onClick={() => goToQuestion(idx)}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="grid grid-2 text-xs text-secondary" style={{ gap: 8 }}>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--palette-answered)' }} /> Answered</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--palette-not-answered)' }} /> Not Answered</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--palette-marked)' }} /> Marked</span>
            <span className="flex gap-sm" style={{ alignItems: 'center' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--palette-answered-marked)' }} /> Ans &amp; Marked</span>
          </div>

          </div>

          <div className="card exam-sidebar-guide">
            <section className="exam-sidebar-section">
              <h4 className="exam-sidebar-heading">{isPracticeMode ? 'PRACTICE MODE' : 'TEST MODE'}</h4>
              <strong>{isPracticeMode ? 'Learning Practice' : 'Timed Test Series'}</strong>
              <p className="text-xs text-muted mt-sm">{examTitle}</p>
            </section>
            <section className="exam-sidebar-section">
              <h4 className="exam-sidebar-heading">MARKING SCHEME</h4>
              {Object.entries(markingScheme).filter(([, rule]) => rule && typeof rule === 'object').map(([type, rule]) => (
                <div className="exam-marking-row" key={type}><span>{type}</span><strong><span className="exam-mark-positive">+{rule.marks ?? rule.positive ?? 0}</span>{' / '}<span className="exam-mark-negative">-{rule.negative ?? 0}</span></strong></div>
              ))}
              <div className="exam-marking-row"><span>Skipped</span><strong>0</strong></div>
            </section>
            <section className="exam-sidebar-section">
              <h4 className="exam-sidebar-heading">KEYBOARD SHORTCUTS</h4>
              <div className="exam-shortcut-row"><span><kbd>A</kbd>–<kbd>D</kbd></span><span>Select option</span></div>
              <div className="exam-shortcut-row"><span><kbd>N</kbd> / <kbd>P</kbd></span><span>Next / Previous</span></div>
              <div className="exam-shortcut-row"><span><kbd>M</kbd></span><span>Mark for review</span></div>
              <div className="exam-shortcut-row"><span><kbd>F</kbd></span><span>Focus mode</span></div>
              {isPracticeMode && <div className="exam-shortcut-row"><span><kbd>Space</kbd></span><span>Pause / Resume</span></div>}
            </section>
          </div>
        </aside>
      </div>

      {showCalculator && scientificCalculatorEnabled && <div className="practice-calculator-popover">
        <div className="practice-calculator-head"><strong>Scientific Calculator</strong><button type="button" onClick={() => setShowCalculator(false)} aria-label="Close calculator"><X size={16} /></button></div>
        <ScientificCalculator />
      </div>}
      {isPracticeMode && <Modal isOpen={showMistakes} onClose={() => setShowMistakes(false)} title="Mistake Notebook" subtitle="Incorrect Practice Set answers saved in this browser.">
        {Object.values(mistakes).length === 0 ? <p className="text-sm text-secondary">No mistakes recorded yet. Check an incorrect answer to add it here.</p> : Object.values(mistakes).map((item) => <div className="practice-mistake-item" key={item.questionId}>
          <strong>{item.question}</strong><p className="text-xs text-secondary mt-sm">Your answer: {Array.isArray(item.selectedAnswer) ? item.selectedAnswer.join(', ') : item.selectedAnswer || 'Not answered'} · Correct: {item.correctAnswer}</p>
          {item.explanation && <p className="text-sm text-secondary mt-sm">{item.explanation}</p>}
          <button type="button" className="btn btn-secondary btn-sm mt-sm" onClick={() => { const idx = examQuestions.findIndex((q) => q.id === item.questionId); if (idx >= 0) goToQuestion(idx); setShowMistakes(false); }}>Review question</button>
        </div>)}
      </Modal>}
      <Modal isOpen={showReport} onClose={() => setShowReport(false)} title="Report an error" subtitle={`Q${currentIdx + 1} · ${currentQ.topic || currentQ.subTopic || 'Question'}`}>
        <div className="form-group"><label className="form-label">Problem category</label><select className="form-input" value={reportCategory} onChange={(e) => setReportCategory(e.target.value)}>{['Incorrect Question', 'Incorrect Answer', 'Incorrect Explanation/Solution', 'Incorrect Options', 'Typographical or Formatting Error', 'Other'].map((v) => <option key={v}>{v}</option>)}</select></div>
        <div className="form-group mt-md"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} placeholder="Describe the problem…" /></div>
        {reportMessage && <p className="text-sm mt-sm">{reportMessage}</p>}
        <div className="flex justify-end mt-md"><button type="button" className="btn btn-primary" onClick={submitPracticeReport}>Submit report</button></div>
      </Modal>
      {/* Proctoring Warning Modal */}
      <Modal
        isOpen={warningModal}
        onClose={() => setWarningModal(false)}
        title={`Exam Window Warning (${warnings} of 3)`}
        subtitle="Leaving the exam window is recorded during Test Series mocks."
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setWarningModal(false)}>
            Return to Exam
          </button>
        }
      >
        <div className="alert alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span className="text-sm">
            Warning {warnings} recorded. After 3 warnings, your test will be automatically submitted.
          </span>
        </div>
      </Modal>

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={submitModal}
        onClose={() => setSubmitModal(false)}
        title="Submit Test?"
        subtitle="Review your attempt summary before finalizing."
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setSubmitModal(false)}>Continue Test</button>
            <button type="button" className="btn btn-primary" onClick={() => finalizeSubmit('manual')}>Confirm &amp; Submit</button>
          </>
        }
      >
        <div className="grid grid-3" style={{ gap: 10 }}>
          <div className="card card-compact" style={{ textAlign: 'center', background: 'var(--surface-muted)' }}>
            <div className="font-bold" style={{ fontSize: 20 }}>{answeredCount}</div>
            <div className="text-xs text-muted">Answered</div>
          </div>
          <div className="card card-compact" style={{ textAlign: 'center', background: 'var(--surface-muted)' }}>
            <div className="font-bold" style={{ fontSize: 20 }}>{examQuestions.length - answeredCount}</div>
            <div className="text-xs text-muted">Unanswered</div>
          </div>
          <div className="card card-compact" style={{ textAlign: 'center', background: 'var(--surface-muted)' }}>
            <div className="font-bold" style={{ fontSize: 20 }}>{markedCount}</div>
            <div className="text-xs text-muted">Marked</div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
