// Stats are sampled. A missing sample is distinct from a measured zero.
export const STREAM_LISTENER_HEADER = 'x-stream-listeners';
const MAX_SAMPLE_AGE_MS = 60_000;

export function parseListenerCount(value) {
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    value = Number(value);
  }
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function listenerCount(row) {
  return [
    row.current_listeners,
    row.listener_count,
    row.listeners?.current,
    row.listeners?.count,
    row.listeners,
  ].map(parseListenerCount).find((count) => count !== null) ?? null;
}

function sampleIsFresh(stamp, now) {
  if (stamp == null || stamp === '') return true;
  let time = Number(stamp);
  if (Number.isFinite(time)) {
    if (time < 1e12) time *= 1000;
  } else {
    time = Date.parse(stamp);
  }
  return Number.isFinite(time) && Math.abs(now - time) <= MAX_SAMPLE_AGE_MS;
}

function onlineState(value) {
  if ([true, 1, '1', 'true', 'online', 'live'].includes(value)) return true;
  if ([false, 0, '0', 'false', 'offline'].includes(value)) return false;
  return null;
}

export function normalizeStreamSnapshot(payload, allowedStations, normalizeStationId, now = Date.now()) {
  const rows = payload?.stations ?? payload?.streams ?? payload?.data?.stations;
  if (!rows || typeof rows !== 'object' || payload?.ok === false) return {};

  const globalStamp = payload.as_of ?? payload.data?.as_of;
  const map = {};
  for (const [key, row] of Object.entries(rows)) {
    if (!row || typeof row !== 'object') continue;
    const station = normalizeStationId(row.station_id ?? row.station ?? row.id) || normalizeStationId(key);
    if (!allowedStations.includes(station)) continue;
    const fresh = payload.stale !== true && row.stale !== true &&
      sampleIsFresh(row.as_of ?? globalStamp, now);
    const clean = (value) => typeof value === 'string' ? value.trim() : '';
    map[station] = {
      title: clean(row.title ?? row.now_playing?.title ?? row.now_playing),
      server_name: clean(row.server_name ?? row.station_name),
      stream_url: clean(row.stream_url ?? row.listenurl),
      online: fresh ? onlineState(row.online ?? row.status) : null,
      listeners: row.stats_available === false ? null : listenerCount(row),
      listenerFresh: fresh && row.stats_available !== false,
    };
  }
  return map;
}

/** Preserve useful metadata on a partial response and mark prior counts as stale. */
export function mergeStreamSnapshot(previous, sample, allowedStations, fallback = null, playingStation = null) {
  let changed = Object.keys(previous).length !== allowedStations.length;
  const next = {};
  for (const station of allowedStations) {
    const old = previous[station];
    const row = sample[station];
    const fallbackCount = fallback?.station === station ? fallback.count : null;
    const currentCount = row?.listenerFresh ? row.listeners : null;
    // A legacy aggregate zero conflicts with an active player or a prior
    // mount count. Wait for a new mount sample before replacing it with zero.
    const suspectZero = currentCount === 0 && (station === playingStation || old?.listenerSource === 'mount');
    const measured = fallbackCount ?? (suspectZero ? null : currentCount);
    const previousCount = suspectZero && old?.listeners === 0 ? null : old?.listeners;
    const listeners = measured ?? previousCount ?? (suspectZero ? null : row?.listeners) ?? null;
    const nextRow = {
      title: row?.title ?? old?.title ?? '',
      server_name: row?.server_name || old?.server_name || '',
      stream_url: row?.stream_url || old?.stream_url || '',
      online: fallbackCount > 0 ? true : row?.online ?? null,
      listeners,
      listenerSource: fallbackCount != null ? 'mount' : measured != null ? 'api' : old?.listenerSource ?? null,
      listenerState: measured != null ? 'live' : listeners != null ? 'stale' : 'unavailable',
    };
    const same = old && Object.keys(nextRow).every((key) => old[key] === nextRow[key]);
    next[station] = same ? old : nextRow;
    if (!same) changed = true;
  }
  return changed ? next : previous;
}

/** HEAD uses the public mount, carries no session credentials and opens no audio connection. */
export async function fetchMountListenerCount(url, signal) {
  const response = await fetch(url, { method: 'HEAD', signal });
  if (!response.ok) return null;
  return parseListenerCount(response.headers.get(STREAM_LISTENER_HEADER));
}
