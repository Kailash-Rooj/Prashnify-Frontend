import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Star, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminMentorsPage() {
  const { mentors, setMentors, pendingMentors, setPendingMentors, logAdminAction } = useApp();

  const toggleCheck = (appId, key) => {
    setPendingMentors((prev) =>
      prev.map((app) =>
        app.id === appId ? { ...app, checklist: { ...app.checklist, [key]: !app.checklist[key] } } : app
      )
    );
  };

  const approveMentor = (app) => {
    const initials = app.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    setMentors((prev) => [
      {
        id: `m-${Date.now().toString().slice(-4)}`,
        name: app.name,
        initials,
        rank: app.rank,
        institute: app.institute,
        exams: [app.exam],
        specialties: ['Exam Strategy', 'Doubt Clearing'],
        rating: 5.0,
        sessionsCompleted: 0,
        oneOnOnePrice: 299,
        groupPrice: 99,
        bio: `Verified mentor from ${app.institute}.`,
        availableSlots: ['Sat 6:00 PM', 'Sun 11:00 AM'],
        status: 'Active',
        verified: true
      },
      ...prev
    ]);
    setPendingMentors((prev) => prev.filter((x) => x.id !== app.id));
    logAdminAction('Super Admin', `Approved mentor application for ${app.name}`);
  };

  const rejectMentor = (app) => {
    setPendingMentors((prev) => prev.filter((x) => x.id !== app.id));
    logAdminAction('Super Admin', `Declined mentor application for ${app.name}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mentors Management (Admin)</h1>
          <p className="page-description">Verify mentor applications with a 4-point checklist, manage active mentors, and inspect session status.</p>
        </div>
        <Link to="/admin/payouts" className="btn btn-primary"><CreditCard size={15} /> Go to Payouts</Link>
      </div>

      {/* Pending Applications */}
      <div className="card mb-lg">
        <h2 className="card-title mb-md">Pending Mentor Applications ({pendingMentors.length})</h2>
        {pendingMentors.length === 0 ? (
          <p className="text-sm text-muted">All mentor applications have been reviewed.</p>
        ) : (
          <div className="grid grid-2">
            {pendingMentors.map((app) => {
              const allChecked = Object.values(app.checklist).every(Boolean);
              return (
                <div key={app.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                  <div className="flex-between mb-sm">
                    <span className="badge badge-primary">{app.exam}</span>
                    <span className="text-xs text-muted">Applied {app.appliedOn}</span>
                  </div>
                  <h3 style={{ fontSize: 16 }}>{app.name}</h3>
                  <div className="text-xs text-primary font-semibold">{app.rank} · {app.institute}</div>

                  <div className="flex mt-md mb-md" style={{ flexDirection: 'column', gap: 6 }}>
                    {[
                      { key: 'idVerified', label: 'Government / College ID Verified' },
                      { key: 'rankVerified', label: 'Official Scorecard / AIR Verified' },
                      { key: 'demoReviewed', label: '10-Min Demo Mentoring Session Reviewed' },
                      { key: 'bankVerified', label: 'Bank / UPI Payout Details Verified' }
                    ].map((c) => (
                      <label key={c.key} className="flex gap-sm text-xs" style={{ alignItems: 'center', cursor: 'pointer' }}>
                        <input type="checkbox" checked={app.checklist[c.key]} onChange={() => toggleCheck(app.id, c.key)} />
                        <span>{c.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-sm">
                    <button type="button" className="btn btn-success btn-sm" disabled={!allChecked} onClick={() => approveMentor(app)}>
                      <CheckCircle2 size={14} /> Approve Mentor
                    </button>
                    <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => rejectMentor(app)}>
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Mentors */}
      <div className="card">
        <h2 className="card-title mb-md">Active Verified Mentors ({mentors.length})</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Credentials</th>
                <th>Rating</th>
                <th>Sessions</th>
                <th>Rates</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mentors.map((m) => (
                <tr key={m.id}>
                  <td className="font-semibold">{m.name}</td>
                  <td>
                    <div className="text-xs font-semibold text-primary">{m.rank}</div>
                    <div className="text-xs text-muted">{m.institute}</div>
                  </td>
                  <td className="text-sm"><span className="flex gap-sm" style={{ alignItems: 'center' }}><Star size={14} className="text-warning" /> {m.rating}</span></td>
                  <td>{m.sessionsCompleted}</td>
                  <td className="text-xs">1:1 ₹299/hr · Group ₹99/hr</td>
                  <td><span className="badge badge-success">{m.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
