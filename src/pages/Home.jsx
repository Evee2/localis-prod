import Hero from '../components/Hero';
import CategoryGrid from '../components/CategoryGrid';
import FeaturedBusinesses from '../components/FeaturedBusinesses';
import WhyLocalis from '../components/WhyLocalis';
import CTASection from '../components/CTASection';

function Home() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <FeaturedBusinesses />
      <WhyLocalis />
      <CTASection />
    </>
  );
}

export default Home;
