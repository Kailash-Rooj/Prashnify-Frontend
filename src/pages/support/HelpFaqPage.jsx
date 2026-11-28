import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, LifeBuoy, Search } from 'lucide-react';
import { FAQ_CATEGORIES } from '../../data/mockData';

export default function HelpFaqPage() {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('All');
  const [openKey, setOpenKey] = useState('Getting Started-0');

  const categories = ['All', ...FAQ_CATEGORIES.map((c) => c.category)];

  const filtered = FAQ_CATEGORIES.filter((c) => activeCat === 'All' || c.category === activeCat)
    .map((c) => ({
      ...c,
      items: c.items.filter(
        (item) =>
          item.q.toLowerCase().includes(search.toLowerCase()) ||
          item.a.toLowerCase().includes(search.toLowerCase())
      )
    }))
    .filter((c) => c.items.length > 0);

  return (
    <div className="container" style={{ maxWidth: 940, padding: '44px 20px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Help &amp; Frequently Asked Questions</h1>
          <p className="page-description">Search answers across 6 categories covering Practice Sets, Test Series ranking, Mentorship billing, and account settings.</p>
        </div>
        <Link to="/contact" className="btn btn-primary"><LifeBuoy size={15} /> Contact Support</Link>
      </div>

      <div className="input-with-icon mb-md">
        <Search size={16} />
        <input className="form-input" placeholder="Search questions (e.g. negative marking, 5 students, AIR rank)..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="tabs mb-lg">
        {categories.map((cat) => (
          <button key={cat} type="button" className={`tab-btn ${activeCat === cat ? 'active' : ''}`} onClick={() => setActiveCat(cat)}>
            {cat}
          </button>
        ))}
      </div>

      <div className="flex" style={{ flexDirection: 'column', gap: 22 }}>
        {filtered.map((group) => (
          <div key={group.category} className="card">
            <h2 style={{ fontSize: 17 }} className="mb-md text-primary">{group.category}</h2>
            <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
              {group.items.map((item, idx) => {
                const key = `${group.category}-${idx}`;
                const isOpen = openKey === key;
                return (
                  <div key={key} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                    <button
                      type="button"
                      className="flex-between"
                      style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', padding: 0 }}
                      onClick={() => setOpenKey(isOpen ? null : key)}
                    >
                      <span className="font-semibold text-sm">{item.q}</span>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {isOpen && <p className="text-sm text-secondary mt-sm">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="card mt-lg flex-between flex-wrap gap-md">
        <div>
          <h3 style={{ fontSize: 16 }}>Still need help?</h3>
          <p className="text-sm text-secondary mt-sm">Submit a message and our team will respond directly via Support Tickets.</p>
        </div>
        <Link to="/contact" className="btn btn-primary">Open Contact Form</Link>
      </div>
    </div>
  );
}
