import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Briefcase, Check, ChevronLeft, ChevronRight, GraduationCap, Home as HomeIcon, MapPin, Search } from 'lucide-react';
import { Modal, StatusBar, StreetMap, GenderIcon } from '../components/ui.jsx';
import { money, useStore, useToast } from '../store.jsx';
import { ANCHORS, SCHOOLS, WORKPLACES } from '../data/places.js';
import { PREFERENCES } from '../data/roommates.js';
import { LISTINGS } from '../data/listings.js';

const STEPS = 6;

export default function Onboarding() {
  const { step: stepParam } = useParams();
  const step = Math.min(STEPS, Math.max(1, Number(stepParam) || 1));
  const { state, setProfile, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const p = state.profile;

  const go = (n) => navigate(`/onboarding/${n}`);
  const finish = (msg) => {
    update({ onboarded: true });
    toast(msg);
    navigate('/home', { replace: true });
  };
  const back = () => (step > 1 ? go(step - 1) : navigate(state.onboarded ? '/profile' : '/signup'));

  const Step = [StatusStep, GenderStep, AgeStep, BudgetStep, LocationStep, PrefsStep][step - 1];

  return (
    <div className="screen onboarding">
      <StatusBar light />
      <div className="ob-top">
        <button className="ob-back" onClick={back}>
          <ChevronLeft size={18} /> Back
        </button>
        <button className="ob-save" onClick={() => finish('Saved. You can finish setup anytime from your profile.')}>
          Save
        </button>
      </div>
      <div className="ob-card">
        <div className="ob-progress" aria-label={`Step ${step} of ${STEPS}`}>
          {Array.from({ length: STEPS }).map((_, i) => (
            <span key={i} className={i < step ? 'done' : ''} />
          ))}
        </div>
        <Step p={p} setProfile={setProfile} />
        <div className="ob-actions">
          <button
            className="btn-primary btn-gradient"
            onClick={() => (step < STEPS ? go(step + 1) : finish('Preferences saved. Here are places and people near you.'))}
          >
            {step < STEPS ? 'Continue' : 'Save preferences'} <ChevronRight size={18} />
          </button>
          <div className="ob-step">Step {step} of {STEPS}</div>
        </div>
      </div>
    </div>
  );
}

function Heading({ eyebrow, title, sub }) {
  return (
    <div className="ob-heading">
      <div className="ob-eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

/* ---------- Step 1: status ---------- */
function StatusStep({ p, setProfile }) {
  const isIntern = p.status === 'Intern';
  const options = isIntern ? WORKPLACES : SCHOOLS;
  const [q, setQ] = useState(p.campus || '');
  const [open, setOpen] = useState(false);
  const matches = options.filter((o) => o.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5);

  const choose = (status) => {
    if (status === p.status) return;
    const campus = status === 'Intern' ? WORKPLACES[0] : SCHOOLS[0];
    setProfile({ status, campus });
    setQ(campus);
  };

  return (
    <>
      <Heading eyebrow="Let’s personalize your search" title="Tell us what brings you here." sub="We use this to recommend the right homes, commute radius and potential roommates." />
      <div className="choice-list">
        <ChoiceCard selected={!isIntern} onClick={() => choose('Student')} icon={<GraduationCap size={22} />} title="I’m a student" sub="Find housing near campus" />
        <ChoiceCard selected={isIntern} onClick={() => choose('Intern')} icon={<Briefcase size={22} />} title="I’m an intern" sub="Find housing near your workplace" />
      </div>
      <label className="ob-label" htmlFor="campus">{isIntern ? 'Company or workplace' : 'Campus or university'}</label>
      <div className="search-wrap">
        <div className="search-field">
          <Search size={17} />
          <input
            id="campus"
            value={q}
            placeholder={isIntern ? 'Search your company' : 'Search your school'}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            autoComplete="off"
          />
        </div>
        {open && matches.length > 0 && (
          <ul className="suggest" role="listbox">
            {matches.map((m) => (
              <li
                key={m}
                role="option"
                aria-selected={m === p.campus}
                onMouseDown={() => {
                  setProfile({ campus: m });
                  setQ(m);
                  setOpen(false);
                }}
              >
                {isIntern ? <Briefcase size={15} /> : <GraduationCap size={15} />} {m}
                {m === p.campus && <Check size={15} className="ml-auto" />}
              </li>
            ))}
          </ul>
        )}
        {open && matches.length === 0 && <div className="suggest empty">No matches. Try another name.</div>}
      </div>
    </>
  );
}

function ChoiceCard({ selected, onClick, icon, title, sub }) {
  return (
    <button className={`choice-card ${selected ? 'selected' : ''}`} onClick={onClick} aria-pressed={selected}>
      <span className="choice-icon">{icon}</span>
      <span className="choice-copy">
        <strong>{title}</strong>
        <span>{sub}</span>
      </span>
      {selected && <Check size={20} className="choice-check" />}
    </button>
  );
}

/* ---------- Step 2: gender + same-gender pop-up ---------- */
function GenderStep({ p, setProfile }) {
  const [ask, setAsk] = useState(false);
  const pick = (g) => {
    setProfile({ gender: g });
    setAsk(true);
  };
  return (
    <>
      <Heading eyebrow="Your gender" title="How do you identify?" sub="Select the option that best describes you." />
      <div className="choice-list">
        {['Male', 'Female', 'Other'].map((g) => (
          <button key={g} className={`radio-card ${p.gender === g ? 'selected' : ''}`} onClick={() => pick(g)} aria-pressed={p.gender === g}>
            <span className="radio-dot">{p.gender === g && <Check size={13} strokeWidth={3} />}</span>
            <span className="radio-label">{g}</span>
            <span className="radio-icon" style={{ color: g === 'Female' ? '#db2777' : g === 'Male' ? '#2563eb' : '#7c3aed' }}>
              <GenderIcon gender={g} />
            </span>
          </button>
        ))}
      </div>
      {p.genderAsked && (
        <p className="ob-note">
          Roommate matches: <strong>{p.sameGenderOnly ? 'same gender only' : 'all genders'}</strong>.{' '}
          <button className="link-btn" onClick={() => setAsk(true)}>Change</button>
        </p>
      )}
      {ask && (
        <SameGenderModal
          onAnswer={(yes) => {
            setProfile({ sameGenderOnly: yes, genderAsked: true });
            setAsk(false);
          }}
          onClose={() => setAsk(false)}
        />
      )}
    </>
  );
}

export function SameGenderModal({ onAnswer, onClose }) {
  return (
    <Modal onClose={onClose} label="Match preference">
      <div className="sg-modal">
        <div className="ob-eyebrow">Match preference</div>
        <h2>See same-gender matches only?</h2>
        <p>Would you like to see roommate matches only with people of the same gender as you?</p>
        <button className="btn-primary btn-gradient" onClick={() => onAnswer(true)}>Yes, same gender only</button>
        <button className="btn-soft" onClick={() => onAnswer(false)}>No, show all genders</button>
        <small>You can change this anytime from your profile.</small>
      </div>
    </Modal>
  );
}

/* ---------- Step 3: age wheel ---------- */
const AGES = Array.from({ length: 43 }, (_, i) => 18 + i); // 18–60
const ITEM = 58;

function AgeStep({ p, setProfile }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const settle = useRef();
  const age = p.age;

  const scrollTo = (a, smooth = true) => {
    const el = ref.current;
    if (el) el.scrollTo({ left: (a - 18) * ITEM, behavior: smooth ? 'smooth' : 'auto' });
  };
  useEffect(() => scrollTo(age, false), []); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const el = ref.current;
    const idx = Math.max(0, Math.min(AGES.length - 1, Math.round(el.scrollLeft / ITEM)));
    if (AGES[idx] !== age) setProfile({ age: AGES[idx] });
    clearTimeout(settle.current);
    if (!drag.current) settle.current = setTimeout(() => scrollTo(AGES[idx]), 120);
  };
  const down = (e) => {
    drag.current = { x: e.clientX, left: ref.current.scrollLeft };
    ref.current.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!drag.current) return;
    ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    scrollTo(Math.round(ref.current.scrollLeft / ITEM) + 18);
  };
  const step = (d) => {
    const a = Math.max(18, Math.min(60, age + d));
    setProfile({ age: a });
    scrollTo(a);
  };

  return (
    <>
      <Heading eyebrow="Your age" title="How old are you?" sub="Swipe the number wheel to select your age." />
      <div className="age-card">
        <div className="age-caption">Selected age</div>
        <div className="age-big" aria-live="polite">{age}</div>
        <div className="age-wheel-wrap">
          <button className="wheel-arrow" onClick={() => step(-1)} aria-label="Younger">
            <ChevronLeft size={18} />
          </button>
          <div
            className="age-wheel"
            ref={ref}
            onScroll={onScroll}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            tabIndex={0}
            role="slider"
            aria-valuemin={18}
            aria-valuemax={60}
            aria-valuenow={age}
            aria-label="Age"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') step(-1);
              if (e.key === 'ArrowRight') step(1);
            }}
          >
            <span className="wheel-spacer" />
            {AGES.map((a) => {
              const d = Math.abs(a - age);
              return (
                <button key={a} className={`age-item d${Math.min(d, 3)}`} onClick={() => step(a - age)} tabIndex={-1}>
                  {a}
                </button>
              );
            })}
            <span className="wheel-spacer" />
          </div>
          <div className="age-highlight" aria-hidden="true" />
          <button className="wheel-arrow" onClick={() => step(1)} aria-label="Older">
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="age-hint">‹ Scroll ›</div>
      </div>
      <div className="ob-tip">Swipe, drag, use the arrows or your keyboard to change your age.</div>
    </>
  );
}

/* ---------- Step 4: budget ---------- */
const BMIN = 500, BMAX = 5000, BSTEP = 50;

function BudgetStep({ p, setProfile }) {
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const fit = LISTINGS.filter((l) => l.price >= p.budgetMin && l.price <= p.budgetMax).length;
  const setMin = (v) => setProfile({ budgetMin: Math.min(clampStep(v), p.budgetMax - 100) });
  const setMax = (v) => setProfile({ budgetMax: Math.max(clampStep(v), p.budgetMin + 100) });
  return (
    <>
      <Heading eyebrow="Your budget" title="What feels comfortable?" sub="We’ll only show homes that fit your monthly range." />
      <div className="budget-card">
        <div className="budget-caption">Monthly rent range</div>
        <div className="budget-range">
          {money(p.budgetMin)} – {money(p.budgetMax)}
          {p.budgetMax >= BMAX && '+'}
        </div>
        <div className="budget-per">per month</div>
        <div className="budget-boxes">
          <NumberBox label="Minimum" value={p.budgetMin} onCommit={setMin} />
          <NumberBox label="Maximum" value={p.budgetMax} onCommit={setMax} />
        </div>
        <RangeRow label="Minimum" value={p.budgetMin} onChange={setMin} />
        <RangeRow label="Maximum" value={p.budgetMax} onChange={setMax} />
        <div className="range-scale">
          <span>{money(BMIN)}</span>
          <span>Drag left or right · $50 steps</span>
          <span>{money(BMAX)}+</span>
        </div>
      </div>
      <div className="insight">
        <span className="insight-icon"><HomeIcon size={18} /></span>
        <p>
          Most students near {anchor.label} spend <strong>$2,600–$3,200</strong> a month on a shared 2-bedroom.{' '}
          <strong>{fit} of {LISTINGS.length}</strong> current listings fit your range.
        </p>
      </div>
    </>
  );
}
const clampStep = (v) => Math.max(BMIN, Math.min(BMAX, Math.round(v / BSTEP) * BSTEP));

function NumberBox({ label, value, onCommit }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    const n = Number(draft.replace(/[^0-9]/g, ''));
    if (!n) return setDraft(String(value));
    onCommit(n);
  };
  return (
    <label className="num-box">
      <span>{label}</span>
      <div>
        $
        <input
          inputMode="numeric"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          aria-label={`${label} rent`}
        />
      </div>
    </label>
  );
}

function RangeRow({ label, value, onChange }) {
  const pct = ((value - BMIN) / (BMAX - BMIN)) * 100;
  return (
    <div className="range-row">
      <div className="range-head">
        <span>{label}</span>
        <strong>{money(value)}</strong>
      </div>
      <input
        type="range"
        min={BMIN}
        max={BMAX}
        step={BSTEP}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': `${pct}%` }}
        aria-label={`${label} monthly rent`}
      />
    </div>
  );
}

/* ---------- Step 5: location ---------- */
function LocationStep({ p, setProfile }) {
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const [q, setQ] = useState(anchor.label);
  const [open, setOpen] = useState(false);
  const matches = ANCHORS.filter((a) => (a.label + ' ' + a.area).toLowerCase().includes(q.trim().toLowerCase()));
  const inRadius = useMemo(() => LISTINGS.filter((l) => l.distanceMi <= p.radius).length, [p.radius]);
  const pct = ((p.radius - 0.5) / 4.5) * 100;
  return (
    <>
      <Heading eyebrow="Your location" title="Where do you need to be?" sub="Choose your anchor point and ideal travel distance." />
      <div className="search-wrap">
        <div className="search-field">
          <Search size={17} />
          <input
            value={q}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            placeholder="Search a campus or address"
            aria-label="Anchor location"
            autoComplete="off"
          />
        </div>
        {open && (
          <ul className="suggest" role="listbox">
            {matches.length === 0 && <li className="empty">No places found</li>}
            {matches.map((a) => (
              <li
                key={a.id}
                role="option"
                aria-selected={a.id === p.anchor}
                onMouseDown={() => {
                  setProfile({ anchor: a.id });
                  setQ(a.label);
                  setOpen(false);
                }}
              >
                <MapPin size={15} /> {a.label} <span className="muted">· {a.area}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="map-box">
        <StreetMap
          height={180}
          labels
          circles={[{ x: anchor.x, y: anchor.y, r: 10 + p.radius * 14, color: '#2563eb', fill: 'rgba(59,130,246,.18)' }]}
          pins={[{ x: anchor.x, y: anchor.y, active: true }]}
        />
        <span className="map-chip">{anchor.label}</span>
      </div>
      <div className="range-row">
        <div className="range-head">
          <span className="strong">Search radius</span>
          <span className="pill-blue">{p.radius === 1 ? '1 mile' : `${p.radius} miles`}</span>
        </div>
        <input
          type="range"
          min={0.5}
          max={5}
          step={0.5}
          value={p.radius}
          onChange={(e) => setProfile({ radius: Number(e.target.value) })}
          style={{ '--pct': `${pct}%` }}
          aria-label="Search radius in miles"
        />
      </div>
      <p className="ob-note center">{inRadius} homes are within {p.radius} mi of {anchor.label}.</p>
    </>
  );
}

/* ---------- Step 6: preferences ---------- */
function PrefsStep({ p, setProfile }) {
  const toggle = (pref) => setProfile({ prefs: p.prefs.includes(pref) ? p.prefs.filter((x) => x !== pref) : [...p.prefs, pref] });
  return (
    <>
      <Heading eyebrow="Your preferences" title="What makes a place feel right?" sub="Select the habits and living preferences that matter most to you in a shared home." />
      <div className="pref-grid">
        {PREFERENCES.map((pref) => {
          const on = p.prefs.includes(pref);
          return (
            <button key={pref} className={`pref-chip ${on ? 'on' : ''}`} onClick={() => toggle(pref)} aria-pressed={on}>
              <span className="radio-dot">{on && <Check size={13} strokeWidth={3} />}</span>
              {pref}
            </button>
          );
        })}
      </div>
      <p className="ob-note center">
        {p.prefs.length} selected · used to calculate your roommate match scores. You can update these anytime from your profile.
      </p>
    </>
  );
}
