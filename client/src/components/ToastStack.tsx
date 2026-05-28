import { useApp } from '@/lib/app-context';

export function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;
  return (
    <div style={{
      position: 'fixed', bottom: '16px', right: '16px',
      display: 'flex', flexDirection: 'column', gap: '8px',
      zIndex: 9999, pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          className="slide-in-right"
          style={{
            background: '#080808',
            border: `1px solid ${t.type === 'success' ? '#00FF8730' : t.type === 'warn' ? '#FFB30030' : t.type === 'error' ? '#FF3D3D30' : '#4a9eff30'}`,
            borderLeft: `3px solid ${t.type === 'success' ? '#00FF87' : t.type === 'warn' ? '#FFB300' : t.type === 'error' ? '#FF3D3D' : '#4a9eff'}`,
            borderRadius: '2px', padding: '10px 36px 10px 12px',
            minWidth: '300px', maxWidth: '380px',
            pointerEvents: 'all', position: 'relative',
          }}
        >
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', fontWeight: 700, color: t.type === 'success' ? '#00FF87' : t.type === 'warn' ? '#FFB300' : t.type === 'error' ? '#FF3D3D' : '#4a9eff', marginBottom: '3px' }}>
            {t.type === 'success' ? '✓ ' : t.type === 'warn' ? '⚠ ' : t.type === 'error' ? '✕ ' : 'ℹ '}{t.message}
          </div>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '11px', color: '#4B5563', lineHeight: 1.4 }}>{t.detail}</div>
          <button onClick={() => dismissToast(t.id)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: '14px', padding: '0', lineHeight: 1 }}>×</button>
        </div>
      ))}
    </div>
  );
}
