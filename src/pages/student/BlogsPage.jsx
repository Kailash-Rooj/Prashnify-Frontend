import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Mail, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/common/Modal';

export default function BlogsPage() {
  const { blogs } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const published = blogs.filter((b) => b.status === 'Published');
  const categories = ['All', ...new Set(published.map((b) => b.category))];

  const filtered = published.filter((b) => {
    const catOk = category === 'All' || b.category === category;
    const searchOk =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.excerpt.toLowerCase().includes(search.toLowerCase());
    return catOk && searchOk;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Prashnify Blogs &amp; Study Guides</h1>
          <p className="page-description">Exam strategies, high-yield topic notes, and paper-solving playbooks authored by top rankers.</p>
        </div>
      </div>

      <div className="flex-between flex-wrap gap-md mb-lg">
        <div className="input-with-icon" style={{ minWidth: 260, flex: 1, maxWidth: 400 }}>
          <Search size={16} />
          <input className="form-input" placeholder="Search articles..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          {categories.map((c) => (
            <button key={c} type="button" className={`tab-btn ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-3 mb-lg">
        {filtered.map((article) => (
          <div key={article.id} className="card flex" style={{ flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div className="flex-between mb-sm">
                <span className="badge badge-primary">{article.category}</span>
                <span className="text-xs text-muted">{article.readTime}</span>
              </div>
              <h2 style={{ fontSize: 18 }}>{article.title}</h2>
              <p className="text-sm text-secondary mt-sm">{article.excerpt}</p>
            </div>
            <div className="flex-between" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div className="text-xs text-muted">
                <div>{article.author}</div>
                <div>{article.date}</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveArticle(article)}>
                <BookOpen size={14} /> Read
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Newsletter Signup */}
      <div className="card flex-between flex-wrap gap-md" style={{ borderColor: 'var(--primary-border)', background: 'var(--primary-soft)' }}>
        <div>
          <h3 style={{ fontSize: 18 }}>Weekly Exam Strategy Newsletter</h3>
          <p className="text-sm text-secondary mt-sm">Get curated PYQ analyses, mock dates, and revision checklists every Sunday.</p>
        </div>
        {subscribed ? (
          <span className="badge badge-success" style={{ padding: '10px 14px' }}><CheckCircle2 size={15} /> Subscribed!</span>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail.includes('@')) setSubscribed(true);
            }}
            className="flex gap-sm flex-wrap"
          >
            <input
              type="email"
              className="form-input"
              style={{ width: 250 }}
              placeholder="Enter your email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary"><Mail size={15} /> Subscribe</button>
          </form>
        )}
      </div>

      <Modal
        isOpen={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title}
        subtitle={activeArticle ? `${activeArticle.author} · ${activeArticle.date} · ${activeArticle.readTime}` : ''}
        footer={<button type="button" className="btn btn-primary" onClick={() => setActiveArticle(null)}>Close</button>}
      >
        <p className="text-sm text-secondary" style={{ lineHeight: 1.75 }}>{activeArticle?.content}</p>
      </Modal>
    </div>
  );
}
