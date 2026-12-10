import { create } from 'zustand';
import { Language, LANGUAGES, translations, LanguageOption } from '../i18n/translations';

interface LanguageStore {
  lang: Language;
  languages: LanguageOption[];
  setLang: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const getInitialLanguage = (): Language => {
  const saved = localStorage.getItem('vinfast_lang') as Language;
  if (saved && ['vi', 'en'].includes(saved)) {
    return saved;
  }
  // Try browser language
  const navLang = navigator.language.slice(0, 2).toLowerCase();
  if (navLang === 'en') {
    return 'en';
  }
  return 'vi';
};

export const useLanguageStore = create<LanguageStore>((set, get) => ({
  lang: getInitialLanguage(),
  languages: LANGUAGES,

  setLang: (lang: Language) => {
    localStorage.setItem('vinfast_lang', lang);
    set({ lang });
  },

  t: (key: string, fallback?: string): string => {
    const { lang } = get();
    const dict = translations[lang] || translations.vi;
    if (dict && dict[key]) {
      return dict[key];
    }
    // Fallback to Vietnamese
    if (translations.vi && translations.vi[key]) {
      return translations.vi[key];
    }
    return fallback || key;
  },
}));
