import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, User, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useBlog } from '@/context/BlogContext';
import BlogDiscussionSection from '@/components/sections/blog/BlogDiscussionSection';
import NotFoundPage from '@/pages/NotFoundPage';
import SEO from '@/components/shared/SEO';
import Breadcrumbs, { buildBreadcrumbSchema } from '@/components/shared/Breadcrumbs';
import { relatedServicesFor, relatedPostsFor } from '@/data/blog-links';

/** "Nov 08, 2026" -> "2026-11-08" (UTC, so the day never shifts with the viewer's timezone). */
function isoDate(display: string): string {
  const d = new Date(`${display} UTC`);
  return Number.isNaN(d.getTime()) ? display : d.toISOString().slice(0, 10);
}

export default function BlogSlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const { posts, loading } = useBlog();
  
  if (loading) {
    return <div className="min-h-screen pt-32 pb-24 flex items-center justify-center">Loading article...</div>;
  }

  const post = posts.find(p => p.slug === slug);

  if (!post) {
    return <NotFoundPage />;
  }

  const relatedServices = relatedServicesFor(post);
  const relatedPosts = relatedPostsFor(post, posts);

  const breadcrumbItems = [
    { label: 'Home', path: '/' },
    { label: 'Blog', path: '/blog' },
    { label: post.title },
  ];

  const byFounder = post.author === 'Muhammad Aafaq';
  const shareUrl = encodeURIComponent(`https://www.controvallc.com/blog/${post.slug}`);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://www.controvallc.com/blog/${post.slug}`
        },
        headline: post.title,
        description: post.seoDescription ?? post.excerpt,
        image: post.image ? [post.image] : [],
        // Google requires ISO 8601; post.date is a display string like "Nov 08, 2026".
        // dateModified only moves when a post is substantively revised (post.updated).
        datePublished: isoDate(post.date),
        dateModified: isoDate(post.updated ?? post.date),
        author: {
          '@type': /team|llc|controva/i.test(post.author) ? 'Organization' : 'Person',
          name: post.author,
          url: 'https://www.controvallc.com/about',
          ...(byFounder ? { jobTitle: 'Founder & Lead Engineer' } : {}),
        },
        publisher: {
          '@type': 'Organization',
          name: 'Controva LLC',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.controvallc.com/favicon.svg'
          }
        },
        keywords: post.category
      },
      buildBreadcrumbSchema(breadcrumbItems),
    ],
  };

  return (
    <article className="pt-32 pb-24 min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SEO
        title={post.seoTitle ?? `${post.title} | Controva Blog`}
        description={post.seoDescription ?? post.excerpt}
        image={post.image || undefined}
        type="article"
        url={`https://www.controvallc.com/blog/${post.slug}`}
        schema={articleSchema}
      />
      <Breadcrumbs items={breadcrumbItems} className="mb-6" />
      {/* ── Hero Header ── */}
      <div className="max-w-[1280px] mx-auto px-6 mb-12">
        <Link 
          to="/blog" 
          className="inline-flex items-center gap-2 text-sm font-semibold mb-8 transition-colors hover:opacity-80"
          style={{ color: 'var(--accent-1)' }}
        >
          <ArrowLeft size={16} /> Back to Insights
        </Link>
        
        <div className="mb-6">
          <span 
            className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent-1)' }}
          >
            {post.category}
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display leading-[1.1] tracking-tight mb-8" style={{ color: 'var(--text-primary)' }}>
          {post.title}
        </h1>
        
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
          <div className="flex items-center gap-2">
            <User size={16} />
            {post.author}
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} />
            <time dateTime={isoDate(post.date)}>{post.date}</time>
            {post.updated && post.updated !== post.date && (
              <span>
                · Updated <time dateTime={isoDate(post.updated)}>{post.updated}</time>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-current opacity-40"></span>
            {post.readTime}
          </div>
        </div>
      </div>

      {/* ── Featured Image ── */}
      {post.image && (
        <div className="max-w-[1280px] mx-auto px-6 mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-[400px] md:h-[500px] rounded-[24px] overflow-hidden"
            style={{ border: '1px solid var(--border-subtle)' }}
          >
            <img 
              src={post.image} 
              alt={post.title} 
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      )}

      {/* ── Main Content & Sidebar ── */}
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Left Column: Markdown */}
          <div className="w-full lg:w-[70%]">
            <div 
              className="prose prose-lg dark:prose-invert max-w-none"
              style={{ color: 'var(--text-secondary)' }}
            >
              {post.content ? (
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h2: ({node, ...props}) => <h2 className="text-2xl md:text-3xl font-bold mt-12 mb-6 font-display" style={{ color: 'var(--text-primary)' }} {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-xl md:text-2xl font-bold mt-8 mb-4 font-display" style={{ color: 'var(--text-primary)' }} {...props} />,
                    p: ({node, ...props}) => <p className="mb-6 leading-relaxed" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-6 space-y-2" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-6 space-y-2" {...props} />,
                    li: ({node, ...props}) => <li className="leading-relaxed" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 pl-5 my-6 italic" style={{ borderColor: 'var(--accent-1)' }} {...props} />,
                    pre: ({node, ...props}) => (
                      <pre
                        className="mb-6 p-5 rounded-xl overflow-x-auto text-sm leading-relaxed"
                        style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                        {...props}
                      />
                    ),
                    // Fenced blocks arrive with a language class or a trailing newline; everything else is inline code.
                    code: ({node, className, children, ...props}) =>
                      /language-/.test(className ?? '') || String(children).includes('\n') ? (
                        <code className={className} {...props}>{children}</code>
                      ) : (
                        <code className="px-1.5 py-0.5 rounded text-[0.9em]" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} {...props}>{children}</code>
                      ),
                    table: ({node, ...props}) => (
                      <div className="mb-8 overflow-x-auto rounded-xl" style={{ border: '1px solid var(--border-subtle)' }}>
                        <table className="w-full text-left text-sm border-collapse" {...props} />
                      </div>
                    ),
                    th: ({node, ...props}) => <th className="px-4 py-3 font-semibold align-top" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} {...props} />,
                    td: ({node, ...props}) => <td className="px-4 py-3 align-top border-t" style={{ borderColor: 'var(--border-subtle)' }} {...props} />,
                    strong: ({node, ...props}) => <strong className="font-semibold" style={{ color: 'var(--text-primary)' }} {...props} />,
                    a: ({node, href, children, ...props}) =>
                      href && href.startsWith('/') ? (
                        <Link to={href} className="underline hover:no-underline" style={{ color: 'var(--accent-1)' }}>{children}</Link>
                      ) : (
                        <a href={href} className="underline hover:no-underline" style={{ color: 'var(--accent-1)' }} {...props}>{children}</a>
                      )
                  }}
                >
                  {post.content}
                </ReactMarkdown>
              ) : (
                <p className="italic opacity-60">Content coming soon...</p>
              )}
            </div>
            
            {/* ── Related services & articles (internal linking) ── */}
            {relatedServices.length > 0 && (
              <section className="mt-16" aria-labelledby="related-services-heading">
                <h2 id="related-services-heading" className="text-2xl font-bold font-display mb-6" style={{ color: 'var(--text-primary)' }}>
                  Related Services
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedServices.map((svc) => (
                    <Link
                      key={svc.slug}
                      to={svc.path}
                      className="block p-6 rounded-2xl transition-transform hover:-translate-y-1"
                      style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
                    >
                      <h3 className="font-bold font-display text-lg mb-2" style={{ color: 'var(--text-primary)' }}>{svc.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{svc.blurb}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {relatedPosts.length > 0 && (
              <section className="mt-12" aria-labelledby="related-articles-heading">
                <h2 id="related-articles-heading" className="text-2xl font-bold font-display mb-6" style={{ color: 'var(--text-primary)' }}>
                  Keep Reading
                </h2>
                <ul className="space-y-3 list-none p-0">
                  {relatedPosts.map((rp) => (
                    <li key={rp.slug}>
                      <Link to={`/blog/${rp.slug}`} className="underline hover:no-underline font-medium" style={{ color: 'var(--accent-1)' }}>
                        {rp.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ── Discussion Section ── */}
            <div className="mt-20 border-t pt-12 empty:hidden" style={{ borderColor: 'var(--border-subtle)' }}>
              <BlogDiscussionSection />
            </div>
          </div>

          {/* Right Column: Sticky Sidebar */}
          <div className="w-full lg:w-[30%]">
            <div className="sticky top-32 space-y-8">
              {/* Author Card */}
              <div
                className="p-8 rounded-[24px]"
                style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center gap-4 mb-6">
                  {byFounder ? (
                    <img src="/images/aafaq-author.jpg" alt="Muhammad Aafaq" width={56} height={56} loading="lazy" className="w-14 h-14 rounded-full object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl" style={{ backgroundColor: 'var(--accent-subtle)', color: 'var(--accent-1)' }}>
                      C
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold font-display text-lg" style={{ color: 'var(--text-primary)' }}>{byFounder ? 'Muhammad Aafaq' : 'Controva LLC'}</h4>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{byFounder ? 'Founder & Lead Engineer, Controva LLC' : post.author}</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-secondary)' }}>
                  {byFounder
                    ? 'Muhammad Aafaq works on real-time voice systems: Asterisk, FreeSWITCH, Kamailio with RTPEngine, WebRTC and voice AI agents.'
                    : 'Controva LLC builds VoIP and voice AI systems.'}
                </p>
                {byFounder && (
                  <Link to="/about" className="block mb-4 text-sm font-semibold underline hover:no-underline" style={{ color: 'var(--accent-1)' }}>
                    About the author and team
                  </Link>
                )}
                <Link
                  to="/contact"
                  className="block w-full py-3 px-4 rounded-xl text-center text-sm font-bold transition-transform hover:scale-105"
                  style={{ backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)' }}
                >
                  Work with us
                </Link>
              </div>

              {/* Share Card */}
              <div 
                className="p-8 rounded-[24px]"
                style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }}
              >
                <h4 className="font-bold font-display text-lg mb-4" style={{ color: 'var(--text-primary)' }}>Share this article</h4>
                <div className="flex items-center gap-3">
                  <a href={`https://twitter.com/intent/tweet?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 rounded-lg font-medium text-sm transition-colors hover:opacity-80 text-center" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Twitter</a>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 rounded-lg font-medium text-sm transition-colors hover:opacity-80 text-center" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>LinkedIn</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
