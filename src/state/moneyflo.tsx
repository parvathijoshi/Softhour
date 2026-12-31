import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, doc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { moneyfloAuth, moneyfloDb } from '../firebase';
import {
  normalizeBudget,
  normalizeCategory,
  normalizeHousehold,
  normalizeMember,
  normalizeTransaction,
  type MfBudget,
  type MfCategory,
  type MfHousehold,
  type MfMember,
  type MfScope,
  type MfTransaction,
} from '../lib/moneyflo';
import type { AuthResult } from './planner';

export type MoneyfloStatus = 'disconnected' | 'connecting' | 'no-household' | 'ready' | 'error';

export interface MoneyfloContextValue {
  user: { uid: string; email: string } | null;
  authReady: boolean;
  status: MoneyfloStatus;
  error: string | null;
  household: MfHousehold | null;
  members: MfMember[];
  categories: MfCategory[];
  budgets: MfBudget[];
  transactions: MfTransaction[];
  scope: MfScope;
  setScope: (scope: MfScope) => void;
  connect: (email: string, password: string) => Promise<AuthResult>;
  disconnect: () => Promise<void>;
}

const MoneyfloContext = createContext<MoneyfloContextValue | null>(null);

function moneyfloAuthError(err: unknown): string {
  const code = (err as { code?: string } | null)?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'That email address doesn’t look right.';
    case 'auth/missing-password':
      return 'Enter your MoneyFlo password.';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password don’t match a MoneyFlo account.';
    case 'auth/too-many-requests':
      return 'Too many tries — wait a little, then try again.';
    case 'auth/network-request-failed':
      return 'You seem to be offline. Try again once you’re connected.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'MoneyFlo sign-in isn’t available right now.';
    default:
      return 'Couldn’t connect to MoneyFlo. Please try again.';
  }
}

export function MoneyfloProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ uid: string; email: string } | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [status, setStatus] = useState<MoneyfloStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [household, setHousehold] = useState<MfHousehold | null>(null);
  const [members, setMembers] = useState<MfMember[]>([]);
  const [categories, setCategories] = useState<MfCategory[]>([]);
  const [budgets, setBudgets] = useState<MfBudget[]>([]);
  const [transactions, setTransactions] = useState<MfTransaction[]>([]);
  const [scope, setScope] = useState<MfScope>('me');

  useEffect(() => {
    return onAuthStateChanged(moneyfloAuth, (u: User | null) => {
      setUser(u ? { uid: u.uid, email: u.email ?? '' } : null);
      setAuthReady(true);
    });
  }, []);

  const uid = user?.uid ?? null;

  // Follow the signed-in MoneyFlo member's household and its budget data.
  useEffect(() => {
    if (!uid) {
      setHousehold(null);
      setMembers([]);
      setCategories([]);
      setBudgets([]);
      setTransactions([]);
      setError(null);
      setStatus('disconnected');
      return;
    }

    let cancelled = false;
    let householdId: string | null = null;
    let houseUnsubs: Unsubscribe[] = [];

    const clearHousehold = () => {
      for (const unsub of houseUnsubs) unsub();
      houseUnsubs = [];
    };

    const fail = (err: unknown) => {
      if (cancelled) return;
      const code = (err as { code?: string } | null)?.code ?? '';
      setError(
        code === 'permission-denied'
          ? 'This MoneyFlo account can’t read that household.'
          : 'Couldn’t reach MoneyFlo. Check your connection and try again.',
      );
      setStatus('error');
    };

    const attachHousehold = (hid: string) => {
      clearHousehold();
      setStatus('connecting');
      setError(null);
      setHousehold(null);
      setMembers([]);
      setCategories([]);
      setBudgets([]);
      setTransactions([]);
      const loaded = new Set<string>();
      const mark = (name: string) => {
        loaded.add(name);
        if (!cancelled && loaded.size >= 5) setStatus('ready');
      };

      houseUnsubs.push(
        onSnapshot(
          doc(moneyfloDb, 'households', hid),
          (snap) => {
            if (cancelled) return;
            const h = snap.exists() ? normalizeHousehold(snap.id, snap.data()) : null;
            if (!h) {
              setError('That MoneyFlo household no longer exists.');
              setStatus('error');
              return;
            }
            setHousehold(h);
            mark('household');
          },
          fail,
        ),
      );
      houseUnsubs.push(
        onSnapshot(
          collection(moneyfloDb, 'households', hid, 'members'),
          (snap) => {
            if (cancelled) return;
            setMembers(snap.docs.map((d) => normalizeMember(d.id, d.data())));
            mark('members');
          },
          fail,
        ),
      );
      houseUnsubs.push(
        onSnapshot(
          collection(moneyfloDb, 'households', hid, 'categories'),
          (snap) => {
            if (cancelled) return;
            setCategories(snap.docs.map((d) => normalizeCategory(d.id, d.data())));
            mark('categories');
          },
          fail,
        ),
      );
      houseUnsubs.push(
        onSnapshot(
          collection(moneyfloDb, 'households', hid, 'budgets'),
          (snap) => {
            if (cancelled) return;
            const rows: MfBudget[] = [];
            for (const d of snap.docs) {
              const b = normalizeBudget(d.id, d.data());
              if (b) rows.push(b);
            }
            setBudgets(rows);
            mark('budgets');
          },
          fail,
        ),
      );
      houseUnsubs.push(
        onSnapshot(
          collection(moneyfloDb, 'households', hid, 'transactions'),
          (snap) => {
            if (cancelled) return;
            const rows: MfTransaction[] = [];
            for (const d of snap.docs) {
              const t = normalizeTransaction(d.id, d.data());
              if (t) rows.push(t);
            }
            setTransactions(rows);
            mark('transactions');
          },
          fail,
        ),
      );
    };

    setStatus('connecting');
    setError(null);
    const unsubPointer = onSnapshot(
      doc(moneyfloDb, 'users', uid),
      (snap) => {
        if (cancelled) return;
        const pointer = snap.exists()
          ? (snap.data() as { householdID?: unknown }).householdID
          : undefined;
        if (typeof pointer !== 'string' || !pointer) {
          clearHousehold();
          householdId = null;
          setHousehold(null);
          setMembers([]);
          setCategories([]);
          setBudgets([]);
          setTransactions([]);
          setError(null);
          setStatus('no-household');
          return;
        }
        if (pointer === householdId) return;
        householdId = pointer;
        attachHousehold(pointer);
      },
      fail,
    );

    return () => {
      cancelled = true;
      unsubPointer();
      clearHousehold();
    };
  }, [uid]);

  const connect = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      await signInWithEmailAndPassword(moneyfloAuth, email.trim(), password);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: moneyfloAuthError(err) };
    }
  }, []);

  const disconnect = useCallback(async () => {
    await signOut(moneyfloAuth);
  }, []);

  const value = useMemo<MoneyfloContextValue>(
    () => ({
      user,
      authReady,
      status,
      error,
      household,
      members,
      categories,
      budgets,
      transactions,
      scope,
      setScope,
      connect,
      disconnect,
    }),
    [
      user,
      authReady,
      status,
      error,
      household,
      members,
      categories,
      budgets,
      transactions,
      scope,
      connect,
      disconnect,
    ],
  );

  return <MoneyfloContext.Provider value={value}>{children}</MoneyfloContext.Provider>;
}

export function useMoneyflo(): MoneyfloContextValue {
  const ctx = useContext(MoneyfloContext);
  if (!ctx) throw new Error('useMoneyflo must be used inside <MoneyfloProvider>');
  return ctx;
}
