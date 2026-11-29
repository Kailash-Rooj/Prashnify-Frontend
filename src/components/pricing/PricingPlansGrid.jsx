import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles, Crown, Zap, BookOpen, GraduationCap } from 'lucide-react';
import { EXAMS_LIST } from '../../data/mockData';

const FREE_PLAN = {
  id: 'free-starter',
  name: 'Free Starter',
  monthsLabel: 'FREE',
  price: 0,
  badge: 'Get started',
  description: 'Explore Prashnify before upgrading.',
  features: [
    'Daily practice quizzes',
    'Selected previous-year questions',
    'Sample topic-wise Practice Sets',
    'Basic progress tracking'
  ]
};

const PLAN_DETAILS = {
  'plan-1m': {
    monthsLabel: '1 MONTH',
    description: 'A focused short-term preparation plan.',
    courseAccess: 'Practice Sets, PYQs and 2 live mocks',
    icon: Zap
  },
  'plan-6m': {
    monthsLabel: '6 MONTHS',
    description: 'A balanced plan for consistent preparation.',
    courseAccess: 'All-India Test Series across all supported exams',
    icon: Crown
  },
  'plan-12m': {
    monthsLabel: '12 MONTHS',
    description: 'Long-term preparation with rank-focused support.',
    courseAccess: 'All-India Test Series across all supported exams',
    icon: GraduationCap
  }
};

export default function PricingPlansGrid({ plans = [], showMentorshipNote = true }) {
  const paidPlans = ['plan-1m', 'plan-6m', 'plan-12m']
    .map((id) => plans.find((plan) => plan.id === id))
    .filter(Boolean);
  const cards = [FREE_PLAN, ...paidPlans];

  return (
    <>
      <div className="pricing-grid">
        {cards.map((plan) => {
          const details = PLAN_DETAILS[plan.id] || {};
          const Icon = details.icon || BookOpen;
          const isPopular = plan.id === 'plan-6m';
          const isFree = plan.id === 'free-starter';
          return (
            <article key={plan.id} className={`pricing-plan-card ${isPopular ? 'is-popular' : ''} ${isFree ? 'is-free' : ''}`}>
              <div className="pricing-month-label">{plan.monthsLabel || details.monthsLabel}</div>
              <div className="pricing-card-heading">
                <div>
                  <div className="pricing-plan-icon"><Icon size={19} /></div>
                  <h2>{plan.name}</h2>
                  <p>{plan.description || details.description}</p>
                </div>
                {plan.badge && <span className={`badge ${isPopular ? 'badge-primary' : 'badge-neutral'}`}>{plan.badge}</span>}
              </div>

              <div className="pricing-price-block">
                <div className="pricing-price">
                  <strong>{isFree ? '₹0' : `₹${Number(plan.price).toLocaleString('en-IN')}`}</strong>
                  {!isFree && plan.originalPrice && <del>₹{Number(plan.originalPrice).toLocaleString('en-IN')}</del>}
                </div>
                <span className="text-xs text-muted">
                  {isFree ? 'No payment required' : `₹${Math.round(plan.price / plan.months).toLocaleString('en-IN')} per month · billed once`}
                </span>
              </div>

              <div className="pricing-includes">
                <h3>What's included</h3>
                {(isFree ? FREE_PLAN.features : (plan.features || [])).map((feature) => (
                  <div className="pricing-feature" key={feature}>
                    <CheckCircle2 size={16} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="pricing-courses">
                <h3><BookOpen size={15} /> Exam courses</h3>
                <div className="pricing-course-chips">
                  {EXAMS_LIST.map((exam) => <span key={exam.id}>{exam.name}</span>)}
                </div>
                <p>Course and test-series access depends on the plan features listed above.</p>
                <p className="pricing-course-access">
                  {isFree ? 'Sample practice and selected PYQs.' : details.courseAccess}
                </p>
              </div>

              <Link
                to={isFree ? '/choose-exam' : `/checkout?plan=${plan.id}`}
                className={`btn ${isPopular ? 'btn-primary' : 'btn-secondary'}`}
                style={{ width: '100%', marginTop: 'auto' }}
              >
                {isFree ? 'Continue Free' : 'Proceed to Checkout'}
              </Link>
            </article>
          );
        })}
      </div>

      {showMentorshipNote && (
        <div className="pricing-note card flex gap-md">
          <div className="stat-icon"><Sparkles size={18} /></div>
          <div>
            <h3>Mentorship is separate</h3>
            <p className="text-sm text-secondary">
              Mentorship is billed separately: ₹299 for a one-hour one-on-one session and
              ₹99 per hour per student for group mentorship. One-on-one payment is due only
              after mentor acceptance.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
