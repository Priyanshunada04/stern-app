import { useNavigate, useParams } from 'react-router-dom';
import { Building2, Calendar, CalendarPlus, Check, ChevronRight, MapPin, MessageCircle, Users, Video, X } from 'lucide-react';
import { StatusBar } from '../components/ui.jsx';
import { money, useStore, useToast } from '../store.jsx';
import { getListing, LISTINGS } from '../data/listings.js';
import { getRoommate } from '../data/roommates.js';
import { CompactCard } from './Housing.jsx';

const TASKS = [
  { key: 'verify', title: 'Verify your student status', sub: 'School email confirmed' },
  { key: 'budget', title: 'Set your budget & move-in date', sub: 'Done during setup' },
  { key: 'application', title: 'Pre-fill rental application', sub: 'Takes 2 min · apply faster after the tour' },
  { key: 'questions', title: 'Questions to ask on the tour', sub: 'Utilities, lease break, guarantor' },
];

function toIcsDate(date, time) {
  const d = new Date(date);
  const [hm, ap] = time.split(' ');
  let [h, m] = hm.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  d.setHours(h, m, 0, 0);
  const end = new Date(d.getTime() + 20 * 60000);
  const f = (x) => x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  return [f(d), f(end)];
}

export default function TourConfirmed() {
  const { tourId } = useParams();
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const tour = state.tours.find((t) => t.id === tourId);
  if (!tour) {
    return (
      <div className="screen">
        <StatusBar />
        <div className="empty-state" style={{ marginTop: 120 }}>
          <strong>Tour not found</strong>
          <button className="btn-primary" onClick={() => navigate('/housing')}>Back to search</button>
        </div>
      </div>
    );
  }
  const l = getListing(tour.listingId);
  const mate = tour.withRoommate ? getRoommate(tour.withRoommate) : null;
  const date = new Date(tour.date);
  const dateLong = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const done = Object.values(tour.checklist).filter(Boolean).length;
  const similar = LISTINGS.filter((x) => x.id !== l.id).slice(0, 2);

  const toggle = (key) =>
    update((s) => ({ ...s, tours: s.tours.map((t) => (t.id === tour.id ? { ...t, checklist: { ...t.checklist, [key]: !t.checklist[key] } } : t)) }));

  const addToCalendar = () => {
    const [start, end] = toIcsDate(tour.date, tour.time);
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stern//Tour//EN', 'BEGIN:VEVENT',
      `UID:${tour.id}@stern.app`, `DTSTART:${start}`, `DTEND:${end}`,
      `SUMMARY:Tour: ${l.title}`, `LOCATION:${l.address}`,
      `DESCRIPTION:${tour.type === 'video' ? 'Video tour' : 'In-person tour'} with ${l.landlord.name}${mate ? ' (with ' + mate.first + ')' : ''}`,
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'stern-tour.ics';
    a.click();
    toast('Calendar file downloaded');
  };

  return (
    <div className="screen">
      <StatusBar />
      <div className="topbar">
        <span className="icon-btn-spacer" />
        <span />
        <button className="icon-btn" onClick={() => navigate('/housing')} aria-label="Close"><X size={20} /></button>
      </div>
      <main className="scroll pad">
        <div className="success">
          <div className="ring-outer"><div className="ring-inner"><span className="ring-core"><Check size={30} strokeWidth={3} /></span></div></div>
          <h1>Tour requested!</h1>
          <p>{l.landlord.name} usually {l.landlord.replies.toLowerCase()}. We’ll notify you{mate ? ` and ${mate.first}` : ''} as soon as it’s confirmed.</p>
          <span className="pill-amber">⏳ Waiting for landlord confirmation</span>
        </div>
        <div className="summary-card">
          <div className="sc-photo" style={{ backgroundImage: `url(${l.photos[0]})` }}>
            <span><strong>{l.title}</strong><small>{money(l.price)}/mo · {l.neighborhood}</small></span>
          </div>
          <Detail icon={Calendar} title={dateLong} sub={`${tour.time} ET · about 20 minutes`} />
          <Detail icon={MapPin} title={l.address.split(' · ')[0]} sub="Meet the agent in the lobby" />
          <Detail icon={tour.type === 'video' ? Video : Building2} title={tour.type === 'video' ? 'Video tour' : 'In-person tour'} sub={tour.type === 'video' ? 'We’ll send the video link' : 'Bring a photo ID'} />
          <Detail icon={Users} title={mate ? `You + ${mate.first}` : 'Just you'} sub={mate ? `Invite sent to ${mate.first}` : 'You can still invite a match'} />
          <div className="card-actions">
            <button className="btn-outline" onClick={addToCalendar}><CalendarPlus size={15} /> Add to calendar</button>
            <button className="btn-outline" onClick={() => navigate(`/messages/ll-${l.id}`)}><MessageCircle size={15} /> Message</button>
          </div>
        </div>
        {tour.note && <p className="note-echo">Your note: “{tour.note}”</p>}
        <div className="section-head">
          <h2>Get ready for your tour</h2>
          <span className="link-btn">{done} of 4 done</span>
        </div>
        <div className="checklist">
          {TASKS.map((t) => (
            <button key={t.key} className={`task ${tour.checklist[t.key] ? 'done' : ''}`} onClick={() => toggle(t.key)} aria-pressed={!!tour.checklist[t.key]}>
              <span className="task-box">{tour.checklist[t.key] && <Check size={13} strokeWidth={3} />}</span>
              <span><strong>{t.title}</strong><small>{t.sub}</small></span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className="section-head">
          <h2>Similar homes nearby</h2>
          <button className="link-btn" onClick={() => navigate('/housing')}>See all</button>
        </div>
        <div className="compact-row">
          {similar.map((x) => (
            <CompactCard key={x.id} l={x} />
          ))}
        </div>
      </main>
      <div className="action-bar column">
        <button
          className="btn-primary"
          onClick={() => {
            if (!tour.checklist.application) toggle('application');
            toast('Application pre-filled from your profile');
          }}
        >
          {tour.checklist.application ? 'Application ready ✓' : 'Pre-fill my application'}
        </button>
        <button className="link-btn center" onClick={() => navigate('/housing')}>Back to search</button>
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
