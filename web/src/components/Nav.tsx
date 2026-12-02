import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { formatPhone, phoneHref } from '../lib/useBusiness';
import type { BusinessProfile } from '../lib/types';

const links = [
  { to: '/services', key: 'nav.services' as const },
  { to: '/fleet', key: 'nav.fleet' as const },
  { to: '/coverage', key: 'nav.coverage' as const },
  { to: '/track', key: 'nav.track' as const },
  { to: '/about', key: 'nav.about' as const },
  { to: '/contact', key: 'nav.contact' as const },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Almathina Goods Carriers home">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
        <rect width="64" height="64" rx="10" fill="#08111C" stroke="#C9A227" strokeOpacity="0.35" />
        <path d="M15 46 32 17l17 29" fill="none" stroke="#C9A227" strokeWidth="4" strokeLinejoin="round" />
        <path d="M23 40h18" stroke="#F4F1EA" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {compact ? null : (
        <span className="leading-tight">
          <span className="block font-display text-[15px] font-semibold tracking-tight text-bone">
            அல்மதினா
          </span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-slate">
            Goods Carriers
          </span>
        </span>
      )}
    </Link>
  );
}

export function Nav({ profile }: { profile: BusinessProfile }) {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled ? 'border-bone/10 bg-ink/92 backdrop-blur-md' : 'border-transparent bg-ink'
      }`}
    >
      <div className="border-b border-gold/15 bg-ink-2">
        <p className="container-page flex h-7 items-center justify-center font-mono text-[10px] uppercase tracking-[0.3em] text-gold/90">
          In the name of Allah
        </p>
      </div>

      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-[14px] transition-colors ${isActive ? 'text-gold-soft' : 'text-bone/80 hover:text-bone'}`
              }
            >
              {t(link.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center rounded-btn border border-bone/15 p-0.5 sm:flex" role="group" aria-label="Language">
            {(['ta', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`rounded-[6px] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  lang === code ? 'bg-gold text-ink' : 'text-slate hover:text-bone'
                }`}
              >
                {code === 'ta' ? 'தமிழ்' : 'EN'}
              </button>
            ))}
          </div>

          <a
            href={phoneHref(profile.phone1)}
            className="hidden items-center gap-2 rounded-btn border border-bone/15 px-3 py-2 text-[13px] text-bone transition-colors hover:border-gold/50 sm:flex"
          >
            <Phone size={14} strokeWidth={1.5} aria-hidden="true" />
            <span className="font-mono">{formatPhone(profile.phone1)}</span>
          </a>

          <Link to="/quote" className="rounded-btn bg-gold px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-gold-soft">
            {t('nav.quote')}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="rounded-btn border border-bone/15 p-2 text-bone lg:hidden"
            aria-expanded={open}
            aria-label={open ? t('nav.close') : t('nav.menu')}
          >
            {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-bone/10 bg-ink lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="rounded-btn px-3 py-3 text-[15px] text-bone/90 hover:bg-ink-2"
              >
                {t(link.key)}
              </NavLink>
            ))}
            <div className="mt-3 flex items-center gap-2 border-t border-bone/10 pt-4">
              {(['ta', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`rounded-btn border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider ${
                    lang === code ? 'border-gold bg-gold text-ink' : 'border-bone/20 text-slate'
                  }`}
                >
                  {code === 'ta' ? 'தமிழ்' : 'English'}
                </button>
              ))}
              <a href={phoneHref(profile.phone1)} className="ml-auto font-mono text-[13px] text-gold-soft">
                {formatPhone(profile.phone1)}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
