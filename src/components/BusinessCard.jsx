import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 208"%3E%3Crect width="400" height="208" fill="%23e8eee2"/%3E%3Ctext x="50%25" y="50%25" font-family="sans-serif" font-size="15" fill="%2377857077" text-anchor="middle" dominant-baseline="middle"%3EPhoto coming soon%3C/text%3E%3C/svg%3E';

function BusinessCard({ business }) {
  return (
    <article className="card-surface overflow-hidden transition hover:-translate-y-0.5 hover:border-loop hover:shadow-soft">
      <img
        src={business.imageUrl || FALLBACK_IMAGE}
        alt={`${business.name} storefront or representative service`}
        className="h-52 w-full bg-mist object-cover"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-charcoal">
            {business.category}
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">{business.city}</span>
        </div>
        <h3 className="mt-4 text-2xl text-ink">{business.name}</h3>
        <p className="mt-3 text-sm font-medium leading-6 text-muted">{business.description}</p>
        <Link to={`/business/${business.id}`} className="button-secondary mt-6 w-full">
          View details
        </Link>
      </div>
    </article>
  );
}

export default BusinessCard;
