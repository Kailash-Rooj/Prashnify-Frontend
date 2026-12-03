import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  Database,
  FileCheck2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Moon,
  Newspaper,
  Settings,
  Sun,
  Upload,
  Users,
  X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
  { to: '/admin/questions', label: 'Question Bank', icon: Database },
  { to: '/admin/upload', label: 'Upload Questions', icon: Upload },
  { to: '/admin/practice-sets', label: 'Practice Sets', icon: Layers },
  { to: '/admin/test-series', label: 'Test Series', icon: FileCheck2 },
  { to: '/admin/blogs', label: 'Blogs', icon: Newspaper },
  { to: '/admin/students', label: 'Students & Plans', icon: Users },
  { to: '/admin/mentors', label: 'Mentors', icon: GraduationCap },
  { to: '/admin/payouts', label: 'Payouts & Refunds', icon: CreditCard },
  { to: '/admin/support', label: 'Support Tickets', icon: LifeBuoy },
  { to: '/admin/settings', label: 'Settings & Roles', icon: Settings }
];

export default function AdminLayout({ children }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { supportTickets, pendingMentors, questionReports } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openTickets = supportTickets.filter((t) => t.status !== 'Resolved').length;
  const openReports = questionReports.filter((r) => r.status === 'Open').length;

  const renderLinks = (onClick) => (
    <div className="sidebar-sections">
      <div>
        <div className="sidebar-section-label">Admin Management</div>
        <div className="sidebar-nav-list">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClick}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.to === '/admin/questions' && openReports > 0 && (
                  <span className="sidebar-badge">{openReports}</span>
                )}
                {item.to === '/admin/support' && openTickets > 0 && (
                  <span className="sidebar-badge">{openTickets}</span>
                )}
                {item.to === '/admin/mentors' && pendingMentors.length > 0 && (
                  <span className="sidebar-badge">{pendingMentors.length}</span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
        <div className="sidebar-section-label">Exit Admin</div>
        <div className="sidebar-nav-list">
          <Link to="/dashboard" className="sidebar-link" onClick={onClick}>
            <ArrowLeft size={17} />
            <span>Student App</span>
          </Link>
          <Link to="/mentor/dashboard" className="sidebar-link" onClick={onClick}>
            <GraduationCap size={17} />
            <span>Mentor Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-header">
          <Link to="/admin/dashboard" className="brand-logo">
            <span className="brand-mark" role="img" aria-label="Prashnify logo" />
            <span>Prashnify Admin</span>
          </Link>
        </div>
        {renderLinks()}
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="flex gap-sm" style={{ alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={18} />
            </button>
            <span className="badge badge-primary">Role: Super Admin</span>
          </div>

          <div className="flex gap-sm" style={{ alignItems: 'center' }}>
            <button type="button" className="btn btn-ghost btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
              {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/dashboard" className="btn btn-secondary btn-sm">Student View</Link>
          </div>
        </header>

        <main className="app-content">
          {children || <Outlet />}
        </main>
      </div>

      {drawerOpen && (
        <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="drawer-panel" style={{ maxWidth: 320, padding: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="sidebar-header">
              <span className="brand-logo">
                <span className="brand-mark" role="img" aria-label="Prashnify logo" />
                <span>Admin Menu</span>
              </span>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDrawerOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {renderLinks(() => setDrawerOpen(false))}
          </div>
        </div>
      )}
    </div>
  );
}
