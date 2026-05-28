import { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/app-context';
import type { UserRole } from '@/lib/types';

const INITIAL_SECS = 2 * 3600 + 47 * 60 + 13;
const startTime = Date.now();

function miniClock(): string {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const rem = Math.max(0, INITIAL_SECS - elapsed);
  const h = Math.floor(rem / 3600);
  const m = Math.floor((rem % 3600) / 60);
  const s = rem % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

const ROLE_LABELS: Record<UserRole, string> = {
  scheduler: 'Scheduler',
  commercial_manager: 'Commercial Mgr',
  compliance_officer: 'Compliance Officer',
  operations_director: 'Ops Director',
};

const ROLE_LANDING: Record<UserRole, string> = {
  scheduler: 'scheduling_board',
  commercial_manager: 'shippers',
  compliance_officer: 'compliance',
  operations_director: 'reports',
};

const ROLE_INITIALS: Record<UserRole, string> = {
  scheduler: 'KN',
  commercial_manager: 'AR',
  compliance_officer: 'AR',
  operations_director: 'DW',
};

interface TopBarProps {
  onSearch: (q: string) => void;
}

export function TopBar({ onSearch }: TopBarProps) {
  const { currentRole, setCurrentRole, setCurrentSection, unreadCount, notifications, markAllRead, markNotifRead, setCurrentSection: nav } = useApp();
  const [clock, setClock] = useState(miniClock());
  const [searchQ, setSearchQ] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [showRoles, setShowRoles] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => setClock(miniClock()), 1000);
    return () => clearInterval(id);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifs(false);
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) setShowRoles(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQ.trim()) { onSearch(searchQ); setCurrentSection('nominations'); }
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    setCurrentSection(ROLE_LANDING[role]);
    setShowRoles(false);
  };

  return (
    <div
      style={{
        height: '48px',
        background: '#060b16',
        borderBottom: '1px solid #111',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '12px',
        flexShrink: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <svg width="22" height="22" viewBox="0 0 36 36" fill="none">
          <rect x="2" y="2" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none"/>
          <rect x="13" y="2" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none"/>
          <rect x="2" y="13" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none" opacity="0.5"/>
          <rect x="13" y="13" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none" opacity="0.5"/>
          <path d="M24 6 L32 6 M29 3 L32 6 L29 9" stroke="#00FF87" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', fontWeight: 700, color: '#00FF87', letterSpacing: '1px' }}>
          NomAgent
        </span>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '10px', color: '#222', letterSpacing: '0.5px', borderLeft: '1px solid #1a1a1a', paddingLeft: '10px' }}>
          Permian Midstream Co.
        </span>
      </div>

      {/* Global search */}
      <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '400px' }}>
        <div style={{ position: 'relative' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: '#333' }}>
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Search nominations, shippers, contracts, EDI…"
            style={{
              background: '#080808', border: '1px solid #1a1a1a', borderRadius: '2px',
              color: '#888', padding: '0 10px 0 30px', height: '30px',
              fontFamily: "'Inter', sans-serif", fontSize: '12px', outline: 'none', width: '100%',
            }}
          />
        </div>
      </form>

      <div style={{ flex: 1 }} />

      {/* Mini countdown clock */}
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          borderLeft: '1px solid #111', paddingLeft: '12px', paddingRight: '4px',
        }}
      >
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '9px', color: '#333', letterSpacing: '0.5px' }}>ID-1</span>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: '16px', fontWeight: 700,
            color: '#00FF87', letterSpacing: '-0.5px',
            textShadow: '0 0 12px rgba(0,255,135,0.4)',
          }}
          className="mono"
        >
          {clock}
        </span>
        <span
          className="pulse-dot"
          style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF87', display: 'inline-block', boxShadow: '0 0 4px #00FF87', flexShrink: 0 }}
        />
      </div>

      {/* Notification bell */}
      <div ref={notifRef} style={{ position: 'relative' }}>
        <button
          onClick={() => { setShowNotifs(v => !v); }}
          style={{
            background: 'none', border: '1px solid #111', borderRadius: '2px',
            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: unreadCount > 0 ? '#FFB300' : '#333', position: 'relative',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unreadCount > 0 && (
            <span
              className="badge-pop"
              style={{
                position: 'absolute', top: '-4px', right: '-4px',
                background: '#FF3D3D', color: '#fff',
                fontFamily: "'JetBrains Mono', monospace", fontSize: '8px', fontWeight: 700,
                width: '14px', height: '14px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        {showNotifs && (
          <div
            className="slide-in-right"
            style={{
              position: 'absolute', top: '40px', right: 0, width: '340px',
              background: '#060606', border: '1px solid #1a1a1a', borderRadius: '2px', zIndex: 200,
              maxHeight: '420px', overflow: 'hidden', display: 'flex', flexDirection: 'column',
            }}
          >
            <div style={{ padding: '10px 12px', borderBottom: '1px solid #111', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#00FF87', letterSpacing: '1.5px' }}>NOTIFICATIONS</span>
              <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#333', fontSize: '10px', fontFamily: "'Inter', sans-serif", cursor: 'pointer' }}>Mark all read</button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {notifications.slice(0, 15).map(n => (
                <div
                  key={n.id}
                  onClick={() => { markNotifRead(n.id); if (n.section) setCurrentSection(n.section); setShowNotifs(false); }}
                  style={{
                    padding: '10px 12px', borderBottom: '1px solid #0a0a0a', cursor: 'pointer',
                    background: n.read ? 'transparent' : 'rgba(255,179,0,0.03)',
                    borderLeft: `2px solid ${n.read ? 'transparent' : n.type === 'success' ? '#00FF87' : n.type === 'warn' ? '#FFB300' : n.type === 'error' ? '#FF3D3D' : '#4a9eff'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: n.read ? 400 : 600, color: n.read ? '#555' : '#ddd' }}>{n.title}</span>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#2a2a2a' }}>{n.timestamp}</span>
                  </div>
                  <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#444' }}>{n.detail}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Role switcher + avatar */}
      <div ref={roleRef} style={{ position: 'relative' }}>
        <button
          onClick={() => setShowRoles(v => !v)}
          style={{
            background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: '2px',
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '0 10px', height: '32px', color: '#888',
          }}
        >
          <div style={{
            width: '22px', height: '22px', borderRadius: '50%',
            background: 'rgba(0,255,135,0.15)', border: '1px solid rgba(0,255,135,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', fontWeight: 700, color: '#00FF87',
          }}>
            {ROLE_INITIALS[currentRole]}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', fontWeight: 600, color: '#ccc' }}>{ROLE_LABELS[currentRole]}</div>
          </div>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        {showRoles && (
          <div
            style={{
              position: 'absolute', top: '38px', right: 0, width: '220px',
              background: '#060606', border: '1px solid #1a1a1a', borderRadius: '2px', zIndex: 200,
            }}
          >
            <div style={{ padding: '6px 10px', borderBottom: '1px solid #0a0a0a' }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '8px', color: '#333', letterSpacing: '1px' }}>SWITCH ROLE</span>
            </div>
            {(Object.keys(ROLE_LABELS) as UserRole[]).map(role => (
              <button
                key={role}
                onClick={() => handleRoleChange(role)}
                style={{
                  display: 'block', width: '100%', padding: '10px 12px', textAlign: 'left',
                  background: currentRole === role ? 'rgba(0,255,135,0.06)' : 'transparent',
                  border: 'none',
                  borderLeft: currentRole === role ? '2px solid #00FF87' : '2px solid transparent',
                  color: currentRole === role ? '#00FF87' : '#555',
                  fontFamily: "'Inter', sans-serif", fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {ROLE_LABELS[role]}
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#222', marginTop: '1px' }}>
                  → {ROLE_LANDING[role].replace(/_/g,' ')}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
