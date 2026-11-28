import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, FileText } from 'lucide-react';

export default function LegalPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'privacy';
  const [tab, setTab] = useState(initialTab);

  return (
    <div className="container" style={{ maxWidth: 880, padding: '44px 20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Legal &amp; Policies</h1>
          <p className="page-description">Privacy Policy, Terms of Use, and Refund Policy for Prashnify.</p>
        </div>
        <div className="tabs">
          <button type="button" className={`tab-btn ${tab === 'privacy' ? 'active' : ''}`} onClick={() => setTab('privacy')}>Privacy Policy</button>
          <button type="button" className={`tab-btn ${tab === 'terms' ? 'active' : ''}`} onClick={() => setTab('terms')}>Terms of Use</button>
          <button type="button" className={`tab-btn ${tab === 'refund' ? 'active' : ''}`} onClick={() => setTab('refund')}>Refund Policy</button>
        </div>
      </div>

      <div className="alert alert-warning mb-lg">
        <AlertTriangle size={18} style={{ flexShrink: 0 }} />
        <span className="text-sm"><strong>Draft Policy Text:</strong> This legal text is a working draft for frontend review and requires formal lawyer sign-off before production launch.</span>
      </div>

      <div className="card flex" style={{ flexDirection: 'column', gap: 16 }}>
        {tab === 'privacy' && (
          <>
            <h2 className="flex gap-sm" style={{ fontSize: 20, alignItems: 'center' }}><FileText size={18} className="text-primary" /> Privacy Policy (Draft)</h2>
            <p className="text-sm text-secondary">
              Prashnify collects only the account information you provide (name, email, target exam, and practice telemetry) to personalize analytics, weak-topic drills, and All-India Rank leaderboards.
            </p>
            <p className="text-sm text-secondary">
              In this frontend build, all user preferences, saved questions, and mock test history are stored locally in your browser's LocalStorage. No real payment credentials are stored or transmitted.
            </p>
          </>
        )}

        {tab === 'terms' && (
          <>
            <h2 className="flex gap-sm" style={{ fontSize: 20, alignItems: 'center' }}><FileText size={18} className="text-primary" /> Terms of Use (Draft)</h2>
            <p className="text-sm text-secondary">
              1. <strong>Fair Exam Conduct:</strong> During live Test Series windows, leaving the exam tab/window is logged. Three warnings result in automatic submission. Only the first attempt during the live window qualifies for All-India Rank.
            </p>
            <p className="text-sm text-secondary">
              2. <strong>Content Ownership:</strong> Question banks, explanations, and practice sets on Prashnify are licensed strictly for individual student exam preparation and may not be redistributed commercially.
            </p>
          </>
        )}

        {tab === 'refund' && (
          <>
            <h2 className="flex gap-sm" style={{ fontSize: 20, alignItems: 'center' }}><FileText size={18} className="text-primary" /> Refund Policy (Draft)</h2>
            <p className="text-sm text-secondary">
              1. <strong>One-on-One Mentorship (₹299/hr):</strong> Students are charged only after a mentor accepts the requested slot. If a mentor cancels an accepted session, a 100% refund is issued.
            </p>
            <p className="text-sm text-secondary">
              2. <strong>Group Mentorship (₹99/hr monthly):</strong> A group starts only when 5 students join. If a group does not fill to 5 students, no charge is collected.
            </p>
            <p className="text-sm text-secondary">
              3. <strong>Subscription &amp; Test Series Plans:</strong> Duplicate order charges or technical billing errors are eligible for refund review within 7 days via the Contact Us page.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
