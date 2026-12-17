import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck, Bike, Calendar, ChevronLeft, ChevronRight, Footprints, Heart, MessageCircle, Share2, ShieldCheck, Star, TrainFront,
  WashingMachine, Flame, ArrowUpDown, Cat, Wifi, Check,
} from 'lucide-react';
import { Avatar, StatusBar, StreetMap } from '../components/ui.jsx';
import { money, useStore, useToast } from '../store.jsx';
import { getListing } from '../data/listings.js';
import { getRoommate, matchScore, scoreTone } from '../data/roommates.js';
import { ANCHORS } from '../data/places.js';
import { availableLabel, useSave } from './Housing.jsx';

const AMENITY_ICON = { 'In-unit laundry': WashingMachine, 'Heat & hot water': Flame, Elevator: ArrowUpDown, 'Cats allowed': Cat, 'Fiber internet': Wifi };

export default function Listing() {
  const { id } = useParams();
  const l = getListing(id);
  const { state } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const save = useSave();
  const [photo, setPhoto] = useState(0);
  const [mode, setMode] = useState('walk');
  const [more, setMore] = useState(false);
  const [allAmen, setAllAmen] = useState(false);
  const [split, setSplit] = useState(l && l.beds >= 2 ? 2 : 1);
  const touch = useRef(null);

  if (!l) return <NotFound />;
  const p = state.profile;
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const saved = state.savedListings.includes(l.id);
  const mates = l.roommateMatchIds.map(getRoommate).filter(Boolean);
  const total = l.price + l.costs.utilities + l.costs.internet;
  const nav = (d) => setPhoto((i) => (i + d + l.photos.length) % l.photos.length);
  const share = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied to clipboard');
    } catch {
      toast('Copy this link: ' + url);
    }
  };
  const modes = [
    { id: 'walk', icon: Footprints, min: l.commute.walk, label: 'Walk' },
    { id: 'subway', icon: TrainFront, min: l.commute.subway, label: l.subwayLine },
    { id: 'bike', icon: Bike, min: l.commute.bike, label: 'Citi Bike' },
  ];
  const cur = modes.find((m) => m.id === mode);

  return (
    <div className="screen">
      <main className="scroll no-top">
        <div
          className="hero"
          style={{ backgroundImage: `url(${l.photos[photo]})` }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
            if (Math.abs(dx) > 40) nav(dx < 0 ? 1 : -1);
          }}
        >
          <div className="hero-scrim" />
          <StatusBar light />
          <div className="hero-actions">
            <button className="icon-btn white" onClick={() => navigate(-1)} aria-label="Back"><ChevronLeft size={20} /></button>
            <span>
              <button className="icon-btn white" onClick={share} aria-label="Share"><Share2 size={18} /></button>
              <button className={`icon-btn white ${saved ? 'saved' : ''}`} onClick={() => save(l.id)} aria-label={saved ? 'Unsave' : 'Save'} aria-pressed={saved}>
                <Heart size={18} fill={saved ? '#ef4444' : 'none'} color={saved ? '#ef4444' : 'currentColor'} />
              </button>
            </span>
          </div>
          {l.photos.length > 1 && (
            <>
              <button className="hero-nav left" onClick={() => nav(-1)} aria-label="Previous photo"><ChevronLeft size={20} /></button>
              <button className="hero-nav right" onClick={() => nav(1)} aria-label="Next photo"><ChevronRight size={20} /></button>
            </>
          )}
          <span className="photo-count">{photo + 1} / {l.photos.length}</span>
          <div className="dots">
            {l.photos.map((_, i) => (
              <span key={i} className={i === photo ? 'on' : ''} />
            ))}
          </div>
        </div>

        <div className="sheet-body">
          <div className="thumbs">
            {l.photos.map((ph, i) => (
              <button key={i} className={`thumb ${i === photo ? 'on' : ''}`} style={{ backgroundImage: `url(${ph})` }} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}`} />
            ))}
          </div>
          <div className="tags-row">
            <span className="pill-blue">{l.badge}</span>
            {l.verified && <span className="pill-green"><BadgeCheck size={13} /> Verified listing</span>}
            <span className="muted small">· Posted {l.postedDaysAgo === 0 ? 'today' : `${l.postedDaysAgo} days ago`}</span>
          </div>
          <h1 className="detail-title">{l.title}</h1>
          <div className="muted">{l.address}</div>
          <div className="price-row">
            <div>
              <div className="price-big">{money(l.price)} <span>/ month</span></div>
              {l.beds >= 2 && <span className="pill-green">≈ {money(l.price / 2)} each with a roommate</span>}
            </div>
            <div className="avail">
              <span>Available</span>
              <strong>{l.available === 'now' ? 'Now' : availableLabel(l).replace('Available ', '') + ', 2027'}</strong>
            </div>
          </div>
          <div className="facts">
            <Fact n={l.beds || 'Studio'} label={l.beds ? 'Bedrooms' : 'Layout'} />
            <Fact n={l.baths} label={l.baths > 1 ? 'Bathrooms' : 'Bathroom'} />
            <Fact n={l.sqft} label="Sq ft" />
            <Fact n={`${l.leaseMonths} mo`} label="Lease" />
          </div>

          <div className="section-head">
            <h2>Your commute to {anchor.label}</h2>
            <button className="link-btn" onClick={() => navigate('/onboarding/5')}>Change</button>
          </div>
          <div className="commute-map">
            <StreetMap height={150} circles={[]} pins={[{ x: 120, y: 120, active: false }, { x: 240, y: 60, active: true }]}>
              <path d={mode === 'subway' ? 'M120 120 L120 66 L240 66 L240 60' : 'M120 120 L180 120 L180 66 L240 60'} stroke="#2563eb" strokeWidth="4" strokeDasharray="8 6" fill="none" />
              <rect x="190" y="88" width="78" height="22" rx="11" fill="#2563eb" />
              <text x="229" y="103" textAnchor="middle" className="map-price" fill="#fff">{cur.min} min {cur.id === 'walk' ? 'walk' : cur.id === 'bike' ? 'bike' : 'ride'}</text>
              <text x="244" y="44" textAnchor="middle" className="map-label dark">HOME</text>
              <text x="120" y="146" textAnchor="middle" className="map-label dark">{anchor.label.toUpperCase()}</text>
            </StreetMap>
          </div>
          <div className="modes" role="tablist">
            {modes.map((m) => (
              <button key={m.id} className={`mode ${mode === m.id ? 'on' : ''}`} onClick={() => setMode(m.id)} role="tab" aria-selected={mode === m.id}>
                <m.icon size={18} />
                <span>
                  <strong>{m.min} min</strong>
                  <small>{m.label}</small>
                </span>
              </button>
            ))}
          </div>

          <h2 className="h2">About this place</h2>
          <p className={`about ${more ? '' : 'clamp'}`}>{l.about}</p>
          <button className="link-btn" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Read more'}</button>

          <h2 className="h2">What’s included</h2>
          <div className="amenities">
            {(allAmen ? l.amenities : l.amenities.slice(0, 6)).map((a) => {
              const I = AMENITY_ICON[a] || Check;
              return (
                <span key={a}><I size={17} /> {a}</span>
              );
            })}
          </div>
          {l.amenities.length > 6 && (
            <button className="btn-outline" onClick={() => setAllAmen(!allAmen)}>
              {allAmen ? 'Show fewer amenities' : `Show all ${l.amenities.length} amenities`}
            </button>
          )}

          {mates.length > 0 && (
            <div className="mates-card">
              <div className="mates-head">
                <span>
                  <strong>Roommate matches saved this</strong>
                  <small>Tour together and split the rent</small>
                </span>
                <span className="pill-blue">{mates.length} {mates.length === 1 ? 'match' : 'matches'}</span>
              </div>
              {mates.map((m) => {
                const s = matchScore(p, m);
                return (
                  <div key={m.id} className="mate-row">
                    <button className="mate-main" onClick={() => navigate(`/roommates?focus=${m.id}`)}>
                      <Avatar person={m} size={40} />
                      <span>
                        <span className="mate-name">{m.name.split(' ')[0]} {m.name.split(' ')[1][0]}. <em className={`fit ${scoreTone(s)}`}>{s}% fit</em></span>
                        <small>{m.program}</small>
                        <span className="mini-tags">{m.tags.slice(0, 2).map((t) => <i key={t.label}>{t.label}</i>)}</span>
                      </span>
                    </button>
                    <button className="icon-btn soft" onClick={() => navigate(`/messages/${m.id}`)} aria-label={`Message ${m.first}`}><MessageCircle size={17} /></button>
                  </div>
                );
              })}
              <button className="btn-soft" onClick={() => navigate(`/listing/${l.id}/tour?with=${mates[0].id}`)}>
                <Calendar size={15} /> Invite {mates[0].first} to tour with you
              </button>
            </div>
          )}

          <h2 className="h2">Monthly cost</h2>
          <div className="cost-card">
            <Row k="Rent" v={money(l.price)} />
            <Row k="Utilities (est.)" v={`~${money(l.costs.utilities)}`} />
            <Row k="Internet" v={`~${money(l.costs.internet)}`} />
            <Row k="Total per month" v={`~${money(total)}`} strong />
            <div className="split-seg" role="group" aria-label="Split rent">
              {[1, 2, 3].map((n) => (
                <button key={n} className={split === n ? 'on' : ''} onClick={() => setSplit(n)} aria-pressed={split === n}>
                  {n === 1 ? 'Just me' : `${n} people`}
                </button>
              ))}
            </div>
            <Row k={split === 1 ? 'You pay' : `Your share with ${split - 1} roommate${split > 2 ? 's' : ''}`} v={`~${money(total / split)}`} green />
            <div className={`budget-check ${total / split <= p.budgetMax ? 'ok' : 'over'}`}>
              {total / split <= p.budgetMax
                ? `Within your ${money(p.budgetMin)}–${money(p.budgetMax)} budget`
                : `${money(total / split - p.budgetMax)} over your max budget`}
            </div>
          </div>

          <h2 className="h2">Listed by</h2>
          <div className="landlord">
            <span className="logo">{l.landlord.initials}</span>
            <span>
              <strong>{l.landlord.name}</strong>
              <small><Star size={12} fill="#f59e0b" color="#f59e0b" /> {l.landlord.rating} · {l.landlord.reviews} reviews · {l.landlord.replies}</small>
            </span>
          </div>
          <div className="lease">
            <Row k="Lease term" v={`${l.leaseMonths} months`} />
            <Row k="Move-in" v={l.available === 'now' ? 'Now' : availableLabel(l).replace('Available ', '') + ', 2027'} />
            <Row k="Guarantor" v={l.guarantor} />
            <Row k="Student friendly" v={l.studentFriendly} />
          </div>
          <p className="safety"><ShieldCheck size={15} /> Never pay or wire money before touring. Stern verifies listings but never asks for deposits.</p>
        </div>
      </main>
      <div className="action-bar">
        <button className="icon-btn soft big" onClick={() => navigate(`/messages/ll-${l.id}`)} aria-label="Message landlord"><MessageCircle size={20} /></button>
        <button className="btn-primary" onClick={() => navigate(`/listing/${l.id}/tour`)}><Calendar size={18} /> Request a tour</button>
      </div>
    </div>
  );
}

const Fact = ({ n, label }) => (
  <div className="fact"><strong>{n}</strong><span>{label}</span></div>
);
const Row = ({ k, v, strong, green }) => (
  <div className={`row ${strong ? 'strong' : ''} ${green ? 'green' : ''}`}><span>{k}</span><span>{v}</span></div>
);

export function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="screen">
      <StatusBar />
      <div className="empty-state" style={{ marginTop: 120 }}>
        <strong>That page doesn’t exist</strong>
        <button className="btn-primary" onClick={() => navigate('/home')}>Go home</button>
      </div>
    </div>
  );
}
