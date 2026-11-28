import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ContactPage() {
  const { user, createSupportTicket } = useApp();
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    category: 'Test Series',
    subject: '',
    message: ''
  });
  const [error, setError] = useState('');
  const [createdTicket, setCreatedTicket] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.includes('@')) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    if (form.subject.trim().length < 4 || form.message.trim().length < 10) {
      setError('Please provide a clear subject and at least 10 characters in your message.');
      return;
    }
    const ticket = createSupportTicket(form);
    setCreatedTicket(ticket);
  };

  return (
    <div className="container" style={{ maxWidth: 720, padding: '44px 20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Contact Us</h1>
          <p className="page-description">Send a message to Prashnify Support. Every submission creates a ticket in the Admin Support inbox.</p>
        </div>
        <Link to="/help" className="btn btn-secondary btn-sm">Browse FAQs</Link>
      </div>

      {createdTicket ? (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <div className="empty-state-icon" style={{ margin: '0 auto 14px', background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CheckCircle2 size={28} />
          </div>
          <h2>Support Ticket Created: {createdTicket.id}</h2>
          <p className="text-sm text-secondary mt-sm mb-lg">
            We've logged your message under <strong>{createdTicket.category}</strong>. You can also view and reply to it live in the Admin Support Tickets page.
          </p>
          <div className="flex-center gap-sm flex-wrap">
            <button type="button" className="btn btn-primary" onClick={() => { setCreatedTicket(null); setForm({ ...form, subject: '', message: '' }); }}>
              Send Another Message
            </button>
            <Link to="/admin/support" className="btn btn-secondary">View in Admin Support</Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card flex" style={{ flexDirection: 'column', gap: 16 }}>
          {error && <div className="alert alert-danger text-sm">{error}</div>}

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Test Series</option>
                <option>Practice Sets</option>
                <option>Mentorship</option>
                <option>Billing &amp; Refunds</option>
                <option>Technical Issue</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-input" placeholder="Short summary of your issue" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea className="form-textarea" placeholder="Describe your question or issue in detail..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </div>

          <div className="flex-between flex-wrap gap-sm">
            <span className="text-xs text-muted flex gap-sm" style={{ alignItems: 'center' }}><Mail size={14} /> support@prashnify.in</span>
            <button type="submit" className="btn btn-primary btn-lg"><Send size={15} /> Create Support Ticket</button>
          </div>
        </form>
      )}
    </div>
  );
}
