export const languages = {
  en: { label: 'English', name: 'English', locale: 'en-IN' },
  hi: { label: 'हिन्दी', name: 'Hindi', locale: 'hi-IN' },
  mr: { label: 'मराठी', name: 'Marathi', locale: 'mr-IN' },
  te: { label: 'తెలుగు', name: 'Telugu', locale: 'te-IN' },
  kn: { label: 'ಕನ್ನಡ', name: 'Kannada', locale: 'kn-IN' },
  bn: { label: 'বাংলা', name: 'Bengali', locale: 'bn-IN' },
  ta: { label: 'தமிழ்', name: 'Tamil', locale: 'ta-IN' },
  gu: { label: 'ગુજરાતી', name: 'Gujarati', locale: 'gu-IN' },
  mwr: { label: 'मारवाड़ी', name: 'Marwari', locale: 'mwr-IN' },
  it: { label: 'Italiano', name: 'Italian', locale: 'it-IT' },
  de: { label: 'Deutsch', name: 'German', locale: 'de-DE' },
  fr: { label: 'Français', name: 'French', locale: 'fr-FR' },
} as const;

export type Language = keyof typeof languages;

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languages, value);
}

export function localeFor(language: Language) {
  return language === 'mwr' ? 'hi-IN' : languages[language].locale;
}

type Catalog = Record<string, string>;
const catalogs = import.meta.glob<Catalog>('./locales/*.json', { eager: true, import: 'default' });

export function translate(language: Language) {
  const catalog = catalogs[`./locales/${language}.json`];
  return (english: string, hindi: string, values?: readonly (string | number)[]) => {
    const template = language === 'hi' ? hindi : catalog?.[english] ?? english;
    return values ? template.replace(/\{(\d+)\}/g, (placeholder, index) => String(values[Number(index)] ?? placeholder)) : template;
  };
}
