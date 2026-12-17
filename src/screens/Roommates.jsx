import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck, Check, ChevronLeft, ChevronRight, ChevronUp, Dumbbell, Heart, MapPin, MessageCircle, Moon, Music, PawPrint,
  SlidersHorizontal, Sparkles, Sun, Users, X, CigaretteOff, Calendar, House,
} from 'lucide-react';
import { Avatar, BottomNav, MatchRing, StatusBar, StreetMap } from '../components/ui.jsx';
import { money, nowTime, useStore, useToast } from '../store.jsx';
import { deckFor, getRoommate, matchScore, overlapRange, tagState } from '../data/roommates.js';
import { ANCHORS } from '../data/places.js';
import { getListing } from '../data/listings.js';
import { SameGenderModal } from './Onboarding.jsx';

const TAG_ICON = { sun: Sun, moon: Moon, sparkles: Sparkles, nosmoke: CigaretteOff, paw: PawPrint, dumbbell: Dumbbell, users: Users, music: Music };

export default function Roommates() {
  const { state, setProfile, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const p = state.profile;
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const [tab, setTab] = useState('fit');
  const [showFilter, setShowFilter] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [drag, setDrag] = useState({ dx: 0, leaving: 0 });
  const start = useRef(null);

  const focus = params.get('focus');
  const deck = useMemo(() => {
    const base = deckFor(p).filter((r) => !state.passed.includes(r.id) && !state.roommateRequests[r.id]);
    const scored = base.map((r) => ({ r, s: matchScore(p, r) }));
    scored.sort((a, b) => (tab === 'fit' ? b.s - a.s : a.r.joinedDaysAgo - b.r.joinedDaysAgo));
    if (focus) scored.sort((a, b) => (a.r.id === focus ? -1 : b.r.id === focus ? 1 : 0));
    return scored;
  }, [p, state.passed, state.roommateRequests, tab, focus]);
  const totalPool = deckFor(p).length;
  const newToday = deckFor(p).filter((r) => r.joinedDaysAgo <= 1).length;
  const current = deck[0];

  const commit = (dir) => {
    if (!current || drag.leaving) return;
    setDrag({ dx: 0, leaving: dir });
    const rm = current.r;
    setTimeout(() => {
      setDrag({ dx: 0, leaving: 0 });
      setExpanded(false);
      if (dir < 0) {
        update((s) => ({ ...s, passed: [...s.passed, rm.id] }));
      } else {
        update((s) => ({
          ...s,
          roommateRequests: { ...s.roommateRequests, [rm.id]: new Date().toISOString() },
          conversations: {
            ...s.conversations,
            [rm.id]: [...(s.conversations[rm.id] || []), { id: 'req' + Date.now(), from: 'system', text: `You sent ${rm.first} a roommate request.`, at: nowTime() }],
          },
        }));
        navigate(`/roommates/${rm.id}/requested`);
      }
    }, 260);
  };

  const onDown = (e) => {
    if (e.target.closest('button')) return;
    start.current = { x: e.clientX, id: e.pointerId, captured: false };
  };
  const onMove = (e) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (!start.current.captured && Math.abs(dx) > 8) {
      e.currentTarget.setPointerCapture?.(start.current.id);
      start.current.captured = true;
    }
    if (start.current.captured) setDrag({ dx, leaving: 0 });
  };
  const onUp = () => {
    if (!start.current) return;
    const dx = drag.dx;
    start.current = null;
    if (Math.abs(dx) > 110) commit(dx > 0 ? 1 : -1);
    else setDrag({ dx: 0, leaving: 0 });
  };

  const header = (
    <>
      <StatusBar />
      <div className="topbar">
        <button className="icon-btn" onClick={() => navigate('/home')} aria-label="Back to Discover"><ChevronLeft size={20} /></button>
        <div className="topbar-title"><div className="topbar-main">Find a roommate</div></div>
        <button className="icon-btn soft" onClick={() => setShowFilter(true)} aria-label="Match filters"><SlidersHorizontal size={18} /></button>
      </div>
    </>
  );

  const filterModal = showFilter && (
    <SameGenderModal
      onClose={() => setShowFilter(false)}
      onAnswer={(yes) => {
        setProfile({ sameGenderOnly: yes, genderAsked: true });
        setShowFilter(false);
        toast(yes ? `Showing ${p.gender === 'Other' ? 'people who chose Other' : p.gender.toLowerCase() + ' matches'} only` : 'Showing all genders');
      }}
    />
  );

  if (!current) {
    return (
      <div className="screen">
        {header}
        <main className="scroll pad caught-up">
          <div className="cu-icon"><Users size={40} /></div>
          <h1>You’re all caught up</h1>
          <p>
            {p.sameGenderOnly
              ? `You’ve seen every same-gender match near ${anchor.label}. New people join every day, or widen your search to all genders.`
              : `You’ve seen everyone near ${anchor.label} for now. New people join every day.`}
          </p>
          {p.sameGenderOnly && (
            <button className="btn-primary" onClick={() => { setProfile({ sameGenderOnly: false }); toast('Showing all genders'); }}>Show all genders</button>
          )}
          {state.passed.length > 0 && (
            <button className="btn-soft" onClick={() => update((s) => ({ ...s, passed: [] }))}>See people you passed again</button>
          )}
          <button className="link-btn" onClick={() => navigate('/home')}>Back to Discover</button>
        </main>
        <BottomNav />
        {filterModal}
      </div>
    );
  }

  const rm = current.r;
  const score = current.s;
  const ov = overlapRange([p.budgetMin, p.budgetMax], rm.budget);
  const lo = Math.min(p.budgetMin, rm.budget[0]) - 200;
  const hi = Math.max(p.budgetMax, rm.budget[1]) + 200;
  const pos = (v) => ((v - lo) / (hi - lo)) * 100;
  const matched = p.prefs.filter((x) => rm.fits.includes(x)).length;
  const bothSaved = rm.savedHomes.filter((h) => state.savedListings.includes(h));
  const homeIds = bothSaved.length ? bothSaved : rm.savedHomes;
  const rot = drag.leaving ? drag.leaving * 18 : drag.dx / 18;
  const tx = drag.leaving ? drag.leaving * 520 : drag.dx;

  return (
    <div className="screen">
      {header}
      <main className="scroll pad rm-main">
        <div className="loc-row">
          <span>
            <strong><MapPin size={15} color="#2563eb" /> Near {anchor.label}</strong>
            <small>{totalPool} people looking · {newToday} new today{p.sameGenderOnly ? ' · same gender only' : ''}</small>
          </span>
          <div className="seg small" role="tablist">
            <button className={tab === 'fit' ? 'on' : ''} onClick={() => setTab('fit')} role="tab" aria-selected={tab === 'fit'}>Best fit</button>
            <button className={tab === 'new' ? 'on' : ''} onClick={() => setTab('new')} role="tab" aria-selected={tab === 'new'}>New</button>
          </div>
        </div>

        <div className="card-stack">
          {deck[2] && <div className="card-behind b2" />}
          {deck[1] && <div className="card-behind b1" />}
          <article
            className={`match-card ${drag.leaving ? 'leaving' : ''} ${drag.dx === 0 && !drag.leaving ? 'settle' : ''}`}
            style={{ transform: `translateX(${tx}px) rotate(${rot}deg)` }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <span className="stamp save" style={{ opacity: Math.max(0, Math.min(1, drag.dx / 110)) || (drag.leaving > 0 ? 1 : 0) }}>SAVE</span>
            <span className="stamp pass" style={{ opacity: Math.max(0, Math.min(1, -drag.dx / 110)) || (drag.leaving < 0 ? 1 : 0) }}>PASS</span>
            <div className="shared-map">
              <StreetMap
                height={168}
                labels
                lens={
                  <>
                    <defs>
                      <clipPath id={`clip-${rm.id}`}>
                        <circle cx={180 + rm.area.dx} cy={100 + rm.area.dy} r="62" />
                      </clipPath>
                    </defs>
                    <circle cx="180" cy="100" r="62" fill="#059669" opacity=".55" clipPath={`url(#clip-${rm.id})`} />
                  </>
                }
                circles={[
                  { x: 180, y: 100, r: 62, color: '#2563eb', dashed: true, fill: 'rgba(37,99,235,.06)' },
                  { x: 180 + rm.area.dx, y: 100 + rm.area.dy, r: 62, color: '#d97706', dashed: true, fill: 'rgba(217,119,6,.06)' },
                ]}
                pins={[{ x: 180 + rm.area.dx / 2, y: 100 + rm.area.dy / 2, active: true }]}
              />
              <span className="map-pill tl">Preferred areas · approximate</span>
              <span className="map-legend">
                <i style={{ background: '#2563eb' }} /> You <i style={{ background: '#d97706' }} /> {rm.first} <i style={{ background: '#059669' }} /> Overlap
              </span>
              <span className="map-pill green">Shared area</span>
              <span className="map-pill anchor">{anchor.label}</span>
            </div>
            <div className="mc-body">
              <div className="identity">
                <Avatar person={rm} size={58} />
                <span className="id-copy">
                  <span className="id-name">{rm.name}<em>, {rm.age}</em></span>
                  <small>{rm.program}</small>
                  <span className="verified"><BadgeCheck size={13} /> {rm.verified}</span>
                </span>
                <MatchRing score={score} />
              </div>

              <div className="mc-section-head">
                <strong>Budget</strong>
                {ov ? <span className="pill-green">You overlap {money(ov[0])}–{money(ov[1])}</span> : <span className="pill-amber">No budget overlap</span>}
              </div>
              <div className="budget-bars">
                {ov && <span className="overlap-band" style={{ left: `${pos(ov[0])}%`, width: `${pos(ov[1]) - pos(ov[0])}%` }} />}
                <div className="bb-row">
                  <span>{rm.first}</span>
                  <strong>{money(rm.budget[0])}–{money(rm.budget[1])}</strong>
                </div>
                <div className="bb-track"><span className="them" style={{ left: `${pos(rm.budget[0])}%`, width: `${pos(rm.budget[1]) - pos(rm.budget[0])}%` }} /></div>
                <div className="bb-row">
                  <span>You</span>
                  <strong>{money(p.budgetMin)}–{money(p.budgetMax)}</strong>
                </div>
                <div className="bb-track"><span className="you" style={{ left: `${pos(p.budgetMin)}%`, width: `${pos(p.budgetMax) - pos(p.budgetMin)}%` }} /></div>
                <div className="bb-axis"><span>{money(lo)}</span><span>{money(hi)} / mo</span></div>
              </div>

              <div className="mc-section-head">
                <strong>At a glance</strong>
                <span className="green small strong">{matched} of {p.prefs.length || 0} match</span>
              </div>
              <div className="trait-chips">
                {rm.tags.map((t) => {
                  const st = tagState(t, p.prefs);
                  const I = TAG_ICON[t.icon] || Check;
                  return (
                    <span key={t.label} className={`trait ${st}`}>
                      <I size={13} /> {t.label}
                      {st === 'warn' && t.warnUnless === 'Pet friendly' ? ' · you: no pets' : ''}
                    </span>
                  );
                })}
              </div>

              <button className="saved-homes" onClick={() => navigate(`/listing/${homeIds[0]}`)}>
                <span className="sh-thumbs">
                  {homeIds.slice(0, 2).map((h) => (
                    <span key={h} style={{ backgroundImage: `url(${getListing(h).photos[0]})` }} />
                  ))}
                </span>
                <span>
                  <strong>{bothSaved.length ? `You both saved ${bothSaved.length} ${bothSaved.length === 1 ? 'home' : 'homes'}` : `${rm.first} saved ${rm.savedHomes.length} ${rm.savedHomes.length === 1 ? 'home' : 'homes'}`}</strong>
                  <small>Moving in {rm.moveIn} · {rm.lease}</small>
                </span>
                <ChevronRight size={16} />
              </button>

              <button className="swipe-up" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
                <ChevronUp size={14} style={{ transform: expanded ? 'rotate(180deg)' : 'none' }} /> {expanded ? 'Hide full profile' : 'Tap for full profile'}
              </button>
              {expanded && (
                <div className="bio">
                  <p>{rm.bio}</p>
                  <div className="bio-grid">
                    <span><small>Gender</small>{rm.gender === 'Other' ? 'Non-binary' : rm.gender}</span>
                    <span><small>School</small>{rm.school}</span>
                    <span><small>Move-in</small>{rm.moveIn}</span>
                    <span><small>Joined</small>{rm.joinedDaysAgo === 0 ? 'Today' : `${rm.joinedDaysAgo}d ago`}</span>
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>

        <div className="rm-actions">
          <button className="round-btn pass" onClick={() => commit(-1)} aria-label={`Pass on ${rm.first}`}><X size={24} /></button>
          <button className="btn-primary" onClick={() => navigate(`/messages/${rm.id}`)}><MessageCircle size={18} /> Message {rm.first}</button>
          <button className="round-btn save" onClick={() => commit(1)} aria-label={`Save ${rm.first}`}><Heart size={22} /></button>
        </div>
        <p className="hint">Swipe left to pass · right to save, or use the buttons</p>
      </main>
      <BottomNav />
      {filterModal}
    </div>
  );
}

export function RequestSent() {
  const { id } = useParams();
  const rm = getRoommate(id);
  const { state } = useStore();
  const navigate = useNavigate();
  if (!rm) return null;
  const p = state.profile;
  const score = matchScore(p, rm);
  const ov = overlapRange([p.budgetMin, p.budgetMax], rm.budget);
  const both = rm.savedHomes.filter((h) => state.savedListings.includes(h));
  const homes = both.length ? both : rm.savedHomes;
  const verb = rm.pronoun === 'they' ? 'they want' : `${rm.pronoun} wants`;
  const steps = [
    { t: 'Send roommate request', s: 'Sent just now', done: true },
    { t: 'Share your profile & budget', s: `${rm.first} can see your preferences`, done: true },
    { t: `${rm.first} accepts your request`, s: 'Most people reply within a day', done: false },
    { t: 'Tour your saved homes together', s: `Split rent on ${getListing(homes[0]).title}`, done: false },
  ];
  return (
    <div className="screen">
      <StatusBar />
      <div className="topbar">
        <span className="icon-btn-spacer" />
        <span />
        <button className="icon-btn" onClick={() => navigate('/roommates')} aria-label="Close"><X size={20} /></button>
      </div>
      <main className="scroll pad">
        <div className="success">
          <div className="ring-outer blue"><div className="ring-inner"><span className="ring-core"><Heart size={28} /></span></div></div>
          <h1>You want {rm.first} as a roommate!</h1>
          <p>We’ve sent {rm.first} your roommate request. If {verb} to live with you too, it’s a match and you can plan tours together.</p>
          <span className="pill-amber">⏳ Waiting for {rm.first} to accept</span>
        </div>
        <div className="summary-card">
          <Detail icon={Calendar} title={`Moving in ${rm.moveIn}`} sub={rm.lease} />
          <Detail icon={MapPin} title="Greenwich & East Village" sub="Your shared search area" />
          <Detail icon={House} title={`${both.length ? 'You both saved' : rm.first + ' saved'} ${homes.length} ${homes.length === 1 ? 'home' : 'homes'}`} sub={getListing(homes[0]).title + (homes.length > 1 ? ` + ${homes.length - 1} more` : '')} />
          <Detail icon={Users} title={`${score}% roommate match`} sub={ov ? `Budget overlap ${money(ov[0])}–${money(ov[1])}` : 'No budget overlap yet'} />
        </div>
        <div className="section-head">
          <h2>What happens next</h2>
          <span className="link-btn">2 of 4 done</span>
        </div>
        <div className="checklist">
          {steps.map((s) => (
            <div key={s.t} className={`task ${s.done ? 'done' : ''}`}>
              <span className="task-box">{s.done && <Check size={13} strokeWidth={3} />}</span>
              <span><strong>{s.t}</strong><small>{s.s}</small></span>
            </div>
          ))}
        </div>
      </main>
      <div className="action-bar column">
        <button className="btn-primary" onClick={() => navigate(`/messages/${rm.id}`)}><MessageCircle size={18} /> Message {rm.first}</button>
        <button className="link-btn center" onClick={() => navigate('/roommates')}>Keep browsing</button>
      </div>
    </div>
  );
}

const Detail = ({ icon: I, title, sub }) => (
  <div className="detail">
    <span className="detail-icon"><I size={17} /></span>
    <span><strong>{title}</strong><small>{sub}</small></span>
  </div>
);
