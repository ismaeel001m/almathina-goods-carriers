import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dict, type DictKey, type Lang } from './dict';

const STORAGE_KEY = 'almathina.lang';

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: DictKey) => string;
  pick: (ta: string | null | undefined, en: string | null | undefined) => string;
  pickList: (ta: string[], en: string[]) => string[];
}

const I18nContext = createContext<I18nValue | null>(null);

function initialLang(): Lang {
  if (typeof window === 'undefined') return 'ta';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === 'en' || stored === 'ta' ? stored : 'ta';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);

  const t = useCallback((key: DictKey) => dict[key][lang], [lang]);

  const pick = useCallback(
    (ta: string | null | undefined, en: string | null | undefined) => {
      const first = lang === 'ta' ? ta : en;
      const second = lang === 'ta' ? en : ta;
      return (first && first.length > 0 ? first : second) ?? '';
    },
    [lang],
  );

  const pickList = useCallback(
    (ta: string[], en: string[]) => (lang === 'ta' ? ta : en),
    [lang],
  );

  const value = useMemo(
    () => ({ lang, setLang, t, pick, pickList }),
    [lang, setLang, t, pick, pickList],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}

export type { Lang };
