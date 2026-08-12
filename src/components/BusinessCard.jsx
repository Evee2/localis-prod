import { Link } from 'react-router-dom';

function BusinessCard({ business }) {
  return (
    <article className="card-surface overflow-hidden transition hover:-translate-y-0.5 hover:border-loop hover:shadow-soft">
      <img
        src={business.imageUrl}
        alt={`${business.name} storefront or representative service`}
        className="h-52 w-full object-cover"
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
