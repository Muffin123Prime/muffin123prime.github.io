// Drop-in replacement for axios: answers the requests of the original Flox API in the browser.
import * as library from './library';
import { genres } from './tmdb';
import { HttpError } from './error';

const routes = [
  ['GET', '/items/:type/:orderBy/:direction', ({ type, orderBy, direction }, body, query) =>
    library.items({ type, orderBy, direction, page: +query.get('page') || 1 })],
  ['GET', '/search-items', (params, body, query) => library.search(query.get('q'))],
  ['GET', '/search-tmdb', (params, body, query) => library.searchTmdb(query.get('q'))],
  ['GET', '/episodes/:id', ({ id }) => library.episodes(id)],
  ['GET', '/calendar', () => library.calendar()],
  ['GET', '/item/:id/:type', ({ id, type }) => library.item(id, type)],
  ['GET', '/imdb-rating/:id', ({ id }) => library.getImdbRating(id)],
  ['GET', '/suggestions/:id/:type', ({ id, type }) => library.suggestions(id, type)],
  ['GET', '/genres', () => genres()],
  ['GET', '/genre/:name', ({ name }) => library.byGenre(name)],
  ['GET', '/trending', () => library.trending()],
  ['GET', '/upcoming', () => library.upcoming()],
  ['GET', '/now-playing', () => library.nowPlaying()],
  ['GET', '/settings', () => library.getSettings()],
  ['GET', '/export', () => library.exportData()],
  ['POST', '/import', (params, body) => library.importData(body)],
  ['POST', '/add', (params, { item }) => library.add(item)],
  ['POST', '/watchlist', (params, { item }) => library.add(item, true)],
  ['PATCH', '/change-rating/:id', ({ id }, { rating }) => library.changeRating(id, rating)],
  ['PATCH', '/toggle-episode/:id', ({ id }) => library.toggleEpisode(id)],
  ['PATCH', '/toggle-season', (params, body) => library.toggleSeason(body)],
  ['PATCH', '/refresh/:id', ({ id }) => library.refresh(id)],
  // Runs in the background, progress is shown as a notice.
  ['PATCH', '/refresh-all', () => { library.refreshAll(); }],
  ['PATCH', '/settings/refresh', (params, { refresh }) => library.updateSettings({ refresh_automatically: refresh })],
  ['PATCH', '/settings/reminder-options', (params, { daily, weekly }) =>
    library.updateSettings({ daily_reminder: daily, weekly_reminder: weekly })],
  ['PATCH', '/settings', (params, { genre, date, spoiler, watchlist, ratings }) => library.updateSettings({
    show_genre: genre,
    show_date: date,
    episode_spoiler_protection: spoiler,
    show_watchlist_everywhere: watchlist,
    show_ratings: ratings
  })],
  ['DELETE', '/remove/:id', ({ id }) => library.remove(id)]
].map(([method, path, handler]) => ({ method, parts: path.split('/'), handler }));

async function send(method, url, body) {
  const [path, query] = url.replace(/^\/api/, '').split('?');
  const parts = path.split('/').map(decodeURIComponent);

  for(const route of routes) {
    if(route.method !== method || route.parts.length !== parts.length) continue;

    const params = {};
    const matches = route.parts.every((part, index) => {
      if( ! part.startsWith(':')) return part === parts[index];
      params[part.slice(1)] = parts[index];

      return true;
    });

    if(matches) {
      return { data: await route.handler(params, body, new URLSearchParams(query)) };
    }
  }

  throw new HttpError(404, `${method} ${path}`);
}

const http = url => send('GET', url);

http.post = (url, body) => send('POST', url, body);
http.patch = (url, body) => send('PATCH', url, body);
http.delete = url => send('DELETE', url);

export default http;
