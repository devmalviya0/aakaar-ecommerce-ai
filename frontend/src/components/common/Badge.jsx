export default function Badge({ children, tone = 'sage', className = '' }) {
  const tones = {
    sage: 'bg-sage-light/70 text-forest border-sage/30',
    blush: 'bg-blush-light/80 text-charcoal border-blush/40',
    forest: 'bg-forest text-ivory border-forest',
    ivory: 'bg-ivory/95 text-charcoal border-ivory-border',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] ${tones[tone] || tones.sage} ${className}`}
    >
      {children}
    </span>
  );
}
