export const GOAL_TOTAL = 10_000_000;
export const MALA_SIZE = 108;
export const EVENT_START_DAY = '2027-01-22';
export const EVENT_END_DAY = '2027-01-30';
export const POSTER_ARCHIVE_AFTER_MS = Date.parse('2027-01-31T23:59:59.999+05:30');
export const IST_OFFSET_MS = 19_800_000; // +05:30

export const UUID_V4_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export const IN_PHONE_RE = /^\+91[6-9]\d{9}$/;

export function normalizeIndianPhone(input) {
  if (typeof input !== 'string') return null;
  const cleaned = input.replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(cleaned) ? '+91' + cleaned : null;
}

export function todayIST(t = Date.now()) {
  return new Date(t + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function formatTimeIST(t = Date.now()) {
  const iso = new Date(t + IST_OFFSET_MS).toISOString();
  return `${iso.slice(11, 19)} IST`;
}

export function validDay(d, t = Date.now()) {
  return /^\d{4}-\d\d-\d\d$/.test(d) && [todayIST(t), todayIST(t - 86_400_000)].includes(d);
}

export function phaseForDay(d) {
  if (d < EVENT_START_DAY) return 'practice';
  if (d <= EVENT_END_DAY) return 'event';
  return 'after';
}

export function shouldShowOpeningPoster(nowMs = Date.now(), archiveAfterMs = POSTER_ARCHIVE_AFTER_MS) {
  if (!Number.isFinite(archiveAfterMs)) return true;
  return nowMs <= archiveAfterMs;
}

export function malaProgress(total) {
  const safe = Math.max(0, Math.floor(Number(total) || 0));
  const completedMalas = Math.floor(safe / MALA_SIZE);
  const beadInRound = safe === 0 ? 0 : ((safe - 1) % MALA_SIZE) + 1;
  const isCompleteRing = beadInRound === MALA_SIZE;
  return { total: safe, beadInRound, completedMalas, isCompleteRing };
}

export function goalProgress(count, target = GOAL_TOTAL) {
  const safe = Math.max(0, Number(count) || 0);
  const ratio = target > 0 ? safe / target : 0;
  return {
    count: safe,
    reached: safe >= target,
    fillPercent: Math.min(ratio * 100, 100),
    displayPercent: (ratio * 100).toFixed(2) + '%',
  };
}

export function computeDailyHistory(daysMap = {}) {
  const ascending = Object.entries(daysMap)
    .filter(([d, n]) => /^\d{4}-\d\d-\d\d$/.test(d) && Number(n) > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  let cumulativeJap = 0;
  const rows = ascending.map(([d, rawN]) => {
    const n = Math.max(0, Math.floor(Number(rawN) || 0));
    const prevMalas = Math.floor(cumulativeJap / MALA_SIZE);
    cumulativeJap += n;
    const cumulativeMalas = Math.floor(cumulativeJap / MALA_SIZE);
    return {
      date: d,
      count: n,
      phase: phaseForDay(d),
      dayMalasCompleted: cumulativeMalas - prevMalas,
      cumulativeJap,
      cumulativeMalas,
    };
  });

  const eventJap = rows.reduce((sum, r) => sum + (r.phase === 'event' ? r.count : 0), 0);
  const practiceJap = rows.reduce((sum, r) => sum + (r.phase === 'practice' ? r.count : 0), 0);
  const afterJap = rows.reduce((sum, r) => sum + (r.phase === 'after' ? r.count : 0), 0);

  return {
    totalJap: cumulativeJap,
    totalMalas: Math.floor(cumulativeJap / MALA_SIZE),
    eventJap,
    practiceJap,
    afterJap,
    rowsDescending: rows.slice().reverse(),
  };
}

export function isHttpsUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidDisplayName(name) {
  return typeof name === 'string' && name.trim().length >= 1 && name.trim().length <= 70 && /\p{L}/u.test(name);
}

export function safeDeviceId(value) {
  return typeof value === 'string' && UUID_V4_RE.test(value) ? value : null;
}
