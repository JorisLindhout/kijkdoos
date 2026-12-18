import {
  isPeakAngerState,
  PEAK_SHORT_STREAK,
  type Mood,
  type VisitSummary,
} from "./brain/schema";
import {
  defaultChairUV,
  getBadChair,
  getChairUV,
  getLightOn,
  hydrateFurniture,
  type ChairUV,
} from "./scene/furniture";
import { type ShoeboxMetrics } from "./scene/shoebox";

const KEY = "kijkdoos.visit.v1";
const LOG_CAP = 40;
const SHORT_MS = 30_000;
const LONG_MS = 120_000;
/** Visibility flicker / HMR: too short to count as a visit. */
const BLIP_MS = 2_000;
/** Tab-switch grace: come back within this and the visit continues. */
const HIDE_GRACE_MS = 20_000;

export type { Mood, VisitSummary };

export type VisitRow = {
  endedAt: number;
  durationMs: number;
  poked: boolean;
  maxStareS: number;
  sat: boolean;
  lightOn: boolean;
  mood: Mood;
};

type Save = {
  chair: ChairUV;
  lightOn: boolean;
  log: VisitRow[];
  badChair: ChairUV[];
};

export type LiveVisit = {
  startedAt: number;
  mood: Mood;
  poked: boolean;
  maxStareS: number;
  sat: boolean;
  failCount: number;
  visibleMs: number;
  lastVisibleAt: number;
  hidden: boolean;
};

let live: LiveVisit | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let visitGen = 0;

function emptySave(metrics?: ShoeboxMetrics): Save {
  return {
    chair: metrics ? defaultChairUV(metrics) : { u: 0.82, v: 0.78, yaw: (-60 * Math.PI) / 180 },
    lightOn: true,
    log: [],
    badChair: [],
  };
}

function loadSave(metrics?: ShoeboxMetrics): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptySave(metrics);
    const parsed = JSON.parse(raw) as Partial<Save>;
    return {
      chair: parsed.chair ?? emptySave(metrics).chair,
      lightOn: parsed.lightOn ?? true,
      log: Array.isArray(parsed.log) ? parsed.log.slice(-LOG_CAP) : [],
      badChair: Array.isArray(parsed.badChair) ? parsed.badChair.slice(-LOG_CAP) : [],
    };
  } catch {
    return emptySave(metrics);
  }
}

function writeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* quota */
  }
}

export function moodFromLog(log: VisitRow[]): Mood {
  if (log.length === 0) return "shy";
  const last = log[log.length - 1];
  const lastFive = log.slice(-5);
  let shortStreak = 0;
  for (let i = log.length - 1; i >= 0; i -= 1) {
    if (log[i].durationMs < SHORT_MS) shortStreak += 1;
    else break;
  }
  if (shortStreak >= PEAK_SHORT_STREAK) return "angry";
  if (lastFive.filter((row) => row.durationMs >= LONG_MS).length >= 3) return "happy";
  if (last.durationMs >= LONG_MS) return "happy";
  return "calm";
}

export function summarizeLog(log: VisitRow[]): VisitSummary {
  const last10 = log.slice(-10);
  const last5 = log.slice(-5);
  let shortStreak = 0;
  for (let i = log.length - 1; i >= 0; i -= 1) {
    if (log[i].durationMs < SHORT_MS) shortStreak += 1;
    else break;
  }
  return {
    visitCount: log.length,
    shortStreak,
    longInLastFive: last5.filter((row) => row.durationMs >= LONG_MS).length,
    neverSatLast10: last10.length > 0 && last10.every((row) => !row.sat),
    pokeRateLast10: last10.filter((row) => row.poked).length,
    darkHabit: last5.filter((row) => !row.lightOn).length >= 3,
    lastDurationsMs: log.slice(-5).map((row) => row.durationMs),
  };
}

export function hydrateVisit(metrics: ShoeboxMetrics): { mood: Mood; summary: VisitSummary } {
  cancelHideTimer();
  if (live) {
    resumeVisit();
    return { mood: live.mood, summary: summarizeLog(loadSave(metrics).log) };
  }
  const save = loadSave(metrics);
  hydrateFurniture(
    { chair: save.chair, lightOn: save.lightOn, badChair: save.badChair },
    metrics,
  );
  const mood = moodFromLog(save.log);
  const now = Date.now();
  visitGen += 1;
  live = {
    startedAt: now,
    mood,
    poked: false,
    maxStareS: 0,
    sat: false,
    failCount: 0,
    visibleMs: 0,
    lastVisibleAt: now,
    hidden: false,
  };
  return { mood, summary: summarizeLog(save.log) };
}

function cancelHideTimer() {
  if (hideTimer == null) return;
  clearTimeout(hideTimer);
  hideTimer = null;
}

function visibleMs(now = Date.now()) {
  if (!live) return 0;
  if (live.hidden) return live.visibleMs;
  return live.visibleMs + Math.max(0, now - live.lastVisibleAt);
}

function pauseVisit() {
  if (!live || live.hidden) return;
  live.visibleMs = visibleMs();
  live.hidden = true;
}

function resumeVisit() {
  if (!live) return;
  live.hidden = false;
  live.lastVisibleAt = Date.now();
}

/** Hidden tab: pause the clock; end the visit if they stay away. */
export function scheduleEndVisit() {
  pauseVisit();
  if (hideTimer != null) return;
  hideTimer = setTimeout(() => {
    hideTimer = null;
    endVisit();
  }, HIDE_GRACE_MS);
}

export function noteVisitPoke() {
  if (live) live.poked = true;
}

export function noteVisitSit() {
  if (live) live.sat = true;
}

export function noteVisitStare(seconds: number) {
  if (live) live.maxStareS = Math.max(live.maxStareS, seconds);
}

export function getVisitGen() {
  return visitGen;
}

export function getLiveMood(): Mood {
  return live?.mood ?? "shy";
}

export function getFailCount() {
  return live?.failCount ?? 0;
}

export function isPeakAnger() {
  return isPeakAngerState(getLiveMood(), getVisitSummary().shortStreak, getFailCount());
}

export function noteVisitFail() {
  if (!live) return;
  live.failCount += 1;
}

export function getVisitSummary(): VisitSummary {
  return summarizeLog(loadSave().log);
}

export function endVisit() {
  cancelHideTimer();
  if (!live) return;
  const durationMs = Math.max(0, visibleMs());
  const row: Omit<VisitRow, "lightOn"> = {
    endedAt: Date.now(),
    durationMs,
    poked: live.poked,
    maxStareS: live.maxStareS,
    sat: live.sat,
    mood: live.mood,
  };
  live = null;
  if (durationMs < BLIP_MS) return;
  const save = loadSave();
  save.chair = getChairUV();
  save.lightOn = getLightOn();
  save.badChair = getBadChair();
  save.log.push({ ...row, lightOn: save.lightOn });
  save.log = save.log.slice(-LOG_CAP);
  writeSave(save);
}

export function persistFurnitureNow() {
  const save = loadSave();
  save.chair = getChairUV();
  save.lightOn = getLightOn();
  save.badChair = getBadChair();
  writeSave(save);
}
