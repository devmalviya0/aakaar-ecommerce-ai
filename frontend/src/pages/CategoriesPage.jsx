import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';

export default function CategoriesPage() {
  const { categories, products } = useStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="Browse By Silhouette"
        title="Botanical Categories"
        subtitle="Explore handmade chenille collections grouped by bloom shape, scale, and vessel pairing."
        align="left"
      />

      <div className="grid gap-8 md:grid-cols-2">
        {categories.map((category) => {
          const liveCount = products.filter((p) => p.category === category.slug).length;
          return (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group grid overflow-hidden rounded-3xl border border-ivory-border bg-white/75 transition hover:border-sage hover:shadow-card sm:grid-cols-12"
            >
              <div className="aspect-square overflow-hidden bg-ivory-dark sm:col-span-5 sm:aspect-auto">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.05]"
                />
              </div>
              <div className="flex flex-col justify-between p-7 sm:col-span-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                    {liveCount || category.itemCount} Arrangements
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-charcoal group-hover:text-forest">
                    {category.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                    {category.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest">
                  Explore Collection
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
