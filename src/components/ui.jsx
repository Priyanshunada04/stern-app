import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BatteryFull, ChevronDown, ChevronLeft, House, MessageCircle, Signal, Sparkles, User, Users, Wifi } from 'lucide-react';
import { useStore } from '../store.jsx';
import { shortCampus } from '../data/places.js';

export function StatusBar({ light = false }) {
  const [t, setT] = useState(clock());
  useEffect(() => {
    const id = setInterval(() => setT(clock()), 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={`statusbar ${light ? 'statusbar-light' : ''}`} aria-hidden="true">
      <span className="statusbar-time">{t}</span>
      <span className="statusbar-icons">
        <Signal size={16} strokeWidth={2.5} />
        <Wifi size={16} strokeWidth={2.5} />
        <BatteryFull size={20} strokeWidth={2} />
      </span>
    </div>
  );
}

function clock() {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function BrandHeader() {
  const { state } = useStore();
  const navigate = useNavigate();
  return (
    <div className="brand-header">
      <div className="brand">
        <span className="brand-mark">
          <Sparkles size={18} color="#fff" />
        </span>
        <span className="brand-word">stern</span>
      </div>
      <button className="campus-select" onClick={() => navigate('/onboarding/1')} aria-label="Change campus">
        {shortCampus(state.profile.campus)} <ChevronDown size={14} />
      </button>
    </div>
  );
}

export function TopBar({ title, subtitle, onBack, right, back = true }) {
  const navigate = useNavigate();
  return (
    <div className="topbar">
      {back ? (
        <button className="icon-btn" onClick={onBack || (() => navigate(-1))} aria-label="Back">
          <ChevronLeft size={20} />
        </button>
      ) : (
        <span className="icon-btn-spacer" />
      )}
      <div className="topbar-title">
        <div className="topbar-main">{title}</div>
        {subtitle && <div className="topbar-sub">{subtitle}</div>}
      </div>
      {right || <span className="icon-btn-spacer" />}
    </div>
  );
}

const TABS = [
  { to: '/home', label: 'Discover', icon: House, match: ['/home', '/housing', '/listing', '/tours'] },
  { to: '/roommates', label: 'Roommates', icon: Users, match: ['/roommates'] },
  { to: '/messages', label: 'Messages', icon: MessageCircle, match: ['/messages'] },
  { to: '/profile', label: 'Profile', icon: User, match: ['/profile', '/settings'] },
];

export function BottomNav() {
  const { state } = useStore();
  const unread = Object.values(state.unread || {}).reduce((a, b) => a + b, 0);
  const path = useLocation().pathname;
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ to, label, icon: Icon, match }) => {
        const active = match.some((m) => path.startsWith(m));
        return (
          <NavLink key={to} to={to} className={`nav-item ${active ? 'active' : ''}`}>
            <span className="nav-icon">
              <Icon size={23} strokeWidth={active ? 2.3 : 1.8} />
              {label === 'Messages' && unread > 0 && <span className="nav-badge">{unread}</span>}
            </span>
            <span>{label}</span>
          </NavLink>
        );
      })}
      <div className="home-indicator" />
    </nav>
  );
}

export function Avatar({ person, size = 42, initials }) {
  const g = person?.gradient || ['#60a5fa', '#2563eb'];
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg, ${g[0]}, ${g[1]})` }}>
      {initials || person?.first?.[0] || '?'}
    </span>
  );
}

export function MatchRing({ score, size = 58 }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const tone = score >= 85 ? '#059669' : score >= 65 ? '#ea580c' : '#dc2626';
  const bg = score >= 85 ? '#ecfdf5' : score >= 65 ? '#fff7ed' : '#fef2f2';
  return (
    <div className="match-ring" style={{ width: size, height: size }} aria-label={`${score}% match`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={bg} strokeWidth="6" fill="#fff" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={tone}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(c * score) / 100} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dasharray .5s ease' }}
        />
      </svg>
      <div className="match-ring-text">
        <strong style={{ color: tone }}>{score}%</strong>
        <span>match</span>
      </div>
    </div>
  );
}

// Stylized street map. `circles` = [{x,y,r,color,dashed,fill}], `pins` = [{x,y,label,active}]
export function StreetMap({ height = 190, circles = [], pins = [], labels = true, children, lens }) {
  return (
    <svg className="street-map" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" style={{ height }}>
      <rect width="360" height="200" fill="#e8f3ee" />
      <rect x="20" y="120" width="70" height="40" rx="6" fill="#cfe8d8" />
      <rect x="250" y="20" width="60" height="34" rx="6" fill="#cfe8d8" />
      {[40, 96, 146].map((y) => (
        <rect key={y} x="0" y={y} width="360" height="7" fill="#fff" />
      ))}
      {[50, 132, 226, 306].map((x) => (
        <rect key={x} x={x} y="0" width="7" height="200" fill="#fff" />
      ))}
      <path d="M190 0 L270 200" stroke="#f5b041" strokeWidth="9" />
      <rect x="0" y="62" width="360" height="7" fill="#f5b041" opacity=".9" />
      {labels && (
        <>
          <text x="14" y="88" className="map-label">GREENWICH VILLAGE</text>
          <text x="278" y="88" className="map-label">EAST VILLAGE</text>
          <text x="232" y="186" className="map-label">LOWER EAST SIDE</text>
        </>
      )}
      {lens}
      {circles.map((c, i) => (
        <circle
          key={i}
          cx={c.x}
          cy={c.y}
          r={c.r}
          fill={c.fill || 'none'}
          stroke={c.color}
          strokeWidth={c.width || 2}
          strokeDasharray={c.dashed ? '6 5' : undefined}
          style={{ transition: 'r .35s ease, cx .35s ease, cy .35s ease' }}
        />
      ))}
      {pins.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.active ? 10 : 6} fill={p.active ? '#2563eb' : '#fff'} stroke="#2563eb" strokeWidth="3" />
          {p.price && (
            <g>
              <rect x={p.x - 26} y={p.y - 32} width="52" height="20" rx="10" fill={p.active ? '#2563eb' : '#fff'} stroke="#2563eb" />
              <text x={p.x} y={p.y - 18} textAnchor="middle" className="map-price" fill={p.active ? '#fff' : '#0f2167'}>
                {p.price}
              </text>
            </g>
          )}
        </g>
      ))}
      {children}
    </svg>
  );
}

export function Modal({ children, onClose, label }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={label}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function Sheet({ children, onClose, label }) {
  return (
    <div className="sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={label}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grabber" />
        {children}
      </div>
    </div>
  );
}

export function GenderIcon({ gender, size = 20, color = 'currentColor' }) {
  if (gender === 'Male')
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
        <circle cx="10" cy="14" r="6" />
        <path d="M14.5 9.5 21 3M15 3h6v6" />
      </svg>
    );
  if (gender === 'Female')
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
        <circle cx="12" cy="9" r="6" />
        <path d="M12 15v7M9 19h6" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    </svg>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}
