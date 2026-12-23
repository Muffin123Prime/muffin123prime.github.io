import config from '../config';
import prefs from './prefs';
import { read, write } from './db';
import * as tmdb from './tmdb';
import { HttpError, notify } from './error';

const PER_PAGE = 30;
const SORT = {
  'last seen': 'last_seen_at',
  'own rating': 'rating',
  'title': 'title',
  'release': 'released',
  'tmdb rating': 'tmdb_rating',
  'imdb rating': 'imdb_rating'
};

const now = () => new Date().toISOString();
const text = key => config.language[key] || key;
const same = (a, b) => +a.tmdb_id === +b.tmdb_id && a.media_type === b.media_type;
const findById = (items, id) => {
  const item = items.find(item => item.id === +id);
  if( ! item) throw new HttpError(404, 'nothing found');

  return item;
};
const byNumber = (a, b) => a.season_number - b.season_number || a.episode_number - b.episode_number;
const isoDate = seconds => seconds ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;

// Never reuse an id, a second tab could still refer to it.
function idGenerator(rows) {
  let last = rows.reduce((max, row) => Math.max(max, row.id || 0), Date.now());

  return () => ++last;
}

const allEpisodes = episodes => [].concat(...Object.values(episodes));

function latestEpisode(item, episodes) {
  if(item.media_type !== 'tv') return null;

  return (episodes[item.tmdb_id] || []).filter(episode => ! episode.seen).sort(byNumber)[0] || null;
}

const withEpisode = (item, episodes) => ({
  ...item,
  latest_episode: latestEpisode(item, episodes),
  startDate: isoDate(item.released)
});

// Genre names are resolved while reading. The list still works offline, just without genres.
async function withGenres(items) {
  const genres = await tmdb.genres().catch(() => []);

  return items.map(item => ({
    ...item,
    genre: genres.filter(genre => (item.genre_ids || []).includes(genre.id))
  }));
}

function humanDate(seconds) {
  const diff = seconds - Date.now() / 1000;
  if(diff <= 0) return null;

  const days = Math.ceil(diff / 86400);
  const format = new Intl.RelativeTimeFormat(prefs.locale.tmdb, { numeric: 'auto' });

  if(days < 14) return format.format(days, 'day');
  if(days < 60) return format.format(Math.round(days / 7), 'week');
  if(days < 700) return format.format(Math.round(days / 30.4), 'month');

  return format.format(Math.round(days / 365), 'year');
}

async function imdbRating(imdbId) {
  if( ! imdbId || ! prefs.omdbKey) return null;

  try {
    const response = await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(prefs.omdbKey)}&i=${encodeURIComponent(imdbId)}`);
    const rating = parseFloat((await response.json()).imdbRating);

    return isNaN(rating) ? null : rating;
  } catch(error) {
    return null;
  }
}

function mergeEpisodes(episodes, tmdbId, fresh) {
  const known = episodes[tmdbId] || [];
  const nextId = idGenerator(allEpisodes(episodes));
  const key = episode => `${episode.season_number}-${episode.episode_number}`;
  const merged = new Map(known.map(episode => [key(episode), episode]));

  for(const episode of fresh) {
    merged.set(key(episode), { id: nextId(), seen: false, ...merged.get(key(episode)), ...episode });
  }

  episodes[tmdbId] = [...merged.values()].sort(byNumber);
}

export async function items({ type, orderBy, direction, page }) {
  const field = SORT[orderBy] || SORT['last seen'];
  const factor = direction === 'asc' ? 1 : -1;

  const result = await read(['items', 'episodes', 'settings'], ({ items, episodes, settings }) => {
    const filtered = items.filter(item => {
      if(type === 'watchlist') return item.watchlist;
      if(item.watchlist && ! settings.show_watchlist_everywhere) return false;

      return type === 'home' || item.media_type === type;
    });

    filtered.sort((a, b) => {
      const [x, y] = [a[field], b[field]];

      // Entries without a value (e.g. no IMDb rating) always go to the end.
      if(x == null || y == null) return (x == null) - (y == null);

      return factor * (typeof x === 'string' ? x.localeCompare(y) : x - y) || b.id - a.id;
    });

    return {
      rows: filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(item => withEpisode(item, episodes)),
      more: filtered.length > page * PER_PAGE
    };
  });

  return {
    data: await withGenres(result.rows),
    next_page_url: result.more ? `/api/items/${type}/${orderBy}/${direction}?page=${page + 1}` : null
  };
}

export async function search(query) {
  const needle = (query || '').trim().toLowerCase();
  if( ! needle) return [];

  const found = await read(['items', 'episodes'], ({ items, episodes }) => items.filter(item => {
    const titles = [item.title, item.original_title, ...(item.alternative_titles || []).map(entry => entry.title)];

    return titles.some(title => title && title.toLowerCase().includes(needle));
  }).map(item => withEpisode(item, episodes)));

  return withGenres(found);
}

export async function searchTmdb(query) {
  if( ! (query || '').trim()) return [];

  const [movies, tv] = await Promise.all([
    tmdb.list('/search/movie', 'movie', { query }),
    tmdb.list('/search/tv', 'tv', { query })
  ]);
  const exact = item => item.title.toLowerCase() === query.toLowerCase() ? 1 : 0;

  return withGenres([...movies, ...tv].sort((a, b) => exact(b) - exact(a) || b.popularity - a.popularity));
}

export async function item(tmdbId, mediaType) {
  const wanted = { tmdb_id: tmdbId, media_type: mediaType };
  const stored = await read(['items', 'episodes'], ({ items, episodes }) => {
    const found = items.find(item => same(item, wanted));

    return found && withEpisode(found, episodes);
  });

  return (await withGenres([stored || await tmdb.details(tmdbId, mediaType)]))[0];
}

/** Everything about an item that comes from TMDb/OMDb. */
async function fetchComplete(tmdbId, mediaType) {
  const { seasons, popularity, ...data } = await tmdb.details(tmdbId, mediaType);
  const [episodes, rating] = await Promise.all([
    mediaType === 'tv' ? tmdb.episodes(tmdbId, seasons) : [],
    imdbRating(data.imdb_id)
  ]);

  return { data: { ...data, imdb_rating: rating }, episodes };
}

export async function add({ tmdb_id, media_type }, watchlist = false) {
  const fresh = await fetchComplete(tmdb_id, media_type);

  const saved = await write(['items', 'episodes'], ({ items, episodes }) => {
    let item = items.find(item => same(item, { tmdb_id, media_type }));

    if( ! item) {
      item = {
        ...fresh.data,
        id: idGenerator(items)(),
        rating: 0,
        watchlist,
        last_seen_at: now(),
        created_at: now(),
        updated_at: now(),
        refreshed_at: now()
      };
      items.push(item);

      if(media_type === 'tv') mergeEpisodes(episodes, tmdb_id, fresh.episodes);
    }

    return withEpisode(item, episodes);
  });

  return (await withGenres([saved]))[0];
}

export function changeRating(id, rating) {
  return write(['items'], ({ items }) => {
    const item = findById(items, id);

    if( ! item.rating) item.last_seen_at = now();

    Object.assign(item, { rating, watchlist: false, updated_at: now() });
  });
}

export function remove(id) {
  return write(['items', 'episodes'], tables => {
    const item = findById(tables.items, id);

    tables.items = tables.items.filter(other => other !== item);
    if(item.media_type === 'tv') delete tables.episodes[item.tmdb_id];
  });
}

export async function refresh(id) {
  const old = await read(['items'], ({ items }) => findById(items, id));
  const fresh = await fetchComplete(old.tmdb_id, old.media_type);

  return write(['items', 'episodes'], ({ items, episodes }) => {
    const item = findById(items, id);
    const rating = fresh.data.imdb_rating;

    Object.assign(item, fresh.data, {
      imdb_rating: rating == null ? item.imdb_rating : rating,
      refreshed_at: now()
    });

    if(item.media_type === 'tv') mergeEpisodes(episodes, item.tmdb_id, fresh.episodes);
  });
}

let refreshing = false;

/** Refresh everything that is older than `maxAge` milliseconds, oldest first. */
export async function refreshAll(maxAge = 0) {
  if(refreshing) return;
  refreshing = true;

  try {
    const limit = Date.now() - maxAge;
    const due = await read(['items'], ({ items }) => items
      .filter(item => ! (Date.parse(item.refreshed_at) > limit))
      .sort((a, b) => (Date.parse(a.refreshed_at) || 0) - (Date.parse(b.refreshed_at) || 0)));
    let failed = 0;

    for(const [index, item] of due.entries()) {
      notify(`${text('refresh')}: ${index + 1} / ${due.length}`);

      try {
        await refresh(item.id);
      } catch(error) {
        // No connection or a wrong key would fail for every other item as well.
        if(error.status === 0 || error.status === 401) throw error;
        failed++;
      }
    }

    if(due.length) notify(`${text('refresh done')}: ${due.length - failed} / ${due.length}`);
  } catch(error) {
    notify(error.message);
  } finally {
    refreshing = false;
  }
}

export function episodes(tmdbId) {
  return read(['episodes', 'settings'], ({ episodes, settings }) => {
    const rows = (episodes[tmdbId] || []).sort(byNumber).map(episode => ({
      ...episode,
      startDate: isoDate(episode.release_episode),
      release_episode_human_format: humanDate(episode.release_episode)
    }));
    const seasons = {};

    rows.forEach(episode => (seasons[episode.season_number] = seasons[episode.season_number] || []).push(episode));

    return {
      episodes: seasons,
      next_episode: rows.find(episode => ! episode.seen) || null,
      spoiler: settings.episode_spoiler_protection
    };
  });
}

function touchShow(items, tmdbId) {
  const show = items.find(item => same(item, { tmdb_id: tmdbId, media_type: 'tv' }));

  if(show) show.last_seen_at = now();
}

export function toggleEpisode(id) {
  return write(['items', 'episodes'], ({ items, episodes }) => {
    const episode = findById(allEpisodes(episodes), id);

    if( ! episode.seen) touchShow(items, episode.tmdb_id);

    episode.seen = ! episode.seen;
  });
}

export function toggleSeason({ tmdb_id, season, seen }) {
  return write(['items', 'episodes'], ({ items, episodes }) => {
    if(seen) touchShow(items, tmdb_id);

    (episodes[tmdb_id] || [])
      .filter(episode => episode.season_number === +season)
      .forEach(episode => episode.seen = seen);
  });
}

/** Put items from the library in front of the TMDb items. */
async function mergeWithLibrary(list) {
  const stored = await read(['items', 'episodes'], ({ items, episodes }) => items
    .filter(item => list.some(other => same(item, other)))
    .map(item => withEpisode(item, episodes)));

  return withGenres([...stored, ...list.filter(item => ! stored.some(other => same(item, other)))]);
}

const shuffle = list => list.map(item => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

async function mixed(moviePath, tvPath, query) {
  const lists = await Promise.all([tmdb.list(moviePath, 'movie', query), tmdb.list(tvPath, 'tv', query)]);

  return shuffle([].concat(...lists));
}

export const trending = async () =>
  mergeWithLibrary(await tmdb.cached('trending', () => mixed('/movie/popular', '/tv/popular')));

export const upcoming = async () =>
  mergeWithLibrary(await tmdb.cached('upcoming', () => tmdb.list('/movie/upcoming', 'movie', { region: prefs.locale.region })));

export const nowPlaying = async () =>
  mergeWithLibrary(await tmdb.cached('now-playing', () => tmdb.list('/movie/now_playing', 'movie', { region: prefs.locale.region })));

export async function byGenre(name) {
  const genre = (await tmdb.genres()).find(genre => genre.name === name);
  if( ! genre) throw new HttpError(404, 'nothing found');

  return mergeWithLibrary(await tmdb.cached(`genre-${genre.id}`,
    () => mixed('/discover/movie', '/discover/tv', { with_genres: genre.id })));
}

export async function suggestions(tmdbId, mediaType) {
  const lists = await Promise.all(['recommendations', 'similar']
    .map(type => tmdb.list(`/${mediaType}/${tmdbId}/${type}`, mediaType)));
  const stored = await read(['items'], ({ items }) => items);
  const result = [];

  for(const item of [].concat(...lists)) {
    if( ! stored.concat(result).some(other => same(item, other))) result.push(item);
  }

  return withGenres(result);
}

export function calendar() {
  return read(['items', 'episodes'], ({ items, episodes }) => {
    const event = (item, type, row, title) => ({
      id: `${type}-${row.id}`,
      startDate: isoDate(type === 'tv' ? row.release_episode : row.released),
      tmdb_id: item.tmdb_id,
      type,
      classes: `${type} watchlist-${item.watchlist ? 1 : ''}`,
      title
    });

    return [].concat(...items.map(item => item.media_type === 'movie'
      ? [event(item, 'movies', item, item.title)]
      : (episodes[item.tmdb_id] || []).map(episode =>
        event(item, 'tv', episode, `${item.title} S${episode.season_number}E${episode.episode_number}`))
    )).filter(event => event.startDate);
  });
}

export const getImdbRating = imdbRating;

export async function getSettings() {
  const settings = await read(['settings'], ({ settings }) => settings);

  return {
    genre: settings.show_genre,
    date: settings.show_date,
    spoiler: settings.episode_spoiler_protection,
    watchlist: settings.show_watchlist_everywhere,
    ratings: settings.show_ratings,
    refresh: settings.refresh_automatically,
    daily: settings.daily_reminder,
    weekly: settings.weekly_reminder
  };
}

export const updateSettings = changes => write(['settings'], ({ settings }) => Object.assign(settings, changes));

/** Same file format as the original Flox. API keys are not part of the backup. */
export async function exportData() {
  const genres = await tmdb.genres().catch(() => []);

  return read(['items', 'episodes', 'settings'], ({ items, episodes, settings }) => ({
    items: items.map(({ alternative_titles, ...item }) => ({
      ...item,
      genre: (item.genre_ids || []).map(id => genres.find(genre => genre.id === id) || { id, name: '' })
    })),
    episodes: allEpisodes(episodes),
    alternative_titles: [].concat(...items.map(item => (item.alternative_titles || [])
      .map(entry => ({ ...entry, tmdb_id: item.tmdb_id })))),
    settings: [settings]
  }));
}

export async function importData(content) {
  let data;

  try {
    data = JSON.parse(content);
  } catch(error) {
    throw new HttpError(422, 'invalid backup');
  }

  const valid = data && Array.isArray(data.items) && data.items.every(item => item && typeof item.title === 'string');
  if( ! valid) throw new HttpError(422, 'invalid backup');

  const titles = {};
  (data.alternative_titles || []).forEach(({ tmdb_id, title, country }) =>
    (titles[tmdb_id] = titles[tmdb_id] || []).push({ title, country }));

  await write(['items', 'episodes', 'settings'], tables => {
    const itemId = idGenerator([]);
    const episodeId = idGenerator([]);

    tables.items = data.items
      // Entries from the file-parser have no TMDb id and can't be used here.
      .filter(item => item.tmdb_id && ['movie', 'tv'].includes(item.media_type))
      .map(({ genre, startDate, latest_episode, ...item }) => ({
        ...item,
        id: itemId(),
        tmdb_id: +item.tmdb_id,
        rating: +item.rating || 0,
        released: +item.released || null,
        tmdb_rating: item.tmdb_rating == null ? null : +item.tmdb_rating,
        imdb_rating: item.imdb_rating == null ? null : +item.imdb_rating,
        watchlist: !! +item.watchlist,
        slug: item.slug || slugOf(item),
        last_seen_at: parseDate(item.last_seen_at || item.created_at),
        genre_ids: item.genre_ids || (Array.isArray(genre) ? genre.map(entry => entry.id) : []),
        alternative_titles: titles[item.tmdb_id] || []
      }));

    tables.episodes = {};
    (data.episodes || []).forEach(({ startDate, release_episode_human_format, ...episode }) => {
      if( ! episode.tmdb_id) return;

      (tables.episodes[episode.tmdb_id] = tables.episodes[episode.tmdb_id] || []).push({
        ...episode,
        id: episodeId(),
        tmdb_id: +episode.tmdb_id,
        season_number: +episode.season_number,
        episode_number: +episode.episode_number,
        release_episode: +episode.release_episode || 0,
        seen: !! +episode.seen
      });
    });

    const saved = data.settings && data.settings[0];
    if(saved) {
      for(const key of Object.keys(tables.settings)) {
        if(saved[key] != null) tables.settings[key] = key === 'show_ratings' ? saved[key] : !! +saved[key];
      }
    }
  });
}

const slugOf = item => tmdb.slugify(item.title);

// MySQL dates ("2020-01-31 12:00:00"), ISO dates and unix timestamps.
function parseDate(value) {
  const date = typeof value === 'number' ? new Date(value * 1000)
    : new Date(/^\d{4}-\d\d-\d\d \d/.test(value) ? value.replace(' ', 'T') + 'Z' : value);

  return isNaN(date) ? now() : date.toISOString();
}

/** Releases from `days` days ago until today, for the reminders. */
export async function releases(days) {
  const local = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const from = new Date();
  from.setDate(from.getDate() - days);

  const [start, end] = [local(from), local(new Date())];

  return (await calendar()).filter(event => event.startDate >= start && event.startDate <= end);
}
