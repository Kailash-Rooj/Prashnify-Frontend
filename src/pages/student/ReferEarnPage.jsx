import React, { useState } from 'react';
import { Check, Copy, Gift, IndianRupee, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/common/StatCard';

const MILESTONES = [
  { target: 3, reward: '₹200 Wallet Credit', unlocked: true },
  { target: 5, reward: '1 Free 1-on-1 Mentor Session (₹299)', unlocked: false },
  { target: 10, reward: '3 Months Pro Extension', unlocked: false }
];

const REFERRAL_HISTORY = [
  { name: 'Riya Chakraborty', date: '2026-11-04', status: 'Subscribed (6M Pro)', reward: '₹150' },
  { name: 'Ankit Mukherjee', date: '2026-11-11', status: 'Subscribed (1M Starter)', reward: '₹100' },
  { name: 'Sohini Das', date: '2026-11-16', status: 'Signed up (Free)', reward: 'Pending' }
];

export default function ReferEarnPage() {
  const { user } = useApp();
  const [copied, setCopied] = useState(false);

  const referralUrl = `https://prashnify.in/join?ref=${user.referralCode}`;

  const handleCopy = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(referralUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Refer &amp; Earn</h1>
          <p className="page-description">Invite classmates preparing for GAT-B, IIT JAM, or CSIR NET and earn credits toward Test Series &amp; Mentorship.</p>
        </div>
      </div>

      <div className="grid grid-3 mb-lg">
        <StatCard label="Successful Referrals" value="3" meta="2 subscribed · 1 pending" icon={Users} accent="#6C47FF" />
        <StatCard label="Credits Earned" value="₹250" meta="Usable on checkout & mentorship" icon={IndianRupee} accent="#22C55E" />
        <StatCard label="Next Milestone" value="2 more" meta="Unlocks free ₹299 mentor session" icon={Gift} accent="#F59E0B" />
      </div>

      <div className="card mb-lg">
        <h2 className="card-title mb-sm">Your Unique Referral Link</h2>
        <p className="text-sm text-secondary mb-md">Friends get 15% off their first plan; you earn ₹100–₹150 credit when they subscribe.</p>
        <div className="flex gap-sm flex-wrap">
          <input className="form-input" style={{ flex: 1, minWidth: 260 }} readOnly value={referralUrl} />
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? <><Check size={15} /> Copied!</> : <><Copy size={15} /> Copy Link</>}
          </button>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2 className="card-title mb-md">Milestone Rewards</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 12 }}>
            {MILESTONES.map((m) => (
              <div key={m.target} className="card card-compact flex-between" style={{ background: 'var(--surface-muted)' }}>
                <div>
                  <div className="font-semibold text-sm">{m.target} Referrals — {m.reward}</div>
                  <div className="text-xs text-muted">{m.unlocked ? 'Unlocked & credited' : `${m.target - 3} more needed`}</div>
                </div>
                <span className={`badge ${m.unlocked ? 'badge-success' : 'badge-neutral'}`}>
                  {m.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="card-title mb-md">Referral History</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Friend</th>
                  <th>Status</th>
                  <th>Reward</th>
                </tr>
              </thead>
              <tbody>
                {REFERRAL_HISTORY.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <div className="font-semibold text-sm">{r.name}</div>
                      <div className="text-xs text-muted">{r.date}</div>
                    </td>
                    <td className="text-xs text-secondary">{r.status}</td>
                    <td className="font-semibold text-success">{r.reward}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
