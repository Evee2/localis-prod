import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBusinesses } from '../services/api';
import { filterBusinesses } from '../utils/filterBusinesses';
import SectionHeader from '../components/SectionHeader';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import BusinessCard from '../components/BusinessCard';
import EmptyState from '../components/EmptyState';

function Listings() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All Categories';
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState('All Cities');
  const [businesses, setBusinesses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadBusinesses() {
      try {
        setIsLoading(true);
        setError('');
        const businessesData = await getBusinesses();

        if (isMounted) {
          setBusinesses(businessesData);
        }
      } catch (loadError) {
        if (isMounted) {
          setError('Listings could not be loaded right now.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBusinesses();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter options are derived from whatever is actually in the directory,
  // so a category or city never appears "hidden" just because it wasn't on
  // a hardcoded list from an earlier version of the data.
  const availableCategories = useMemo(
    () =>
      [...new Set(businesses.map((business) => business.category).filter(Boolean))].sort(),
    [businesses],
  );

  const availableCities = useMemo(
    () => [...new Set(businesses.map((business) => business.city).filter(Boolean))].sort(),
    [businesses],
  );

  const filteredBusinesses = useMemo(
    () => filterBusinesses(businesses, { searchTerm, category, city }),
    [businesses, searchTerm, category, city],
  );

  return (
    <section className="section-space">
      <div className="shell">
        <SectionHeader
          eyebrow="Directory"
          title="Browse businesses across Peoria"
          description="Search by name, narrow by category, and compare listings in a layout built to feel clear on both mobile and desktop."
        />

        <div className="card-surface mt-10 p-5 sm:p-6">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <FilterBar
              category={category}
              city={city}
              categories={availableCategories}
              cities={availableCities}
              onCategoryChange={setCategory}
              onCityChange={setCity}
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-muted">
            Showing {filteredBusinesses.length} business
            {filteredBusinesses.length === 1 ? '' : 'es'}
          </p>
        </div>

        {isLoading ? (
          <div className="mt-8">
            <EmptyState
              title="Loading listings"
              description="Fetching the latest business records for the directory."
            />
          </div>
        ) : error ? (
          <div className="mt-8">
            <EmptyState title="Unable to load listings" description={error} />
          </div>
        ) : filteredBusinesses.length ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No listings match your filters"
              description="Try broadening your search or switching categories. Localis is structured to scale, so more Peoria businesses can be added here over time."
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default Listings;
