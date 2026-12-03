import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../common/ProductCard';
import SectionHeader from '../common/SectionHeader';

export default function FeaturedProducts() {
  const { products } = useStore();
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);

  return (
    <section className="border-y border-ivory-border/70 bg-ivory-dark/45 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Seasonal Studio Edit"
          title="Featured Arrangements"
          subtitle="Our signature chenille stems arranged for warm dining tables, sunlit shelves, and lasting keepsake gifts."
          align="left"
          action={
            <Link to="/shop" className="btn-secondary px-5 py-2.5 text-xs">
              View All Blooms
            </Link>
          }
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
