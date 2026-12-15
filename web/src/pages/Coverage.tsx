import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { Reveal, SectionHeading, btnPrimary } from '../components/ui';

const LANES: [string, number][] = [
  ['Madurai city', 15],
  ['Dindigul', 65],
  ['Virudhunagar', 55],
  ['Sivakasi', 75],
  ['Theni', 80],
  ['Trichy', 130],
  ['Tirunelveli', 150],
  ['Kanyakumari', 245],
  ['Rameswaram', 170],
  ['Coimbatore', 213],
  ['Salem', 160],
  ['Thanjavur', 145],
  ['Chennai', 462],
  ['Bengaluru', 435],
  ['Hosur', 400],
  ['Kochi', 280],
];

export function CoveragePage() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Coverage" title={t('coverage.title')} sub={t('coverage.sub')} />
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal>
          <div className="overflow-hidden rounded-card border border-stone">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-ink-2 text-[11px] uppercase tracking-[0.1em] text-slate">
                <tr>
                  <th className="px-4 py-3 font-medium">{t('coverage.lane')}</th>
                  <th className="px-4 py-3 text-right font-medium">{t('coverage.km')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone">
                {LANES.map(([city, km]) => (
                  <tr key={city}>
                    <td className="px-4 py-2.5 text-bone/90">{city === 'Madurai city' ? t('coverage.local') : city}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate">{km}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-slate">{t('coverage.note')}</p>
        </Reveal>

        <Reveal delay={60}>
          <div className="space-y-4">
            <div className="card p-6">
              <p className="flex items-center gap-2 font-display text-[16px] text-bone">
                <MapPin size={16} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
                {data.profile.city}
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate">
                {pick(data.profile.addressTa, data.profile.addressEn)}
              </p>
              {data.profile.mapUrl ? (
                <a
                  href={data.profile.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-[13px] text-gold-soft hover:text-gold"
                >
                  Google Maps
                </a>
              ) : null}
            </div>
            <div className="card p-6">
              <p className="text-[13.5px] leading-relaxed text-slate">
                {pick(
                  'இங்கே பட்டியலிடாத ஊருக்கும் அழைக்கலாம். தூரம் மற்றும் அனுமதியைப் பொறுத்து விலை சொல்லப்படும்.',
                  'A city that is not listed can still be quoted on the phone. The price depends on distance and permits.',
                )}
              </p>
              <Link to="/quote" className={`${btnPrimary} mt-4 w-full`}>
                {t('home.hero.quote')}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
