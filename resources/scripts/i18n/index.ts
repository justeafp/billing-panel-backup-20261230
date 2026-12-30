import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en';
import id from './locales/id';

export const LOCALES = {
    en: 'English',
    id: 'Bahasa Indonesia',
} as const;

export type Locale = keyof typeof LOCALES;

const STORAGE_KEY = 'rensth:locale';

export const isLocale = (value?: string | null): value is Locale => !!value && value in LOCALES;

/**
 * Locale detected by the Panel (user preference or visitor country) with the
 * browser language as the last fallback.
 */
export const detectedLocale = (): Locale => {
    const detected = (window as { SiteConfiguration?: { locale?: string } }).SiteConfiguration?.locale;

    if (isLocale(detected)) {
        return detected;
    }

    const browser = (navigator.language || 'en').slice(0, 2).toLowerCase();

    return browser === 'id' ? 'id' : 'en';
};

/**
 * Pick the language to show: an explicit choice made in this browser wins,
 * then the detected locale.
 */
export const resolveLocale = (): Locale => {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;

    return isLocale(stored) ? stored : detectedLocale();
};

export const setLocale = (locale: Locale, persist = true) => {
    if (persist) {
        localStorage.setItem(STORAGE_KEY, locale);
    }

    return i18n.changeLanguage(locale);
};

/**
 * Go back to following the Panel's detected locale.
 */
export const setAutomaticLocale = () => {
    localStorage.removeItem(STORAGE_KEY);

    return i18n.changeLanguage(detectedLocale());
};

i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        id: { translation: id },
    },
    lng: resolveLocale(),
    fallbackLng: 'en',
    // Keys are the English source sentences, so dots in a sentence are not separators.
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
});

export default i18n;
