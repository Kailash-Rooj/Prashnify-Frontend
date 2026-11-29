import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, Gift, Share2, Tag, Ticket, Users, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { REFERRAL_REWARD } from '../../data/mockData';
import StatCard from '../../components/common/StatCard';
import EmptyState from '../../components/common/EmptyState';

const describeCoupon = (c) => (c.discountType === 'percent' ? `${c.value}% off` : `₹${c.value} off`);

export default function ReferralCoupons() {
  const { user, wallet, myCoupons, referrals, claimCode } = useApp();
  const [codeInput, setCodeInput] = useState('');
  const [result, setResult] = useState(null); // { ok, message }
  const [copied, setCopied] = useState(false);

  const joined = referrals.filter((r) => r.status === 'Joined');
  const referralEarnings = joined.reduce((sum, r) => sum + r.reward, 0);
  const shareText = `Join me on Prashnify and prepare for ${user.exam}! Use my referral code ${user.referralCode} to get ₹${REFERRAL_REWARD.referee} in your wallet.`;

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(user.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const shareReferral = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'Join Prashnify', text: shareText }); } catch { /* cancelled */ }
    } else {
      copyReferral();
    }
  };

  const handleClaim = (e) => {
    e.preventDefault();
    const outcome = claimCode(codeInput);
    setResult(outcome);
    if (outcome.ok) setCodeInput('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Referral &amp; Coupons</h1>
          <p className="page-description">
            Invite friends, redeem promo codes, and use your wallet balance and coupons on plans and test series.
          </p>
        </div>
        <Link to="/pricing" className="btn btn-secondary">Use at checkout</Link>
      </div>

      <div className="grid grid-3 mb-lg">
        <StatCard label="Wallet Balance" value={`₹${wallet.balance}`} meta="Usable at checkout" icon={Wallet} accent="#22C55E" />
        <StatCard label="Friends Joined" value={joined.length} meta={`${referrals.length - joined.length} pending`} icon={Users} accent="#6C47FF" />
        <StatCard label="Referral Earnings" value={`₹${referralEarnings}`} meta={`₹${REFERRAL_REWARD.referrer} per friend`} icon={Gift} accent="#F59E0B" />
      </div>

      <div className="grid grid-2 mb-lg">
        {/* Your referral id */}
        <div className="card">
          <h2 className="card-title mb-sm">Your Referral ID</h2>
          <p className="text-sm text-secondary mb-md">
            Share this unique code. When a friend claims it, they get ₹{REFERRAL_REWARD.referee} and you get ₹{REFERRAL_REWARD.referrer} in your wallet.
          </p>
          <div
            className="flex-between gap-sm"
            style={{ background: 'var(--surface-muted)', border: '1px dashed var(--border)', borderRadius: 10, padding: '12px 14px' }}
          >
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: 1 }} data-testid="referral-code">{user.referralCode}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={copyReferral}>
              {copied ? <><CheckCircle2 size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
            </button>
          </div>
          <button type="button" className="btn btn-primary mt-md" style={{ width: '100%' }} onClick={shareReferral}>
            <Share2 size={15} /> Share with friends
          </button>
        </div>

        {/* Claim a code */}
        <div className="card">
          <h2 className="card-title mb-sm">Claim a Code</h2>
          <p className="text-sm text-secondary mb-md">
            Enter a promo code or a friend&apos;s referral ID to get wallet money or a discount coupon. Try WELCOME50, STUDYMORE or RIYA-PRASH11.
          </p>
          <form onSubmit={handleClaim}>
            <div className="flex gap-sm">
              <input
                className="form-input"
                placeholder="Enter code"
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setResult(null); }}
                aria-label="Promo or referral code"
                style={{ textTransform: 'uppercase' }}
              />
              <button type="submit" className="btn btn-primary" disabled={!codeInput.trim()}>
                <Tag size={15} /> Claim
              </button>
            </div>
          </form>
          {result && (
            <div className={`alert ${result.ok ? 'alert-success' : 'alert-danger'} mt-md`} role="status">
              <span className="text-sm">{result.message}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2">
        {/* My coupons */}
        <div className="card">
          <h2 className="card-title mb-md">My Coupons</h2>
          {myCoupons.length === 0 ? (
            <EmptyState icon={Ticket} title="No coupons yet" description="Claim a promo code above and your coupons will appear here." />
          ) : (
            <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              {myCoupons.map((c) => (
                <div key={c.code} className="card card-compact flex-between gap-sm">
                  <div>
                    <div className="font-semibold">{c.code} · {describeCoupon(c)}</div>
                    <div className="text-xs text-muted">{c.description} · valid till {c.expiresOn}</div>
                  </div>
                  <span className={`badge ${c.used ? 'badge-neutral' : 'badge-success'}`}>{c.used ? 'Used' : 'Available'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wallet history */}
        <div className="card">
          <h2 className="card-title mb-md">Wallet History</h2>
          {wallet.transactions.length === 0 ? (
            <EmptyState icon={Wallet} title="No transactions" description="Rewards and payments from your wallet will show up here." />
          ) : (
            <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              {wallet.transactions.map((t) => (
                <div key={t.id} className="flex-between gap-sm">
                  <div>
                    <div className="text-sm font-semibold">{t.label}</div>
                    <div className="text-xs text-muted">{t.date}</div>
                  </div>
                  <span className={`font-bold ${t.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'credit' ? '+' : '−'}₹{t.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card mt-lg">
        <h2 className="card-title mb-md">Your Referrals</h2>
        {referrals.length === 0 ? (
          <EmptyState icon={Users} title="No referrals yet" description="Share your referral ID to start earning wallet money." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Friend</th><th>Date</th><th>Status</th><th>Reward</th></tr>
              </thead>
              <tbody>
                {referrals.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.date}</td>
                    <td><span className={`badge ${r.status === 'Joined' ? 'badge-success' : 'badge-warning'}`}>{r.status}</span></td>
                    <td>{r.reward ? `₹${r.reward}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
