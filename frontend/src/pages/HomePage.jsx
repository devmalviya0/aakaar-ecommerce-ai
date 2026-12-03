import BestSellersSection from '../components/home/BestSellersSection';
import CategoryGrid from '../components/home/CategoryGrid';
import FeaturedProducts from '../components/home/FeaturedProducts';
import HandmadeStory from '../components/home/HandmadeStory';
import HeroSection from '../components/home/HeroSection';
import NewsletterSection from '../components/home/NewsletterSection';
import Testimonials from '../components/home/Testimonials';
import WhyChooseUs from '../components/home/WhyChooseUs';

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <CategoryGrid />
      <FeaturedProducts />
      <BestSellersSection />
      <WhyChooseUs />
      <HandmadeStory />
      <Testimonials />
      <NewsletterSection />
    </div>
  );
}
