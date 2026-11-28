import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BellOff,
  Bookmark,
  Clock,
  Database,
  FileWarning,
  History,
  Lock,
  SearchX,
  ShieldAlert,
  Target,
  Users,
  WifiOff
} from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';

const TWELVE_STATES = [
  { id: 1, where: 'Test History (Page 11)', icon: History, title: 'No tests taken yet', desc: 'Start a Custom Test, Practice Set, or Live Mock to see scores and accuracy history here.', action: 'Create Test', to: '/create-test', tone: 'default' },
  { id: 2, where: 'Saved Questions (Page 14)', icon: Bookmark, title: 'No bookmarked questions', desc: 'Save tricky MCQ, MSQ, or NAT questions during practice to build your revision deck.', action: 'Open Practice Sets', to: '/practice-sets', tone: 'default' },
  { id: 3, where: 'Weak Topics (Page 12)', icon: Target, title: 'No weak topics detected', desc: 'Great work! All practiced subtopics are currently above your accuracy threshold.', action: 'Take Full Mock', to: '/test-series', tone: 'default' },
  { id: 4, where: 'Notifications (Page 27)', icon: BellOff, title: 'All caught up', desc: 'You have no unread notifications from mentors, live test windows, or milestones.', action: 'Back to Dashboard', to: '/dashboard', tone: 'default' },
  { id: 5, where: 'PYQs / Blogs / Search', icon: SearchX, title: 'No matching results', desc: 'We could not find items matching your search keywords or selected exam filters.', action: 'Reset Filters', to: '/pyqs', tone: 'default' },
  { id: 6, where: 'Request Status (Page 22)', icon: Clock, title: 'No mentorship requests yet', desc: 'Pick a verified topper, select a day and time, and send a 1-on-1 request (₹0 charged until accepted).', action: 'Browse Mentors', to: '/mentorship', tone: 'default' },
  { id: 7, where: 'Group Mentorship (Pages 20–23)', icon: Users, title: 'Waiting for 5 students to join', desc: 'This group has 3 of 5 required students. You will not be charged unless the batch reaches 5.', action: 'View Group Status', to: '/request-status', tone: 'warning' },
  { id: 8, where: 'Global Network / Exam Sync', icon: WifiOff, title: 'You appear to be offline', desc: 'Check your internet connection. Your local answers remain safely cached until reconnected.', action: 'Retry Connection', to: '/dashboard', tone: 'warning' },
  { id: 9, where: 'Auth / Session Timeout', icon: Lock, title: 'Session expired', desc: 'For your account security, please log in again to resume your study session.', action: 'Go to Login', to: '/login', tone: 'warning' },
  { id: 10, where: 'Admin / Mentor Portal Guard', icon: ShieldAlert, title: 'Access restricted (403)', desc: 'Your account role does not have permission to view this administrative workspace.', action: 'Return to Student App', to: '/dashboard', tone: 'danger' },
  { id: 11, where: 'Exam Screen (Page 10)', icon: AlertTriangle, title: 'Exam submission interrupted', desc: 'We saved your responses locally. Click retry to finalize your score and ranking.', action: 'View Test Series', to: '/test-series', tone: 'danger' },
  { id: 12, where: 'Admin Upload / Bank (Pages 34–35)', icon: Database, title: 'Upload blocked by schema errors', desc: 'One or more rows failed the 18-column Prashnify check. Review highlighted row numbers before publishing.', action: 'Open Upload Tool', to: '/admin/upload', tone: 'danger' }
];

export default function StatesReferencePage() {
  const navigate = useNavigate();

  return (
    <div className="container" style={{ maxWidth: 1200, padding: '44px 20px' }}>
      <div className="page-header">
        <div>
          <span className="badge badge-primary mb-sm">Page 48 · Developer Reference Sheet</span>
          <h1 className="page-title" style={{ marginTop: 8 }}>Empty &amp; Error States (12 Screens)</h1>
          <p className="page-description">Reusable empty, waiting, and error state components showing exact copy, iconography, and where each screen is used across Prashnify.</p>
        </div>
      </div>

      <div className="grid grid-3">
        {TWELVE_STATES.map((st) => (
          <div key={st.id} className="card card-compact flex" style={{ flexDirection: 'column', gap: 10 }}>
            <div className="flex-between">
              <span className="badge badge-neutral">#{st.id}</span>
              <span className="text-xs text-muted">{st.where}</span>
            </div>
            <EmptyState
              icon={st.icon}
              title={st.title}
              description={st.desc}
              actionLabel={st.action}
              onAction={() => navigate(st.to)}
              tone={st.tone}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
