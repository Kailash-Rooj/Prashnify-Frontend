import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Database,
  GraduationCap,
  IndianRupee,
  LifeBuoy,
  Users
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../context/AppContext';
import StatCard from '../../components/common/StatCard';

const REVENUE_DATA = [
  { month: 'Jun', revenue: 64000 },
  { month: 'Jul', revenue: 82000 },
  { month: 'Aug', revenue: 97000 },
  { month: 'Sep', revenue: 118000 },
  { month: 'Oct', revenue: 141000 },
  { month: 'Nov', revenue: 168500 }
];

export default function AdminDashboardPage() {
  const {
    questions,
    questionReports,
    studentsAdmin,
    pendingMentors,
    supportTickets,
    groupBatches,
    refunds,
    activityLog
  } = useApp();

  const openTickets = supportTickets.filter((t) => t.status !== 'Resolved').length;
  const openReports = questionReports.filter((r) => r.status === 'Open').length;
  const underfilledGroups = groupBatches.filter((g) => g.joinedStudents < g.minStudents).length;
  const pendingRefunds = refunds.filter((r) => r.status === 'Pending').length;

  const attentionItems = [
    { label: 'Reported Questions', count: openReports, to: '/admin/questions?tab=reported', tone: 'badge-danger' },
    { label: 'Pending Mentor Applications', count: pendingMentors.length, to: '/admin/mentors', tone: 'badge-warning' },
    { label: 'Open Support Tickets', count: openTickets, to: '/admin/support', tone: 'badge-danger' },
    { label: 'Group Batches Below 5 Students', count: underfilledGroups, to: '/admin/payouts', tone: 'badge-info' },
    { label: 'Pending Refund Requests', count: pendingRefunds, to: '/admin/payouts', tone: 'badge-warning' }
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-description">Platform revenue, student growth, question bank health, and items needing team attention.</p>
        </div>
        <div className="flex gap-sm">
          <Link to="/admin/upload" className="btn btn-primary">Upload Questions</Link>
          <Link to="/admin/test-series" className="btn btn-secondary">Create Test Series</Link>
        </div>
      </div>

      <div className="grid grid-4 mb-lg">
        <StatCard label="Monthly Revenue" value="₹1,68,500" meta="+19.5% vs October" icon={IndianRupee} accent="#22C55E" />
        <StatCard label="Registered Students" value={studentsAdmin.length + 14820} meta="3,410 active Pro subscribers" icon={Users} accent="#6C47FF" />
        <StatCard label="Question Bank" value={questions.length} meta={`${openReports} open report(s)`} icon={Database} accent="#38BDF8" />
        <StatCard label="Pending Reviews" value={pendingMentors.length + openTickets + openReports} meta="Mentors, support & reports" icon={LifeBuoy} accent="#F59E0B" />
      </div>

      <div className="grid-sidebar-split mb-lg">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Revenue Trend (INR)</h2>
              <p className="card-subtitle">Subscriptions, Test Series &amp; Mentorship platform fees</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10 }} />
                <Bar dataKey="revenue" fill="#6C47FF" radius={[8, 8, 0, 0]} name="Revenue (₹)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title flex gap-sm" style={{ alignItems: 'center' }}><AlertTriangle size={17} className="text-warning" /> Needs Attention</h2>
              <p className="card-subtitle">Actionable queues across operations</p>
            </div>
          </div>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {attentionItems.map((item) => (
              <Link key={item.label} to={item.to} className="card card-compact card-interactive flex-between" style={{ background: 'var(--surface-muted)' }}>
                <span className="text-sm font-semibold">{item.label}</span>
                <div className="flex gap-sm" style={{ alignItems: 'center' }}>
                  <span className={`badge ${item.tone}`}>{item.count}</span>
                  <ArrowRight size={14} className="text-muted" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title flex gap-sm" style={{ alignItems: 'center' }}><GraduationCap size={17} className="text-primary" /> Recent Admin Activity</h2>
          <Link to="/admin/settings" className="btn btn-ghost btn-sm">Full Log</Link>
        </div>
        <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
          {activityLog.slice(0, 5).map((entry) => (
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
