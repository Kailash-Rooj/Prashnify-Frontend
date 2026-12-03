import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ClipboardList,
  FlaskConical,
  Star,
  Target,
  Brain,
  Zap
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PricingPlansGrid from '../../components/pricing/PricingPlansGrid';
import '../../styles/landing.css';

const EXAM_CHIPS = ['CSIR NET LS', 'GATE BT', 'GATE XL', 'IIT JAM BT', 'GAT-B', 'CUET PG', 'TIFR Biology'];

const STATS = [
  { num: '10K', plus: true, label: 'Questions' },
  { num: '22', label: 'Subjects' },
  { num: '1070', plus: true, label: 'Subtopics' },
  { num: '7', label: 'Exams covered' }
];

const FEATURES = [
  { icon: Target, tone: 'navy', title: 'You build the test', desc: 'Choose exam, subject, topics, source, difficulty, and length. Every session is exactly what you need.', pill: 'All plans' },
  { icon: Brain, tone: 'teal', title: 'Weakness mode', desc: 'Automatically surfaces only questions from your weakest topics. Stop wasting time on what you already know.', pill: 'Pro & Elite' },
  { icon: BarChart3, tone: 'orange', title: 'Deep analytics', desc: 'After every test, see exactly where accuracy is dropping, which subtopics need work, and what to skip.', pill: 'Advanced analytics' },
  { icon: Zap, tone: 'red', title: 'Smart recommendations', desc: 'Analysed. Now what? We tell you exactly what to study, practice, and prioritize. Zero decision fatigue.', pill: 'AI-powered' },
  { icon: ClipboardList, tone: 'navy', title: 'Exam pattern fidelity', desc: 'Tests match real exam patterns, marking schemes, and difficulty. Exam day feels like another Tuesday.', pill: '7 exams' },
  { icon: FlaskConical, tone: 'teal', title: 'Expert-curated questions', desc: 'Every question reviewed by life sciences experts from IIT Bombay, IISc, and AIIMS. Quality you can trust.', pill: 'IIT · IISc · AIIMS' }
];

const STEPS = [
  { n: '01', color: 'var(--primary)', title: 'Pick your exam & mode', desc: 'Select your target exam. Choose Standard for practice, Revision to retain, or Weakness to target gaps.', tags: ['Standard', 'Revision', 'Weakness'] },
  { n: '02', color: 'var(--accent)', title: 'Choose subjects & topics', desc: 'Pick one subject. Choose up to 5 topics. The platform shows exactly how many questions match.', tags: ['22 subjects', '1070+ subtopics'] },
  { n: '03', color: 'var(--teal)', title: 'Fine-tune & create', desc: 'Set difficulty mix, question type, cognitive level, question count, and duration. One click creates it.', tags: ['Difficulty', 'Question types', 'Duration'] }
];

const REVIEWS = [
  { initials: 'SR', tone: 'navy', name: 'Sriya R.', role: 'IIT JAM BT 2025 · AIR 48', quote: 'Weakness mode changed everything. I stopped doing random practice and started fixing actual gaps. Cleared IIT JAM BT in my second attempt.' },
  { initials: 'AM', tone: 'teal', name: 'Ananya M.', role: 'CSIR NET LS · June 2025', quote: 'The analytics showed me exactly which subtopics were pulling my score down. I spent 3 weeks fixing just those. CSIR NET qualified first attempt.' },
  { initials: 'KP', tone: 'orange', name: 'Kiran P.', role: 'GATE BT 2025 · Score 731', quote: "Expert-curated questions are legit exam-quality. Nothing surprised me on the actual GATE BT paper. Prashnify's mock questions felt harder, honestly." }
];

const DEMO_OPTIONS = ['IgA', 'IgM and IgG', 'IgE', 'IgD'];
const DEMO_CORRECT = 1;

export default function LandingPage() {
  const { mentors, plans, testSeries } = useApp();
  const [picked, setPicked] = useState(null);

  const optClass = (i) => {
    if (picked === null) return 'lp-opt';
    if (i === DEMO_CORRECT) return 'lp-opt correct';
    if (i === picked) return 'lp-opt wrong';
    return 'lp-opt';
  };

  return (
    <div>
      {/* Hero */}
      <section className="lp-hero">
        <div className="container">
          <div className="lp-badge"><i /> IIT JAM BT · Practice Platform</div>
          <h1>Master Life Sciences.<br /><span>Practice Smarter.</span></h1>
          <div className="lp-tagline">Where <b className="tg-o">Practice</b> Turns Into <b className="tg-t">Rank</b></div>
          <p className="lp-lead">
            India's sharpest adaptive practice platform for CSIR NET, GATE BT, IIT JAM, GAT-B and more. Build your test. Own your gaps. Ace the exam.
          </p>
          <div className="lp-btns">
            <Link to="/login" className="btn btn-primary btn-lg">Start Practicing Free <ArrowRight size={18} /></Link>
            <Link to="/dashboard" className="btn btn-secondary btn-lg">▶ Explore Student Demo</Link>
          </div>
          <div className="lp-chips">
            {EXAM_CHIPS.map((c) => <span key={c} className="lp-chip">{c}</span>)}
          </div>
          <div className="lp-stats">
            {STATS.map((s) => (
              <div key={s.label} className="lp-stat">
                <b>{s.num}{s.plus && <span>+</span>}</b>
                <small>{s.label}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live preview */}
      <section className="lp-section" id="demo">
        <div className="container">
          <div className="lp-center">
            <div className="lp-tag">Live Preview</div>
            <h2 className="lp-title">Your practice session,<br />beautifully designed</h2>
            <p className="lp-sub">Every interaction is crafted to keep you in flow — not fighting the UI.</p>
          </div>

          <div className="lp-quiz">
            <div className="lp-qnav">
              <div className="lp-qnav-left">
                <span className="brand-mark" role="img" aria-label="Prashnify logo" />
                <span>Prashnify</span>
                <span className="lp-qbadge">IIT JAM BT · Practice</span>
              </div>
              <span className="lp-timer">⏱ 00:56</span>
            </div>
            <div className="lp-progress"><i /></div>
            <div className="lp-qmeta">
              <span>Question 5 of 8</span>
              <span className="lp-qbadge">Immunology</span>
            </div>
            <div className="lp-dots">
              <i className="ok" /><i className="ok" /><i className="skip" /><i className="skip" /><i className="cur" /><i /><i /><i />
            </div>
            <div className="lp-qstats">
              <div className="lp-qstat"><b style={{ color: 'var(--teal-text)' }}>2</b><small>Correct</small></div>
              <div className="lp-qstat"><b style={{ color: 'var(--danger)' }}>0</b><small>Wrong</small></div>
              <div className="lp-qstat"><b style={{ color: 'var(--accent-text)' }}>2</b><small>Skipped</small></div>
              <div className="lp-qstat"><b>3</b><small>Remaining</small></div>
            </div>
            <div className="lp-qbody">
              <div className="lp-qtext">Which of the following immunoglobulin classes is primarily responsible for activating the complement system via the classical pathway?</div>
              <div className="lp-opts">
                {DEMO_OPTIONS.map((opt, i) => (
                  <button key={opt} type="button" className={optClass(i)} disabled={picked !== null} onClick={() => setPicked(i)}>
                    <span className="lbl">{String.fromCharCode(65 + i)}</span>{opt}
                  </button>
                ))}
              </div>
            </div>
            <div className="lp-qfoot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPicked(null)}>Reset</button>
              <Link to="/login" className="btn btn-primary btn-sm">Try it free →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Prashnify */}
      <section className="lp-section alt">
        <div className="container">
          <div className="lp-tag">Why Prashnify</div>
          <h2 className="lp-title">Built different.<br />For serious aspirants.</h2>
          <p className="lp-sub">Not just another test series. A full adaptive system that learns what you need.</p>
          <div className="lp-grid">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="lp-card">
                  <div className={`lp-ico ${f.tone}`}><Icon size={20} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                  <span className="lp-pill">{f.pill}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="lp-section">
        <div className="container">
          <div className="lp-tag">How it works</div>
          <h2 className="lp-title">From login to mastery<br />in 3 steps</h2>
          <div className="lp-grid">
            {STEPS.map((s) => (
              <div key={s.n} className="lp-card lp-step" style={{ '--c': s.color }}>
                <div className="n">{s.n}</div>
                <h3 style={{ fontSize: 17 }}>{s.title}</h3>
                <p>{s.desc}</p>
                <div className="lp-tags">{s.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All-India Test Series */}
      <section className="lp-section alt">
        <div className="container">
          <div className="flex-between flex-wrap mb-lg">
            <div>
              <div className="lp-tag">Test Series</div>
              <h2 className="lp-title" style={{ marginBottom: 8 }}>All-India Test Series</h2>
              <p className="lp-sub">First attempt during the live window counts toward All-India Rank. Retakes remain open for practice.</p>
            </div>
            <Link to="/test-series" className="btn btn-primary btn-sm">Browse All Series</Link>
          </div>
          <div className="grid grid-3">
            {testSeries.map((series) => (
              <div key={series.id} className="lp-card">
                <div className="flex-between mb-sm">
                  <span className="badge badge-primary">{series.exam}</span>
                  <span className="text-xs text-muted">{series.aspirantsEnrolled.toLocaleString()} enrolled</span>
                </div>
                <h3 style={{ fontSize: 17 }}>{series.title}</h3>
                <p className="mt-sm">{series.description}</p>
                <div className="flex-between mt-lg">
                  <span className="font-bold">₹{series.price}</span>
                  <Link to="/test-series" className="btn btn-secondary btn-sm">View Schedule</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mentorship */}
      <section className="lp-section">
        <div className="container">
          <div className="flex-between flex-wrap mb-lg">
            <div>
              <div className="lp-tag">Mentorship</div>
              <h2 className="lp-title" style={{ marginBottom: 8 }}>Learn directly from top rankers</h2>
              <p className="lp-sub">1-on-1 sessions at ₹299/hr (pay after acceptance) or Group batches at ₹99/hr/student (starts at 5 students).</p>
            </div>
            <Link to="/mentorship" className="btn btn-outline btn-sm">Explore Mentorship</Link>
          </div>
          <div className="grid grid-3">
            {mentors.map((m) => (
              <div key={m.id} className="lp-card">
                <div className="flex gap-md mb-md" style={{ alignItems: 'center' }}>
                  <div className="avatar avatar-lg">{m.initials}</div>
                  <div>
                    <h3 style={{ fontSize: 16, marginBottom: 2 }}>{m.name}</h3>
                    <div className="text-xs text-primary font-semibold">{m.rank}</div>
                    <div className="text-xs text-muted">{m.institute}</div>
                  </div>
                </div>
                <p className="mb-md">{m.bio}</p>
                <div className="flex-between">
                  <span className="text-sm flex-center"><Star size={14} className="text-warning" /> {m.rating} ({m.sessionsCompleted} sessions)</span>
                  <Link to={`/mentor-booking/${m.id}`} className="btn btn-primary btn-sm">Book ₹299/hr</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing — live plans shared with the Pricing page */}
      <section className="lp-section alt">
        <div className="container">
          <div className="lp-center" style={{ marginBottom: 36 }}>
            <div className="lp-tag">Pricing</div>
            <h2 className="lp-title">Start free. Go deeper<br />when you're ready.</h2>
            <p className="lp-sub">Choose a plan for 1, 6, or 12 months. Start free and upgrade anytime.</p>
          </div>
          <PricingPlansGrid plans={plans} showMentorshipNote={false} />
          <div className="flex-center mt-lg">
            <Link to="/pricing" className="btn btn-outline">View all plan details</Link>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="lp-section">
        <div className="container">
          <div className="lp-tag">Reviews</div>
          <h2 className="lp-title">Students who made it</h2>
          <div className="lp-grid" style={{ marginTop: 32 }}>
            {REVIEWS.map((r) => (
              <div key={r.name} className="lp-card">
                <div className="lp-stars">★★★★★</div>
                <p className="lp-quote" style={{ marginBottom: 16 }}>"{r.quote}"</p>
                <div className="flex gap-md" style={{ alignItems: 'center' }}>
                  <div className={`lp-avatar lp-ico ${r.tone}`} style={{ marginBottom: 0, borderRadius: '50%' }}>{r.initials}</div>
                  <div>
                    <div className="font-semibold text-sm">{r.name}</div>
                    <div className="text-xs text-muted">{r.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '0 0 40px' }}>
        <div className="container">
          <div className="lp-cta">
            <div className="lp-tag">Start today</div>
            <h2>Your exam is coming.<br />Are you ready?</h2>
            <p>Join thousands of life sciences aspirants who practice smarter with Prashnify. Free forever. No credit card.</p>
            <div className="lp-btns">
              <Link to="/login" className="btn btn-primary btn-lg">Start Practicing Free <ArrowRight size={18} /></Link>
              <Link to="/help" className="btn btn-lg" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>
                <BookOpen size={16} /> Read FAQs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
