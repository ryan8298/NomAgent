import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '@/lib/app-context';
import { Drawer, Field } from '@/components/Drawer';
import type { NomCell, VarianceTier, CycleId } from '@/lib/types';
import { CYCLES } from '@/lib/seed-data';

const INITIAL_SECS = 2 * 3600 + 47 * 60 + 13;
const boardStart = Date.now();

function getRemSecs() {
  const elapsed = Math.floor((Date.now() - boardStart) / 1000);
  return Math.max(0, INITIAL_SECS - elapsed);
}
function fmtTime(s: number) {
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}
function fmtMMBtu(n: number) { return n.toLocaleString('en-US'); }
function varColor(t: VarianceTier) { return t === 'critical' ? '#FF3D3D' : t === 'warn' ? '#FFB300' : '#00FF87'; }
function varBg(t: VarianceTier) { return t === 'critical' ? 'rgba(255,61,61,0.12)' : t === 'warn' ? 'rgba(255,179,0,0.10)' : 'transparent'; }

interface NomDetailDrawerProps {
  cell: NomCell & { shipperName: string; cycleLabel: string; shipperId: string; cycleId: CycleId };
  open: boolean;
  onClose: () => void;
}
function NomDetailDrawer({ cell, open, onClose }: NomDetailDrawerProps) {
  const { overrideCell, addAuditEntry, addToast } = useApp();
  const [overrideMode, setOverrideMode] = useState(false);
  const [overrideVal, setOverrideVal] = useState(String(cell.nominated));
  const [overrideReason, setOverrideReason] = useState('');
  const [saving, setSaving] = useState(false);

  const handleOverride = () => {
    setSaving(true);
    setTimeout(() => {
      const newNom = parseInt(overrideVal.replace(/,/g,'')) || cell.nominated;
      const newVariance = (newNom - cell.confirmed) / cell.confirmed;
      const absV = Math.abs(newVariance);
      const tier: VarianceTier = absV < 0.02 ? 'ok' : absV < 0.05 ? 'warn' : 'critical';
      overrideCell(`${cell.shipperId}:${cell.cycleId}`, { nominated: newNom, tier, variance: newVariance, flashGreen: tier === 'ok' });
      addAuditEntry('manual_override', 'Nomination', cell.nomId || 'NOM', `Override: ${cell.nominated.toLocaleString()} → ${newNom.toLocaleString()} MMBtu. Reason: ${overrideReason}`);
      addToast('success', 'Nomination overridden', `${cell.shipperName} ${cell.cycleLabel}: ${newNom.toLocaleString()} MMBtu`);
      setSaving(false);
      setOverrideMode(false);
      onClose();
    }, 1200);
  };

  const varPct = ((cell.variance || 0) * 100).toFixed(1);

  return (
    <Drawer open={open} onClose={onClose} title="Nomination Detail" subtitle={`${cell.shipperName} · ${cell.cycleLabel}`} width={440}>
      <Field label="NAESB Form ID" value={cell.nomId || '—'} mono />
      <Field label="Nominated Quantity" value={<span style={{ color: varColor(cell.tier || 'ok'), fontFamily: "'JetBrains Mono', monospace", fontSize: '20px', fontWeight: 700 }}>{fmtMMBtu(cell.nominated)} <span style={{ fontSize: '12px', color: '#444' }}>MMBtu/d</span></span>} />
      <Field label="Confirmed Quantity" value={<span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{fmtMMBtu(cell.confirmed)} MMBtu/d</span>} />
      <Field label="Variance" value={
        <span style={{ color: varColor(cell.tier || 'ok'), fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
          {cell.variance > 0 ? '+' : ''}{varPct}% {cell.hub ? `· ${cell.hub}` : ''}
        </span>
      } />
      <Field label="Receipt Point" value={cell.hub || 'Waha Hub'} />
      <Field label="Delivery Point" value="Katy Hub" />
      <Field label="Submission Timestamp" value="2026-05-27 18:03:12 CT" mono />
      <Field label="Confirmation Timestamp" value={cell.tier === 'critical' ? '—' : '2026-05-27 18:04:08 CT'} mono />
      <Field label="NAESB Confirmation #" value={cell.tier === 'critical' ? '—' : 'CONF-20260527-4491'} mono />
      <Field label="Scheduler Notes" value="Auto-processed via NAESB EDI 867 batch submission." />

      <div className="divider" style={{ margin: '12px 0' }} />

      {!overrideMode ? (
        <button className="btn-outline" onClick={() => setOverrideMode(true)} style={{ width: '100%', justifyContent: 'center' }}>
          OVERRIDE NOMINATION
        </button>
      ) : (
        <div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#FFB300', letterSpacing: '1px', marginBottom: '8px' }}>⚠ MANUAL OVERRIDE</div>
          <label style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#444', display: 'block', marginBottom: '4px' }}>New nominated quantity (MMBtu)</label>
          <input value={overrideVal} onChange={e => setOverrideVal(e.target.value)} className="input-dark" style={{ marginBottom: '8px' }} />
          <label style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#444', display: 'block', marginBottom: '4px' }}>Reason for override (required)</label>
          <textarea value={overrideReason} onChange={e => setOverrideReason(e.target.value)} placeholder="e.g. Downstream meter constraint, compressor outage..." style={{ background: '#0a0a0a', border: '1px solid #1e1e1e', borderRadius: '2px', color: '#B0B7C3', fontFamily: "'Inter', sans-serif", fontSize: '13px', padding: '8px', width: '100%', height: '80px', outline: 'none', resize: 'vertical', marginBottom: '10px', boxSizing: 'border-box' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-green" onClick={handleOverride} disabled={saving || !overrideReason.trim()} style={{ flex: 1, justifyContent: 'center' }}>
              {saving ? <span className="spin" style={{ width: '10px', height: '10px', border: '1px solid #000', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block' }} /> : null}
              {saving ? 'SAVING...' : 'CONFIRM OVERRIDE'}
            </button>
            <button className="btn-outline" onClick={() => setOverrideMode(false)}>CANCEL</button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

const TOUR_CARDS = [
  {
    title: "Gas Nomination Cycles",
    body: "Natural gas schedulers manage 4 nomination cycles per day across multiple counterparties. NomAgent automates variance detection and re-nomination drafting against NAESB compliance standards.",
  },
  {
    title: "The Scheduling Grid",
    body: "Each row is a shipper. Each column is a cycle. Red cells indicate >5% variance against confirmed flow — the AI proposes a re-nomination for each.",
  },
  {
    title: "The Countdown Clock",
    body: "The cycle countdown clock shows time remaining in the current cycle. Submission window closes when the clock hits zero.",
  },
  {
    title: "AI Re-Nom Rail",
    body: "Most re-nominations are AI-drafted and auto-confirmed. The scheduler reviews edge cases via the right rail.",
  },
];

function TourOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [step, setStep] = useState(0);
  return (
    <div
      onClick={onDismiss}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="fade-in"
        style={{
          background: '#0d1325', border: '1px solid #1a2240', borderRadius: '4px',
          width: '560px', maxWidth: '92vw', padding: '28px 28px 20px',
          boxShadow: '0 8px 48px rgba(0,255,135,0.08)',
        }}
      >
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', justifyContent: 'center' }}>
          {TOUR_CARDS.map((_, i) => (
            <div
              key={i}
              onClick={() => setStep(i)}
              style={{
                width: i === step ? '20px' : '6px', height: '6px',
                borderRadius: '3px', background: i === step ? '#00FF87' : '#1e2740',
                transition: 'all 0.2s', cursor: 'pointer',
              }}
            />
          ))}
        </div>
        {/* Card content */}
        <div style={{ marginBottom: '24px', minHeight: '96px' }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#00FF87', letterSpacing: '2px', marginBottom: '8px', textTransform: 'uppercase' }}>
            {step + 1} of {TOUR_CARDS.length}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '16px', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
            {TOUR_CARDS[step].title}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: '#B0B7C3', lineHeight: 1.7 }}>
            {TOUR_CARDS[step].body}
          </div>
        </div>
        {/* Nav */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-outline"
            style={{ fontSize: '11px' }}
          >← Back</button>
          {step < TOUR_CARDS.length - 1 ? (
            <button className="btn-green" onClick={() => setStep(s => s + 1)} style={{ fontSize: '11px' }}>Next →</button>
          ) : (
            <button
              className="btn-green"
              onClick={() => { localStorage.setItem('nom_tour_done', '1'); onDismiss(); }}
              style={{ fontSize: '11px' }}
            >Got it · don't show again</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SchedulingBoard() {
  const { shippers, reNomProposals, submitReNom, cellOverrides, overrideCell, autoConfirmedCount, manualReviewCount, renomsSubmittedCount, ediMessages } = useApp();
  const [secs, setSecs] = useState(getRemSecs());
  const [drawerCell, setDrawerCell] = useState<(NomCell & { shipperName: string; cycleLabel: string; shipperId: string; cycleId: CycleId }) | null>(null);
  const startRef = useRef(Date.now());
  const [tourOpen, setTourOpen] = useState(() => {
    try { return localStorage.getItem('nom_tour_done') !== '1'; } catch { return true; }
  });
  const [tourPillVisible, setTourPillVisible] = useState(true);

  // Countdown
  useEffect(() => {
    const id = setInterval(() => setSecs(getRemSecs()), 1000);
    return () => clearInterval(id);
  }, []);

  const isUrgent = secs < 900;
  const clockColor = isUrgent ? '#FF3D3D' : '#00FF87';

  // Cycle timeline helpers
  const START_H = 5; const SPAN = 19;
  const toPercent = (h: number) => Math.max(0, Math.min(100, ((h - START_H) / SPAN) * 100));
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const markerPct = toPercent(nowH);

  // Cycle pills
  const cyclePills = CYCLES.map(c => {
    const isLive = c.status === 'live';
    const isDone = c.status === 'completed';
    return (
      <div key={c.id} style={{
        display: 'flex', alignItems: 'center', gap: '5px',
        padding: '3px 10px 3px 8px',
        border: `1px solid ${isLive ? '#00FF87' : isDone ? '#1e1e1e' : '#141414'}`,
        borderRadius: '2px',
        background: isLive ? 'rgba(0,255,135,0.08)' : 'transparent',
        fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', fontWeight: isLive ? 700 : 500,
        color: isLive ? '#00FF87' : isDone ? '#2a2a2a' : '#1e1e1e',
        ...(isLive ? {} : {}),
      }} className={isLive ? 'pulse-green' : ''}>
        {isLive ? <span className="pulse-dot" style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF87', display: 'inline-block' }} /> : isDone ? <span style={{ fontSize: '9px' }}>✓</span> : null}
        {c.shortLabel === 'T' ? 'Timely' : c.shortLabel === 'EVE' ? 'Evening' : c.label}
        {isLive ? ' LIVE' : ''}
      </div>
    );
  });

  // Board proposals
  const boardProposals = reNomProposals.filter(p => ['ai_proposed','pending_review'].includes(p.kanbanCol)).slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0A0E1A', overflow: 'hidden' }}>
      {/* Hero */}
      <div style={{ height: '132px', background: '#0A0E1A', borderBottom: '1px solid #151c2e', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: '0 20px', flexShrink: 0 }}>
        {/* Pills left */}
        <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: '5px' }}>{cyclePills}</div>
        {/* Clock center */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', letterSpacing: '3px', color: '#00FF87', marginBottom: '2px' }}>INTRADAY 1 · LIVE</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '72px', fontWeight: 700, lineHeight: 1, color: clockColor, letterSpacing: '-2px', textShadow: `0 0 30px ${clockColor}44` }}>
            {fmtTime(secs)}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: isUrgent ? '#FF3D3D' : '#333', marginTop: '3px' }}>
            Submission window closes 20:15 CT today
            {isUrgent && <span style={{ color: '#FF3D3D', marginLeft: '8px', fontWeight: 600 }}> ⚠ DEADLINE APPROACHING</span>}
          </div>
        </div>
        {/* First-time viewer pill */}
        {tourPillVisible && !tourOpen && (
          <div
            style={{
              position: 'absolute', top: '10px', right: '10px',
              display: 'flex', alignItems: 'center', gap: '6px',
              background: 'rgba(32,210,140,0.10)', border: '1px solid rgba(0,255,135,0.3)',
              borderRadius: '20px', padding: '4px 10px 4px 8px',
              fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#00FF87',
              cursor: 'pointer', zIndex: 10,
            }}
            onClick={() => setTourOpen(true)}
          >
            <span style={{ fontSize: '12px' }}>ⓘ</span>
            <span>What am I looking at?</span>
            <button
              onClick={e => { e.stopPropagation(); setTourPillVisible(false); }}
              style={{ background: 'none', border: 'none', color: '#00FF8780', fontSize: '12px', padding: '0 0 0 4px', cursor: 'pointer', lineHeight: 1 }}
            >×</button>
          </div>
        )}
        {/* Right: SVG logo */}
        <div style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', textAlign: 'right' }}>
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none" style={{ display: 'block', marginLeft: 'auto', marginBottom: '4px' }}>
            <rect x="2" y="2" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none"/>
            <rect x="13" y="2" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none"/>
            <rect x="2" y="13" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none" opacity="0.5"/>
            <rect x="13" y="13" width="9" height="9" stroke="#00FF87" strokeWidth="1.5" fill="none" opacity="0.5"/>
            <path d="M24 6 L32 6 M29 3 L32 6 L29 9" stroke="#00FF87" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', fontWeight: 700, color: '#00FF87', letterSpacing: '1.5px' }}>NomAgent</div>
        </div>
      </div>

      {/* Timeline bar */}
      <div style={{ height: '52px', background: '#0A0E1A', borderBottom: '1px solid #151c2e', padding: '6px 20px', flexShrink: 0, position: 'relative' }}>
        <div style={{ position: 'relative', height: '14px' }}>
          <div style={{ position: 'absolute', inset: 0, background: '#0d1325', border: '1px solid #1a2240', borderRadius: '2px', overflow: 'hidden' }}>
            {CYCLES.map(c => {
              const left = toPercent(c.windowStart); const width = toPercent(c.windowEnd) - left;
              return <div key={c.id} style={{ position: 'absolute', left: `${left}%`, width: `${width}%`, top: 0, bottom: 0, background: `${c.color}${c.status === 'live' ? '40' : c.status === 'completed' ? '22' : '15'}`, borderLeft: `1px solid ${c.color}60` }} />;
            })}
            <div style={{ position: 'absolute', left: `${markerPct}%`, top: '-2px', bottom: '-2px', width: '2px', background: '#FF3D3D', boxShadow: '0 0 6px rgba(255,61,61,0.8)', zIndex: 2, transition: 'left 1s linear' }} />
          </div>
        </div>
        <div style={{ position: 'relative', marginTop: '3px', height: '16px' }}>
          {CYCLES.map(c => {
            const mid = toPercent((c.windowStart + c.windowEnd) / 2);
            return <div key={c.id} style={{ position: 'absolute', left: `${mid}%`, transform: 'translateX(-50%)', fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: c.status === 'live' ? '#00FF87' : c.status === 'completed' ? '#3a4a6a' : '#2a3a5a', whiteSpace: 'nowrap' }}>{c.label}</div>;
          })}
          {[6,8,10,12,14,16,18,20,22].map(h => (
            <div key={h} style={{ position: 'absolute', left: `${toPercent(h)}%`, transform: 'translateX(-50%)', fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#FFFFFF', whiteSpace: 'nowrap' }}>
              {h <= 12 ? `${h}A` : `${h-12}P`}
            </div>
          ))}
        </div>
      </div>

      {/* Main: grid + proposals panel */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Grid */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
            <thead>
              <tr style={{ position: 'sticky', top: 0, zIndex: 5 }}>
                <th style={{ padding: '6px 10px', background: '#0d1325', borderRight: '1px solid #1a2240', borderBottom: '1px solid #1a2240', fontFamily: "'Inter', sans-serif", fontSize: '9px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#4a5a7a', textAlign: 'left', width: '180px' }}>Shipper</th>
                {CYCLES.map(c => (
                  <th key={c.id} style={{ padding: '6px 10px', background: '#0d1325', borderRight: '1px solid #1a2240', borderBottom: '1px solid #1a2240', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', letterSpacing: '0.8px', color: c.status === 'live' ? '#00FF87' : c.status === 'completed' ? '#3a4a6a' : '#2a3a5a', textAlign: 'right', width: '120px', whiteSpace: 'nowrap' }}>
                    {c.label}{c.status === 'live' && <span className="pulse-dot" style={{ display: 'inline-block', width: '5px', height: '5px', borderRadius: '50%', background: '#00FF87', marginLeft: '5px', verticalAlign: 'middle', boxShadow: '0 0 4px #00FF87' }} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shippers.map((s, idx) => {
                const hasCritical = CYCLES.some(c => {
                  const key = `${s.id}:${c.id}`;
                  const ov = cellOverrides[key];
                  return (ov?.tier ?? s.cycles[c.id as CycleId].tier) === 'critical';
                });
                return (
                  <tr key={s.id} style={{ background: idx % 2 === 0 ? '#0A0E1A' : '#0d1222' }}>
                    <td style={{ padding: '7px 10px', borderRight: '1px solid #151c2e', borderBottom: '1px solid #151c2e', fontFamily: "'Inter', sans-serif", fontSize: '14px', color: '#fff', fontWeight: hasCritical ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {hasCritical && <span style={{ display: 'inline-block', width: '4px', height: '4px', borderRadius: '50%', background: '#FF3D3D', marginRight: '7px', verticalAlign: 'middle', boxShadow: '0 0 4px #FF3D3D' }} />}
                      {s.name}
                    </td>
                    {CYCLES.map(c => {
                      const cId = c.id as CycleId;
                      const base = s.cycles[cId];
                      const ov = cellOverrides[`${s.id}:${cId}`];
                      const nominated = ov?.nominated ?? base.nominated;
                      const tier: VarianceTier = ov?.tier ?? base.tier;
                      const variance = ov?.variance ?? base.variance;
                      const isPending = c.status === 'pending';
                      const tc = varColor(tier);
                      const bg = varBg(tier);
                      return (
                        <td
                          key={c.id}
                          data-testid={`cell-${s.id}-${c.id}`}
                          onClick={() => !isPending && setDrawerCell({ ...base, nominated, tier, variance, shipperName: s.name, cycleLabel: c.label, shipperId: s.id, cycleId: cId })}
                          style={{ padding: '6px 10px', borderRight: '1px solid #151c2e', borderBottom: '1px solid #151c2e', fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', textAlign: 'right', background: bg, cursor: isPending ? 'default' : 'pointer', position: 'relative', transition: 'background 0.3s' }}
                        >
                          {isPending ? <span style={{ color: '#1a1a1a' }}>—</span> : (
                            <>
                              <div style={{ color: tier === 'ok' ? '#3a4252' : tc, fontWeight: tier !== 'ok' ? 600 : 400 }}>{fmtMMBtu(nominated)}</div>
                              {tier !== 'ok' && <div style={{ fontSize: '9px', color: tc, fontWeight: 600 }}>
                                {variance > 0 ? '+' : ''}{(variance * 100).toFixed(1)}%{base.hub ? ` ${base.hub}` : ''}
                              </div>}
                              {tier !== 'ok' && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '2px', background: tc, opacity: 0.8 }} />}
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Re-nom Proposals Rail */}
        <div style={{ width: '320px', flexShrink: 0, borderLeft: '1px solid #1a2240', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid #1a2240', background: '#080d18', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', fontWeight: 700, letterSpacing: '2px', color: '#00FF87' }}>AI RE-NOM PROPOSALS</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#FF3D3D', border: '1px solid #FF3D3D22', padding: '1px 6px' }}>{boardProposals.length} OPEN</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {boardProposals.map((p, i) => (
              <ReNomCard key={p.id} proposal={p} index={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div style={{ height: '34px', background: '#080d18', borderTop: '1px solid #1a2240', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {[
            { label: 'Auto-confirmed today:', value: autoConfirmedCount, color: '#00FF87' },
            { label: 'Manual review:', value: manualReviewCount, color: '#FFB300' },
            { label: 'Re-noms submitted:', value: renomsSubmittedCount, color: '#fff' },
          ].map((stat, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '9px', color: '#4a5a7a', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{stat.label}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', fontWeight: 700, color: stat.color }}>{stat.value}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="pulse-dot" style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF87', display: 'inline-block', boxShadow: '0 0 4px #00FF87' }} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#4a5a7a' }}>EBB endpoint</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#00FF87', fontWeight: 600 }}>23ms · OK</span>
        </div>
      </div>

      {/* First-time viewer tour overlay */}
      {tourOpen && <TourOverlay onDismiss={() => setTourOpen(false)} />}

      {/* Nomination detail drawer */}
      {drawerCell && (
        <NomDetailDrawer
          cell={drawerCell}
          open={!!drawerCell}
          onClose={() => setDrawerCell(null)}
        />
      )}
    </div>
  );
}

function ReNomCard({ proposal, index }: { proposal: any; index: number }) {
  const { submitReNom } = useApp();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setSubmitted(true); submitReNom(proposal.id); }, 1400);
  };

  return (
    <div className="slide-in-right" style={{ background: '#0d1325', border: `1px solid ${submitted ? '#00FF8718' : '#1a2240'}`, borderLeft: `2px solid ${submitted ? '#00FF87' : '#2a3a5a'}`, borderRadius: '2px', padding: '10px 12px', marginBottom: '8px', animationDelay: `${index * 0.06}s`, animationFillMode: 'backwards' }}>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', fontWeight: 600, color: submitted ? '#00FF87' : '#ddd', marginBottom: '2px' }}>{proposal.shipperName}</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: '#4a5a7a', letterSpacing: '0.5px', marginBottom: '5px' }}>{proposal.cycleLabel} CYCLE</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', color: '#FF3D3D', marginBottom: '5px', lineHeight: 1.4 }}>⚠ {proposal.varianceSummary}</div>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#8B95A3', marginBottom: '5px' }}>{proposal.proposedAction}</div>
      <button onClick={() => setExpanded(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', color: expanded ? '#00FF87' : '#5a7a9a', padding: 0, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '4px', letterSpacing: '0.5px' }}>
        <span style={{ transform: expanded ? 'rotate(90deg)' : 'none', display: 'inline-block', transition: 'transform 0.15s' }}>▶</span>
        <span style={{ color: '#00FF87' }}>NAESB RATIONALE</span>
      </button>
      {expanded && (
        <div style={{ background: '#080f1f', border: '1px solid #1a2240', borderLeft: '2px solid #00FF8740', padding: '8px', marginBottom: '6px', lineHeight: 1.6 }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '8px', color: '#00FF87', letterSpacing: '1.5px', marginBottom: '5px', textTransform: 'uppercase' }}>NAESB Rationale</div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '13px', color: '#B0B7C3' }}>{proposal.rationale}</div>
        </div>
      )}
      {/* confidence */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <div style={{ flex: 1, height: '2px', background: '#111', borderRadius: '1px', overflow: 'hidden' }}>
          <div style={{ width: `${proposal.confidence}%`, height: '100%', background: proposal.confidence >= 90 ? '#00FF87' : '#FFB300' }} />
        </div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '9px', fontWeight: 700, color: proposal.confidence >= 90 ? '#00FF87' : '#FFB300' }}>{proposal.confidence}%</span>
      </div>
      <button
        onClick={handleSubmit}
        disabled={submitted || loading}
        style={{ width: '100%', height: '30px', background: submitted ? 'transparent' : loading ? 'rgba(0,255,135,0.1)' : '#00FF87', color: submitted ? '#00FF8788' : loading ? '#00FF87' : '#000', border: submitted ? '1px solid #00FF8730' : loading ? '1px solid #00FF87' : 'none', borderRadius: '2px', fontFamily: "'JetBrains Mono', monospace", fontSize: '10px', fontWeight: 700, letterSpacing: '0.8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', cursor: submitted ? 'default' : 'pointer', boxShadow: (!submitted && !loading) ? '0 0 14px rgba(0,255,135,0.2)' : 'none' }}
      >
        {loading ? <><span className="spin" style={{ width: '7px', height: '7px', border: '1px solid #00FF87', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block' }} /> SENDING</> : submitted ? '✓ SUBMITTED' : 'SUBMIT RE-NOM'}
      </button>
    </div>
  );
}
