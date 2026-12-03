import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import ProductCard from '../common/ProductCard';
import SectionHeader from '../common/SectionHeader';

export default function BestSellersSection() {
  const { products } = useStore();
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeader
        eyebrow="Most Gifted"
        title="Atelier Best Sellers"
        subtitle="Beloved by collectors and gift-givers for their plush texture, harmonious palettes, and sturdy packaging."
        action={
          <Link to="/shop?sort=popular" className="btn-secondary px-5 py-2.5 text-xs">
            Shop Best Sellers
          </Link>
        }
        align="left"
      />

      <div className="grid gap-8 md:grid-cols-3">
        {bestSellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
