import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, INGREDIENT_KEY_MAP } from '../locales/translations';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'lf_feed_language';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((newLang) => {
    if (newLang !== 'en' && newLang !== 'te') return;
    setLangState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
    } catch {
      /* ignore */
    }
  }, []);

  // Listen for storage changes across windows/tabs if any
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === STORAGE_KEY && (e.newValue === 'en' || e.newValue === 'te')) {
        setLangState(e.newValue);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const t = useCallback(
    (key, params = {}) => {
      const currentDict = translations[lang] || translations.en;
      let text = currentDict[key] ?? translations.en[key] ?? key;
      if (typeof text === 'string' && params && typeof params === 'object') {
        Object.entries(params).forEach(([pKey, pVal]) => {
          text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), String(pVal));
        });
      }
      return text;
    },
    [lang]
  );

  const tIngredient = useCallback(
    (name) => {
      if (!name) return '';
      const key = INGREDIENT_KEY_MAP[name];
      if (key) {
        return t(key);
      }
      return name;
    },
    [t]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, t, tIngredient }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
