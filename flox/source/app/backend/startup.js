import config from '../config';
import prefs, { storage } from './prefs';
import { getSettings, refreshAll, releases } from './library';
import { notify } from './error';

const DAY = 24 * 60 * 60 * 1000;

async function remind(name, label, days) {
  const today = new Date().toDateString();
  const last = storage.get(name);
  const interval = days ? days * DAY : 0;

  if(last === today || (last && Date.now() - Date.parse(last) < interval)) return;

  const events = await releases(days);
  storage.set(name, today);

  if(events.length) {
    const titles = events.slice(0, 8).map(event => event.title).join(', ');

    notify(`${config.language[label]}: ${titles}${events.length > 8 ? ' …' : ''}`);
  }
}

/** Replaces the cron jobs of the original: reminders and the daily refresh. */
export async function startup() {
  // Ask the browser not to throw the list away when the disk gets full.
  if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  try {
    const settings = await getSettings();

    if(settings.weekly) await remind('reminded-weekly', 'this week', 7);
    if(settings.daily) await remind('reminded-daily', 'today', 0);
    if(settings.refresh && prefs.tmdbKey) await refreshAll(DAY);
  } catch(error) {
    notify(error.message);
  }
}
