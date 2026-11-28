import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminBlogsPage() {
  const { blogs, setBlogs, logAdminAction } = useApp();
  const [form, setForm] = useState({
    title: '',
    category: 'Exam Strategy',
    author: 'Prashnify Editorial',
    status: 'Published',
    excerpt: '',
    content: ''
  });

  const handlePublish = (e) => {
    e.preventDefault();
    const newPost = {
      id: `blog-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().slice(0, 10),
      readTime: '5 min read',
      ...form
    };
    setBlogs((prev) => [newPost, ...prev]);
    logAdminAction('Content Manager', `Created blog "${newPost.title}" (${newPost.status})`);
    setForm({ title: '', category: 'Exam Strategy', author: 'Prashnify Editorial', status: 'Published', excerpt: '', content: '' });
  };

  const toggleStatus = (id) => {
    setBlogs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: b.status === 'Published' ? 'Scheduled' : 'Published' } : b))
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blogs Management (Admin)</h1>
          <p className="page-description">Write, schedule, and publish articles directly to the student Blogs feed.</p>
        </div>
        <Link to="/blogs" className="btn btn-secondary">View Student Blogs</Link>
      </div>

      <div className="grid-sidebar-split">
        <form onSubmit={handlePublish} className="card flex" style={{ flexDirection: 'column', gap: 14 }}>
          <h2 className="card-title flex gap-sm" style={{ alignItems: 'center' }}><Plus size={17} className="text-primary" /> New Article</h2>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article headline" />
          </div>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option>Exam Strategy</option>
                <option>Test Taking</option>
                <option>Study Notes</option>
                <option>Mentorship</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Published">Publish Now</option>
                <option value="Scheduled">Schedule Draft</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Short Excerpt</label>
            <input className="form-input" required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="1–2 sentence summary" />
          </div>
          <div className="form-group">
            <label className="form-label">Article Content</label>
            <textarea className="form-textarea" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write full study guide..." />
          </div>
          <button type="submit" className="btn btn-primary">Save Article</button>
        </form>

        <div className="card">
          <h2 className="card-title flex gap-sm mb-md" style={{ alignItems: 'center' }}><Newspaper size={17} className="text-primary" /> All Articles ({blogs.length})</h2>
          <div className="flex" style={{ flexDirection: 'column', gap: 10 }}>
            {blogs.map((b) => (
              <div key={b.id} className="card card-compact" style={{ background: 'var(--surface-muted)' }}>
                <div className="flex-between mb-sm">
                  <span className={`badge ${b.status === 'Published' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span>
                  <span className="text-xs text-muted">{b.date}</span>
                </div>
                <div className="font-semibold text-sm">{b.title}</div>
                <div className="flex gap-sm mt-sm">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleStatus(b.id)}>
                    {b.status === 'Published' ? 'Move to Draft' : 'Publish'}
                  </button>
                  <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => setBlogs((prev) => prev.filter((x) => x.id !== b.id))}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
