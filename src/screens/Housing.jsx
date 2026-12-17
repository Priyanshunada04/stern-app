import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, ChevronRight, Footprints, Heart, House, List, Map as MapIcon, MapPin, Maximize2, Search, Sparkles, Users, X } from 'lucide-react';
import { Avatar, BottomNav, BrandHeader, StatusBar, StreetMap } from '../components/ui.jsx';
import { money, useStore, useToast } from '../store.jsx';
import { FILTERS, LISTINGS, SORTS } from '../data/listings.js';
import { ANCHORS } from '../data/places.js';
import { getRoommate, matchScore } from '../data/roommates.js';

const MAP_POS = { 'astor-2br': [232, 78], 'room-3br': [168, 108], 'studio-furnished': [140, 88], 'balcony-1br': [86, 118], 'loft-2br': [290, 150] };

export function useSave() {
  const { state, update } = useStore();
  const toast = useToast();
  return (id) => {
    const saved = state.savedListings.includes(id);
    update((s) => ({ ...s, savedListings: saved ? s.savedListings.filter((x) => x !== id) : [...s.savedListings, id] }));
    toast(saved ? 'Removed from saved homes' : 'Saved. Matches who saved it too will see you’re interested.');
  };
}

export const availableLabel = (l) =>
  l.available === 'now' ? 'Available now' : 'Available ' + new Date(l.available + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function Housing() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const save = useSave();
  const p = state.profile;
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const [q, setQ] = useState(params.get('q') || '');
  const [active, setActive] = useState(['budget']);
  const [sort, setSort] = useState('commute');
  const [view, setView] = useState('list');
  const [pinned, setPinned] = useState(null);

  const toggleFilter = (id) => setActive((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = LISTINGS.filter((l) => {
      if (needle && !`${l.title} ${l.neighborhood} ${l.address}`.toLowerCase().includes(needle) && !anchor.label.toLowerCase().includes(needle)) return false;
      if (active.includes('budget') && (l.price < p.budgetMin || l.price > p.budgetMax)) return false;
      if (active.includes('under3000') && l.price >= 3000) return false;
      if (active.includes('beds2') && l.beds < 2) return false;
      if (active.includes('pets') && !l.petFriendly) return false;
      if (active.includes('furnished') && !l.furnished) return false;
      if (active.includes('now') && l.available !== 'now') return false;
      return true;
    });
    const by = { commute: (a, b) => a.commute.walk - b.commute.walk, priceLow: (a, b) => a.price - b.price, newest: (a, b) => a.postedDaysAgo - b.postedDaysAgo };
    return [...r].sort(by[sort]);
  }, [q, active, sort, p.budgetMin, p.budgetMax, anchor.label]);

  const featured = results.filter((l) => !l.isNew || l.id === 'room-3br');
  const fresh = results.filter((l) => l.isNew && l.id !== 'room-3br');
  const avg = results.length ? Math.round(results.reduce((s, l) => s + l.price, 0) / results.length) : 0;

  return (
    <div className="screen">
      <StatusBar />
      <BrandHeader />
      <main className="scroll pad">
        <section className="welcome">
          <h1>Find your next place</h1>
          <p>Housing near where you need to be, and people you’ll want to live with.</p>
        </section>
        <div className="discover-choices">
          <button className="discover-card active" aria-current="page">
            <span className="dc-icons"><House size={24} /><ArrowUpRight size={16} /></span>
            <strong>Find housing</strong>
            <span>A place near campus</span>
          </button>
          <button className="discover-card" onClick={() => navigate('/roommates')}>
            <span className="dc-icons"><Users size={24} /><ArrowUpRight size={16} /></span>
            <strong>Find a roommate</strong>
            <span>People who fit your life</span>
          </button>
        </div>
        <div className="search-field big">
          <Search size={20} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
            }}
            placeholder="Search by school or neighborhood"
            aria-label="Search listings"
          />
          {q && (
            <button className="clear-btn" onClick={() => { setQ(''); setParams({}, { replace: true }); }} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="chips-scroll" role="group" aria-label="Filters">
          {FILTERS.map((f) => (
            <button key={f.id} className={`chip ${active.includes(f.id) ? 'on' : ''}`} onClick={() => toggleFilter(f.id)} aria-pressed={active.includes(f.id)}>
              {f.id === 'budget' ? `${money(p.budgetMin)}–${money(p.budgetMax)}` : f.label}
            </button>
          ))}
        </div>
        <div className="results-head">
          <div>
            <h2>{results.length} {results.length === 1 ? 'home' : 'homes'} near {anchor.label}</h2>
            <label className="sort">
              Sorted by
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="seg" role="tablist" aria-label="View">
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')} role="tab" aria-selected={view === 'list'}><List size={14} /> List</button>
            <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')} role="tab" aria-selected={view === 'map'}><MapIcon size={14} /> Map</button>
          </div>
        </div>

        {results.length === 0 && (
          <div className="empty-state">
            <Search size={28} />
            <strong>No homes match these filters</strong>
            <span>Try removing a filter or widening your budget.</span>
            <button className="btn-soft" onClick={() => { setActive([]); setQ(''); }}>Clear all filters</button>
          </div>
        )}

        {view === 'map' && results.length > 0 && (
          <div className="map-view">
            <StreetMap
              height={300}
              circles={[{ x: anchor.x, y: anchor.y, r: 10 + p.radius * 14, color: '#2563eb', dashed: true, fill: 'rgba(59,130,246,.07)' }]}
              pins={results.map((l) => ({ x: MAP_POS[l.id][0], y: MAP_POS[l.id][1], price: '$' + (l.price / 1000).toFixed(1) + 'k', active: pinned === l.id }))}
            >
              {results.map((l) => (
                <rect key={l.id} x={MAP_POS[l.id][0] - 28} y={MAP_POS[l.id][1] - 34} width="56" height="46" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => setPinned(l.id)} />
              ))}
            </StreetMap>
            {pinned && results.find((l) => l.id === pinned) ? (
              <CompactCard l={results.find((l) => l.id === pinned)} wide />
            ) : (
              <p className="ob-note center">Tap a price to preview a home.</p>
            )}
          </div>
        )}

        {view === 'list' && (
          <>
            {featured.map((l) => (
              <ListingCard key={l.id} l={l} saved={state.savedListings.includes(l.id)} onSave={() => save(l.id)} profile={p} />
            ))}
            {fresh.length > 0 && (
              <>
                <div className="section-head">
                  <h2>New this week</h2>
                  <button className="link-btn" onClick={() => setSort('newest')}>See newest</button>
                </div>
                <div className="compact-row">
                  {fresh.map((l) => (
                    <CompactCard key={l.id} l={l} />
                  ))}
                </div>
              </>
            )}
            {results.length > 0 && (
              <div className="budget-insight">
                <Sparkles size={18} />
                <span>
                  <strong>Your budget goes further</strong>
                  <small>
                    Average rent in these results is {money(avg)}. Splitting a 2BR with a roommate could bring it near {money(avg / 2)} each.
                  </small>
                </span>
              </div>
            )}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  );
}

function ListingCard({ l, saved, onSave, profile }) {
  const navigate = useNavigate();
  const mates = l.roommateMatchIds.map(getRoommate).filter(Boolean);
  const best = mates.length ? Math.max(...mates.map((m) => matchScore(profile, m))) : null;
  return (
    <article className="listing-card" onClick={() => navigate(`/listing/${l.id}`)} role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/listing/${l.id}`)}>
      <div className="lc-photo" style={{ backgroundImage: `url(${l.photos[0]})` }}>
        <span className="badge">{l.badge}</span>
        <button
          className={`heart ${saved ? 'on' : ''}`}
          onClick={(e) => { e.stopPropagation(); onSave(); }}
          aria-label={saved ? 'Unsave' : 'Save'}
          aria-pressed={saved}
        >
          <Heart size={18} fill={saved ? '#ef4444' : 'none'} />
        </button>
        <span className="photo-count">1 / {l.photos.length}</span>
      </div>
      <div className="lc-body">
        <div className="lc-price">
          <span><strong>{money(l.price)}</strong> / month</span>
          <em className={l.available === 'now' ? 'green' : ''}>{availableLabel(l)}</em>
        </div>
        <h3>{l.title}</h3>
        <div className="lc-loc"><MapPin size={14} /> {l.neighborhood} · {l.distanceMi} mi</div>
        <div className="lc-specs">
          <span><BedDouble size={15} /> {l.bedsLabel || `${l.beds} beds`}</span>
          <span><Bath size={15} /> {l.baths} {l.baths > 1 ? 'baths' : 'bath'}</span>
          <span><Maximize2 size={14} /> {l.sqft} sq ft</span>
        </div>
        <div className="lc-commute">
          <Footprints size={17} />
          <span>
            <strong>{l.commute.walk} min walk to {campusShort(profile)}</strong>
            <small>{l.commute.subway} min by subway · {l.commute.bike} min bike</small>
          </span>
          <ChevronRight size={18} />
        </div>
        {mates.length > 0 && (
          <div className="lc-mates">
            <span className="avatars">
              {mates.map((m) => (
                <Avatar key={m.id} person={m} size={24} />
              ))}
            </span>
            <span>
              <strong>{mates.length === 1 ? `${mates[0].first} saved this too` : `${mates.length} roommate matches like it`}</strong>
              <small>Split it: ~{money(l.price / 2)}/mo each</small>
            </span>
            <em className={`fit ${best >= 85 ? 'green' : best >= 65 ? 'orange' : 'red'}`}>{best}% fit</em>
          </div>
        )}
      </div>
    </article>
  );
}

export function CompactCard({ l, wide }) {
  const navigate = useNavigate();
  return (
    <button className={`compact-card ${wide ? 'wide' : ''}`} onClick={() => navigate(`/listing/${l.id}`)}>
      <span className="cc-photo" style={{ backgroundImage: `url(${l.photos[0]})` }}>
        <span className="badge small">{l.badge}</span>
      </span>
      <span className="cc-copy">
        <strong>{money(l.price)}/mo</strong>
        <span>{l.title}</span>
        <small>{l.neighborhood} · {l.distanceMi} mi</small>
      </span>
    </button>
  );
}

const campusShort = (p) => (p.campus || 'campus').replace(' School of Business', '').replace(' School of Engineering', '').split(' · ')[0];
