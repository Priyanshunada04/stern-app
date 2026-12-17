import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, House, Search, SlidersHorizontal, Users } from 'lucide-react';
import { BottomNav, BrandHeader, StatusBar, StreetMap } from '../components/ui.jsx';
import { money, useStore } from '../store.jsx';
import { ANCHORS } from '../data/places.js';
import { deckFor } from '../data/roommates.js';
import { LISTINGS } from '../data/listings.js';

export default function Home() {
  const { state } = useStore();
  const navigate = useNavigate();
  const p = state.profile;
  const [q, setQ] = useState('');
  const anchor = ANCHORS.find((a) => a.id === p.anchor) || ANCHORS[0];
  const people = deckFor(p).length;
  const homes = LISTINGS.filter((l) => l.distanceMi <= p.radius).length;
  const name = state.account?.firstName;

  const search = (e) => {
    e.preventDefault();
    navigate(`/housing${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <div className="screen">
      <StatusBar />
      <BrandHeader />
      <main className="scroll pad">
        <section className="welcome">
          <h1>{name ? `Hi ${name}, find your next place` : 'Find your next place'}</h1>
          <p>Housing near where you need to be, and people you’ll want to live with.</p>
        </section>
        <div className="discover-choices">
          <button className="discover-card" onClick={() => navigate('/housing')}>
            <span className="dc-icons">
              <House size={26} />
              <ArrowUpRight size={17} />
            </span>
            <strong>Find housing</strong>
            <span>A place near {anchor.label}</span>
          </button>
          <button className="discover-card active" onClick={() => navigate('/roommates')}>
            <span className="dc-icons">
              <Users size={26} />
              <ArrowUpRight size={17} />
            </span>
            <strong>Find a roommate</strong>
            <span>People who fit your lifestyle</span>
          </button>
        </div>
        <form className="search-field big" onSubmit={search} role="search">
          <Search size={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by school or neighborhood" aria-label="Search housing" />
        </form>
        <div className="section-head">
          <h2>Around your campus</h2>
          <button className="link-btn" onClick={() => navigate('/onboarding/5')}>{p.radius}-mile radius</button>
        </div>
        <div className="nearby-card">
          <StreetMap
            height={162}
            circles={[{ x: anchor.x, y: anchor.y, r: 10 + p.radius * 14, color: '#2563eb', dashed: true, fill: 'rgba(59,130,246,.10)' }]}
            pins={[{ x: anchor.x, y: anchor.y, active: true }]}
          />
          <button className="nearby-summary" onClick={() => navigate('/housing')}>
            <span>
              <strong>Your search starts here</strong>
              <small>
                {homes} homes and {people} people looking near {anchor.label}
              </small>
            </span>
            <ArrowRight size={20} color="#2563eb" />
          </button>
        </div>
        <button className="pref-reminder" onClick={() => navigate('/profile/edit')}>
          <SlidersHorizontal size={20} color="#2563eb" />
          <span>
            <strong>A search that feels like you</strong>
            <small>
              {money(p.budgetMin)}–{money(p.budgetMax)} · {p.radius} mi · {p.prefs.slice(0, 2).join(', ') || 'No preferences yet'}
            </small>
          </span>
        </button>
      </main>
      <BottomNav />
    </div>
  );
}
