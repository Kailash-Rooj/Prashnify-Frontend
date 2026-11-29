import React from 'react';
import { useApp } from '../../context/AppContext';
import PricingPlansGrid from '../../components/pricing/PricingPlansGrid';

export default function PricingPage() {
  const { plans = [], user = {} } = useApp();

  return (
    <div className="container pricing-page">
      <div className="pricing-heading">
        <span className="badge badge-primary mb-sm">Simple plans · Flexible durations</span>
        <h1 className="pricing-title">Choose your preparation plan</h1>
        <p className="text-secondary">
          Find the right level of practice, test-series access and performance support
          {user.exam ? ` for ${user.exam} ${user.attemptYear || ''}` : ''}.
        </p>
      </div>
      <PricingPlansGrid plans={plans} />
    </div>
  );
}
