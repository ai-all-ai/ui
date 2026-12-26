/** The names of languages in their own words, so that a site gives only the codes. */
const names: Record<string, string> = {
  ar: 'العربية',
  bg: 'Български',
  ca: 'Català',
  cs: 'Čeština',
  da: 'Dansk',
  de: 'Deutsch',
  el: 'Ελληνικά',
  en: 'English',
  es: 'Español',
  et: 'Eesti',
  eu: 'Euskara',
  fi: 'Suomi',
  fr: 'Français',
  gl: 'Galego',
  he: 'עברית',
  hu: 'Magyar',
  it: 'Italiano',
  ja: '日本語',
  lt: 'Lietuvių',
  lv: 'Latviešu',
  nl: 'Nederlands',
  no: 'Norsk',
  pl: 'Polski',
  pt: 'Português',
  ro: 'Română',
  ru: 'Русский',
  sk: 'Slovenčina',
  sl: 'Slovenščina',
  sv: 'Svenska',
  tr: 'Türkçe',
  uk: 'Українська',
  zh: '中文',
};
/** What people read instead of a code that means something else: UK is the United Kingdom. */
const shorts: Record<string, string> = { uk: 'UA' };
const main = (code: string) => code.toLowerCase().split(/[-_]/)[0]!;

export const languageName = (code: string) => names[main(code)] ?? code;
export const languageShort = (code: string) => (shorts[main(code)] ?? main(code)).toUpperCase();
