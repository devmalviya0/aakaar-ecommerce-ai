import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/currency';

export default function HeroSection() {
  const { products } = useStore();
  const orderedSlides = products.slice(0, 5);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || orderedSlides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % orderedSlides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPaused, orderedSlides.length]);

  const activeProduct = orderedSlides[activeIndex] || orderedSlides[0];
  const nextIndex = (activeIndex + 1) % orderedSlides.length;
  const nextProduct = orderedSlides[nextIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + orderedSlides.length) % orderedSlides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % orderedSlides.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-ivory-border/70 bg-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
        <div className="space-y-7 lg:col-span-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-sage/40 bg-sage-light/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
            <Sparkles className="h-3.5 w-3.5 text-forest" />
            Handmade Chenille Botanicals
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.06] tracking-tight text-charcoal sm:text-5xl lg:text-6xl">
            Everlasting blooms,{' '}
            <span className="italic text-forest">sculpted by hand</span> to stay.
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-charcoal-muted sm:text-lg">
            Crafted petal by petal from velvety pipe cleaners and soft botanical wire. Zero water, zero pollen, and timeless warmth for quiet interiors and thoughtful gifting.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link to="/shop" className="btn-primary">
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/about" className="btn-secondary">
              Explore Our Craft
            </Link>
          </div>

          <div className="grid max-w-md grid-cols-3 gap-6 border-t border-ivory-border pt-6">
            <div>
              <p className="font-serif text-2xl font-semibold text-forest">3–5 hrs</p>
              <p className="mt-0.5 text-xs text-charcoal-muted">Handwork per bouquet</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-forest">100%</p>
              <p className="mt-0.5 text-xs text-charcoal-muted">Pollen & pet safe</p>
            </div>
            <div>
              <p className="font-serif text-2xl font-semibold text-forest">Years</p>
              <p className="mt-0.5 text-xs text-charcoal-muted">Of effortless color</p>
            </div>
          </div>
        </div>

        {/* Right Column: Creative Floating Multi-Product Slideshow */}
        <div
          className="relative pb-4 sm:pb-8 lg:col-span-6"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Main Crossfading Frame */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-ivory-border bg-ivory-dark shadow-soft">
            {orderedSlides.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <img
                  key={item.id}
                  src={item.image}
                  alt={item.name}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-editorial ${
                    isActive ? 'opacity-100 scale-100' : 'pointer-events-none opacity-0 scale-105'
                  }`}
                />
              );
            })}

            {/* Subtle top-left prev / next slide controls */}
            <div className="absolute left-4 top-4 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous arrangement"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory-border/80 bg-ivory/85 text-charcoal backdrop-blur-sm transition hover:bg-white hover:text-forest"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next arrangement"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory-border/80 bg-ivory/85 text-charcoal backdrop-blur-sm transition hover:bg-white hover:text-forest"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Floating "Up Next" Mini Polaroid Card (Top-Right) */}
          {nextProduct && (
            <button
              type="button"
              onClick={() => setActiveIndex(nextIndex)}
              aria-label={`Preview next bloom: ${nextProduct.name}`}
              className="hidden sm:flex items-center gap-3 rounded-2xl border border-ivory-border bg-ivory/95 p-2.5 pr-4 text-left shadow-soft backdrop-blur-md transition hover:border-sage sm:absolute sm:-right-3 sm:top-5 z-20 animate-float-slow"
            >
              <img
                src={nextProduct.image}
                alt={nextProduct.name}
                className="h-12 w-12 rounded-xl border border-ivory-border object-cover"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                  Up Next
                </p>
                <p className="max-w-[8.5rem] truncate font-serif text-sm font-medium text-charcoal">
                  {nextProduct.name}
                </p>
              </div>
            </button>
          )}

          {/* Floating Multi-Photo Thumbnail Strip (Bottom-Right) */}
          <div className="mt-3 flex items-center justify-center gap-2 rounded-full border border-ivory-border bg-ivory/95 px-2.5 py-2 shadow-card backdrop-blur-md sm:absolute sm:bottom-2 sm:right-4 sm:mt-0 sm:animate-float-reverse z-20">
            {orderedSlides.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${item.name}`}
                  className={`relative h-10 w-10 overflow-hidden rounded-full border-2 transition-all duration-300 ${
                    isActive
                      ? 'scale-110 border-forest ring-2 ring-blush/70'
                      : 'border-ivory-border opacity-75 hover:scale-105 hover:opacity-100'
                  }`}
                >
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>

          {/* Dynamic Floating Atelier Card (Bottom-Left) */}
          {activeProduct && (
            <div className="mt-3 rounded-2xl border border-ivory-border bg-ivory/95 p-4 shadow-card backdrop-blur-md sm:absolute sm:-bottom-2 sm:left-5 sm:mt-0 sm:w-[17.5rem] sm:animate-float-slow z-20">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                  {activeProduct.badge || activeProduct.categoryLabel}
                </p>
                <span className="shrink-0 text-xs font-semibold text-forest">
                  {formatINR(activeProduct.price)}
                </span>
              </div>
              <p className="mt-1 truncate font-serif text-lg font-medium text-charcoal">
                {activeProduct.name}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-charcoal-muted">
                <span className="truncate">{activeProduct.variants[0]?.label}</span>
                <Link
                  to={`/product/${activeProduct.slug}`}
                  className="shrink-0 font-semibold text-forest underline decoration-blush underline-offset-4 hover:text-forest-dark"
                >
                  View Piece →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
