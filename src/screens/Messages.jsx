import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bookmark, Camera, ChevronLeft, ChevronRight, FileText, House, Image as ImageIcon, MapPin, MoreHorizontal, Paperclip, Plus, Send, User } from 'lucide-react';
import { Avatar, BottomNav, BrandHeader, StatusBar } from '../components/ui.jsx';
import { money, nowTime, useStore, useToast } from '../store.jsx';
import { getRoommate } from '../data/roommates.js';
import { getListing } from '../data/listings.js';
import { ANCHORS } from '../data/places.js';

function contactFor(id) {
  if (id.startsWith('ll-')) {
    const l = getListing(id.slice(3));
    if (!l) return null;
    return { id, name: l.landlord.name, short: l.landlord.name.split(' ')[0], initials: l.landlord.initials, sub: `Landlord · ${l.title}`, landlord: true, listing: l };
  }
  const r = getRoommate(id);
  if (!r) return null;
  return { id, name: r.name, short: r.first, person: r, sub: `Active now · ${r.program}` };
}

function replyFor(contact, text) {
  const t = text.toLowerCase();
  if (contact.landlord) {
    if (t === '__listing' || t === '__file') return 'Thanks, received. I’ll get back to you shortly.';
    if (t.includes('tour') || t.includes('visit')) return 'Thanks for reaching out! I can confirm a tour time within a couple of hours. Weekday afternoons are easiest.';
    if (t.includes('utilit') || t.includes('include')) return 'Heat and hot water are included. Electric and internet are separate, usually around $180 a month together.';
    return `Hi! Thanks for your interest in ${contact.listing.title}. Happy to answer any questions about the apartment or the lease.`;
  }
  const first = contact.short;
  if (t === '__listing') return 'Ooh, that one looks great and it’s in our area. Should we request a tour?';
  if (t === '__file') return 'Got it, thanks! I’ll take a look tonight.';
  if (t.includes('tour') || t.includes('visit') || t.includes('see')) return 'Yes! Thursday after 4 works for me. Want me to request a time?';
  if (t.includes('rent') || t.includes('budget') || t.includes('$') || t.includes('split')) return 'Splitting it 50/50 works for me. That keeps us both inside budget.';
  if (t.includes('pet') || t.includes('cat') || t.includes('dog')) return first === 'Maya' ? 'My cat is super chill, I promise! Happy to keep her out of shared spaces.' : 'Good question. I’m flexible on pets.';
  if (t.includes('hi') || t.includes('hey') || t.includes('hello')) return `Hey! Great to connect. What are you looking for in a place?`;
  return 'Sounds good to me! Let’s keep looking and send each other anything we like.';
}

export default function Messages() {
  const { convId } = useParams();
  const { state, update } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const order = state.conversationOrder.filter((c) => contactFor(c));
  const activeId = convId && contactFor(convId) ? convId : order[0];
  const contact = contactFor(activeId);
  const msgs = state.conversations[activeId] || [];
  const [text, setText] = useState('');
  const [menu, setMenu] = useState(null); // 'attach' | 'listings' | 'more'
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const fileRef = useRef(null);
  const photoRef = useRef(null);
  const timers = useRef([]);
  const anchor = ANCHORS.find((a) => a.id === state.profile.anchor) || ANCHORS[0];

  // Opening a chat: make sure it exists, put it first and clear its unread badge.
  useEffect(() => {
    if (!activeId) return;
    update((s) => ({
      ...s,
      conversations: s.conversations[activeId] ? s.conversations : { ...s.conversations, [activeId]: [] },
      conversationOrder: s.conversationOrder.includes(activeId) ? s.conversationOrder : [activeId, ...s.conversationOrder],
      unread: { ...s.unread, [activeId]: 0 },
    }));
    setMenu(null);
  }, [activeId, update]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs.length, typing, activeId]);

  const push = (msg, cid = activeId) =>
    update((s) => ({ ...s, conversations: { ...s.conversations, [cid]: [...(s.conversations[cid] || []), { id: 'x' + Date.now() + Math.random(), at: nowTime(), ...msg }] } }));

  const autoReply = (sent) => {
    const cid = activeId;
    const c = contact;
    timers.current.push(setTimeout(() => setTyping(true), 700));
    timers.current.push(
      setTimeout(() => {
        setTyping(false);
        push({ from: 'them', text: replyFor(c, sent) }, cid);
      }, 2000)
    );
  };

  const send = (e) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    push({ from: 'me', text: t });
    setText('');
    autoReply(t);
  };

  const onFile = (e, kind) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (kind === 'image') {
      if (!f.type.startsWith('image/')) return toast('Please choose an image file');
      push({ from: 'me', kind: 'image', url: URL.createObjectURL(f), name: f.name });
    } else {
      push({ from: 'me', kind: 'file', name: f.name, size: f.size });
    }
    setMenu(null);
    autoReply('__file');
  };

  const shareListing = (id) => {
    push({ from: 'me', kind: 'listing', listingId: id });
    setMenu(null);
    autoReply('__listing');
  };

  const shareLocation = () => {
    push({ from: 'me', kind: 'location', label: anchor.label, area: anchor.area });
    setMenu(null);
  };

  const people = useMemo(() => order.map(contactFor), [order]);

  return (
    <div className="screen">
      <StatusBar />
      <BrandHeader />
      <div className="msg-intro">
        <h1>Messages</h1>
        <p>Turn a match into a move-in plan.</p>
      </div>
      <div className="conv-switcher" role="tablist" aria-label="Conversations">
        {people.map((c) => (
          <button key={c.id} className={`conv-choice ${c.id === activeId ? 'on' : ''}`} onClick={() => navigate(`/messages/${c.id}`)} role="tab" aria-selected={c.id === activeId}>
            <span className="conv-av">
              {c.person ? <Avatar person={c.person} size={42} /> : <span className="avatar landlord" style={{ width: 42, height: 42 }}>{c.initials}</span>}
              {state.unread?.[c.id] > 0 && <i className="unread-dot" />}
              {c.person && <i className="online" />}
            </span>
            <span>{c.short}</span>
          </button>
        ))}
      </div>
      {contact ? (
        <>
          <div className="conv-head">
            {contact.person ? <Avatar person={contact.person} size={38} /> : <span className="avatar landlord" style={{ width: 38, height: 38 }}>{contact.initials}</span>}
            <span>
              <strong>{contact.name}</strong>
              <small><i className="online-inline" /> {contact.sub}</small>
            </span>
            <button className="icon-btn" onClick={() => setMenu(menu === 'more' ? null : 'more')} aria-label="Conversation options"><MoreHorizontal size={20} /></button>
            {menu === 'more' && (
              <div className="pop-menu right">
                {contact.person && <button onClick={() => navigate(`/roommates?focus=${contact.id}`)}><User size={16} /> View profile</button>}
                {contact.listing && <button onClick={() => navigate(`/listing/${contact.listing.id}`)}><House size={16} /> View listing</button>}
                <button
                  onClick={() => {
                    update((s) => ({ ...s, conversations: { ...s.conversations, [activeId]: [] } }));
                    setMenu(null);
                    toast('Conversation cleared');
                  }}
                >
                  Clear conversation
                </button>
              </div>
            )}
          </div>
          <div className="chat" ref={listRef} onClick={() => menu && setMenu(null)}>
            {msgs.length === 0 && (
              <div className="chat-empty">
                <strong>Say hi to {contact.short}</strong>
                <span>Try one of these to start:</span>
                {['Hi! Want to tour a place together?', 'What’s your budget per person?', 'Are you okay with pets?'].map((s) => (
                  <button key={s} className="chip" onClick={() => setText(s)}>{s}</button>
                ))}
              </div>
            )}
            {msgs.length > 0 && <div className="date-divider"><span>Today</span></div>}
            {msgs.map((m) => (
              <Bubble key={m.id} m={m} />
            ))}
            {typing && (
              <div className="bubble them typing" aria-label={`${contact.short} is typing`}>
                <i /><i /><i />
              </div>
            )}
          </div>
          {menu === 'attach' && (
            <div className="pop-menu attach">
              <button onClick={() => photoRef.current.click()}><ImageIcon size={18} /> Attach image</button>
              <button onClick={() => { photoRef.current.setAttribute('capture', 'environment'); photoRef.current.click(); photoRef.current.removeAttribute('capture'); }}><Camera size={18} /> Take photo</button>
              <button onClick={() => fileRef.current.click()}><Paperclip size={18} /> Attach file</button>
              <button onClick={shareLocation}><MapPin size={18} /> Share location</button>
              <button className="hl" onClick={() => setMenu('listings')}><Bookmark size={18} /> Link saved listing <ChevronRight size={15} className="ml-auto" /></button>
            </div>
          )}
          {menu === 'listings' && (
            <div className="pop-menu attach">
              <button className="menu-back" onClick={() => setMenu('attach')}><ChevronLeft size={16} /> Saved homes</button>
              {state.savedListings.length === 0 && <p className="menu-empty">No saved homes yet. Tap ♡ on a listing to save it.</p>}
              {state.savedListings.map((id) => {
                const l = getListing(id);
                return l ? (
                  <button key={id} onClick={() => shareListing(id)}>
                    <span className="menu-thumb" style={{ backgroundImage: `url(${l.photos[0]})` }} /> <span className="menu-text">{l.title}<small>{money(l.price)}/mo</small></span>
                  </button>
                ) : null;
              })}
            </div>
          )}
          <form className="composer" onSubmit={send}>
            <button type="button" className={`icon-btn plus ${menu === 'attach' || menu === 'listings' ? 'open' : ''}`} onClick={() => setMenu(menu ? null : 'attach')} aria-label="Add attachment" aria-expanded={!!menu}>
              <Plus size={22} />
            </button>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" aria-label="Message" />
            <button type="submit" className="send-btn" disabled={!text.trim()} aria-label="Send"><Send size={19} /></button>
          </form>
          <input ref={photoRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e, 'image')} />
          <input ref={fileRef} type="file" hidden onChange={(e) => onFile(e, 'file')} />
        </>
      ) : (
        <div className="chat-empty grow">
          <strong>No conversations yet</strong>
          <button className="btn-soft" onClick={() => navigate('/roommates')}>Find a roommate to message</button>
        </div>
      )}
      <BottomNav />
    </div>
  );
}

function Bubble({ m }) {
  const navigate = useNavigate();
  if (m.from === 'system') return <div className="system-msg">{m.text}</div>;
  const side = m.from === 'me' ? 'me' : 'them';
  if (m.kind === 'listing') {
    const l = getListing(m.listingId);
    if (!l) return null;
    return (
      <button className={`shared-listing ${side}`} onClick={() => navigate(`/listing/${l.id}`)}>
        <span className="sl-thumb" style={{ backgroundImage: `url(${l.photos[0]})` }} />
        <span>
          <small>Shared listing</small>
          <strong>{l.title}</strong>
          <em>{money(l.price)}/mo · {l.distanceMi} mi to campus</em>
        </span>
        <ChevronRight size={16} />
      </button>
    );
  }
  if (m.kind === 'image')
    return (
      <div className={`bubble ${side} media`}>
        <img src={m.url} alt={m.name} onError={(e) => (e.currentTarget.style.display = 'none')} />
        <small>{m.at}</small>
      </div>
    );
  if (m.kind === 'file')
    return (
      <div className={`bubble ${side} file`}>
        <FileText size={20} />
        <span><strong>{m.name}</strong><small>{(m.size / 1024).toFixed(0)} KB</small></span>
      </div>
    );
  if (m.kind === 'location')
    return (
      <div className={`bubble ${side} file`}>
        <MapPin size={20} />
        <span><strong>{m.label}</strong><small>{m.area} · shared location</small></span>
      </div>
    );
  return (
    <div className={`bubble ${side}`}>
      {m.text}
      <small>{m.at}</small>
    </div>
  );
}
