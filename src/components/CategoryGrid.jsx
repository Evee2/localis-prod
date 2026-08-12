import { Link } from 'react-router-dom';
import { categories } from '../data/businesses';
import SectionHeader from './SectionHeader';

function CategoryGrid() {
  return (
    <section id="categories" className="section-space border-t border-line/70">
      <div className="shell">
        <SectionHeader
          eyebrow="Categories"
          title="Explore the services Peoria residents search for most"
          description="A focused starting point for everyday needs, growth-stage businesses, and trusted specialists across the city."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/businesses?category=${encodeURIComponent(category)}`}
              className="group card-surface p-5 transition hover:-translate-y-0.5 hover:border-loop hover:shadow-soft"
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-loop">Category</p>
              <h3 className="mt-3 text-2xl text-ink">{category}</h3>
              <p className="mt-3 text-sm font-medium leading-6 text-muted">
                Browse nearby providers, compare business profiles, and move from
                search to contact with less friction.
              </p>
              <span className="mt-6 inline-flex text-sm font-semibold text-ink">
                View listings
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoryGrid;
