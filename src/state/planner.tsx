import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  Book,
  CalEvent,
  DayNote,
  EventCategory,
  Habit,
  IconKey,
  PlannerData,
  SkyMood,
  SkyPreference,
  Theme,
  Transaction,
  ViewKey,
} from '../types';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { dateKey, getSkyMood } from '../lib/date';
import {
  gardenLevel,
  gardenStats,
  habitAmount,
  isComplete,
  milestoneStatus,
  singularize,
  type GardenLevelInfo,
  type GardenStats,
} from '../lib/garden';
import { TILE_COLOR_ORDER } from '../lib/theme';
import { createBlank, createSeed } from './seed';

const STORAGE_KEY = 'softhour.v1';
const SYNC_META_KEY = 'softhour.sync.v1';
const VIEW_KEYS: ViewKey[] = ['today', 'garden', 'budget', 'reading', 'calendar'];

let seq = 0;
const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${(seq += 1).toString(36)}`;

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';

export interface AccountInfo {
  uid: string;
  email: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

interface SyncMeta {
  deviceId: string;
  /** When this device last changed the planner (or adopted a cloud copy). */
  updatedAt: number;
  ownerUid?: string;
}

function loadSyncMeta(): SyncMeta {
  try {
    const raw = window.localStorage.getItem(SYNC_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SyncMeta> | null;
      if (parsed && typeof parsed.deviceId === 'string' && typeof parsed.updatedAt === 'number') {
        return {
          deviceId: parsed.deviceId,
          updatedAt: parsed.updatedAt,
          ownerUid: typeof parsed.ownerUid === 'string' ? parsed.ownerUid : undefined,
        };
      }
    }
  } catch {
    // Fall through to fresh sync metadata.
  }
  return {
    deviceId: `device-${Math.random().toString(36).slice(2, 10)}`,
    updatedAt: 0,
  };
}

function saveSyncMeta(meta: SyncMeta) {
  try {
    window.localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage failures — sync still works for this session.
  }
}

function isPlannerData(value: unknown): value is PlannerData {
  const p = value as Partial<PlannerData> | null;
  return Boolean(
    p &&
      typeof p === 'object' &&
      p.version === 1 &&
      Array.isArray(p.habits) &&
      Array.isArray(p.transactions) &&
      Array.isArray(p.books) &&
      Array.isArray(p.events) &&
      Array.isArray(p.categories) &&
      p.profile &&
      typeof p.profile === 'object' &&
      p.logs &&
      typeof p.logs === 'object' &&
      (p.theme === 'plum' || p.theme === 'light'),
  );
}

/** True when a planner has no habits, logs, money, books, events or notes yet. */
function isEmptyPlanner(d: PlannerData): boolean {
  if (d.habits.length || d.transactions.length || d.books.length || d.events.length) return false;
  if (Object.keys(d.notes).length) return false;
  for (const byDay of Object.values(d.logs)) {
    if (byDay && Object.keys(byDay).length) return false;
  }
  return true;
}

function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string } | null)?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address doesn’t look right.';
    case 'auth/missing-password':
    case 'auth/weak-password':
      return 'Use at least 6 characters for your password.';
    case 'auth/email-already-in-use':
      return 'There’s already an account with that email. Try signing in instead.';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password don’t match.';
    case 'auth/too-many-requests':
      return 'Too many tries — wait a little, then try again.';
    case 'auth/network-request-failed':
      return 'You seem to be offline. Try again once you’re connected.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Email sign-in isn’t switched on for this project yet.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export interface TimerState {
  habitId: string;
  status: 'running' | 'paused';
  /** Seconds banked before the current running stretch. */
  elapsedSec: number;
  /** Seconds already written to today's log. */
  committedSec: number;
  startedAt: number | null;
}

export interface ToastItem {
  id: number;
  text: string;
}

export interface NewHabitInput {
  name: string;
  type: 'count' | 'timer';
  target: number;
  unit: string;
  step: number;
}

export interface NewTransactionInput {
  date: string;
  description: string;
  amount: number;
  type: 'expense' | 'income';
  categoryId: string;
}

export interface NewBookInput {
  title: string;
  author: string;
  totalPages: number;
  status: 'reading' | 'want';
}

export interface NewEventInput {
  date: string;
  time: string;
  title: string;
  category: EventCategory;
}

interface PlannerContextValue {
  data: PlannerData;
  today: Date;
  todayStr: string;
  skyMood: SkyMood;
  view: ViewKey;
  setView: (view: ViewKey) => void;
  selectedHabitId: string | null;
  selectedHabit: Habit | null;
  selectHabit: (id: string) => void;
  setTheme: (theme: Theme) => void;
  setName: (name: string) => void;
  setSkyPreference: (pref: SkyPreference) => void;
  resetDemo: () => void;
  /** First-run welcome: either a clean planner or the sample day. */
  completeOnboarding: (name: string, mode: 'fresh' | 'sample') => void;
  /** Clear everything and begin again (keeps name, theme and sky). */
  startFresh: () => void;
  account: AccountInfo | null;
  authReady: boolean;
  syncStatus: SyncStatus;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOutAccount: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  incrementHabit: (id: string, delta: number) => void;
  toggleHabit: (id: string) => void;
  addHabit: (input: NewHabitInput) => void;
  removeHabit: (id: string) => void;
  addTransaction: (input: NewTransactionInput) => void;
  removeTransaction: (id: string) => void;
  setCategoryLimit: (id: string, limit: number) => void;
  addBook: (input: NewBookInput) => void;
  advanceBook: (id: string, delta: number) => void;
  finishBook: (id: string) => void;
  startBook: (id: string) => void;
  removeBook: (id: string) => void;
  addEvent: (input: NewEventInput) => void;
  removeEvent: (id: string) => void;
  setNote: (key: string, patch: Partial<DayNote>) => void;
  timer: TimerState | null;
  timerElapsedSec: number;
  startTimer: (habitId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  finishTimer: () => void;
  stats: GardenStats;
  level: GardenLevelInfo;
  milestones: ReturnType<typeof milestoneStatus>;
  toasts: ToastItem[];
  pushToast: (text: string) => void;
  dismissToast: (id: number) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const PlannerCtx = createContext<PlannerContextValue | null>(null);

function loadData(): PlannerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (isPlannerData(parsed)) {
        const stored = parsed as PlannerData;
        return {
          ...createSeed(new Date()),
          ...stored,
          notes: stored.notes ?? {},
          // Data saved before the welcome screen existed was already in use.
          profile: { ...stored.profile, onboarded: stored.profile.onboarded ?? true },
        };
      }
    }
  } catch {
    // Storage can be unavailable or hold old data — fall through to a fresh seed.
  }
  return createSeed(new Date());
}

function readHash(): ViewKey {
  if (typeof window === 'undefined') return 'today';
  const h = window.location.hash.replace(/^#\/?/, '');
  return (VIEW_KEYS as string[]).includes(h) ? (h as ViewKey) : 'today';
}

const elapsedOf = (t: TimerState) =>
  t.elapsedSec +
  (t.status === 'running' && t.startedAt != null ? (Date.now() - t.startedAt) / 1000 : 0);

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PlannerData>(loadData);
  const [today] = useState(() => new Date());
  const todayStr = dateKey(today);

  const [view, setViewState] = useState<ViewKey>(readHash);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(
    () => data.habits[0]?.id ?? null,
  );
  const [timer, setTimerState] = useState<TimerState | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [, forceTick] = useReducer((x: number) => x + 1, 0);

  const dataRef = useRef(data);
  const timerRef = useRef<TimerState | null>(null);
  const toastSeq = useRef(0);
  const suppressUnlockRef = useRef(false);

  // ---- cloud sync state (everything still works signed out, on this device) ----
  const syncMetaRef = useRef<SyncMeta | null>(null);
  if (syncMetaRef.current === null) syncMetaRef.current = loadSyncMeta();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const userRef = useRef<User | null>(null);
  const sessionRef = useRef(0);
  const remoteUnsubRef = useRef<Unsubscribe | null>(null);
  const uploadTimerRef = useRef<number | null>(null);
  const lastRemoteTsRef = useRef(0);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // Persist every change.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage failures (private mode, quota) — the app still works in memory.
    }
  }, [data]);

  // Theme attribute on <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', data.theme === 'plum' ? '#16111d' : '#f6efe3');
    document
      .querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
      ?.setAttribute('content', data.theme === 'plum' ? 'black-translucent' : 'default');
  }, [data.theme]);

  // Hash routing.
  useEffect(() => {
    const onHash = () => setViewState(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const setView = useCallback((next: ViewKey) => {
    setViewState(next);
    if (readHash() !== next) window.history.replaceState(null, '', `#/${next}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setTimer = useCallback((next: TimerState | null) => {
    timerRef.current = next;
    setTimerState(next);
  }, []);

  /** Push the local planner to the signed-in account's private cloud doc. */
  const uploadNow = useCallback(async () => {
    const user = userRef.current;
    if (!user) return;
    const session = sessionRef.current;
    const meta = syncMetaRef.current!;
    if (!meta.updatedAt) {
      meta.updatedAt = Date.now();
      saveSyncMeta(meta);
    }
    const ts = meta.updatedAt;
    setSyncStatus(navigator.onLine === false ? 'offline' : 'syncing');
    try {
      // Firestore rejects `undefined` values; a JSON round-trip strips them.
      const payload = JSON.parse(JSON.stringify(dataRef.current)) as PlannerData;
      await setDoc(doc(db, 'users', user.uid), {
        data: payload,
        updatedAt: ts,
        updatedBy: meta.deviceId,
      });
      if (sessionRef.current !== session || !userRef.current) return;
      meta.ownerUid = user.uid;
      saveSyncMeta(meta);
      lastRemoteTsRef.current = Math.max(lastRemoteTsRef.current, ts);
      setSyncStatus(navigator.onLine === false ? 'offline' : 'synced');
    } catch {
      if (sessionRef.current !== session || !userRef.current) return;
      setSyncStatus(navigator.onLine === false ? 'offline' : 'error');
    }
  }, []);

  const scheduleUpload = useCallback(() => {
    if (!userRef.current) return;
    if (uploadTimerRef.current != null) window.clearTimeout(uploadTimerRef.current);
    uploadTimerRef.current = window.setTimeout(() => {
      uploadTimerRef.current = null;
      void uploadNow();
    }, 700);
  }, [uploadNow]);

  /** Called for every local change: stamps the device clock and schedules a sync. */
  const markLocalChange = useCallback(() => {
    syncMetaRef.current!.updatedAt = Date.now();
    saveSyncMeta(syncMetaRef.current!);
    if (userRef.current) {
      setSyncStatus(navigator.onLine === false ? 'offline' : 'syncing');
      scheduleUpload();
    }
  }, [scheduleUpload]);

  /**
   * Apply a new planner state. `track` marks it as a local edit worth syncing;
   * the first-run welcome screen passes false so a fresh device never looks
   * "newer" than an existing cloud copy it is about to sign in to.
   */
  const apply = useCallback(
    (next: PlannerData, track = true) => {
      dataRef.current = next;
      setData(next);
      if (track) markLocalChange();
    },
    [markLocalChange],
  );

  /** Adopt a newer cloud copy without treating it as a local edit. */
  const adoptRemote = useCallback(
    (remote: PlannerData, ts: number) => {
      const meta = syncMetaRef.current!;
      suppressUnlockRef.current = true;
      const next: PlannerData = {
        ...remote,
        notes: remote.notes ?? {},
        profile: { ...remote.profile, onboarded: remote.profile.onboarded ?? true },
      };
      dataRef.current = next;
      setData(next);
      meta.updatedAt = ts;
      meta.ownerUid = userRef.current?.uid;
      saveSyncMeta(meta);
      lastRemoteTsRef.current = Math.max(lastRemoteTsRef.current, ts);
      setSelectedHabitId((prev) =>
        prev && next.habits.some((h) => h.id === prev) ? prev : next.habits[0]?.id ?? null,
      );
      if (timerRef.current && !next.habits.some((h) => h.id === timerRef.current!.habitId)) {
        setTimer(null);
      }
    },
    [setTimer],
  );

  /** Sign-in session: reconcile local vs cloud once, then follow live changes. */
  const startCloudSession = useCallback(
    (user: User) => {
      remoteUnsubRef.current?.();
      remoteUnsubRef.current = null;
      if (uploadTimerRef.current != null) {
        window.clearTimeout(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }
      lastRemoteTsRef.current = 0;
      const session = ++sessionRef.current;
      const meta = syncMetaRef.current!;
      const ref = doc(db, 'users', user.uid);
      let settled = false;
      setSyncStatus(navigator.onLine === false ? 'offline' : 'syncing');

      const reconcile = async (remote: { data?: unknown; updatedAt?: number } | undefined) => {
        const remoteTs = remote && typeof remote.updatedAt === 'number' ? remote.updatedAt : 0;
        lastRemoteTsRef.current = Math.max(lastRemoteTsRef.current, remoteTs);
        if (remote && isPlannerData(remote.data)) {
          // Newer cloud copy wins. A device that is still untouched (fresh
          // onboarding, never edited, or an empty meadow) adopts the cloud too,
          // so signing in on a new phone never overwrites real history with a blank page.
          const untouched = meta.updatedAt === 0 || isEmptyPlanner(dataRef.current);
          if (remoteTs > meta.updatedAt || untouched) {
            adoptRemote(remote.data, remoteTs);
            setSyncStatus(navigator.onLine === false ? 'offline' : 'synced');
            return;
          }
        }
        if (meta.updatedAt === 0) {
          meta.updatedAt = Date.now();
          saveSyncMeta(meta);
        }
        await uploadNow();
      };

      remoteUnsubRef.current = onSnapshot(
        ref,
        (snap) => {
          if (sessionRef.current !== session) return;
          const docData = snap.data() as { data?: unknown; updatedAt?: number } | undefined;
          if (!settled) {
            // While offline with no cached copy, wait for the server's answer
            // before deciding whether to upload — never overwrite blind.
            if (snap.metadata.fromCache && !snap.exists()) {
              setSyncStatus(navigator.onLine === false ? 'offline' : 'syncing');
              return;
            }
            settled = true;
            void reconcile(docData);
            return;
          }
          if (snap.metadata.hasPendingWrites || !docData) return;
          const remoteTs = typeof docData.updatedAt === 'number' ? docData.updatedAt : 0;
          lastRemoteTsRef.current = Math.max(lastRemoteTsRef.current, remoteTs);
          if (remoteTs > meta.updatedAt && isPlannerData(docData.data)) {
            adoptRemote(docData.data, remoteTs);
            setSyncStatus(navigator.onLine === false ? 'offline' : 'synced');
          } else if (remoteTs <= meta.updatedAt && uploadTimerRef.current === null) {
            setSyncStatus(navigator.onLine === false ? 'offline' : 'synced');
          }
        },
        () => {
          if (sessionRef.current === session) {
            setSyncStatus(navigator.onLine === false ? 'offline' : 'error');
          }
        },
      );
    },
    [adoptRemote, uploadNow],
  );

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      userRef.current = user;
      setAccount(user ? { uid: user.uid, email: user.email ?? '' } : null);
      setAuthReady(true);
      if (user) {
        startCloudSession(user);
      } else {
        sessionRef.current += 1;
        remoteUnsubRef.current?.();
        remoteUnsubRef.current = null;
        if (uploadTimerRef.current != null) {
          window.clearTimeout(uploadTimerRef.current);
          uploadTimerRef.current = null;
        }
        setSyncStatus('local');
      }
    });
    return () => {
      unsubAuth();
      sessionRef.current += 1;
      remoteUnsubRef.current?.();
      remoteUnsubRef.current = null;
    };
  }, [startCloudSession]);

  // Keep the sync pill honest when the connection drops and returns.
  useEffect(() => {
    if (!account) return;
    const onOffline = () => setSyncStatus('offline');
    const onOnline = () =>
      setSyncStatus((status) => (status === 'offline' ? 'syncing' : status));
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [account]);

  const pushToast = useCallback((text: string) => {
    toastSeq.current += 1;
    const id = toastSeq.current;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const selectHabit = useCallback((id: string) => {
    setSelectedHabitId(id);
  }, []);

  /** Writes a new amount for today, clamped to [0, target]. */
  const writeAmount = useCallback(
    (habitId: string, transform: (habit: Habit, cur: number) => number) => {
      const prev = dataRef.current;
      const habit = prev.habits.find((h) => h.id === habitId);
      if (!habit) return { changed: false, completedNow: false };
      const cur = habitAmount(prev.logs, habitId, todayStr);
      const raw = transform(habit, cur);
      const next = Math.round(Math.max(0, Math.min(habit.target, raw)) * 10) / 10;
      if (Math.abs(next - cur) < 1e-9) return { changed: false, completedNow: false };
      const log = { ...(prev.logs[habitId] ?? {}) };
      if (next <= 0) delete log[todayStr];
      else log[todayStr] = next;
      apply({ ...prev, logs: { ...prev.logs, [habitId]: log } });
      const completedNow = !isComplete(habit, cur) && isComplete(habit, next);
      return { changed: true, completedNow };
    },
    [apply, todayStr],
  );

  const incrementHabit = useCallback(
    (id: string, delta: number) => {
      const habit = dataRef.current.habits.find((h) => h.id === id);
      if (!habit || habit.type === 'timer') return;
      const res = writeAmount(id, (_h, cur) => cur + delta);
      if (res.completedNow) pushToast(`${habit.name} is in bloom.`);
    },
    [writeAmount, pushToast],
  );

  const toggleHabit = useCallback(
    (id: string) => {
      const habit = dataRef.current.habits.find((h) => h.id === id);
      if (!habit) return;
      const cur = habitAmount(dataRef.current.logs, id, todayStr);
      const complete = isComplete(habit, cur);
      const res = writeAmount(id, (h) => (complete ? 0 : h.target));
      if (timerRef.current?.habitId === id) setTimer(null);
      if (!complete && res.completedNow) pushToast(`${habit.name} is in bloom.`);
    },
    [setTimer, writeAmount, pushToast, todayStr],
  );

  const commitTimerMinutes = useCallback(
    (habitId: string, minutes: number) => {
      const habit = dataRef.current.habits.find((h) => h.id === habitId);
      if (!habit) return;
      const res = writeAmount(habitId, (_h, cur) => cur + minutes);
      if (res.completedNow) pushToast(`${habit.name} is in bloom.`);
    },
    [writeAmount, pushToast],
  );

  const startTimer = useCallback(
    (habitId: string) => {
      const habit = dataRef.current.habits.find((h) => h.id === habitId);
      if (!habit || habit.type !== 'timer') return;
      const active = timerRef.current;
      if (active) {
        if (active.habitId === habitId) {
          if (active.status === 'paused') {
            setTimer({ ...active, status: 'running', startedAt: Date.now() });
          } else {
            setTimer({ ...active, status: 'paused', elapsedSec: elapsedOf(active), startedAt: null });
          }
          return;
        }
        // Bank the other habit's session before switching.
        const elapsed = elapsedOf(active);
        commitTimerMinutes(active.habitId, (elapsed - active.committedSec) / 60);
      }
      const cur = habitAmount(dataRef.current.logs, habitId, todayStr);
      if (isComplete(habit, cur)) return;
      setTimer({
        habitId,
        status: 'running',
        elapsedSec: 0,
        committedSec: 0,
        startedAt: Date.now(),
      });
    },
    [commitTimerMinutes, setTimer, todayStr],
  );

  const pauseTimer = useCallback(() => {
    const t = timerRef.current;
    if (!t || t.status !== 'running') return;
    const elapsed = elapsedOf(t);
    commitTimerMinutes(t.habitId, (elapsed - t.committedSec) / 60);
    const prev = dataRef.current;
    const habit = prev.habits.find((h) => h.id === t.habitId);
    const cur = habit ? habitAmount(prev.logs, t.habitId, todayStr) : 0;
    if (!habit || isComplete(habit, cur)) {
      setTimer(null);
      return;
    }
    setTimer({
      ...t,
      status: 'paused',
      elapsedSec: elapsed,
      committedSec: elapsed,
      startedAt: null,
    });
  }, [commitTimerMinutes, setTimer, todayStr]);

  const resumeTimer = useCallback(() => {
    const t = timerRef.current;
    if (!t || t.status !== 'paused') return;
    setTimer({ ...t, status: 'running', startedAt: Date.now() });
  }, [setTimer]);

  const finishTimer = useCallback(() => {
    const t = timerRef.current;
    if (!t) return;
    const elapsed = elapsedOf(t);
    commitTimerMinutes(t.habitId, (elapsed - t.committedSec) / 60);
    setTimer(null);
  }, [commitTimerMinutes, setTimer]);

  // Tick while a timer runs; auto-complete when it reaches the daily target.
  const prevStatsRef = useRef<GardenStats | null>(null);
  useEffect(() => {
    if (!timer || timer.status !== 'running') return;
    const iv = window.setInterval(() => {
      const t = timerRef.current;
      if (!t || t.status !== 'running') return;
      const habit = dataRef.current.habits.find((h) => h.id === t.habitId);
      if (!habit) {
        setTimer(null);
        return;
      }
      if (elapsedOf(t) >= habit.target * 60) {
        commitTimerMinutes(t.habitId, habit.target);
        setTimer(null);
      }
      forceTick();
    }, 250);
    return () => window.clearInterval(iv);
  }, [timer, commitTimerMinutes, setTimer]);

  const addHabit = useCallback(
    (input: NewHabitInput) => {
      const prev = dataRef.current;
      const used = new Set(prev.habits.map((h) => h.color));
      const color =
        TILE_COLOR_ORDER.find((c) => !used.has(c)) ??
        TILE_COLOR_ORDER[prev.habits.length % TILE_COLOR_ORDER.length];
      const target = Math.max(1, Math.round(input.target || 1));
      const unit = input.type === 'timer' ? 'min' : input.unit.trim() || 'times';
      const icon: IconKey = input.type === 'timer' ? 'meditation' : 'sparkles';
      const habit: Habit = {
        id: uid('h'),
        name: input.name.trim() || 'New habit',
        icon,
        color,
        type: input.type,
        target,
        unit,
        step: input.type === 'timer' ? 5 : Math.max(1, Math.round(input.step || 1)),
        addLabel:
          input.type === 'timer' ? 'Start timer' : target === 1 ? 'Mark as done' : `Log 1 ${singularize(unit)}`,
        flower: prev.habits.length % 5,
      };
      apply({ ...prev, habits: [...prev.habits, habit] });
      setSelectedHabitId(habit.id);
      pushToast(`Planted “${habit.name}” in your garden.`);
    },
    [apply, pushToast],
  );

  const removeHabit = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      if (!prev.habits.some((h) => h.id === id)) return;
      const logs = { ...prev.logs };
      delete logs[id];
      const habits = prev.habits.filter((h) => h.id !== id);
      apply({ ...prev, habits, logs });
      if (timerRef.current?.habitId === id) setTimer(null);
      setSelectedHabitId((sel) => (sel === id ? (habits[0]?.id ?? null) : sel));
      pushToast('Habit removed from your garden.');
    },
    [apply, setTimer, pushToast],
  );

  const addTransaction = useCallback(
    (input: NewTransactionInput) => {
      const prev = dataRef.current;
      const entry: Transaction = {
        id: uid('t'),
        date: input.date,
        description:
          input.description.trim() || (input.type === 'income' ? 'Income' : 'Expense'),
        amount: Math.round(Math.abs(input.amount) * 100) / 100,
        type: input.type,
        categoryId: input.type === 'income' ? 'income' : input.categoryId,
      };
      apply({ ...prev, transactions: [entry, ...prev.transactions] });
      pushToast(input.type === 'income' ? 'Income added.' : 'Expense added.');
    },
    [apply, pushToast],
  );

  const removeTransaction = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      apply({ ...prev, transactions: prev.transactions.filter((t) => t.id !== id) });
    },
    [apply],
  );

  const setCategoryLimit = useCallback(
    (id: string, limit: number) => {
      const prev = dataRef.current;
      const value = Math.max(0, Math.round((Number.isFinite(limit) ? limit : 0) * 100) / 100);
      apply({
        ...prev,
        categories: prev.categories.map((c) => (c.id === id ? { ...c, limit: value } : c)),
      });
    },
    [apply],
  );

  const addBook = useCallback(
    (input: NewBookInput) => {
      const prev = dataRef.current;
      const total = Math.max(1, Math.round(input.totalPages || 1));
      const book: Book = {
        id: uid('b'),
        title: input.title.trim(),
        author: input.author.trim() || 'Unknown author',
        totalPages: total,
        currentPage: 0,
        status: input.status,
        cover: prev.books.length % 8,
      };
      apply({ ...prev, books: [...prev.books, book] });
      pushToast(`Added “${book.title}” to your shelf.`);
    },
    [apply, pushToast],
  );

  const advanceBook = useCallback(
    (id: string, delta: number) => {
      const prev = dataRef.current;
      const book = prev.books.find((b) => b.id === id);
      if (!book) return;
      const next = Math.max(0, Math.min(book.totalPages, book.currentPage + delta));
      if (next === book.currentPage) return;
      const finishedNow = next >= book.totalPages && delta > 0;
      const updated: Book = {
        ...book,
        currentPage: next,
        status: finishedNow ? 'finished' : book.status,
      };
      apply({ ...prev, books: prev.books.map((b) => (b.id === id ? updated : b)) });
      if (finishedNow) pushToast(`Finished “${book.title}”. Lovely.`);
    },
    [apply, pushToast],
  );

  const finishBook = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      const book = prev.books.find((b) => b.id === id);
      if (!book || book.status === 'finished') return;
      apply({
        ...prev,
        books: prev.books.map((b) =>
          b.id === id ? { ...b, currentPage: b.totalPages, status: 'finished' as const } : b,
        ),
      });
      pushToast(`Finished “${book.title}”. Lovely.`);
    },
    [apply, pushToast],
  );

  const startBook = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      apply({
        ...prev,
        books: prev.books.map((b) => (b.id === id ? { ...b, status: 'reading' as const } : b)),
      });
    },
    [apply],
  );

  const removeBook = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      apply({ ...prev, books: prev.books.filter((b) => b.id !== id) });
    },
    [apply],
  );

  const addEvent = useCallback(
    (input: NewEventInput) => {
      const prev = dataRef.current;
      const event: CalEvent = {
        id: uid('e'),
        date: input.date,
        time: input.time,
        title: input.title.trim(),
        category: input.category,
      };
      apply({ ...prev, events: [...prev.events, event] });
      pushToast('Added to your calendar.');
    },
    [apply, pushToast],
  );

  const removeEvent = useCallback(
    (id: string) => {
      const prev = dataRef.current;
      apply({ ...prev, events: prev.events.filter((e) => e.id !== id) });
    },
    [apply],
  );

  const setNote = useCallback(
    (key: string, patch: Partial<DayNote>) => {
      const prev = dataRef.current;
      const cur = prev.notes[key] ?? { mood: null, text: '' };
      apply({ ...prev, notes: { ...prev.notes, [key]: { ...cur, ...patch } } });
    },
    [apply],
  );

  const setTheme = useCallback(
    (theme: Theme) => apply({ ...dataRef.current, theme }),
    [apply],
  );

  const setName = useCallback(
    (name: string) => {
      const prev = dataRef.current;
      apply({
        ...prev,
        profile: { ...prev.profile, name: name.trim().slice(0, 24) || 'friend' },
      });
    },
    [apply],
  );

  const setSkyPreference = useCallback(
    (skyPreference: SkyPreference) => apply({ ...dataRef.current, skyPreference }),
    [apply],
  );

  const resetDemo = useCallback(() => {
    const seed = createSeed(new Date());
    const fresh: PlannerData = {
      ...seed,
      profile: {
        ...seed.profile,
        name: dataRef.current.profile.name.trim() || seed.profile.name,
        onboarded: true,
      },
    };
    suppressUnlockRef.current = true;
    setTimer(null);
    apply(fresh);
    setSelectedHabitId(fresh.habits[0]?.id ?? null);
    pushToast('Everything is back to the sample day.');
  }, [apply, setTimer, pushToast]);

  const startFresh = useCallback(() => {
    const prev = dataRef.current;
    const fresh = createBlank(prev.profile.name, prev.theme, prev.skyPreference);
    suppressUnlockRef.current = true;
    setTimer(null);
    apply(fresh);
    setSelectedHabitId(null);
    pushToast('A fresh start. Plant your first habit when you’re ready.');
  }, [apply, setTimer, pushToast]);

  const completeOnboarding = useCallback(
    (rawName: string, mode: 'fresh' | 'sample') => {
      const name = rawName.trim().slice(0, 24) || 'friend';
      const prev = dataRef.current;
      if (mode === 'fresh') {
        const fresh = createBlank(name, prev.theme, prev.skyPreference);
        suppressUnlockRef.current = true;
        setTimer(null);
        apply(fresh, false);
        setSelectedHabitId(null);
        pushToast(`Welcome, ${name}. Your meadow is ready when you are.`);
      } else {
        // Untracked: choosing the sample day on first run is not a local edit.
        apply({ ...prev, profile: { ...prev.profile, name, onboarded: true } }, false);
        pushToast(`Welcome, ${name}. Have a look around.`);
      }
    },
    [apply, pushToast, setTimer],
  );

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: authErrorMessage(err) };
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: authErrorMessage(err) };
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      return { ok: false, error: authErrorMessage(err) };
    }
  }, []);

  const signOutAccount = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Garden stats + gentle unlock announcements.
  const stats = useMemo(() => gardenStats(data, today), [data, today]);
  const level = useMemo(() => gardenLevel(stats.blooms), [stats.blooms]);
  const milestones = useMemo(() => milestoneStatus(stats), [stats]);

  useEffect(() => {
    const prev = prevStatsRef.current;
    prevStatsRef.current = stats;
    if (!prev) return;
    if (suppressUnlockRef.current) {
      suppressUnlockRef.current = false;
      return;
    }
    const prevMilestones = milestoneStatus(prev);
    for (const m of milestones) {
      const before = prevMilestones.find((x) => x.id === m.id);
      if (m.unlocked && before && !before.unlocked) {
        pushToast(`New in your garden: ${m.label.toLowerCase()}.`);
      }
    }
    if (level.index > gardenLevel(prev.blooms).index) {
      pushToast(`Your garden reached “${level.name}”.`);
    }
  }, [stats, milestones, level, pushToast]);

  const skyMood: SkyMood =
    data.skyPreference === 'auto' ? getSkyMood(new Date()) : data.skyPreference;

  const selectedHabit =
    data.habits.find((h) => h.id === selectedHabitId) ?? data.habits[0] ?? null;

  const timerElapsedSec = timer ? elapsedOf(timer) : 0;

  const value: PlannerContextValue = {
    data,
    today,
    todayStr,
    skyMood,
    view,
    setView,
    selectedHabitId: selectedHabit?.id ?? null,
    selectedHabit,
    selectHabit,
    setTheme,
    setName,
    setSkyPreference,
    resetDemo,
    completeOnboarding,
    startFresh,
    account,
    authReady,
    syncStatus,
    signUp,
    signIn,
    signOutAccount,
    sendPasswordReset,
    incrementHabit,
    toggleHabit,
    addHabit,
    removeHabit,
    addTransaction,
    removeTransaction,
    setCategoryLimit,
    addBook,
    advanceBook,
    finishBook,
    startBook,
    removeBook,
    addEvent,
    removeEvent,
    setNote,
    timer,
    timerElapsedSec,
    startTimer,
    pauseTimer,
    resumeTimer,
    finishTimer,
    stats,
    level,
    milestones,
    toasts,
    pushToast,
    dismissToast,
    settingsOpen,
    setSettingsOpen,
  };

  return <PlannerCtx.Provider value={value}>{children}</PlannerCtx.Provider>;
}

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerCtx);
  if (!ctx) throw new Error('usePlanner must be used inside <PlannerProvider>');
  return ctx;
}
