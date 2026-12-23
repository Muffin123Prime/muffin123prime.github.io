import prefs from './backend/prefs';

const languages = import.meta.glob('../resources/languages/*.json', { eager: true, import: 'default' });
const strings = code => languages[`../resources/languages/${code}.json`] || {};

const config = {
  auth: true,
  api: '/api',
  url: '.',
  poster: 'https://image.tmdb.org/t/p/w185',
  posterTMDB: 'https://image.tmdb.org/t/p/w185',
  posterSubpage: 'https://image.tmdb.org/t/p/w342',
  posterSubpageTMDB: 'https://image.tmdb.org/t/p/w342',
  backdrop: 'https://image.tmdb.org/t/p/w1280',
  backdropTMDB: 'https://image.tmdb.org/t/p/w1280',
  // English fills the gaps of incomplete translations.
  language: { ...strings('en'), ...strings(prefs.language) }
};

document.documentElement.lang = prefs.language;
window.config = config;

export default config;
