import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Phone } from 'lucide-react';
import { nicheServices } from '@/data/content';
import SEO from '@/components/shared/SEO';
import NotFoundPage from '@/pages/NotFoundPage';
import FinalCTASection from '@/components/sections/home/FinalCTASection';
import Breadcrumbs, { buildBreadcrumbSchema } from '@/components/shared/Breadcrumbs';
import ResultsBarSection from '@/components/sections/case-studies/ResultsBarSection';
import FAQSection from '@/components/shared/FAQSection';
import { buildFaqPageSchema } from '@/data/faq';
import RelatedWork from '@/components/shared/RelatedWork';
import { clipDescription } from '@/lib/seo-text';

// The on-page titles of these services are too long for a search-result title
// (Google truncates after ~60 characters), so they get a shorter <title>.
const SEO_TITLE_OVERRIDES: Record<string, string> = {
  'ai-voice-agents-usa': 'Custom AI Voice Agents for USA Enterprises | Controva LLC',
  'call-center-sip-usa': 'SIP Infrastructure for USA Call Centers | Controva LLC',
  'financial-services-voip-usa': 'Low-Latency VoIP for Financial Services | Controva LLC',
  'healthcare-voip-usa': 'HIPAA-Compliant VoIP for Healthcare | Controva LLC',
  'webrtc-development-usa': 'Custom WebRTC Application Development | Controva LLC',
  'hire-voip-developers': 'Hire VoIP Developers: SIP, FreeSWITCH, Kamailio | Controva',
  'hire-webrtc-developers': 'Hire WebRTC Developers: Development & Consulting | Controva',
};

export default function ServiceNichePage() {
  const { niche } = useParams<{ niche: string }>();
  const service = nicheServices.find((s) => s.slug === niche);

  if (!service) {
    return <NotFoundPage />;
  }

  const breadcrumbItems = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: service.title },
  ];

  const nicheSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        provider: {
          '@type': 'Organization',
          name: 'Controva LLC'
        },
        areaServed: 'US'
      },
      buildBreadcrumbSchema(breadcrumbItems),
      buildFaqPageSchema(service.faqs),
    ],
  };

  return (
    <main>
      <SEO
        title={SEO_TITLE_OVERRIDES[service.slug] ?? `${service.title} | Controva LLC`}
        description={clipDescription(service.description)}
        keywords={service.keywords}
        url={`https://www.controvallc.com/services/${service.slug}`}
        schema={nicheSchema}
      />
      <Breadcrumbs items={breadcrumbItems} className="pt-24" />

      {/* Niche Hero */}
      <section className="relative pt-8 pb-20 overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 pointer-events-none" style={{ background: 'var(--accent-1)' }} />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-10 pointer-events-none" style={{ background: 'var(--accent-2)' }} />
        </div>

        <div className="max-w-[1000px] mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-8 border" style={{ color: 'var(--accent-1)', borderColor: 'var(--accent-1)', backgroundColor: 'rgba(0, 240, 255, 0.05)' }}>
              {service.heroTagline}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 font-display leading-tight" style={{ color: 'var(--text-primary)' }}>
              {service.title}
            </h1>
            <p className="text-xl text-[var(--text-secondary)] mb-10 max-w-3xl mx-auto leading-relaxed">
              {service.description}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/contact"
                className="px-8 py-4 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-105 inline-flex items-center gap-2"
                style={{ background: 'var(--accent-gradient)', boxShadow: '0 4px 20px var(--accent-glow)' }}
              >
                Schedule Technical Audit
                <ArrowRight size={16} />
              </Link>
              <a
                href="tel:+447763090208"
                className="px-8 py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 border inline-flex items-center gap-2"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <Phone size={16} style={{ color: 'var(--accent-1)' }} />
                +44 7763 090208
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8">
            {service.benefits.map((benefit, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 rounded-2xl border"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6" style={{ backgroundColor: 'rgba(0, 240, 255, 0.1)' }}>
                  <Check className="w-6 h-6" style={{ color: 'var(--accent-1)' }} />
                </div>
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{benefit}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {service.details && service.details.length > 0 && (
        <section className="py-24" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="max-w-[860px] mx-auto px-6 space-y-14">
            {service.details.map((d) => (
              <div key={d.heading}>
                <h2 className="text-2xl md:text-3xl font-bold font-display mb-5" style={{ color: 'var(--text-primary)' }}>
                  {d.heading}
                </h2>
                {d.paragraphs?.map((p, i) => (
                  <p key={i} className="mb-5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{p}</p>
                ))}
                {d.bullets && (
                  <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--text-secondary)' }}>
                    {d.bullets.map((b) => (
                      <li key={b} className="leading-relaxed">{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <ResultsBarSection />

      <RelatedWork titles={service.relatedCaseStudies} />

      <FAQSection faqs={service.faqs} />

      <FinalCTASection />
    </main>
  );
}
