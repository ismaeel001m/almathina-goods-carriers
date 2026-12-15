import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { useI18n } from '../i18n';
import {
  OWNER_EMAIL,
  setOwnerCodeToken,
  signInWithGoogle,
  supabase,
  supabaseConfigured,
} from '../lib/supabase';
import { api, ApiError } from '../lib/api';
import { Field, btnGhost, btnPrimary } from './ui';

type Step = 'email' | 'code';

/** Google's four colour G, drawn inline so no image request is needed. */
function GoogleMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.7 2.5 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.3 17.6 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.5 3-2.2 5.5-4.7 7.2l7.5 5.8c4.4-4.1 7-10.1 7-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.8-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.3 0 11.6-2.1 15.5-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8 2.3-6.4 0-11.7-3.8-13.6-9.1l-7.8 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

export function OwnerSignIn({
  onSignedIn,
  adapter,
  codeLogin,
}: {
  onSignedIn: () => void;
  adapter: string;
  codeLogin?: boolean;
}) {
  const { t } = useI18n();
  const [step, setStep] = useState<Step>('email');
  const [accessCode, setAccessCode] = useState('');

  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [googleBusy, setGoogleBusy] = useState(false);

  const signedIn = useRef(false);
  const onSignedInRef = useRef(onSignedIn);
  onSignedInRef.current = onSignedIn;
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  // A Google sign in returns to this page with a session in the URL. Accept the
  // owner address once; sign any other address straight back out. Supabase calls
  // are deferred out of the auth callback so its lock is not held here.
  useEffect(() => {
    if (!supabaseConfigured) return;
    let cancelled = false;

    const accept = (email: string | undefined) => {
      if (cancelled || signedIn.current) return;
      const address = (email ?? '').trim().toLowerCase();
      if (!address) return;
      if (address === OWNER_EMAIL) {
        signedIn.current = true;
        onSignedInRef.current();
        return;
      }
      void supabase().auth.signOut();
      setError(tRef.current('admin.signInWrongEmail'));
    };

    const check = (email: string | undefined) => {
      window.setTimeout(() => accept(email), 0);
    };

    void supabase()
      .auth.getSession()
      .then(({ data }) => check(data.session?.user.email));

    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') check(session?.user.email);
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  const signInWithAccessCode = async () => {
    setError(null);
    setNotice(null);
    if (!accessCode.trim()) return;
    setBusy(true);
    try {
      const result = await api.ownerLogin(OWNER_EMAIL, accessCode.trim());
      setOwnerCodeToken(result.token);
      setAccessCode('');
      onSignedIn();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError(null);
    setNotice(null);
    setGoogleBusy(true);
    try {
      const message = await signInWithGoogle(`${window.location.origin}/admin/business`);
      if (message) {
        const notEnabled = /provider|not enabled|unsupported/i.test(message);
        setError(notEnabled ? t('admin.signInGoogleNotReady') : explain(message));
        setGoogleBusy(false);
        return;
      }
      // The browser is leaving for Google; the button stays busy until it returns.
    } catch {
      setError(t('common.error'));
      setGoogleBusy(false);
    }
  };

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

  if (!supabaseConfigured && codeLogin) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md rounded-card border border-stone bg-ink-2 p-7">
          <Lock size={20} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
          <h1 className="mt-4 text-[20px] text-bone">{t('admin.signInCodeTitle')}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('admin.signInCodeNote')}</p>

          <div className="mt-6 rounded-btn border border-stone bg-ink px-4 py-3">
            <p className="label">{t('admin.signInEmailLabel')}</p>
            <p className="mt-1 break-all font-mono text-[13px] text-bone" dir="ltr">
              {OWNER_EMAIL}
            </p>
          </div>

          <Field label={t('admin.signInAccessCodeLabel')}>
            <input
              type="password"
              autoComplete="current-password"
              value={accessCode}
              onChange={(event) => setAccessCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && accessCode.trim()) void signInWithAccessCode();
              }}
              className="field font-mono"
              dir="ltr"
              placeholder={t('admin.signInAccessCodePlaceholder')}
            />
          </Field>

          <button
            type="button"
            disabled={busy || !accessCode.trim()}
            onClick={() => void signInWithAccessCode()}
            className={`${btnPrimary} mt-4 w-full justify-center`}
          >
            <KeyRound size={15} strokeWidth={1.7} aria-hidden="true" />
            {busy ? t('admin.signInCodeWorking') : t('admin.signInCodeButton')}
          </button>

          {error ? (
            <p className="mt-4 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[12.5px] text-bone/90">
              {error}
            </p>
          ) : null}

          <p className="mt-5 text-[11.5px] leading-relaxed text-slate">{t('admin.signInCodeOwnerNote')}</p>
          <p className="mt-2 font-mono text-[11px] text-slate">adapter: {adapter}</p>
          <Link to="/" className={`${btnGhost} mt-4`}>
            {t('admin.backHome')}
          </Link>
        </div>
      </div>
    );
  }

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
              Turn on <span className="font-mono">Google</span> here too if you want the Google button.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">2</span> Authentication → Users → Add user,{' '}
              <span className="font-mono">{OWNER_EMAIL}</span>. Then confirm the address once.
            </li>
            <li>
              <span className="font-mono text-[11.5px] text-gold-soft">3</span> Run all migrations{' '}
              <span className="font-mono">0001</span> to <span className="font-mono">0009</span> from{' '}
              <span className="font-mono">server/migrations</span> in order in the Supabase SQL editor. After the owner
              user exists, <span className="font-mono">0007_owner.sql</span> promotes{' '}
              <span className="font-mono">{OWNER_EMAIL}</span> to{' '}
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
              <span className="font-mono">NODE_ENV=production</span>. The owner code sign-in also needs{' '}
              <span className="font-mono">OWNER_SIGN_IN_CODE</span> and{' '}
              <span className="font-mono">SESSION_SECRET</span>.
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
      <div className="mx-auto max-w-md rounded-card border border-stone bg-ink-2 p-7">
        <Lock size={20} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
        <h1 className="mt-4 text-[20px] text-bone">{t('admin.signInTitle')}</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('admin.signInNote')}</p>

        <button
          type="button"
          disabled={googleBusy}
          onClick={() => void google()}
          className={`${btnPrimary} mt-6 w-full justify-center`}
        >
          <GoogleMark />
          {googleBusy ? t('admin.signInGoogleOpening') : t('admin.signInGoogle')}
        </button>
        <p className="mt-2 text-[11.5px] leading-relaxed text-slate">{t('admin.signInGoogleNote')}</p>

        <div className="mt-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-stone" />
          <span className="text-[10.5px] uppercase tracking-[0.14em] text-slate">{t('admin.signInOr')}</span>
          <span className="h-px flex-1 bg-stone" />
        </div>

        {step === 'email' ? (
          <div className="mt-6">
            <div className="rounded-btn border border-stone bg-ink px-4 py-3">
              <p className="label">{t('admin.signInEmailLabel')}</p>
              <p className="mt-1 break-all font-mono text-[13px] text-bone" dir="ltr">
                {OWNER_EMAIL}
              </p>
            </div>
            <button type="button" disabled={busy} onClick={() => void sendCode()} className={`${btnGhost} mt-4 w-full justify-center`}>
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
