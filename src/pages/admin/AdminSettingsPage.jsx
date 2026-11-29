import React, { useState } from 'react';
import { Plus, Shield, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ROLES_MATRIX = [
  { role: 'Super Admin', questions: true, series: true, finance: true, roles: true },
  { role: 'Content Manager', questions: true, series: true, finance: false, roles: false },
  { role: 'Support Lead', questions: false, series: false, finance: false, roles: false },
  { role: 'Finance & Payouts', questions: false, series: false, finance: true, roles: false }
];

export default function AdminSettingsPage() {
  const { exams, setExams, activityLog, logAdminAction, scientificCalculatorEnabled, setScientificCalculatorEnabled } = useApp();
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Content Manager');
  const [newExam, setNewExam] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail.includes('@')) return;
    logAdminAction('Super Admin', `Invited ${inviteEmail} as ${inviteRole}`);
    setInviteMsg(`Invitation sent to ${inviteEmail} (${inviteRole}).`);
    setInviteEmail('');
  };

  const handleAddExam = (e) => {
    e.preventDefault();
    if (!newExam.trim()) return;
    setExams((prev) => [
      ...prev,
      { id: newExam.toLowerCase().replace(/\s+/g, '-'), name: newExam.trim(), fullName: newExam.trim(), aspirants: 'New', papers: 0, active: true }
    ]);
    logAdminAction('Super Admin', `Added exam "${newExam.trim()}" to catalog`);
    setNewExam('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Roles</h1>
          <p className="page-description">Configure role permissions, invite Prashnify team members, manage exams, and audit admin activity.</p>
        </div>
      </div>

      <div className="card mb-lg">
        <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Shield size={17} className="text-primary" /> Roles &amp; Permissions Matrix</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Question Bank &amp; Upload</th>
                <th>Test Series &amp; Marking</th>
                <th>Payouts &amp; Refunds</th>
                <th>Team &amp; Role Admin</th>
              </tr>
            </thead>
            <tbody>
              {ROLES_MATRIX.map((r) => (
                <tr key={r.role}>
                  <td className="font-semibold">{r.role}</td>
                  <td><span className={`badge ${r.questions ? 'badge-success' : 'badge-neutral'}`}>{r.questions ? 'Allowed' : 'Read-only'}</span></td>
                  <td><span className={`badge ${r.series ? 'badge-success' : 'badge-neutral'}`}>{r.series ? 'Allowed' : 'No Access'}</span></td>
                  <td><span className={`badge ${r.finance ? 'badge-success' : 'badge-neutral'}`}>{r.finance ? 'Allowed' : 'No Access'}</span></td>
                  <td><span className={`badge ${r.roles ? 'badge-success' : 'badge-neutral'}`}>{r.roles ? 'Full' : 'No Access'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mb-lg">
        <h2 className="card-title mb-sm">Test Page Tools</h2>
        <div className="flex-between flex-wrap gap-md">
          <div>
            <div className="font-semibold text-sm">Scientific Calculator</div>
            <p className="text-xs text-muted">Allow students to use the scientific calculator during practice, custom and test-series exams.</p>
          </div>
          <label className="flex gap-sm text-sm" style={{ alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={scientificCalculatorEnabled}
              onChange={(e) => {
                setScientificCalculatorEnabled(e.target.checked);
                logAdminAction('Super Admin', `${e.target.checked ? 'Enabled' : 'Disabled'} scientific calculator on test pages`);
              }}
            />
            {scientificCalculatorEnabled ? 'Enabled' : 'Disabled'}
          </label>
        </div>
      </div>

      <div className="grid grid-2 mb-lg">
        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><UserPlus size={17} className="text-primary" /> Invite Team Member</h2>
          {inviteMsg && <div className="alert alert-success text-sm mb-md">{inviteMsg}</div>}
          <form onSubmit={handleInvite} className="flex" style={{ flexDirection: 'column', gap: 12 }}>
            <input type="email" className="form-input" placeholder="teammate@prashnify.in" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
            <select className="form-select" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              <option>Content Manager</option>
              <option>Support Lead</option>
              <option>Finance &amp; Payouts</option>
              <option>Super Admin</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'start' }}>Send Team Invite</button>
          </form>
        </div>

        <div className="card">
          <h2 className="card-title mb-md">Managed Exams Catalog</h2>
          <form onSubmit={handleAddExam} className="flex gap-sm mb-md">
            <input className="form-input" placeholder="Add exam e.g. TIFR JGEEBILS" value={newExam} onChange={(e) => setNewExam(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add</button>
          </form>
          <div className="flex flex-wrap gap-sm">
            {exams.map((ex) => (
              <span key={ex.id} className="badge badge-primary" style={{ padding: '6px 12px' }}>{ex.name}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title mb-md">Admin Activity Log</h2>
        <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
          {activityLog.map((entry) => (
            <div key={entry.id} className="flex-between text-sm" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
              <span><strong>{entry.actor}:</strong> {entry.action}</span>
              <span className="text-xs text-muted">{entry.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
