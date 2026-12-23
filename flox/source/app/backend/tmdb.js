import prefs from './prefs';
import { read, write } from './db';
import { HttpError } from './error';

const BASE = 'https://api.themoviedb.org/3';
const FALLBACK_DATE = '1970-12-01';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function request(path, query = {}, key = prefs.tmdbKey) {
  if( ! key) {
    throw new HttpError(401, 'no tmdb key');
  }

  const url = new URL(BASE + path);
  const headers = {};

  // TMDb offers a short API key and a long "read access token". Both work.
  if(key.startsWith('ey')) {
    headers.Authorization = 'Bearer ' + key;
  } else {
    url.searchParams.set('api_key', key);
  }

  for(const [name, value] of Object.entries({ language: prefs.locale.tmdb, ...query })) {
    url.searchParams.set(name, value);
  }

  for(let attempt = 0; ; attempt++) {
    let response;

    try {
      response = await fetch(url, { headers });
    } catch(error) {
      throw new HttpError(0, 'tmdb offline');
    }

    if(response.status === 429 && attempt < 5) {
      await wait(1000 * (attempt + 1));
      continue;
    }

    if(response.status === 401) throw new HttpError(401, 'wrong tmdb key');
    if(response.status === 404) throw new HttpError(404, 'not found on tmdb');
    if( ! response.ok) throw new HttpError(response.status, 'tmdb error');

    return response.json();
  }
}

// Noon UTC keeps the calendar day identical in (nearly) every time zone.
export function timestamp(date) {
  const time = Date.parse(`${date}T12:00:00Z`);

  return isNaN(time) ? null : time / 1000;
}

export function slugify(title) {
  const slug = (title || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return slug || 'no-slug-available';
}

export function createItem(data, media_type) {
  const title = data.name || data.title;

  return {
    tmdb_id: data.id,
    title,
    slug: slugify(title),
    original_title: data.original_name || data.original_title,
    poster: data.poster_path,
    media_type,
    released: timestamp(data.release_date || data.first_air_date) || timestamp(FALLBACK_DATE),
    genre_ids: data.genre_ids || (data.genres || []).map(genre => genre.id),
    overview: data.overview,
    backdrop: data.backdrop_path,
    homepage: data.homepage || null,
    tmdb_rating: data.vote_average,
    popularity: data.popularity || 0
  };
}

export async function list(path, media_type, query) {
  const response = await request(path, query);

  return response.results.map(result => createItem(result, media_type));
}

export async function details(tmdbId, mediaType) {
  const data = await request(`/${mediaType}/${tmdbId}`, { append_to_response: 'videos,external_ids,alternative_titles' });
  const item = createItem(data, mediaType);
  const titles = data.alternative_titles || {};

  item.imdb_id = (data.external_ids && data.external_ids.imdb_id) || data.imdb_id || null;
  item.alternative_titles = (titles.titles || titles.results || [])
    .map(({ title, iso_3166_1 }) => ({ title, country: iso_3166_1 }));
  item.youtube_key = youtubeKey(data.videos);

  if( ! item.youtube_key) {
    item.youtube_key = youtubeKey(await request(`/${mediaType}/${tmdbId}/videos`, { language: 'en-US' }));
  }

  item.seasons = (data.seasons || []).map(season => season.season_number).filter(number => number > 0);

  return item;
}

function youtubeKey(videos) {
  const results = ((videos && videos.results) || []).filter(video => video.site === 'YouTube');
  const video = results.find(video => video.type === 'Trailer') || results[0];

  return video ? video.key : null;
}

/** All episodes of the given seasons. TMDb allows up to 20 seasons per request. */
export async function episodes(tmdbId, seasons) {
  const all = [];

  for(let i = 0; i < seasons.length; i += 20) {
    const keys = seasons.slice(i, i + 20).map(number => `season/${number}`);
    const response = await request(`/tv/${tmdbId}`, { append_to_response: keys.join(',') });

    for(const key of keys) {
      const season = response[key];
      if( ! season) continue;

      for(const episode of season.episodes || []) {
        all.push({
          tmdb_id: +tmdbId,
          season_number: episode.season_number,
          episode_number: episode.episode_number,
          season_tmdb_id: season.id,
          episode_tmdb_id: episode.id,
          release_episode: Math.max(timestamp(episode.air_date) || 0, 0),
          release_season: Math.max(timestamp(season.air_date) || 0, 0),
          name: episode.name
        });
      }
    }
  }

  return all;
}

/** Cache TMDb lists until the end of the day (per language). */
export async function cached(name, load) {
  const key = `${name}:${prefs.language}`;
  const day = new Date().toDateString();
  const hit = await read(['cache'], ({ cache }) => cache[key]);

  if(hit && hit.day === day) return hit.value;

  const value = await load();

  await write(['cache'], ({ cache }) => {
    for(const old of Object.keys(cache)) {
      if(cache[old].day !== day) delete cache[old];
    }
    cache[key] = { day, value };
  });

  return value;
}

export function genres() {
  return cached('genres', async () => {
    const lists = await Promise.all([request('/genre/movie/list'), request('/genre/tv/list')]);
    const byId = new Map();

    lists.forEach(list => list.genres.forEach(({ id, name }) => byId.has(id) || byId.set(id, { id, name })));

    return [...byId.values()];
  });
}
