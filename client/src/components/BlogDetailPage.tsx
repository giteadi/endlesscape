import { ArrowLeft, Clock, Calendar, User, Sparkles } from 'lucide-react';
import type { BlogPost } from '../types/travel';

interface BlogDetailPageProps {
  blog: BlogPost;
  relatedBlogs: BlogPost[];
  onBackToBlogs: () => void;
  onSelectBlog: (blog: BlogPost) => void;
  onEnquire: (subject: string) => void;
}

export const BlogDetailPage = ({
  blog,
  relatedBlogs,
  onBackToBlogs,
  onSelectBlog,
  onEnquire,
}: BlogDetailPageProps) => {
  const blocks = blog.content.split(/\n\s*\n/).filter(Boolean);
  const formattedDate = new Date(blog.publishedAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const others = relatedBlogs
    .filter((b) => b.id !== blog.id && b.status === 'Published')
    .slice(0, 2);

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg-primary)',
        paddingTop: '95px',
        paddingBottom: '5rem',
      }}
    >
      {/* Hero Cover */}
      <div style={{ position: 'relative', height: 'clamp(320px, 52vh, 520px)', overflow: 'hidden' }}>
        <img
          src={blog.coverImage}
          alt={blog.imageAlt || blog.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, #08090b 5%, rgba(8,9,11,0.55) 55%, rgba(8,9,11,0.35) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(1.5rem, 4vw, 3rem)',
            left: 0,
            right: 0,
            maxWidth: '920px',
            margin: '0 auto',
            padding: '0 clamp(1.25rem, 4vw, 2.5rem)',
          }}
        >
          <button
            onClick={onBackToBlogs}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'rgba(8, 9, 11, 0.72)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              padding: '0.45rem 0.85rem',
              borderRadius: '2px',
              fontFamily: 'var(--font-heading)',
              fontSize: '0.7rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              marginBottom: '1.25rem',
            }}
          >
            <ArrowLeft size={13} /> ALL JOURNAL ARTICLES
          </button>

          <div style={{ marginBottom: '0.65rem' }}>
            <span
              style={{
                backgroundColor: 'var(--color-pink-accent)',
                color: '#ffffff',
                fontFamily: 'var(--font-heading)',
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                padding: '0.28rem 0.65rem',
                borderRadius: '2px',
              }}
            >
              {blog.category}
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.7rem, 4.5vw, 3rem)',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              lineHeight: 1.08,
              color: '#ffffff',
              margin: 0,
            }}
          >
            {blog.title}
          </h1>
        </div>
      </div>

      {/* Article Body */}
      <article
        style={{
          maxWidth: '820px',
          margin: '0 auto',
          padding: '2.5rem clamp(1.25rem, 4vw, 2.5rem)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem',
            paddingBottom: '1.5rem',
            marginBottom: '2rem',
            borderBottom: '1px solid var(--color-border-subtle)',
            fontSize: '0.78rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <User size={13} /> {blog.author}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Calendar size={13} /> {formattedDate}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={13} /> {blog.readTime}
          </span>
        </div>

        {blog.subtitle && (
          <p
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)',
              lineHeight: 1.45,
              color: '#ffffff',
              margin: '0 0 2rem',
            }}
          >
            {blog.subtitle}
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          {blocks.map((block, idx) => {
            if (block.startsWith('## ')) {
              return (
                <h2
                  key={idx}
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'clamp(1.2rem, 2.5vw, 1.55rem)',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    margin: '1.25rem 0 0.25rem',
                  }}
                >
                  {block.replace(/^##\s+/, '')}
                </h2>
              );
            }
            return (
              <p
                key={idx}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '1.02rem',
                  lineHeight: 1.8,
                  color: 'var(--color-text-secondary)',
                  margin: 0,
                }}
              >
                {block}
              </p>
            );
          })}
        </div>

        {/* Tags */}
        {blog.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '2.5rem' }}>
            {blog.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--color-border-subtle)',
                  color: 'var(--color-text-secondary)',
                  fontSize: '0.72rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '2px',
                  letterSpacing: '0.06em',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Frequently Asked Questions */}
        {Array.isArray(blog.faqs) && blog.faqs.length > 0 && (
          <section style={{ marginTop: '3rem', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '2.25rem' }}>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.15rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#ffffff',
                marginBottom: '1.25rem',
              }}
            >
              FREQUENTLY ASKED QUESTIONS
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {blog.faqs.filter((f) => f.question && f.answer).map((faq, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    border: '1px solid var(--color-border-subtle)',
                    borderRadius: '3px',
                    padding: '1.15rem 1.25rem',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '0.96rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      margin: '0 0 0.45rem',
                    }}
                  >
                    {faq.question}
                  </h3>
                  <p style={{ fontSize: '0.88rem', lineHeight: 1.65, color: 'var(--color-text-secondary)', margin: 0 }}>
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Editorial Concierge CTA */}
        <div
          style={{
            marginTop: '3.25rem',
            backgroundColor: 'var(--color-teal-editorial)',
            padding: 'clamp(1.5rem, 4vw, 2.5rem)',
            borderRadius: '3px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontFamily: 'var(--font-heading)',
                fontSize: '0.68rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'rgba(255, 255, 255, 0.85)',
              }}
            >
              <Sparkles size={12} /> INSPIRED BY THIS DISPATCH?
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: 'clamp(1.3rem, 2.8vw, 1.8rem)',
                color: '#ffffff',
                margin: '0.35rem 0 0',
              }}
            >
              Let our specialists tailor this journey around you.
            </h3>
          </div>

          <button
            onClick={() => onEnquire(blog.title)}
            className="btn-primary-pink"
            style={{ padding: '0.8rem 1.5rem', fontSize: '0.76rem' }}
          >
            ENQUIRE NOW
          </button>
        </div>

        {/* Related Dispatches */}
        {others.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.1rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#ffffff',
                marginBottom: '1.5rem',
              }}
            >
              MORE FROM THE JOURNAL
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: '1.25rem',
              }}
            >
              {others.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectBlog(item);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    border: '1px solid var(--color-border-subtle)',
                    borderRadius: '3px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.64rem', color: 'var(--color-pink-accent)', letterSpacing: '0.12em' }}>
                      {item.category}
                    </span>
                    <h4
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '0.95rem',
                        color: '#ffffff',
                        margin: '0.35rem 0 0',
                        lineHeight: 1.25,
                      }}
                    >
                      {item.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </main>
  );
};
