import { useState, useMemo, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  UploadCloud,
  Loader2,
  X,
  Star,
  Eye,
  EyeOff,
  Search,
  BookOpen,
} from 'lucide-react';
import type { BlogPost } from '../types/travel';
import { API_BASE } from '../config/api';
import { uploadMultipleImages } from '../utils/imageOptimizer';
import { useAppDispatch } from '../store/store';
import { fetchBlogs } from '../store/slices/blogsSlice';

interface AdminBlogsManagerProps {
  blogs: BlogPost[];
  onBlogsChange: (updated: BlogPost[]) => void;
  onShowToast: (msg: string) => void;
}

const BLOG_CATEGORIES = [
  'EXPEDITION JOURNAL',
  'CULTURE & GASTRONOMY',
  'POLAR & MARINE',
  'PRIVATE ISLANDS',
  'AFRICA & SAFARI',
  'BESPOKE DISPATCH',
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  seoTitle: '',
  metaDescription: '',
  subtitle: '',
  category: 'EXPEDITION JOURNAL',
  author: 'Chief Concierge',
  readTime: '5 MIN READ',
  coverImage: '',
  imageAlt: '',
  excerpt: '',
  content: '',
  tags: 'Luxury Travel, Bespoke',
  faqs: [] as { question: string; answer: string }[],
  status: 'Published' as 'Published' | 'Draft',
  featured: false,
};

export const AdminBlogsManager = ({
  blogs,
  onBlogsChange,
  onShowToast,
}: AdminBlogsManagerProps) => {
  const dispatch = useAppDispatch();
  const [statusFilter, setStatusFilter] = useState<'all' | 'Published' | 'Draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [blogs, statusFilter, searchQuery]);

  const handleOpenCreate = useCallback(() => {
    setEditingBlog(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((post: BlogPost) => {
    setEditingBlog(post);
    setFormData({
      title: post.title,
      slug: post.slug || '',
      seoTitle: post.seoTitle || '',
      metaDescription: post.metaDescription || '',
      subtitle: post.subtitle,
      category: post.category,
      author: post.author,
      readTime: post.readTime,
      coverImage: post.coverImage,
      imageAlt: post.imageAlt || '',
      excerpt: post.excerpt,
      content: post.content,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : '',
      faqs: Array.isArray(post.faqs) ? post.faqs : [],
      status: post.status,
      featured: post.featured,
    });
    setFormError(null);
    setIsModalOpen(true);
  }, []);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingCover(true);
    setFormError(null);
    try {
      const urls = await uploadMultipleImages(Array.from(files));
      if (urls.length > 0) {
        setFormData((prev) => ({ ...prev, coverImage: urls[0] }));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Cover upload failed');
    } finally {
      setIsUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError('Article title is required.');
      return;
    }
    if (!formData.content.trim()) {
      setFormError('Article content is required.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    const payload = {
      ...formData,
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingBlog) {
        const res = await fetch(`${API_BASE}/blogs/${editingBlog.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update article');
        const updated: BlogPost = await res.json();
        const nextList = blogs.map((b) => {
          if (b.id === updated.id) return updated;
          return updated.featured ? { ...b, featured: false } : b;
        });
        onBlogsChange(nextList);
        dispatch(fetchBlogs());
        onShowToast(`Article "${updated.title}" updated.`);
      } else {
        const res = await fetch(`${API_BASE}/blogs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to publish article');
        const created: BlogPost = await res.json();
        const nextList = [
          created,
          ...blogs.map((b) => (created.featured ? { ...b, featured: false } : b)),
        ];
        onBlogsChange(nextList);
        dispatch(fetchBlogs());
        onShowToast(`Article "${created.title}" created.`);
      }
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error saving blog post');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (post: BlogPost) => {
    const nextStatus = post.status === 'Published' ? 'Draft' : 'Published';
    try {
      const res = await fetch(`${API_BASE}/blogs/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      const updated: BlogPost = await res.json();
      onBlogsChange(blogs.map((b) => (b.id === updated.id ? updated : b)));
      dispatch(fetchBlogs());
      onShowToast(`Article marked as ${nextStatus}.`);
    } catch {
      onShowToast('Failed to update article status.');
    }
  };

  const handleToggleFeatured = async (post: BlogPost) => {
    const nextFeatured = !post.featured;
    try {
      const res = await fetch(`${API_BASE}/blogs/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: nextFeatured }),
      });
      if (!res.ok) return;
      const updated: BlogPost = await res.json();
      onBlogsChange(
        blogs.map((b) => {
          if (b.id === updated.id) return updated;
          return nextFeatured ? { ...b, featured: false } : b;
        })
      );
      dispatch(fetchBlogs());
      onShowToast(nextFeatured ? 'Set as Featured Editorial.' : 'Removed Featured badge.');
    } catch {
      onShowToast('Failed to update featured flag.');
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    try {
      const res = await fetch(`${API_BASE}/blogs/${post.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) return;
      onBlogsChange(blogs.filter((b) => b.id !== post.id));
      dispatch(fetchBlogs());
      onShowToast(`Deleted "${post.title}".`);
    } catch {
      onShowToast('Failed to delete article.');
    }
  };

  return (
    <div>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {(['all', 'Published', 'Draft'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                background:
                  statusFilter === status ? 'var(--color-pink-accent)' : 'rgba(255, 255, 255, 0.05)',
                border:
                  statusFilter === status
                    ? '1px solid var(--color-pink-accent)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '0.45rem 0.9rem',
                borderRadius: '2px',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {status === 'all' ? `All (${blogs.length})` : status}
            </button>
          ))}

          <div style={{ position: 'relative', minWidth: '220px' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'rgba(255, 255, 255, 0.45)',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              style={{
                width: '100%',
                backgroundColor: '#12141a',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                padding: '0.48rem 0.75rem 0.48rem 2.1rem',
                borderRadius: '2px',
                fontSize: '0.8rem',
              }}
            />
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="btn-primary-pink"
          style={{ padding: '0.6rem 1.2rem', fontSize: '0.75rem' }}
        >
          <Plus size={14} /> Write New Article
        </button>
      </div>

      {/* Articles Grid */}
      {filteredBlogs.length === 0 ? (
        <div
          style={{
            backgroundColor: '#12141a',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '4px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: 'rgba(255, 255, 255, 0.6)',
          }}
        >
          <BookOpen size={28} style={{ marginBottom: '0.75rem', opacity: 0.6 }} />
          <p style={{ margin: 0, fontSize: '0.9rem' }}>
            No journal articles match your filter. Click “Write New Article” to publish one.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
            gap: '1.25rem',
          }}
        >
          {filteredBlogs.map((post) => (
            <div
              key={post.id}
              style={{
                backgroundColor: '#12141a',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '4px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', height: '175px', overflow: 'hidden' }}>
                <img
                  src={post.coverImage}
                  alt={post.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(8,9,11,0.85), transparent 60%)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '0.75rem',
                    left: '0.75rem',
                    right: '0.75rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span
                    style={{
                      backgroundColor: 'rgba(8, 9, 11, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      padding: '0.25rem 0.55rem',
                      borderRadius: '2px',
                    }}
                  >
                    {post.category}
                  </span>

                  <span
                    style={{
                      backgroundColor:
                        post.status === 'Published'
                          ? 'rgba(16, 185, 129, 0.2)'
                          : 'rgba(245, 158, 11, 0.2)',
                      border:
                        post.status === 'Published'
                          ? '1px solid rgba(16, 185, 129, 0.45)'
                          : '1px solid rgba(245, 158, 11, 0.45)',
                      color: post.status === 'Published' ? '#34d399' : '#fbbf24',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      padding: '0.22rem 0.55rem',
                      borderRadius: '2px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {post.status}
                  </span>
                </div>
              </div>

              <div style={{ padding: '1.15rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                  <span>{post.author}</span>
                  <span>{post.readTime}</span>
                </div>

                <h4
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.02rem',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    margin: 0,
                    color: '#ffffff',
                    lineHeight: 1.25,
                  }}
                >
                  {post.title}
                </h4>

                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'rgba(255, 255, 255, 0.65)',
                    margin: 0,
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {post.excerpt}
                </p>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      onClick={() => handleToggleStatus(post)}
                      title={post.status === 'Published' ? 'Move to Draft' : 'Publish Live'}
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        color: '#ffffff',
                        padding: '0.38rem 0.6rem',
                        borderRadius: '2px',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      {post.status === 'Published' ? <EyeOff size={12} /> : <Eye size={12} />}
                      {post.status === 'Published' ? 'Unpublish' : 'Publish'}
                    </button>

                    <button
                      onClick={() => handleToggleFeatured(post)}
                      title="Toggle Featured Editorial"
                      style={{
                        backgroundColor: post.featured
                          ? 'rgba(197, 160, 89, 0.2)'
                          : 'rgba(255, 255, 255, 0.05)',
                        border: post.featured
                          ? '1px solid #c5a059'
                          : '1px solid rgba(255, 255, 255, 0.14)',
                        color: post.featured ? '#c5a059' : 'rgba(255, 255, 255, 0.7)',
                        padding: '0.38rem 0.55rem',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      <Star size={12} fill={post.featured ? '#c5a059' : 'none'} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      onClick={() => handleOpenEdit(post)}
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        color: '#ffffff',
                        padding: '0.38rem 0.7rem',
                        borderRadius: '2px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Edit3 size={12} /> Edit
                    </button>

                    <button
                      onClick={() => handleDelete(post)}
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#ef4444',
                        padding: '0.38rem 0.6rem',
                        borderRadius: '2px',
                        cursor: 'pointer',
                      }}
                      title="Delete Article"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            zIndex: 310,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(0.5rem, 3vw, 1.5rem)',
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#12141a',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '4px',
              width: '100%',
              maxWidth: '760px',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: 'clamp(1.2rem, 3.5vw, 2.25rem)',
              color: '#ffffff',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>
                {editingBlog ? 'Edit Editorial Article' : 'Publish New Editorial Article'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.6)',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '3px',
                  fontSize: '0.8rem',
                  marginBottom: '1rem',
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Article Headline *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. THE SILENCE OF THE SAHARA: INSIDE OUR PRIVATE ASTRONOMER CAMP"
                  required
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0c10',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '3px',
                    fontSize: '0.88rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Editorial Subtitle
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="A refined one-line deck for the story..."
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0c10',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '3px',
                    fontSize: '0.85rem',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Author
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Published' | 'Draft' })}
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  >
                    <option value="Published">Published (Live)</option>
                    <option value="Draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              {/* Cover Image Upload + URL */}
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Cover Image (Upload or Paste URL)
                </label>
                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    style={{
                      flex: 1,
                      minWidth: '220px',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      padding: '0.58rem 0.9rem',
                      borderRadius: '3px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    {isUploadingCover ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                    {isUploadingCover ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    URL Slug (e.g. dubai-visa-for-indians)
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })}
                    placeholder="auto-generated-from-title"
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Image Alt Text (SEO)
                  </label>
                  <input
                    type="text"
                    value={formData.imageAlt}
                    onChange={(e) => setFormData({ ...formData, imageAlt: e.target.value })}
                    placeholder="Descriptive alt text for cover image"
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    SEO Title (Browser & Google Title)
                  </label>
                  <input
                    type="text"
                    value={formData.seoTitle}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="Optional custom SEO <title>..."
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Meta Description (150-160 chars)
                  </label>
                  <input
                    type="text"
                    value={formData.metaDescription}
                    onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    placeholder="Concise summary for Google search snippet..."
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>
              </div>

              {/* FAQs Builder */}
              <div style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px', padding: '0.85rem', backgroundColor: '#0b0c10' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>
                    FAQs (JSON-LD FAQPage Schema)
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, faqs: [...formData.faqs, { question: '', answer: '' }] })}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      padding: '0.3rem 0.65rem',
                      borderRadius: '2px',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                    }}
                  >
                    + Add FAQ
                  </button>
                </div>
                {formData.faqs.map((faq, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...formData.faqs];
                        next[idx] = { ...next[idx], question: e.target.value };
                        setFormData({ ...formData, faqs: next });
                      }}
                      placeholder="Question"
                      style={{ backgroundColor: '#12141a', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '0.45rem 0.6rem', borderRadius: '2px', fontSize: '0.78rem' }}
                    />
                    <input
                      type="text"
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...formData.faqs];
                        next[idx] = { ...next[idx], answer: e.target.value };
                        setFormData({ ...formData, faqs: next });
                      }}
                      placeholder="Answer"
                      style={{ backgroundColor: '#12141a', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '0.45rem 0.6rem', borderRadius: '2px', fontSize: '0.78rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, faqs: formData.faqs.filter((_, i) => i !== idx) })}
                      style={{ background: 'rgba(239,68,68,0.15)', border: 'none', color: '#ef4444', padding: '0.45rem 0.55rem', borderRadius: '2px', cursor: 'pointer' }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Short Excerpt
                </label>
                <textarea
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Brief 1-2 sentence teaser displayed on blog cards..."
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0c10',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '3px',
                    fontSize: '0.84rem',
                    resize: 'vertical',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Full Article Content * (Use blank lines between paragraphs and ## for section headings)
                </label>
                <textarea
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder={`Write your luxury travel story here...\n\n## Section Heading\n\nDetailed editorial paragraph...`}
                  required
                  style={{
                    width: '100%',
                    backgroundColor: '#0b0c10',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff',
                    padding: '0.75rem',
                    borderRadius: '3px',
                    fontSize: '0.85rem',
                    lineHeight: 1.6,
                    resize: 'vertical',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', alignItems: 'center' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="Morocco, Sahara, Stargazing"
                    style={{
                      width: '100%',
                      backgroundColor: '#0b0c10',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#fff',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '3px',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.82rem', marginTop: '1.1rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  />
                  Featured Story
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#fff',
                    padding: '0.65rem 1.2rem',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary-pink"
                  style={{ padding: '0.65rem 1.5rem', fontSize: '0.8rem' }}
                >
                  {isSaving ? 'Saving...' : editingBlog ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
