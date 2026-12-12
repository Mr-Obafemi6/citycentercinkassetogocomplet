import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import DICT from './dictionary';

const LanguageContext = createContext(null);

const readLang = () => {
  try {
    return localStorage.getItem('cch-lang') || localStorage.getItem('azura-lang') || 'fr';
  } catch {
    return 'fr';
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem('cch-lang', next);
      localStorage.removeItem('azura-lang');
    } catch {
      /* stockage indisponible : on reste en mémoire */
    }
  }, []);

  const t = useCallback((text) => (lang === 'en' && DICT[text]) || text, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang doit être utilisé dans <LanguageProvider>');
  return ctx;
}

export default LanguageContext;
