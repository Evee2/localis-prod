import { useEffect, useState } from 'react';
import Hero from '../components/Hero';
import CategoryGrid from '../components/CategoryGrid';
import FeaturedBusinesses from '../components/FeaturedBusinesses';
import WhyLocalis from '../components/WhyLocalis';
import CTASection from '../components/CTASection';
import { getBusinesses } from '../services/api';

function Home() {
  const [listingCount, setListingCount] = useState(null);

  useEffect(() => {
    let isMounted = true;

    getBusinesses()
      .then((businesses) => {
        if (isMounted) setListingCount(businesses.length);
      })
      .catch(() => {
        // Hero falls back to generic copy if the count can't be loaded.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <Hero listingCount={listingCount} />
      <CategoryGrid />
      <FeaturedBusinesses />
      <WhyLocalis />
      <CTASection />
    </>
  );
}

export default Home;
