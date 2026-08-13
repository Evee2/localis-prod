import { useEffect, useState } from 'react';
import { getBusinesses } from '../services/api';
import BusinessCard from './BusinessCard';
import EmptyState from './EmptyState';
import SectionHeader from './SectionHeader';

function FeaturedBusinesses() {
  const [featuredBusinesses, setFeaturedBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadFeaturedBusinesses() {
      try {
        setIsLoading(true);
        setError('');
        const businessesData = await getBusinesses();

        if (isMounted) {
          setFeaturedBusinesses(
            businessesData.filter((business) => business.featured).slice(0, 3),
          );
        }
      } catch (loadError) {
        if (isMounted) {
          setError('Featured businesses could not be loaded right now.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadFeaturedBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="section-space border-t border-line/70">
      <div className="shell">
        <SectionHeader
          eyebrow="Featured"
          title="Well-presented local businesses worth exploring first"
          description="A small set of standout Peoria listings to show how Localis can balance editorial quality with practical decision-making."
        />

        {isLoading ? (
          <div className="mt-10">
            <EmptyState
              title="Loading featured businesses"
              description="Fetching featured listings for the home page."
            />
          </div>
        ) : error ? (
          <div className="mt-10">
            <EmptyState title="Unable to load featured businesses" description={error} />
          </div>
        ) : featuredBusinesses.length ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {featuredBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              title="No featured businesses yet"
              description="Mark a listing as featured from the admin dashboard to spotlight it here."
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedBusinesses;
