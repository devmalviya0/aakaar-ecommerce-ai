export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  action = null,
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={`mb-10 flex flex-col gap-3 ${
        isCentered
          ? 'mx-auto max-w-2xl items-center text-center'
          : 'items-start justify-between sm:flex-row sm:items-end'
      }`}
    >
      <div className={isCentered ? 'space-y-2.5' : 'max-w-xl space-y-2'}>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-3xl font-medium tracking-tight text-charcoal sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm leading-relaxed text-charcoal-muted sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
