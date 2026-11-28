import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, LifeBuoy } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container" style={{ maxWidth: 560, padding: '80px 20px', textAlign: 'center' }}>
      <div className="card" style={{ padding: 40 }}>
        <div className="empty-state-icon" style={{ margin: '0 auto 16px' }}>
          <Compass size={28} />
        </div>
        <span className="badge badge-primary">Error 404</span>
        <h1 style={{ fontSize: 30, marginTop: 12 }}>Page not found</h1>
        <p className="text-sm text-secondary mt-sm mb-lg">
          The page you are looking for doesn't exist or may have moved. Jump back to your Dashboard or browse Help &amp; FAQ.
        </p>
        <div className="flex-center flex-wrap gap-sm">
          <Link to="/dashboard" className="btn btn-primary"><Home size={15} /> Go to Dashboard</Link>
          <Link to="/" className="btn btn-secondary">Landing Page</Link>
          <Link to="/help" className="btn btn-ghost"><LifeBuoy size={15} /> Help &amp; FAQ</Link>
        </div>
      </div>
    </div>
  );
}
