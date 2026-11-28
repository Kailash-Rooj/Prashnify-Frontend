import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Flame, Save, ShieldCheck, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const BADGES = [
  { name: '7-Day Streak', desc: 'Practiced 7 days in a row', icon: Flame, earned: true },
  { name: 'DNA Replication Master', desc: '85%+ accuracy on 50-Q set', icon: Award, earned: true },
  { name: 'Top 5% Live Mock', desc: '95+ percentile in All-India Mock', icon: Trophy, earned: true },
  { name: 'Zero Negative Streak', desc: 'Complete a mock with 0 negative marks', icon: ShieldCheck, earned: false }
];

export default function ProfilePage() {
  const { user, setUser, exams } = useApp();
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    college: user.college || '',
    exam: user.exam,
    attemptYear: user.attemptYear,
    dailyGoal: user.dailyGoal
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setUser((prev) => ({ ...prev, ...form }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-description">Manage your personal details, exam preferences, earned badges, and active plan.</p>
        </div>
        <Link to="/pricing" className="btn btn-primary">Upgrade Plan</Link>
      </div>

      <div className="grid-sidebar-split">
        <form onSubmit={handleSave} className="card flex" style={{ flexDirection: 'column', gap: 16 }}>
          <div className="flex gap-md" style={{ alignItems: 'center' }}>
            <div className="avatar avatar-lg">
              {form.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: 19 }}>{form.name}</h2>
              <span className="badge badge-success">{user.plan}</span>
            </div>
          </div>

          {saved && (
            <div className="alert alert-success text-sm">
              <CheckCircle2 size={16} /> Profile updated and saved to LocalStorage.
            </div>
          )}

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">College / University</label>
              <input className="form-input" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Primary Exam</label>
              <select className="form-select" value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })}>
                {exams.map((ex) => <option key={ex.id} value={ex.name}>{ex.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Attempt Year</label>
              <select className="form-select" value={form.attemptYear} onChange={(e) => setForm({ ...form, attemptYear: e.target.value })}>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
              </select>
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-primary"><Save size={15} /> Save Profile Changes</button>
          </div>
        </form>

        <div className="flex" style={{ flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h3 className="card-title mb-md">Earned Study Badges</h3>
            <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              {BADGES.map((b) => {
                const Icon = b.icon;
                return (
                  <div key={b.name} className="card card-compact flex gap-md" style={{ alignItems: 'center', opacity: b.earned ? 1 : 0.5, background: 'var(--surface-muted)' }}>
                    <div className="stat-icon"><Icon size={17} /></div>
                    <div>
                      <div className="font-semibold text-sm">{b.name}</div>
                      <div className="text-xs text-muted">{b.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title mb-sm">Current Subscription</h3>
            <p className="text-sm text-secondary mb-md">Active Plan: <strong>{user.plan}</strong> · Daily Goal: {user.dailyGoal}</p>
            <Link to="/pricing" className="btn btn-secondary btn-sm">Compare 1 / 6 / 12-Month Plans</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
