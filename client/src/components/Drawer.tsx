import type { ReactNode } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  width?: number;
  children: ReactNode;
}

export function Drawer({ open, onClose, title, subtitle, width = 480, children }: DrawerProps) {
  if (!open) return null;
  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 500 }}
      />
      <div
        className="slide-in-right"
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width,
          background: '#0d1325', borderLeft: '1px solid #1a2240',
          zIndex: 501, display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #111', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', fontWeight: 700, color: '#00FF87', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '3px' }}>{title}</div>
            {subtitle && <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '12px', color: '#444' }}>{subtitle}</div>}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: '18px', padding: '0', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {children}
        </div>
      </div>
    </>
  );
}

interface FieldProps { label: string; value: ReactNode; mono?: boolean; }
export function Field({ label, value, mono }: FieldProps) {
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '10px', color: '#333', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontFamily: mono ? "'JetBrains Mono', monospace" : "'Inter', sans-serif", fontSize: '13px', color: '#B0B7C3' }}>{value}</div>
    </div>
  );
}
