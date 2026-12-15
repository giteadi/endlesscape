import { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Clock, Search, BookOpen } from 'lucide-react';
import type { BlogPost } from '../types/travel';

interface BlogsPageProps {
  blogs: BlogPost[];
  onBack: () => void;
  onSelectBlog: (blog: BlogPost) => void;
}

export const BlogsPage = ({ blogs, onBack, onSelectBlog }: BlogsPageProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const published = useMemo(
    () => blogs.filter((b) => b.status === 'Published'),
    [blogs]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(published.map((b) => b.category));
    return ['ALL', ...Array.from(set)];
  }, [published]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return published.filter((b) => {
      const catMatch = selectedCategory === 'ALL' || b.category === selectedCategory;
      const qMatch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [published, selectedCategory, searchQuery]);

  const featured = useMemo(
    () => filtered.find((b) => b.featured) || filtered[0] || null,
    [filtered]
  );

  const remaining = useMemo(
    () => (featured ? filtered.filter((b) => b.id !== featured.id) : filtered),
    [filtered, featured]
  );

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg-primary)',
        paddingTop: '110px',
        paddingBottom: '5rem',
      }}
    >
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 clamp(1.25rem, 4vw, 3rem)' }}>
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            color: '#ffffff',
            padding: '0.5rem 0.95rem',
            borderRadius: '2px',
            fontFamily: 'var(--font-heading)',
            fontSize: '0.72rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            marginBottom: '2rem',
          }}
        >
          <ArrowLeft size={14} /> BACK TO HOME
        </button>

        <div style={{ marginBottom: '2.5rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.74rem',
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: 'var(--color-pink-accent)',
              textTransform: 'uppercase',
              marginBottom: '0.65rem',
            }}
          >
            <BookOpen size={13} /> EDITORIAL JOURNAL
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.1rem, 5vw, 3.6rem)',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              lineHeight: 1.05,
              color: '#ffffff',
              margin: 0,
            }}
          >
            STORIES OF REMARKABLE PLACES
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(1.1rem, 2.2vw, 1.45rem)',
              color: 'var(--color-text-secondary)',
              margin: '0.75rem 0 0',
              maxWidth: '680px',
            }}
          >
            Intimate dispatches, insider itineraries, and reflections on the art of transformative travel.
          </p>
        </div>

        {/* Category Pills & Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2.5rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid var(--color-border-subtle)',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  background:
                    selectedCategory === cat ? 'var(--color-pink-accent)' : 'rgba(255, 255, 255, 0.04)',
                  border:
                    selectedCategory === cat
                      ? '1px solid var(--color-pink-accent)'
                      : '1px solid var(--color-border-subtle)',
                  color: '#ffffff',
                  padding: '0.5rem 0.95rem',
                  borderRadius: '2px',
                  fontFamily: 'var(--font-heading)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: '240px' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '0.8rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search journal..."
              style={{
                width: '100%',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--color-border-subtle)',
                color: '#ffffff',
                padding: '0.55rem 0.85rem 0.55rem 2.2rem',
                borderRadius: '2px',
                fontSize: '0.84rem',
              }}
            />
          </div>
        </div>

        {/* Featured Story */}
        {featured && (
          <article
            onClick={() => onSelectBlog(featured)}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
              backgroundColor: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: '3px',
              overflow: 'hidden',
              cursor: 'pointer',
              marginBottom: '2.5rem',
            }}
          >
            <div style={{ minHeight: '320px', maxHeight: '440px', overflow: 'hidden' }}>
              <img
                src={featured.coverImage}
                alt={featured.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ padding: 'clamp(1.5rem, 4vw, 3rem)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    backgroundColor: 'var(--color-pink-accent)',
                    color: '#ffffff',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    padding: '0.28rem 0.65rem',
                    borderRadius: '2px',
                  }}
                >
                  FEATURED DISPATCH
                </span>
                <span style={{ fontSize: '0.72rem', color: 'var(--color-gold-accent)', letterSpacing: '0.1em' }}>
                  {featured.category}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.4rem, 3vw, 2.1rem)',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  lineHeight: 1.12,
                  color: '#ffffff',
                  margin: 0,
                }}
              >
                {featured.title}
              </h2>

              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '1.15rem',
                  color: 'var(--color-text-secondary)',
                  margin: 0,
                }}
              >
                {featured.subtitle}
              </p>

              <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--color-text-secondary)', margin: 0 }}>
                {featured.excerpt}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  {featured.author} • {featured.readTime}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    color: 'var(--color-pink-accent)',
                  }}
                >
                  READ ARTICLE <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </article>
        )}

        {/* Remaining Articles */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 330px), 1fr))',
            gap: '1.75rem',
          }}
        >
          {remaining.map((post) => (
            <article
              key={post.id}
              onClick={() => onSelectBlog(post)}
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: '3px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
                <img
                  src={post.coverImage}
                  alt={post.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '0.9rem',
                    left: '0.9rem',
                    backgroundColor: 'rgba(8, 9, 11, 0.84)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    color: '#ffffff',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.62rem',
                    letterSpacing: '0.12em',
                    padding: '0.28rem 0.6rem',
                    borderRadius: '2px',
                  }}
                >
                  {post.category}
                </span>
              </div>
              <div style={{ padding: '1.4rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                  <span>{post.author}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={11} /> {post.readTime}
                  </span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.08rem',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    margin: 0,
                    lineHeight: 1.25,
                  }}
                >
                  {post.title}
                </h3>
                <p style={{ fontSize: '0.85rem', lineHeight: 1.65, color: 'var(--color-text-secondary)', margin: 0 }}>
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};
