import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar, Camera, Check, ChevronRight, Heart, LogOut, RotateCcw, Settings as SettingsIcon, SlidersHorizontal, Users } from 'lucide-react';
import { BottomNav, BrandHeader, StatusBar, Toggle, TopBar } from '../components/ui.jsx';
import { money, useStore, useToast } from '../store.jsx';
import { ANCHORS, shortCampus } from '../data/places.js';
import { PREFERENCES, getRoommate } from '../data/roommates.js';
import { getListing } from '../data/listings.js';

export default function Profile() {
  const { state } = useStore();
  const navigate = useNavigate();
  const p = state.profile;
  const a = state.account || {};
  const anchor = ANCHORS.find((x) => x.id === p.anchor) || ANCHORS[0];
  const name = [a.firstName, a.lastName].filter(Boolean).join(' ') || 'Your name';
  const initials = ((a.firstName?.[0] || '') + (a.lastName?.[0] || '')).toUpperCase() || 'ME';
  const pct = (v) => ((v - 500) / 4500) * 100;
  const requests = Object.keys(state.roommateRequests);

  return (
    <div className="screen">
      <StatusBar />
      <BrandHeader />
      <main className="scroll pad">
        <div className="profile-card">
          <div className="pc-head">
            <h1>Profile</h1>
            <button className="link-btn" onClick={() => navigate('/settings')}><SettingsIcon size={15} /> Settings</button>
          </div>
          <div className="pc-identity">
            <span className="avatar big-initials" style={state.photo ? { backgroundImage: `url(${state.photo})` } : null}>{state.photo ? '' : initials}</span>
            <h2>{name}{p.age ? `, ${p.age}` : ''}</h2>
            <p>Looking for a {p.prefs.includes('Quiet home') ? 'quiet ' : ''}roommate near {anchor.label}</p>
            <div className="pc-chips">
              {p.prefs.slice(0, 3).map((x) => (
                <span key={x} className="pill-blue">{x}</span>
              ))}
            </div>
          </div>
          <div className="info-rows">
            <Info k="Status" v={p.status} />
            <Info k={p.status === 'Intern' ? 'Workplace' : 'Campus'} v={shortCampus(p.campus)} />
            <Info k="Budget" v={`${money(p.budgetMin)} – ${money(p.budgetMax)}`} />
            <div className="budget-mini">
              <span style={{ left: `${pct(p.budgetMin)}%`, width: `${pct(p.budgetMax) - pct(p.budgetMin)}%` }} />
            </div>
            <div className="budget-mini-axis"><span>$500</span><span>$5,000 / mo</span></div>
            <Info k="Location" v={`${anchor.label} · ${p.radius} mi`} />
            <Info k="Roommate matches" v={p.sameGenderOnly ? 'Same gender only' : 'All genders'} />
            <Info k="Preferences" v={p.prefs.length ? `${p.prefs.length} selected` : 'None'} />
          </div>
          <button className="btn-primary" onClick={() => navigate('/profile/edit')}>Edit profile</button>
        </div>

        <h2 className="h2">Your activity</h2>
        <div className="activity">
          <button onClick={() => navigate('/housing')}>
            <Heart size={18} />
            <span><strong>{state.savedListings.length} saved {state.savedListings.length === 1 ? 'home' : 'homes'}</strong><small>{state.savedListings.map((id) => getListing(id)?.title).filter(Boolean).slice(0, 2).join(' · ') || 'Tap ♡ on a listing to save it'}</small></span>
            <ChevronRight size={16} />
          </button>
          {state.tours.length === 0 ? (
            <button onClick={() => navigate('/housing')}>
              <Calendar size={18} />
              <span><strong>No tours yet</strong><small>Request a tour from any listing</small></span>
              <ChevronRight size={16} />
            </button>
          ) : (
            state.tours.slice(0, 3).map((t) => (
              <button key={t.id} onClick={() => navigate(`/tours/${t.id}`)}>
                <Calendar size={18} />
                <span>
                  <strong>Tour · {getListing(t.listingId)?.title}</strong>
                  <small>{new Date(t.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · {t.time} · Pending</small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))
          )}
          <button onClick={() => navigate(requests[0] ? `/roommates/${requests[0]}/requested` : '/roommates')}>
            <Users size={18} />
            <span>
              <strong>{requests.length} roommate {requests.length === 1 ? 'request' : 'requests'}</strong>
              <small>{requests.map((id) => getRoommate(id)?.first).join(', ') || 'Save someone with ♡ to send one'}</small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

const Info = ({ k, v }) => (
  <div className="info-row"><span>{k}</span><strong>{v}</strong></div>
);

export function EditProfile() {
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const p = state.profile;
  const a = state.account || {};
  const [f, setF] = useState({
    firstName: a.firstName || '',
    lastName: a.lastName || '',
    age: String(p.age),
    status: p.status,
    campus: p.campus,
    budgetMin: String(p.budgetMin),
    budgetMax: String(p.budgetMax),
    anchor: p.anchor,
    radius: p.radius,
    gender: p.gender,
    sameGenderOnly: p.sameGenderOnly,
    prefs: p.prefs,
  });
  const [photo, setPhoto] = useState(state.photo || null);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target ? e.target.value : e }));
  const togglePref = (x) => setF((o) => ({ ...o, prefs: o.prefs.includes(x) ? o.prefs.filter((y) => y !== x) : [...o.prefs, x] }));

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 160;
        const s = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160);
        setPhoto(c.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const save = () => {
    const er = {};
    const age = Number(f.age), lo = Number(f.budgetMin), hi = Number(f.budgetMax);
    if (!f.firstName.trim()) er.firstName = 'Enter your first name';
    if (!Number.isInteger(age) || age < 18 || age > 99) er.age = 'Age must be between 18 and 99';
    if (!f.campus.trim()) er.campus = 'Enter your campus or workplace';
    if (!lo || !hi || lo < 300 || hi > 10000) er.budget = 'Enter a budget between $300 and $10,000';
    else if (lo >= hi) er.budget = 'Minimum must be less than maximum';
    setErrors(er);
    if (Object.keys(er).length) {
      toast('Please fix the highlighted fields', 'error');
      return;
    }
    update((s) => ({
      ...s,
      photo,
      account: { ...(s.account || {}), firstName: f.firstName.trim(), lastName: f.lastName.trim() },
      profile: { ...s.profile, age, status: f.status, campus: f.campus.trim(), budgetMin: lo, budgetMax: hi, anchor: f.anchor, radius: Number(f.radius), gender: f.gender, sameGenderOnly: f.sameGenderOnly, prefs: f.prefs },
    }));
    toast('Profile updated');
    navigate('/profile');
  };

  return (
    <div className="screen">
      <StatusBar />
      <TopBar title="Edit profile" right={<button className="pill-btn" onClick={save}>Save</button>} />
      <main className="scroll pad">
        <div className="edit-avatar">
          <label className="avatar big-initials clickable" style={photo ? { backgroundImage: `url(${photo})` } : null}>
            {photo ? '' : ((f.firstName[0] || '') + (f.lastName[0] || '')).toUpperCase() || 'ME'}
            <input type="file" accept="image/*" hidden onChange={pickPhoto} />
            <span className="cam"><Camera size={14} /></span>
          </label>
          <span className="muted small">Tap to change photo</span>
        </div>
        <div className="form-card">
          <div className="two-col">
            <FormField label="First name" error={errors.firstName}><input value={f.firstName} onChange={set('firstName')} /></FormField>
            <FormField label="Last name"><input value={f.lastName} onChange={set('lastName')} /></FormField>
          </div>
          <div className="two-col">
            <FormField label="Age" error={errors.age}><input inputMode="numeric" value={f.age} onChange={set('age')} /></FormField>
            <FormField label="Status">
              <select value={f.status} onChange={set('status')}>
                <option>Student</option>
                <option>Intern</option>
              </select>
            </FormField>
          </div>
          <FormField label={f.status === 'Intern' ? 'Workplace' : 'Campus'} error={errors.campus}><input value={f.campus} onChange={set('campus')} /></FormField>
          <FormField label="Monthly budget" error={errors.budget}>
            <div className="budget-inputs">
              <span>$</span><input inputMode="numeric" value={f.budgetMin} onChange={set('budgetMin')} aria-label="Minimum budget" />
              <em>to</em>
              <span>$</span><input inputMode="numeric" value={f.budgetMax} onChange={set('budgetMax')} aria-label="Maximum budget" />
            </div>
          </FormField>
          <div className="two-col">
            <FormField label="Anchor location">
              <select value={f.anchor} onChange={set('anchor')}>
                {ANCHORS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            </FormField>
            <FormField label={`Radius · ${f.radius} mi`}>
              <input type="range" min="0.5" max="5" step="0.5" value={f.radius} onChange={set('radius')} style={{ '--pct': `${((f.radius - 0.5) / 4.5) * 100}%` }} />
            </FormField>
          </div>
          <div className="two-col">
            <FormField label="Gender">
              <select value={f.gender} onChange={set('gender')}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </FormField>
            <FormField label="Same-gender matches only">
              <div className="toggle-wrap"><Toggle on={f.sameGenderOnly} onChange={(v) => setF((o) => ({ ...o, sameGenderOnly: v }))} label="Same-gender matches only" /></div>
            </FormField>
          </div>
          <span className="form-label">Living preferences</span>
          <div className="pref-grid compact">
            {PREFERENCES.map((x) => (
              <button key={x} className={`pref-chip ${f.prefs.includes(x) ? 'on' : ''}`} onClick={() => togglePref(x)} aria-pressed={f.prefs.includes(x)}>
                <span className="radio-dot">{f.prefs.includes(x) && <Check size={12} strokeWidth={3} />}</span>{x}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={save}>Save changes</button>
        <button className="link-btn center block" onClick={() => navigate('/profile')}>Cancel</button>
      </main>
    </div>
  );
}

const FormField = ({ label, error, children }) => (
  <label className={`form-field ${error ? 'has-error' : ''}`}>
    <span className="form-label">{label}</span>
    {children}
    {error && <span className="field-error">{error}</span>}
  </label>
);

export function Settings() {
  const { state, setProfile, update, reset } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [notif, setNotif] = useState(state.notifications ?? true);
  return (
    <div className="screen">
      <StatusBar />
      <TopBar title="Settings" />
      <main className="scroll pad">
        <div className="settings-group">
          <div className="setting">
            <Users size={18} />
            <span><strong>Same-gender matches only</strong><small>Only show roommates who share your gender ({state.profile.gender})</small></span>
            <Toggle on={state.profile.sameGenderOnly} onChange={(v) => { setProfile({ sameGenderOnly: v, genderAsked: true }); toast(v ? 'Same-gender matches only' : 'Showing all genders'); }} label="Same-gender matches only" />
          </div>
          <div className="setting">
            <Bell size={18} />
            <span><strong>Notifications</strong><small>Tour confirmations and new messages</small></span>
            <Toggle on={notif} onChange={(v) => { setNotif(v); update({ notifications: v }); toast(v ? 'Notifications on' : 'Notifications off'); }} label="Notifications" />
          </div>
        </div>
        <div className="settings-group">
          <button className="setting" onClick={() => navigate('/onboarding/1')}>
            <SlidersHorizontal size={18} /><span><strong>Redo setup</strong><small>Status, gender, age, budget, location, preferences</small></span><ChevronRight size={16} />
          </button>
          <button className="setting" onClick={() => { if (window.confirm('Reset all demo data (saved homes, tours, messages)?')) { reset(); navigate('/signin'); } }}>
            <RotateCcw size={18} /><span><strong>Reset demo data</strong><small>Start fresh, as a brand-new user</small></span><ChevronRight size={16} />
          </button>
          <button className="setting danger" onClick={() => { update({ signedIn: false }); navigate('/signin'); }}>
            <LogOut size={18} /><span><strong>Sign out</strong><small>{state.account?.email}</small></span>
          </button>
        </div>
        <p className="ob-note center">Stern · HCI Phase 5 working prototype</p>
      </main>
      <BottomNav />
    </div>
  );
}
