import type { ServiceDetail } from '@/data/content';

interface InfoSectionsProps {
  heading?: string;
  intro?: string;
  sections: ServiceDetail[];
}

/**
 * Plain, readable text sections (heading + paragraphs + bullets) used to give
 * thin pages real, crawlable content. Styled with the site theme variables.
 */
export default function InfoSections({ heading, intro, sections }: InfoSectionsProps) {
  return (
    <section className="py-20" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="max-w-[860px] mx-auto px-6">
        {heading && (
          <h2
            className="text-3xl md:text-4xl font-bold font-display mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            {heading}
          </h2>
        )}
        {intro && (
          <p className="text-base md:text-lg leading-relaxed mb-10" style={{ color: 'var(--text-secondary)' }}>
            {intro}
          </p>
        )}
        <div className="space-y-10">
          {sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                {section.heading}
              </h3>
              {section.paragraphs?.map((p) => (
                <p key={p.slice(0, 40)} className="text-base leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--text-secondary)' }}>
                  {section.bullets.map((b) => (
                    <li key={b.slice(0, 40)} className="text-base leading-relaxed">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
