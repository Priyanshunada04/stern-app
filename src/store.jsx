import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const KEY = 'stern-state-v1';

export const DEFAULT_PROFILE = {
  status: 'Student',
  campus: 'NYU Stern School of Business',
  gender: 'Male',
  sameGenderOnly: false,
  genderAsked: false,
  age: 24,
  budgetMin: 1000,
  budgetMax: 3200,
  anchor: 'stern',
  radius: 3,
  prefs: ['Quiet home', 'Non-smoking'],
};

const seedConversations = () => ({
  john: [
    { id: 'j1', from: 'them', text: 'Hey! We both saved that 2BR near Astor Place, right by Stern.', at: '9:30 AM' },
    { id: 'j2', from: 'me', text: 'Yes! It’s in our shared area and budget. Want to tour it this week?', at: '9:32 AM' },
    { id: 'j3', from: 'them', text: 'Definitely. Thursday after 4 works for me!', at: '9:33 AM' },
    { id: 'j4', from: 'them', kind: 'listing', listingId: 'astor-2br', at: '9:33 AM' },
  ],
  maya: [{ id: 'm1', from: 'them', text: 'Hi! I saw we both saved the Astor Place 2BR. Want to tour it together?', at: 'Yesterday' }],
  alex: [{ id: 'a1', from: 'them', text: 'Hi! Are you still looking for a place for September?', at: 'Mon' }],
});

export const initialState = () => ({
  account: null, // { firstName, lastName, email }
  signedIn: false,
  onboarded: false,
  profile: { ...DEFAULT_PROFILE },
  savedListings: ['astor-2br'],
  tours: [], // { id, listingId, type, date, time, withRoommate, note, createdAt, checklist }
  roommateRequests: {}, // id -> ISO time
  passed: [],
  conversations: seedConversations(),
  conversationOrder: ['john', 'maya', 'alex'],
  unread: { maya: 1, alex: 1 },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw);
    return { ...initialState(), ...parsed, profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) } };
  } catch {
    return initialState();
  }
}

const StoreCtx = createContext(null);
const ToastCtx = createContext(() => {});

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toast, setToast] = useState(null);
  const timer = useRef();

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [state]);

  const update = useCallback((fnOrPatch) => {
    setState((s) => (typeof fnOrPatch === 'function' ? fnOrPatch(s) : { ...s, ...fnOrPatch }));
  }, []);

  const setProfile = useCallback((patch) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const showToast = useCallback((message, tone = 'dark') => {
    clearTimeout(timer.current);
    setToast({ message, tone, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const reset = useCallback(() => setState(initialState()), []);

  const value = useMemo(() => ({ state, update, setProfile, reset }), [state, update, setProfile, reset]);

  return (
    <StoreCtx.Provider value={value}>
      <ToastCtx.Provider value={showToast}>
        {children}
        {toast && (
          <div className={`toast toast-${toast.tone}`} key={toast.key} role="status" aria-live="polite">
            {toast.message}
          </div>
        )}
      </ToastCtx.Provider>
    </StoreCtx.Provider>
  );
}

export const useStore = () => useContext(StoreCtx);
export const useToast = () => useContext(ToastCtx);

export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

export const nowTime = () => {
  const d = new Date();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
};
