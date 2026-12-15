import { useEffect, useRef, type ReactNode } from 'react';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-btn bg-bone px-5 py-3 text-[15px] font-medium text-ink transition-colors duration-200 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-50';

export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-btn border border-stone bg-ink-2 px-5 py-3 text-[15px] font-medium text-bone transition-colors duration-200 hover:border-gold hover:text-gold-soft';

export const btnSmall =
  'inline-flex items-center justify-center gap-1.5 rounded-btn border border-stone bg-ink-2 px-3 py-1.5 text-[13px] font-medium text-bone transition-colors hover:border-gold';

export function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article';
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      element.classList.add('reveal-in');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.classList.add('reveal-in');
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  sub,
  align = 'left',
  as: Heading = 'h2',
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {eyebrow ? (
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{eyebrow}</p>
      ) : null}
      <Heading className="text-3xl leading-[1.15] text-bone sm:text-[2.35rem]">{title}</Heading>
      {sub ? <p className="mt-3 text-[15px] leading-relaxed text-slate">{sub}</p> : null}
    </div>
  );
}

export function Lattice({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full text-gold ${className}`}
      style={{ opacity: 0.045 }}
    >
      <defs>
        <pattern id="lattice" width="64" height="64" patternUnits="userSpaceOnUse">
          <path
            d="M32 0 64 32 32 64 0 32Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path d="M0 0 64 64M64 0 0 64" fill="none" stroke="currentColor" strokeWidth="0.6" />
          <circle cx="32" cy="32" r="2.2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#lattice)" />
    </svg>
  );
}

export function Accordion({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <div className="divide-y divide-stone border-y border-stone">
      {items.map((item) => (
        <details key={item.question} className="group py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[15px] font-medium text-bone">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 font-mono text-gold transition-transform duration-200 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-slate">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function Plate({ plate }: { plate: string }) {
  return (
    <span className="inline-flex items-center rounded-[3px] border border-stone bg-ink px-2 py-0.5 font-mono text-[12px] tracking-[0.08em] text-bone/90">
      {plate}
    </span>
  );
}

export function Field({
  label,
  hint,
  children,
  required,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="label">
        {label}
        {required ? <span className="ml-1 text-gold">*</span> : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-[12px] text-slate">{hint}</span> : null}
    </label>
  );
}
