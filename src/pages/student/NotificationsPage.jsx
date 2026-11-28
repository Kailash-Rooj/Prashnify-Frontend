import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const { notifications, setNotifications } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = notifications.filter((n) => {
    if (filter === 'Unread') return !n.read;
    if (filter === 'All') return true;
    return n.category === filter;
  });

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markOneRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-description">Mentor replies, live test openings, group batch alerts, and streak milestones.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={markAllRead}>
          <CheckCheck size={15} /> Mark All Read
        </button>
      </div>

      <div className="tabs mb-lg">
        {['All', 'Unread', 'Mentorship', 'Tests', 'Rewards'].map((tab) => (
          <button key={tab} type="button" className={`tab-btn ${filter === tab ? 'active' : ''}`} onClick={() => setFilter(tab)}>
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No notifications match this filter right now."
          actionLabel="Show All"
          onAction={() => setFilter('All')}
        />
      ) : (
        <div className="flex" style={{ flexDirection: 'column', gap: 12 }}>
          {filtered.map((n) => (
            <div
              key={n.id}
              className="card card-compact flex-between flex-wrap gap-md"
              style={!n.read ? { borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' } : undefined}
            >
              <div>
                <div className="flex gap-sm mb-sm" style={{ alignItems: 'center' }}>
                  <span className="badge badge-neutral">{n.category}</span>
                  {!n.read && <span className="badge badge-primary">New</span>}
                  <span className="text-xs text-muted">{n.time}</span>
                </div>
                <div className="font-semibold text-sm">{n.title}</div>
                <p className="text-sm text-secondary mt-sm">{n.message}</p>
              </div>
              <div className="flex gap-sm">
                {!n.read && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => markOneRead(n.id)}>
                    Mark read
                  </button>
                )}
                {n.link && (
                  <Link to={n.link} className="btn btn-primary btn-sm" onClick={() => markOneRead(n.id)}>
                    Open
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
