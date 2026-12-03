import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import SectionHeader from '../components/common/SectionHeader';
import { useStore } from '../context/StoreContext';

export default function ShopAllPage() {
  const { products, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'featured';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState(initialSort);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.categoryLabel.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 animate-fade-up">
      <SectionHeader
        eyebrow="The Collection"
        title="Shop All Handcrafted Blooms"
        subtitle="Filter by silhouette, stem palette, or sort by price. Every piece is made in small studio batches."
        align="left"
      />

      <div className="mb-10 rounded-2xl border border-ivory-border bg-white/75 p-5 shadow-card">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-soft" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bouquets, lamps, vases..."
              aria-label="Search products"
              className="editorial-input pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2 lg:col-span-6">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-ivory text-charcoal-muted hover:border-forest'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  selectedCategory === cat.slug
                    ? 'bg-forest text-ivory'
                    : 'border border-ivory-border bg-ivory text-charcoal-muted hover:border-forest'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full rounded-xl border border-ivory-border bg-ivory px-3 py-2.5 text-xs font-medium text-charcoal focus:border-forest focus:outline-none lg:w-auto"
            >
              <option value="featured">Sort: Featured</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-ivory-border bg-ivory-dark/50 px-6 py-16 text-center">
          <h3 className="font-serif text-3xl font-medium text-charcoal">No matching blooms found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-muted">
            Try clearing your search keywords or switching category filters to see all studio arrangements.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-secondary mt-6 px-5 py-2.5 text-xs"
          >
            <X className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <p className="mb-6 text-xs text-charcoal-muted">
            Showing <strong className="text-charcoal">{filteredProducts.length}</strong> curated arrangements
          </p>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
