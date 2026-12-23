// Small synchronous settings. The prefix keeps them apart from other apps on the same domain.
export const storage = {
  get: key => localStorage.getItem('flox:' + key),
  set: (key, value) => localStorage.setItem('flox:' + key, value)
};

export const LANGUAGES = {
  de: { name: 'Deutsch', tmdb: 'de-DE', region: 'DE' },
  en: { name: 'English', tmdb: 'en-US', region: 'US' },
  fr: { name: 'Français', tmdb: 'fr-FR', region: 'FR' },
  es: { name: 'Español', tmdb: 'es-ES', region: 'ES' },
  nl: { name: 'Nederlands', tmdb: 'nl-NL', region: 'NL' },
  da: { name: 'Dansk', tmdb: 'da-DK', region: 'DK' },
  el: { name: 'Ελληνικά', tmdb: 'el-GR', region: 'GR' },
  ru: { name: 'Русский', tmdb: 'ru-RU', region: 'RU' },
  ar: { name: 'العربية', tmdb: 'ar-SA', region: 'SA' },
  'pt-br': { name: 'Português (Brasil)', tmdb: 'pt-BR', region: 'BR' }
};

function detectLanguage() {
  const saved = storage.get('language');
  if(LANGUAGES[saved]) return saved;

  const browser = (navigator.language || 'de').toLowerCase();
  if(LANGUAGES[browser]) return browser;
  if(browser.startsWith('pt')) return 'pt-br';

  return LANGUAGES[browser.slice(0, 2)] ? browser.slice(0, 2) : 'en';
}

export default {
  get language() { return detectLanguage(); },
  set language(value) { storage.set('language', value); },
  get locale() { return LANGUAGES[this.language]; },
  get tmdbKey() { return storage.get('tmdb-key') || ''; },
  set tmdbKey(value) { storage.set('tmdb-key', value.trim()); },
  get omdbKey() { return storage.get('omdb-key') || ''; },
  set omdbKey(value) { storage.set('omdb-key', value.trim()); }
};
