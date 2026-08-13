import { Link } from 'react-router-dom';

function Hero({ listingCount }) {
  return (
    <section className="section-space">
      <div className="shell">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div className="max-w-3xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.28em] text-loop">
              Peoria business discovery, refined
            </p>
            <h1 className="text-5xl leading-[1.02] text-ink sm:text-7xl">
              Discover trusted local businesses across Peoria
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-medium leading-8 text-muted">
              Localis helps you find services, shops, and professionals near you
              with clarity and confidence.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/businesses" className="button-primary">
                Browse businesses
              </Link>
              <a href="/#categories" className="button-secondary">
                Explore categories
              </a>
            </div>
          </div>

          <aside className="card-surface relative overflow-hidden border-loop p-6 sm:p-8">
            <div className="absolute inset-0 bg-[linear-gradient(145deg,_rgb(255_255_255_/_0.75),_rgb(var(--color-sand)_/_0.85))]" />
            <div className="absolute right-[-4rem] top-[-2rem] h-40 w-40 rounded-full border-[18px] border-loop/25" />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between rounded-xl border border-loop/40 bg-white/75 p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted">Local focus</p>
                  <p className="mt-2 text-xl font-semibold text-ink">Peoria, Arizona</p>
                </div>
                <div className="rounded-full border border-loop/50 bg-mist px-4 py-2 text-sm font-semibold text-charcoal">
                  {listingCount !== null ? `${listingCount} trusted listings` : 'Trusted local listings'}
                </div>
              </div>

              <div className="rounded-xl border border-loop/35 bg-paper/90 p-5">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-loop">
                  This week on Localis
                </p>
                <div className="mt-4 space-y-4">
                  {[
                    'Browse curated services with cleaner category discovery',
                    'Preview featured businesses before you commit to a call',
                    'Keep contact details and key service offerings in one place',
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 border-b border-line/60 pb-4 last:border-none last:pb-0"
                    >
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-loop" />
                      <p className="text-sm font-medium leading-6 text-muted">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Hero;
