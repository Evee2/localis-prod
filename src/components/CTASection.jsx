import { Link } from 'react-router-dom';

function CTASection() {
  return (
    <section className="section-space border-t border-line/70">
      <div className="shell">
        <div className="card-surface relative overflow-hidden border-loop bg-[linear-gradient(180deg,_rgb(var(--color-charcoal))_0%,_rgb(var(--color-ink))_100%)] p-8 text-paper sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-loop/40" />
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-stone">
                Grow Local Visibility
              </p>
              <h2 className="mt-4 text-4xl leading-tight sm:text-6xl">
                Know a great local business?
              </h2>
              <p className="mt-4 max-w-xl text-base font-medium leading-7 text-stone">
                Explore the growing directory of trusted services in Peoria
                through Localis.
              </p>
            </div>
            <Link
              to="/businesses"
              className="inline-flex items-center justify-center rounded-xl border border-loop/50 bg-paper px-6 py-3 text-sm font-semibold text-charcoal transition hover:bg-sand focus:outline-none focus:ring-2 focus:ring-loop focus:ring-offset-2 focus:ring-offset-charcoal"
            >
              Browse the directory
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
