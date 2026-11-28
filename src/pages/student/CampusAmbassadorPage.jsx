import React, { useState } from 'react';
import { Award, CheckCircle2, Gift, Megaphone, Users } from 'lucide-react';

export default function CampusAmbassadorPage() {
  const [form, setForm] = useState({ name: '', email: '', college: '', year: '3rd Year B.Sc. / B.Tech', reach: '', why: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Prashnify Campus Ambassador Program</h1>
          <p className="page-description">Lead exam-prep study circles in your college, host mock drives, and earn stipend + free Pro access.</p>
        </div>
      </div>

      <div className="grid grid-3 mb-lg">
        {[
          { icon: Gift, title: 'Free 12-Month Ranker Plan', desc: 'Unlock all Test Series, Practice Sets, and 2 complimentary 1-on-1 mentor sessions.' },
          { icon: Award, title: 'Verified Certificate & LOR', desc: 'Earn a signed leadership certificate and Letter of Recommendation for top performers.' },
          { icon: Megaphone, title: 'Exclusive Campus Coupons', desc: 'Get a custom 15% discount code for your department with monthly performance stipends.' }
        ].map((perk) => {
          const Icon = perk.icon;
          return (
            <div key={perk.title} className="card">
              <div className="stat-icon mb-md"><Icon size={18} /></div>
              <h3 style={{ fontSize: 16 }} className="mb-sm">{perk.title}</h3>
              <p className="text-sm text-secondary">{perk.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="card" style={{ maxWidth: 740 }}>
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div className="empty-state-icon" style={{ margin: '0 auto 12px', background: 'var(--success-soft)', color: 'var(--success)' }}>
              <CheckCircle2 size={26} />
            </div>
            <h2>Application Received!</h2>
            <p className="text-sm text-secondary mt-sm">
              Thanks, <strong>{form.name}</strong>! Our community team will review your application for <strong>{form.college}</strong> within 3 business days.
            </p>
            <button type="button" className="btn btn-secondary btn-sm mt-md" onClick={() => setSubmitted(false)}>Submit Another</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex" style={{ flexDirection: 'column', gap: 14 }}>
            <div className="flex gap-sm mb-sm" style={{ alignItems: 'center' }}>
              <Users size={18} className="text-primary" />
              <h2 style={{ fontSize: 18 }}>Apply to Represent Your Campus</h2>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
              </div>
              <div className="form-group">
                <label className="form-label">College Email</label>
                <input type="email" className="form-input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@university.edu" />
              </div>
              <div className="form-group">
                <label className="form-label">College / University Name</label>
                <input className="form-input" required value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="e.g. Presidency University, Kolkata" />
              </div>
              <div className="form-group">
                <label className="form-label">Current Year / Degree</label>
                <select className="form-select" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                  <option>2nd Year B.Sc. / B.Tech</option>
                  <option>3rd Year B.Sc. / B.Tech</option>
                  <option>Final Year Undergraduate</option>
                  <option>M.Sc. Student</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Why would you be a great Prashnify Ambassador?</label>
              <textarea className="form-textarea" required value={form.why} onChange={(e) => setForm({ ...form, why: e.target.value })} placeholder="Tell us about your biotech/life sciences clubs, study groups, or event experience." />
            </div>

            <div>
              <button type="submit" className="btn btn-primary btn-lg">Submit Application</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
