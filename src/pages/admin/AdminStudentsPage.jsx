import React, { useState } from 'react';
import { Plus, Search, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminStudentsPage() {
  const { studentsAdmin, plans, setPlans, coupons, setCoupons, logAdminAction } = useApp();
  const [search, setSearch] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newVal, setNewVal] = useState(15);
  const [freeDailyLimit, setFreeDailyLimit] = useState(25);
  const [referralReward, setReferralReward] = useState(150);

  const filteredStudents = studentsAdmin.filter(
    (s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
  );

  const updatePlanPrice = (id, price) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, price: Number(price) || 0 } : p)));
  };

  const addCoupon = (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const code = newCode.trim().toUpperCase();
    setCoupons((prev) => [{ code, discountType: 'percent', value: Number(newVal), active: true, uses: 0 }, ...prev]);
    logAdminAction('Super Admin', `Created coupon code ${code} (${newVal}% off)`);
    setNewCode('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students &amp; Plans</h1>
          <p className="page-description">Manage registered students, 1/6/12-month plan pricing, free tier limits, coupon codes, and referral rewards.</p>
        </div>
      </div>

      {/* Students Table */}
      <div className="card mb-lg">
        <div className="flex-between flex-wrap gap-md mb-md">
          <h2 className="card-title">Student Directory</h2>
          <div className="input-with-icon" style={{ width: 280 }}>
            <Search size={15} />
            <input className="form-input" placeholder="Search name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Exam</th>
                <th>Plan</th>
                <th>Tests Taken</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="font-semibold text-sm">{s.name}</div>
                    <div className="text-xs text-muted">{s.email}</div>
                  </td>
                  <td><span className="badge badge-neutral">{s.exam}</span></td>
                  <td className="font-semibold text-sm">{s.plan}</td>
                  <td>{s.testsTaken}</td>
                  <td><span className={`badge ${s.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>{s.status}</span></td>
                  <td className="text-xs text-muted">{s.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Editable Plans & Free Limits */}
        <div className="card flex" style={{ flexDirection: 'column', gap: 14 }}>
          <h2 className="card-title">Plan Prices &amp; Free Tier Limits</h2>
          {plans.map((p) => (
            <div key={p.id} className="flex-between card card-compact" style={{ background: 'var(--surface-muted)' }}>
              <div>
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs text-muted">{p.months} month(s)</div>
              </div>
              <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                <span className="text-xs text-muted">₹</span>
                <input
                  type="number"
                  className="form-input"
                  style={{ width: 100 }}
                  value={p.price}
                  onChange={(e) => updatePlanPrice(p.id, e.target.value)}
                />
              </div>
            </div>
          ))}

          <div className="grid grid-2 mt-sm">
            <div className="form-group">
              <label className="form-label">Free Plan Daily Q Limit</label>
              <input type="number" className="form-input" value={freeDailyLimit} onChange={(e) => setFreeDailyLimit(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Referral Credit (₹)</label>
              <input type="number" className="form-input" value={referralReward} onChange={(e) => setReferralReward(Number(e.target.value))} />
            </div>
          </div>
        </div>

        {/* Coupons Manager */}
        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Tag size={17} className="text-primary" /> Active Coupons (Live on Checkout)</h2>
          <form onSubmit={addCoupon} className="flex gap-sm mb-md flex-wrap">
            <input className="form-input" style={{ flex: 1, minWidth: 140 }} placeholder="Code e.g. SAVE25" value={newCode} onChange={(e) => setNewCode(e.target.value)} required />
            <input type="number" min={5} max={80} className="form-input" style={{ width: 90 }} value={newVal} onChange={(e) => setNewVal(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-sm"><Plus size={14} /> Add %</button>
          </form>

          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {coupons.map((c) => (
              <div key={c.code} className="flex-between card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div>
                  <span className="font-bold text-sm">{c.code}</span>
                  <span className="text-xs text-muted" style={{ marginLeft: 8 }}>
                    {c.discountType === 'percent' ? `${c.value}% off` : `₹${c.value} off`} · {c.uses} uses
                  </span>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${c.active ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)))}
                >
                  {c.active ? 'Disable' : 'Enable'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
