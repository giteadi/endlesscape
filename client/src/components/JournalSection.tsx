import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { BlogPost } from '../types/travel';

interface JournalSectionProps {
  blogs: BlogPost[];
  onSelectBlog: (blog: BlogPost) => void;
  onViewAllBlogs: () => void;
}

export const JournalSection = ({
  blogs,
  onSelectBlog,
  onViewAllBlogs,
}: JournalSectionProps) => {
  const published = blogs.filter((b) => b.status === 'Published');
  if (published.length === 0) return null;

  const displayed = published.slice(0, 3);

  return (
    <section
      id="journal"
      style={{
        backgroundColor: 'var(--color-bg-primary)',
        padding: 'clamp(4rem, 8vw, 6.5rem) clamp(1.25rem, 4vw, 3rem)',
        borderTop: '1px solid var(--color-border-subtle)',
      }}
    >
      <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
            marginBottom: '2.75rem',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--font-heading)',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.18em',
                color: 'var(--color-pink-accent)',
                textTransform: 'uppercase',
                marginBottom: '0.75rem',
              }}
            >
              <BookOpen size={13} /> THE ENDLESSCAPE JOURNAL
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.85rem, 4vw, 2.85rem)',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                lineHeight: 1.08,
                color: 'var(--color-text-primary)',
                margin: 0,
              }}
            >
              DISPATCHES FROM THE RAREFIED WORLD
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: 'clamp(1.05rem, 2vw, 1.3rem)',
                color: 'var(--color-text-secondary)',
                margin: '0.65rem 0 0',
                maxWidth: '620px',
              }}
            >
              Field notes, private access stories, and cultural essays curated by our expedition specialists.
            </p>
          </div>

          <button
            onClick={onViewAllBlogs}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              color: '#ffffff',
              padding: '0.75rem 1.4rem',
              borderRadius: '2px',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.74rem',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            EXPLORE ALL ARTICLES <ArrowRight size={14} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 330px), 1fr))',
            gap: '1.75rem',
          }}
        >
          {displayed.map((post) => (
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
                transition: 'transform 0.3s ease, border-color 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
              }}
            >
              <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
                <img
                  src={post.coverImage}
                  alt={post.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(8,9,11,0.75), transparent 55%)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    backgroundColor: 'rgba(8, 9, 11, 0.82)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    color: '#ffffff',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.62rem',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    padding: '0.32rem 0.65rem',
                    borderRadius: '2px',
                  }}
                >
                  {post.category}
                </span>
              </div>

              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.72rem',
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.06em',
                  }}
                >
                  <span>{post.author}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={11} /> {post.readTime}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.12rem',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    lineHeight: 1.2,
                    color: 'var(--color-text-primary)',
                    margin: 0,
                  }}
                >
                  {post.title}
                </h3>

                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.86rem',
                    lineHeight: 1.65,
                    color: 'var(--color-text-secondary)',
                    margin: 0,
                  }}
                >
                  {post.excerpt}
                </p>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'var(--color-pink-accent)',
                  }}
                >
                  READ DISPATCH <ArrowRight size={13} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
