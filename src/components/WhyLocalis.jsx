import SectionHeader from './SectionHeader';

const benefits = [
  {
    title: 'Curated Local Listings',
    description:
      'Localis favors clarity over clutter, helping residents discover businesses with enough detail to make confident decisions faster.',
  },
  {
    title: 'Simple Contact Access',
    description:
      'Phone numbers, emails, service summaries, and direct links are surfaced cleanly so reaching out feels immediate and low-friction.',
  },
  {
    title: 'Built for Peoria',
    description:
      'The experience is shaped around one city at a time, making Localis feel more trustworthy and useful than a generic directory.',
  },
];

function WhyLocalis() {
  return (
    <section id="about" className="section-space border-t border-line/70">
      <div className="shell">
        <SectionHeader
          eyebrow="Why Localis"
          title="A directory designed to feel selective, calm, and genuinely useful"
          description="Every surface is meant to support trust, cleaner discovery, and stronger visibility for businesses that serve the Peoria community well."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <article key={benefit.title} className="card-surface p-6">
              <p className="text-xs uppercase tracking-[0.22em] text-muted">Benefit</p>
              <h3 className="mt-4 text-2xl text-charcoal">{benefit.title}</h3>
              <p className="mt-4 text-sm leading-7 text-muted">{benefit.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyLocalis;
