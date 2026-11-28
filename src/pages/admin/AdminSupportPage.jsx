import React, { useState } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const QUICK_REPLIES = [
  'Only your first attempt inside the live test window counts for All-India Rank. Retakes remain open for practice.',
  'Group batches charge ₹0 until 5 students join. You will be notified as soon as the 5th student enrolls.',
  'We have reviewed your request and applied the update to your account.'
];

export default function AdminSupportPage() {
  const { supportTickets, setSupportTickets, logAdminAction } = useApp();
  const [selectedId, setSelectedId] = useState(supportTickets[0]?.id || null);
  const [replyText, setReplyText] = useState('');

  const active = supportTickets.find((t) => t.id === selectedId) || supportTickets[0];

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === active.id
          ? {
              ...t,
              status: 'In Progress',
              replies: [...t.replies, { by: 'Prashnify Support', text: replyText.trim(), time: new Date().toLocaleTimeString() }]
            }
          : t
      )
    );
    logAdminAction('Support Lead', `Replied to ticket ${active.id}`);
    setReplyText('');
  };

  const setTicketStatus = (id, status) => {
    setSupportTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    logAdminAction('Support Lead', `Changed ticket ${id} status to ${status}`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Support Tickets ({supportTickets.length})</h1>
          <p className="page-description">Messages submitted from the Contact Us page arrive here live. Use quick replies and update ticket status.</p>
        </div>
      </div>

      <div className="grid-sidebar-split">
        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><LifeBuoy size={17} className="text-primary" /> Ticket Queue</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {supportTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className="card card-compact"
                style={{
                  textAlign: 'left',
                  borderColor: active?.id === t.id ? 'var(--primary)' : 'var(--border)',
                  background: active?.id === t.id ? 'var(--primary-soft)' : 'var(--surface-muted)'
                }}
              >
                <div className="flex-between mb-sm">
                  <span className="text-xs font-bold">{t.id} · {t.category}</span>
                  <span className={`badge ${t.status === 'Resolved' ? 'badge-success' : t.status === 'In Progress' ? 'badge-info' : 'badge-warning'}`}>
                    {t.status}
                  </span>
                </div>
                <div className="font-semibold text-sm">{t.subject}</div>
                <div className="text-xs text-muted mt-sm">{t.name} ({t.email}) · {t.createdAt}</div>
              </button>
            ))}
          </div>
        </div>

        {active && (
          <div className="card flex" style={{ flexDirection: 'column', gap: 14 }}>
            <div className="flex-between flex-wrap gap-sm">
              <div>
                <h2 style={{ fontSize: 18 }}>{active.subject}</h2>
                <div className="text-xs text-muted">{active.name} · {active.email}</div>
              </div>
              <select className="form-select" style={{ width: 150 }} value={active.status} onChange={(e) => setTicketStatus(active.id, e.target.value)}>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
              <div className="text-xs text-muted mb-sm">Student Message</div>
              <p className="text-sm">{active.message}</p>
            </div>

            {active.replies.map((r, idx) => (
              <div key={idx} className="card card-compact" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
                <div className="flex-between text-xs mb-sm">
                  <strong>{r.by}</strong>
                  <span className="text-muted">{r.time}</span>
                </div>
                <p className="text-sm">{r.text}</p>
              </div>
            ))}

            <div>
              <div className="text-xs text-muted mb-sm">Quick Replies:</div>
              <div className="flex flex-wrap gap-sm">
                {QUICK_REPLIES.map((qr, i) => (
                  <button key={i} type="button" className="btn btn-secondary btn-sm" onClick={() => setReplyText(qr)}>
                    Quick Reply #{i + 1}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendReply} className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              <textarea
                className="form-textarea"
                placeholder="Write a reply to the student..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'start' }}>
                <Send size={14} /> Send Reply
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
