import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { formatPhone, phoneHref } from '../lib/useBusiness';
import { btnGhost, btnPrimary } from '../components/ui';

export function NotFound() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">404</p>
      <h1 className="mt-3 text-[1.9rem] text-bone">
        {pick('இந்தப் பக்கம் கிடைக்கவில்லை', 'That page is not here')}
      </h1>
      <p className="mt-3 max-w-md text-[14px] leading-relaxed text-slate">
        {pick(
          'இணைப்பு மாறியிருக்கலாம். சரக்கு நகர்த்த வேண்டுமானால் நேரடியாக அழைக்கலாம்.',
          'The link may have moved. If a load needs to move, call us directly.',
        )}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link to="/" className={btnPrimary}>
          {pick('முகப்புக்கு', 'Back home')}
        </Link>
        <a href={phoneHref(data.profile.phone1)} className={btnGhost}>
          <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
          {formatPhone(data.profile.phone1)}
        </a>
      </div>
      <p className="mt-6 text-[12px] text-slate">{t('home.hero.note')}</p>
    </div>
  );
}
