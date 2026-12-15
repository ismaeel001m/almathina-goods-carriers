import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { formatPhone, phoneHref, whatsappHref } from '../lib/useBusiness';
import { Reveal, SectionHeading, btnPrimary } from '../components/ui';

export function ContactPage() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const profile = data.profile;

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Contact" title={t('contact.title')} sub={t('contact.sub')} />
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {[profile.phone1, profile.phone2].map((phone, index) => (
          <Reveal key={phone} delay={index * 50}>
            <div className="card p-6">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">
                {t('common.phone')} {index + 1}
              </p>
              <a href={phoneHref(phone)} className="mt-2 block font-display text-[22px] text-bone hover:text-gold-soft">
                {formatPhone(phone)}
              </a>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={phoneHref(phone)} className="inline-flex items-center gap-1.5 rounded-btn border border-stone px-3 py-1.5 text-[12.5px] text-bone hover:border-gold/60">
                  <Phone size={13} strokeWidth={1.6} aria-hidden="true" /> {t('common.call')}
                </a>
                <a
                  href={whatsappHref(phone, 'Enquiry from the Almathina website')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-btn border border-stone px-3 py-1.5 text-[12.5px] text-bone hover:border-gold/60"
                >
                  <MessageCircle size={13} strokeWidth={1.6} aria-hidden="true" /> {t('common.whatsapp')}
                </a>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Reveal>
          <div className="card p-6">
            <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">
              <MapPin size={13} strokeWidth={1.5} aria-hidden="true" /> {t('common.address')}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-bone/90">
              {pick(profile.addressTa, profile.addressEn)}
            </p>
            {profile.mapUrl ? (
              <a href={profile.mapUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[13px] text-gold-soft hover:text-gold">
                Google Maps
              </a>
            ) : null}
            <p className="mt-4 border-t border-stone pt-3 text-[12.5px] text-slate">
              {pick(profile.hoursTa, profile.hoursEn)}
            </p>
          </div>
        </Reveal>
        <Reveal delay={60}>
          <div className="card p-6">
            <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">
              <Mail size={13} strokeWidth={1.5} aria-hidden="true" /> {t('common.email')}
            </p>
            <a href={`mailto:${profile.email}`} className="mt-2 block break-all text-[14px] text-bone/90 hover:text-gold-soft">
              {profile.email}
            </a>
            <Link to="/quote" className={`${btnPrimary} mt-5 w-full`}>
              {t('home.hero.quote')}
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
