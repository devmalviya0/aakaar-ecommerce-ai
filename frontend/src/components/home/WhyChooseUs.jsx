import { Feather, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Never Wilts or Fades',
    description:
      'Every bouquet retains its sculpted silhouette and velvety warmth for years—no watering, trimming, or rush.',
  },
  {
    icon: Leaf,
    title: 'Zero Pollen & Pet Friendly',
    description:
      'Thoughtfully crafted without fragrances, pollen, or toxic botanicals, making every arrangement safe for bedrooms and pets.',
  },
  {
    icon: Feather,
    title: 'Plush Velvet Chenille',
    description:
      'We source dense 8mm pastel-dyed chenille stems that catch daylight softly instead of looking plastic or artificial.',
  },
  {
    icon: HeartHandshake,
    title: 'Slow Small-Batch Craft',
    description:
      'Each stem is twisted, layered, and finished by hand in small batches, wrapped in plastic-free linen and kraft paper.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="border-y border-ivory-border/70 bg-ivory-dark/50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="The Aakaar Difference"
          title="Why Everlasting Chenille Blooms"
          subtitle="Designed with the restraint of a modern floral boutique and the longevity of tactile sculpture."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-ivory-border bg-ivory p-6 transition-shadow hover:shadow-card"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-light/60 text-forest">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium text-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
