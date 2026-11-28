import React from 'react';
import { CheckCircle2, Clock, IndianRupee, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminPayoutsPage() {
  const { payouts, setPayouts, groupBatches, refunds, setRefunds, logAdminAction } = useApp();

  const underfilledGroups = groupBatches.filter((g) => g.joinedStudents < g.minStudents);

  const releasePayout = (id, name) => {
    setPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p)));
    logAdminAction('Finance', `Marked payout settled for ${name}`);
  };

  const updateRefund = (id, status) => {
    setRefunds((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    logAdminAction('Finance', `Marked refund ${id} as ${status}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payouts &amp; Refunds</h1>
          <p className="page-description">Settle mentor payouts (with 15% platform fee), monitor group batches below 5 students, and process student refund requests.</p>
        </div>
      </div>

      {/* Mentor Payouts */}
      <div className="card mb-lg">
        <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><IndianRupee size={17} className="text-primary" /> Mentor Payout Queue</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Period</th>
                <th>Sessions</th>
                <th>Gross</th>
                <th>Platform Fee (15%)</th>
                <th>Net Payout</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((p) => {
                const fee = Math.round((p.grossAmount * p.platformFeePct) / 100);
                const net = p.grossAmount - fee;
                return (
                  <tr key={p.id}>
                    <td className="font-semibold">{p.mentorName}</td>
                    <td className="text-xs text-muted">{p.period}</td>
                    <td>{p.sessions}</td>
                    <td>₹{p.grossAmount.toLocaleString()}</td>
                    <td className="text-muted">-₹{fee.toLocaleString()}</td>
                    <td className="font-bold text-success">₹{net.toLocaleString()}</td>
                    <td><span className={`badge ${p.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span></td>
                    <td>
                      {p.status === 'Pending' ? (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => releasePayout(p.id, p.mentorName)}>
                          Mark Paid
                        </button>
                      ) : (
                        <span className="text-xs text-success flex gap-sm" style={{ alignItems: 'center' }}><CheckCircle2 size={13} /> Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Group Batches Below 5 Students */}
        <div className="card">
          <h2 className="card-title flex gap-sm mb-sm" style={{ alignItems: 'center' }}><Users size={17} className="text-warning" /> Group Batches Below 5 Students</h2>
          <p className="text-xs text-muted mb-md">Per policy, students are NOT charged until a group reaches 5 enrollments.</p>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {underfilledGroups.map((g) => (
              <div key={g.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex-between mb-sm">
                  <span className="font-semibold text-sm">{g.title}</span>
                  <span className="badge badge-warning"><Clock size={12} /> {g.joinedStudents} / 5</span>
                </div>
                <div className="text-xs text-muted">{g.mentorName} · ₹0 charged so far · Needs {5 - g.joinedStudents} more student(s)</div>
              </div>
            ))}
          </div>
        </div>

        {/* Refund Requests */}
        <div className="card">
          <h2 className="card-title mb-md">Student Refund Requests</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {refunds.map((r) => (
              <div key={r.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex-between mb-sm">
                  <span className="font-semibold text-sm">{r.studentName} · ₹{r.amount}</span>
                  <span className={`badge ${r.status === 'Approved' ? 'badge-success' : r.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>{r.status}</span>
                </div>
                <div className="text-xs text-secondary">{r.item} — {r.reason}</div>
                {r.status === 'Pending' && (
                  <div className="flex gap-sm mt-sm">
                    <button type="button" className="btn btn-success btn-sm" onClick={() => updateRefund(r.id, 'Approved')}>Approve Refund</button>
                    <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => updateRefund(r.id, 'Rejected')}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
