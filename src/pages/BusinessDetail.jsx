import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBusinessById } from '../services/api';
import { safeExternalUrl } from '../utils/safeUrl';
import EmptyState from '../components/EmptyState';

function BusinessDetail() {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadBusiness() {
      try {
        setIsLoading(true);
        setError('');
        const businessData = await getBusinessById(id);

        if (isMounted) {
          setBusiness(businessData);
        }
      } catch (loadError) {
        if (isMounted) {
          setError('The listing could not be loaded right now.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBusiness();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState
            title="Loading business"
            description="Fetching the latest listing details."
          />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState title="Unable to load business" description={error} />
        </div>
      </section>
    );
  }

  if (!business) {
    return (
      <section className="section-space">
        <div className="shell">
          <EmptyState
            title="Business not found"
            description="The listing you tried to open is unavailable right now. Browse the full directory to continue exploring businesses in Peoria."
            action={
              <Link to="/businesses" className="button-primary">
                Back to listings
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section className="section-space">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <img
              src={business.imageUrl}
              alt={`${business.name} business profile`}
              className="card-surface h-[320px] w-full object-cover sm:h-[420px]"
            />
            <div className="card-surface p-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-charcoal">
                  {business.category}
                </span>
                <span className="text-xs uppercase tracking-[0.2em] text-muted">
                  {business.city}
                </span>
              </div>
              <h1 className="mt-4 text-4xl text-charcoal sm:text-5xl">{business.name}</h1>
              <p className="mt-5 text-base leading-8 text-muted">{business.description}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={`tel:${business.phone}`} className="button-primary">
                  Call Now
                </a>
                {safeExternalUrl(business.socialLink) ? (
                  <a
                    href={safeExternalUrl(business.socialLink)}
                    target="_blank"
                    rel="noreferrer"
                    className="button-secondary"
                  >
                    Visit Page
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card-surface p-6">
              <h2 className="text-2xl text-charcoal">Business Details</h2>
              <dl className="mt-6 space-y-5">
                <div>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">Address</dt>
                  <dd className="mt-2 text-sm leading-6 text-charcoal">{business.address}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">Phone</dt>
                  <dd className="mt-2 text-sm leading-6 text-charcoal">{business.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">Email</dt>
                  <dd className="mt-2 text-sm leading-6 text-charcoal">{business.email}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">Social Link</dt>
                  <dd className="mt-2 text-sm leading-6 text-charcoal">
                    {safeExternalUrl(business.socialLink) ? (
                      <a
                        href={safeExternalUrl(business.socialLink)}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-muted"
                      >
                        {business.socialLink}
                      </a>
                    ) : (
                      <span className="text-muted">Not provided</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="card-surface p-6">
              <h2 className="text-2xl text-charcoal">Services</h2>
              <ul className="mt-5 space-y-3">
                {business.services.map((service) => (
                  <li
                    key={service}
                    className="rounded-xl border border-line bg-white/70 px-4 py-3 text-sm text-charcoal"
                  >
                    {service}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BusinessDetail;
