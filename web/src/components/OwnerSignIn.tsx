import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { useI18n } from '../i18n';
import { OWNER_EMAIL, supabase, supabaseConfigured } from '../lib/supabase';
import { Field, btnGhost, btnPrimary } from './ui';

type Step = 'email' | 'code';

export function OwnerSignIn({ onSignedIn, adapter }: { onSignedIn: () => void; adapter: string }) {
  const { t } = useI18n();
  const [step, setStep] = useState<Step>('email');

  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const explain = (message: string): string => {
    const lower = message.toLowerCase();
    if (lower.includes('rate limit') || lower.includes('too many') || lower.includes('security purposes')) {
      return t('admin.signInTooMany');
    }
    if (lower.includes('expired') || lower.includes('invalid') || lower.includes('token')) {
      return t('admin.signInBadCode');
    }
    if (lower.includes('signups not allowed') || lower.includes('user not found')) {
      return t('admin.signInNoAccount');
    }
    return message;
  };

  const sendCode = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const { error: sendError } = await supabase().auth.signInWithOtp({
        email: OWNER_EMAIL,
        options: { shouldCreateUser: false },
      });
      if (sendError) {
        setError(explain(sendError.message));
        return;
      }
      setStep('code');
      setCooldown(45);
      setNotice(t('admin.signInSent'));
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    setError(null);
    setBusy(true);
    try {
      const { data, error: verifyError } = await supabase().auth.verifyOtp({
        email: OWNER_EMAIL,
        token: code.trim(),
        type: 'email',
      });
      if (verifyError) {
        setError(explain(verifyError.message));
        return;
      }
      if ((data.user?.email ?? '').toLowerCase() !== OWNER_EMAIL) {
        await supabase().auth.signOut();
        setStep('email');
        setCode('');
        setError(t('admin.signInWrongEmail'));
        return;
      }
      onSignedIn();
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  if (!supabaseConfigured) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-xl rounded-card border border-gold/25 bg-ink-2 p-7">
          <Lock size={20} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
          <h1 className="mt-4 text-[20px] text-bone">{t('admin.setupTitle')}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('admin.setupNote')}</p>

          <ol className="mt-5 space-y-3 text-[13px] leading-relaxed text-bone/85">
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">1</span> Create a Supabase project, then in
              Authentication → Providers keep <span className="font-mono">Email</span> on and use the{' '}
              <span className="font-mono">Magic Link</span> template. The email carries a six digit code.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">2</span> Authentication → Users → Add user,{' '}
              <span className="font-mono">{OWNER_EMAIL}</span>. Then confirm the address once.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">3</span> Run{' '}
              <span className="font-mono">0001</span>, <span className="font-mono">0002</span> and{' '}
              <span className="font-mono">0003</span> from <span className="font-mono">server/migrations</span>, then the
              profile insert printed at the end of <span className="font-mono">0003_seed.sql</span> with{' '}
              <span className="font-mono">role = &apos;owner&apos;</span>.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">4</span> Vercel environment variables:{' '}
              <span className="font-mono">VITE_SUPABASE_URL</span>, <span className="font-mono">VITE_SUPABASE_ANON_KEY</span>{' '}
              (the public anon key, never the service role key), <span className="font-mono">VITE_OWNER_EMAIL</span>, and{' '}
              <span className="font-mono">VITE_API_URL</span> if the API is on another origin. Redeploy, because Vite
              bakes these at build time.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">5</span> Render environment variables:{' '}
              <span className="font-mono">SUPABASE_URL</span>,{' '}
              <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span>, <span className="font-mono">OWNER_EMAIL</span>,{' '}
              <span className="font-mono">CORS_ORIGIN</span> with the real site origin, and{' '}
              <span className="font-mono">NODE_ENV=production</span>.
            </li>
          </ol>

          <p className="mt-5 font-mono text-[11px] text-slate">adapter: {adapter}</p>
          <Link to="/" className={`${btnGhost} mt-4`}>
            {t('admin.backHome')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-20">
      <div className="mx-auto max-w-md rounded-card border border-bone/15 bg-ink-2 p-7">
        <Lock size={20} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
        <h1 className="mt-4 text-[20px] text-bone">{t('admin.signInTitle')}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('admin.signInNote')}</p>

        {step === 'email' ? (
          <div className="mt-6">
            <div className="rounded-btn border border-bone/15 bg-ink px-4 py-3">
              <p className="label">{t('admin.signInEmailLabel')}</p>
              <p className="mt-1 break-all font-mono text-[13px] text-bone" dir="ltr">
                {OWNER_EMAIL}
              </p>
            </div>
            <button type="button" disabled={busy} onClick={() => void sendCode()} className={`${btnPrimary} mt-4 w-full justify-center`}>
              <Mail size={15} strokeWidth={1.7} aria-hidden="true" />
              {busy ? t('admin.signInSending') : t('admin.signInSend')}
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <p className="text-[12.5px] leading-relaxed text-slate">
              {t('admin.signInSentTo')} <span className="font-mono text-bone/85">{OWNER_EMAIL}</span>
            </p>
            <Field label={t('admin.signInCodeLabel')}>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 10))}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && code.length >= 6) void verify();
                }}
                className="field text-center font-mono text-[20px] tracking-[0.4em]"
                dir="ltr"
                placeholder="00000000"
              />
            </Field>
            <button
              type="button"
              disabled={busy || code.length < 6}
              onClick={() => void verify()}
              className={`${btnPrimary} mt-4 w-full justify-center`}
            >
              <KeyRound size={15} strokeWidth={1.7} aria-hidden="true" />
              {busy ? t('admin.signInChecking') : t('admin.signInVerify')}
            </button>
            <button
              type="button"
              disabled={busy || cooldown > 0}
              onClick={() => void sendCode()}
              className={`${btnGhost} mt-2 w-full justify-center`}
            >
              {cooldown > 0 ? `${t('admin.signInResend')} ${cooldown}s` : t('admin.signInResend')}
            </button>
          </div>
        )}

        {notice ? (
          <p className="mt-4 rounded-btn border border-signal-green/40 bg-signal-green/10 p-3 text-[12.5px] text-bone/90">
            {notice}
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[12.5px] text-bone/90">
            {error}
          </p>
        ) : null}

        <p className="mt-5 text-[11.5px] leading-relaxed text-slate">{t('admin.signInOnlyOwner')}</p>
        <p className="mt-2 font-mono text-[11px] text-slate">adapter: {adapter}</p>
        <Link to="/" className={`${btnGhost} mt-4`}>
          {t('admin.backHome')}
        </Link>
      </div>
    </div>
  );
}
