import crypto from 'crypto';
import ical, { type VEvent } from 'node-ical';
import Villa, { type IVilla } from '../models/Villa.js';
import IcalBlock from '../models/IcalBlock.js';

/**
 * Imports each villa's Airbnb / Booking.com / Agoda calendars as IcalBlocks,
 * which block those dates on the website (availability and booking checks).
 *
 * - Events that disappear from a feed (cancelled on the platform) are removed,
 *   but only after that feed was fetched and parsed successfully.
 * - All-day events are stored as UTC midnight of their calendar date, the same
 *   way website bookings are stored.
 */

export const SYNC_INTERVAL_MINUTES = 15;
const FETCH_TIMEOUT_MS = 20_000;

export const feedKeyOf = (url: string) => crypto.createHash('sha256').update(url.trim()).digest('hex').slice(0, 24);

export interface FeedResult {
  source: string;
  ok: boolean;
  events: number;
  removed: number;
  error?: string;
}

export interface VillaSyncResult {
  villa: string;
  imported: number;
  errors: string[];
  feeds: FeedResult[];
}

/** A calendar date as UTC midnight; for timed events the UTC date is used. */
function toUtcDay(d: Date & { dateOnly?: boolean }): Date {
  if (d.dateOnly) return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

async function fetchCalendar(url: string): Promise<string> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { 'User-Agent': 'PDHolidayVillas-CalendarSync/1.0', Accept: 'text/calendar, */*' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('Not an iCal calendar (check the link)');
  return text;
}

// Feed URLs carry the platform's secret token: never put them in logs or errors.
const describe = (source: string) => `${source} feed`;

async function syncFeed(villa: IVilla, index: number): Promise<FeedResult> {
  const feed = villa.icalImportUrls[index];
  const feedKey = feedKeyOf(feed.url);
  const result: FeedResult = { source: feed.source, ok: false, events: 0, removed: 0 };
  const now = new Date();

  try {
    const parsed = await ical.async.parseICS(await fetchCalendar(feed.url));
    const seen: string[] = [];

    for (const event of Object.values(parsed)) {
      if (!event || event.type !== 'VEVENT') continue;
      const ev = event as VEvent;
      if (!ev.start) continue;
      if ((ev as { status?: string }).status === 'CANCELLED') continue;

      const start = toUtcDay(ev.start as Date & { dateOnly?: boolean });
      let end = ev.end ? toUtcDay(ev.end as Date & { dateOnly?: boolean }) : new Date(start.getTime() + 86_400_000);
      if (end <= start) end = new Date(start.getTime() + 86_400_000);
      if (end <= now) continue;

      const uid = ev.uid || `${feed.source}-${start.toISOString().slice(0, 10)}-${end.toISOString().slice(0, 10)}`;
      seen.push(uid);
      await IcalBlock.findOneAndUpdate(
        { villa: villa._id, uid },
        {
          villa: villa._id,
          source: feed.source,
          feedKey,
          uid,
          summary: typeof ev.summary === 'string' ? ev.summary.slice(0, 200) : 'Blocked',
          startDate: start,
          endDate: end,
          lastSyncedAt: now,
        },
        { upsert: true }
      );
      result.events++;
    }

    // Anything this feed no longer lists was cancelled or moved: release it.
    // Blocks from before feedKey existed are matched by villa + platform.
    const stale = await IcalBlock.deleteMany({
      villa: villa._id,
      uid: { $nin: seen },
      $or: [{ feedKey }, { feedKey: { $exists: false }, source: feed.source }],
    });
    result.removed = stale.deletedCount ?? 0;
    result.ok = true;
  } catch (e) {
    const err = e as Error;
    result.error = err.name === 'TimeoutError' ? 'Timed out' : err.message.slice(0, 200);
  }

  await Villa.updateOne(
    { _id: villa._id, 'icalImportUrls._id': (feed as unknown as { _id: unknown })._id },
    {
      $set: {
        'icalImportUrls.$.lastSyncedAt': now,
        'icalImportUrls.$.lastEventCount': result.events,
        'icalImportUrls.$.lastError': result.ok ? '' : result.error,
      },
    }
  );
  return result;
}

export async function syncVillaFeeds(villa: IVilla): Promise<VillaSyncResult> {
  const feeds: FeedResult[] = [];
  for (let i = 0; i < villa.icalImportUrls.length; i++) feeds.push(await syncFeed(villa, i));
  return {
    villa: villa.title,
    imported: feeds.reduce((n, f) => n + f.events, 0),
    errors: feeds.filter((f) => !f.ok).map((f) => `${describe(f.source)}: ${f.error}`),
    feeds,
  };
}

let running: Promise<VillaSyncResult[]> | null = null;

/** Syncs every villa's feeds. Concurrent calls share one run. */
export function syncAllIcalFeeds(): Promise<VillaSyncResult[]> {
  if (running) return running;
  running = (async () => {
    const villas = await Villa.find({ 'icalImportUrls.0': { $exists: true } });
    const results: VillaSyncResult[] = [];
    for (const villa of villas) results.push(await syncVillaFeeds(villa));
    return results;
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Starts the background sync: once now, then every SYNC_INTERVAL_MINUTES. */
export function startIcalScheduler(): void {
  const run = async () => {
    try {
      const results = await syncAllIcalFeeds();
      const feeds = results.flatMap((r) => r.feeds);
      if (!feeds.length) return;
      const failed = results.flatMap((r) => r.errors.map((e) => `${r.villa}: ${e}`));
      console.log(
        `Calendar sync: ${feeds.filter((f) => f.ok).length}/${feeds.length} feeds ok, ` +
          `${feeds.reduce((n, f) => n + f.events, 0)} upcoming blocks, ${feeds.reduce((n, f) => n + f.removed, 0)} released`
      );
      for (const f of failed) console.error(`Calendar sync failed: ${f}`);
    } catch (err) {
      console.error('Calendar sync error:', (err as Error).message);
    }
  };
  void run();
  setInterval(run, SYNC_INTERVAL_MINUTES * 60_000).unref();
}
