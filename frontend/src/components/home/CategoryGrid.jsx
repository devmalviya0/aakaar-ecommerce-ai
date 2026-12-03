import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import SectionHeader from '../common/SectionHeader';

export default function CategoryGrid() {
  const { categories, products } = useStore();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeader
        eyebrow="Curated Collections"
        title="Flower Categories"
        subtitle="Thoughtfully composed silhouettes ranging from single-vessel desk stems to heirloom gift bouquets."
        align="left"
        action={
          <Link to="/categories" className="btn-secondary px-5 py-2.5 text-xs">
            All Categories
          </Link>
        }
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => {
          const liveCount = products.filter((p) => p.category === category.slug).length;
          return (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group overflow-hidden rounded-2xl border border-ivory-border bg-white/70 transition-all duration-300 hover:border-sage hover:shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-ivory-dark">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.05]"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl font-medium text-charcoal group-hover:text-forest">
                    {category.name}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-charcoal-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
                  {category.tagline}
                </p>
                <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.14em] text-sage-dark">
                  {liveCount || category.itemCount} Arrangements
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
