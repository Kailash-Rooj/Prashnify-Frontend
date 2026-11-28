import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, Link2, Lock, Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

export default function SettingsPage() {
  const { themePreference, setThemePreference } = useTheme();
  const { user } = useApp();

  const [prefs, setPrefs] = useState({
    liveTestAlerts: true,
    mentorReplies: true,
    weeklyDigest: true,
    streakReminders: false
  });
  const [googleLinked, setGoogleLinked] = useState(true);
  const [githubLinked, setGithubLinked] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-description">Customize appearance (Dark, Light, Auto), notification preferences, linked accounts, and security.</p>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Theme */}
        <div className="card">
          <h2 className="card-title mb-sm">Appearance &amp; Theme</h2>
          <p className="text-xs text-muted mb-md">Dark is the default theme. Your choice is persisted automatically in LocalStorage.</p>
          <div className="grid grid-3" style={{ gap: 10 }}>
            {[
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'auto', label: 'Auto', icon: Monitor }
            ].map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemePreference(opt.id)}
                  className={`exam-option ${themePreference === opt.id ? 'selected' : ''}`}
                  style={{ flexDirection: 'column', alignItems: 'center' }}
                >
                  <Icon size={20} className={themePreference === opt.id ? 'text-primary' : 'text-muted'} />
                  <span className="text-sm font-semibold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Bell size={17} className="text-primary" /> Notification Preferences</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 14 }}>
            {[
              { key: 'liveTestAlerts', label: 'Live Test Series opening alerts' },
              { key: 'mentorReplies', label: 'Mentor request acceptance & replies' },
              { key: 'weeklyDigest', label: 'Weekly performance & weak topic digest' },
              { key: 'streakReminders', label: 'Daily study streak reminders' }
            ].map((item) => (
              <div key={item.key} className="flex-between">
                <span className="text-sm">{item.label}</span>
                <button
                  type="button"
                  className={`toggle-switch ${prefs[item.key] ? 'on' : ''}`}
                  onClick={() => togglePref(item.key)}
                  aria-label={item.label}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Lock size={17} className="text-primary" /> Security</h2>
          {pwMsg && <div className="alert alert-success text-sm mb-md"><CheckCircle2 size={15} /> {pwMsg}</div>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPwMsg('Password updated (frontend simulation).');
              setTimeout(() => setPwMsg(''), 2500);
            }}
            className="flex"
            style={{ flexDirection: 'column', gap: 12 }}
          >
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" placeholder="••••••••" required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" placeholder="Minimum 6 characters" minLength={6} required />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm" style={{ alignSelf: 'start' }}>Update Password</button>
          </form>
        </div>

        {/* Linked Accounts & Subscription */}
        <div className="card flex" style={{ flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Link2 size={17} className="text-primary" /> Linked Accounts</h2>
            <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              <div className="flex-between card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <span className="text-sm font-semibold">Google Account</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setGoogleLinked((v) => !v)}>
                  {googleLinked ? 'Connected' : 'Connect'}
                </button>
              </div>
              <div className="flex-between card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <span className="text-sm font-semibold">GitHub</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setGithubLinked((v) => !v)}>
                  {githubLinked ? 'Connected' : 'Connect'}
                </button>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <div className="flex-between">
              <div>
                <div className="font-semibold text-sm">Subscription: {user.plan}</div>
                <div className="text-xs text-muted">Active · Simulated billing</div>
              </div>
              <Link to="/pricing" className="btn btn-primary btn-sm">Manage Plan</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
