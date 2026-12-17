import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Building2, CheckCircle2, ChevronLeft, Clock, Send, Video } from 'lucide-react';
import { Avatar, StatusBar, Toggle } from '../components/ui.jsx';
import { money, nowTime, useStore, useToast } from '../store.jsx';
import { getListing } from '../data/listings.js';
import { getRoommate, matchScore } from '../data/roommates.js';
import { NotFound } from './Listing.jsx';

const TIMES = ['10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM'];
const QUICK = ['Are utilities included?', 'Can I break the lease early?', 'Is it furnished?', 'Is there a broker fee?'];

function nextDays(n) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 1; out.length < n; i++) {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    out.push(x);
  }
  return out;
}

export default function TourRequest() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const l = getListing(id);
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const days = useMemo(() => nextDays(7), []);
  const full = (d) => d.getDay() === 6; // Saturdays are fully booked
  const [type, setType] = useState('in-person');
  const [day, setDay] = useState(() => days.findIndex((d) => !full(d)));
  const [time, setTime] = useState(null);
  const mateId = params.get('with') || l?.roommateMatchIds[0];
  const mate = mateId ? getRoommate(mateId) : null;
  const [bring, setBring] = useState(!!params.get('with'));
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const timeRef = useRef(null);
  const topRef = useRef(null);

  if (!l) return <NotFound />;
  const d = days[day];
  const booked = (t, i) => (d.getDate() + i) % 4 === 0; // deterministic "taken" slots per day
  const dateLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const addQuick = (q) => setNote((n) => (n.includes(q) ? n : (n ? n.trim() + ' ' : '') + q).slice(0, 300));

  const send = () => {
    if (!time) {
      setErr('Pick a time to continue');
      timeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const tour = {
      id: 't' + Date.now().toString(36),
      listingId: l.id,
      type,
      date: d.toISOString(),
      time,
      withRoommate: bring && mate ? mate.id : null,
      note,
      createdAt: new Date().toISOString(),
      checklist: { verify: true, budget: true, application: false, questions: note.length > 0 },
    };
    update((s) => {
      const next = { ...s, tours: [tour, ...s.tours] };
      if (tour.withRoommate) {
        const conv = s.conversations[mate.id] || [];
        next.conversations = {
          ...s.conversations,
          [mate.id]: [...conv, { id: 'sys' + Date.now(), from: 'system', text: `You invited ${mate.first} to tour ${l.title} on ${dateLabel} at ${time}.`, at: nowTime() }],
        };
        next.conversationOrder = [mate.id, ...s.conversationOrder.filter((c) => c !== mate.id)];
      }
      return next;
    });
    toast('Tour request sent');
    navigate(`/tours/${tour.id}`, { replace: true });
  };

  return (
    <div className="screen">
      <StatusBar />
      <div className="topbar" ref={topRef}>
        <button className="icon-btn" onClick={() => navigate(-1)} aria-label="Back"><ChevronLeft size={20} /></button>
        <div className="topbar-title">
          <div className="topbar-main">Request a tour</div>
          <div className="topbar-sub">Step 1 of 2</div>
        </div>
        <span className="icon-btn-spacer" />
      </div>
      <div className="progress-thin"><span style={{ width: '50%' }} /></div>
      <main className="scroll pad">
        <div className="listing-summary">
          <span className="thumb-sq" style={{ backgroundImage: `url(${l.photos[0]})` }} />
          <span>
            <strong>{l.title}</strong>
            <small>{money(l.price)}/mo · {l.neighborhood}</small>
            <em className="green"><CheckCircle2 size={12} /> {l.landlord.replies}</em>
          </span>
        </div>

        <h2 className="h2">How do you want to tour?</h2>
        <div className="two-col">
          <button className={`option-tile ${type === 'in-person' ? 'on' : ''}`} onClick={() => setType('in-person')} aria-pressed={type === 'in-person'}>
            <Building2 size={20} /><span><strong>In person</strong><small>Visit the apartment</small></span>
          </button>
          <button className={`option-tile ${type === 'video' ? 'on' : ''}`} onClick={() => setType('video')} aria-pressed={type === 'video'}>
            <Video size={20} /><span><strong>Video tour</strong><small>Live walkthrough</small></span>
          </button>
        </div>

        <div className="section-head">
          <h2>{d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        </div>
        <div className="dates">
          {days.map((x, i) => (
            <button
              key={i}
              className={`date ${i === day ? 'on' : ''}`}
              disabled={full(x)}
              onClick={() => { setDay(i); setTime(null); }}
              aria-pressed={i === day}
              aria-label={x.toDateString() + (full(x) ? ' fully booked' : '')}
            >
              <small>{x.toLocaleDateString('en-US', { weekday: 'short' })}</small>
              <strong>{x.getDate()}</strong>
              <i className={full(x) ? 'full' : ''} />
            </button>
          ))}
        </div>
        <p className="legend"><i className="dot-green" /> Open slots · Saturdays are fully booked</p>

        <h2 className="h2" ref={timeRef}>Available times · {dateLabel}</h2>
        <div className="times">
          {TIMES.map((t, i) => (
            <button key={t} className={`time ${time === t ? 'on' : ''}`} disabled={booked(t, i)} onClick={() => { setTime(t); setErr(''); }} aria-pressed={time === t}>
              {t}
            </button>
          ))}
        </div>
        {err ? <p className="field-error">{err}</p> : <p className="legend"><Clock size={12} /> Tours last about 20 minutes. Times shown in ET.</p>}

        {mate && (
          <div className="invite-row">
            <Avatar person={mate} size={40} />
            <span>
              <strong>Bring {mate.first} along</strong>
              <small>Your {matchScore(state.profile, mate)}% roommate match saved this home too</small>
            </span>
            <Toggle on={bring} onChange={setBring} label={`Bring ${mate.first}`} />
          </div>
        )}

        <div className="section-head">
          <h2>Note to landlord</h2>
          <span className="muted small">Optional</span>
        </div>
        <div className="textarea-wrap">
          <textarea
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Introduce yourself and ask anything about the place."
            rows={4}
            aria-label="Note to landlord"
          />
          <span className={`counter ${note.length > 270 ? 'warn' : ''}`}>{note.length} / 300</span>
        </div>
        <div className="quick">
          {QUICK.map((q) => (
            <button key={q} className={`chip ${note.includes(q) ? 'on' : ''}`} onClick={() => addQuick(q)}>+ {q}</button>
          ))}
        </div>
        <p className="trust"><CheckCircle2 size={15} /> Free to request. You won’t be charged, and the landlord confirms within 24 hours.</p>
      </main>
      <div className="action-bar column">
        <div className="summary-line">
          <span>
            <strong>{type === 'in-person' ? 'In person' : 'Video tour'} · {dateLabel}</strong>
            <small>{time || 'Pick a time'}{bring && mate ? ` · with ${mate.first}` : ''}</small>
          </span>
          <button className="link-btn" onClick={() => document.querySelector('.scroll')?.scrollTo({ top: 0, behavior: 'smooth' })}>Edit</button>
        </div>
        <button className={`btn-primary ${time ? '' : 'dim'}`} onClick={send}>
          Send tour request <Send size={16} />
        </button>
      </div>
    </div>
  );
}

