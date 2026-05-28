import { useApp } from '@/lib/app-context';
import type { UserRole } from '@/lib/types';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  roles: UserRole[];
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'scheduling_board', label: 'Live Scheduling Board', icon: '◉', roles: ['scheduler','operations_director'] },
  { id: 'cycle_history', label: 'Cycle History', icon: '↺', roles: ['scheduler','operations_director','compliance_officer'] },
  { id: 'shippers', label: 'Shippers', icon: '◈', roles: ['scheduler','commercial_manager','operations_director'] },
  { id: 'contracts', label: 'Contracts', icon: '⊡', roles: ['commercial_manager','operations_director'] },
  { id: 'nominations', label: 'Nominations', icon: '≡', roles: ['scheduler','commercial_manager','operations_director'] },
  { id: 'renominations', label: 'Re-Nominations', icon: '↻', roles: ['scheduler','operations_director'] },
  { id: 'edi_inspector', label: 'NAESB EDI Inspector', icon: '⊕', roles: ['scheduler','compliance_officer','operations_director'] },
  { id: 'imbalances', label: 'Imbalances', icon: '⊘', roles: ['scheduler','commercial_manager','operations_director'] },
  { id: 'interconnects', label: 'Interconnects', icon: '⌘', roles: ['scheduler','operations_director'] },
  { id: 'compliance', label: 'Compliance & Audit', icon: '✓', roles: ['compliance_officer','operations_director'] },
  { id: 'reports', label: 'Reports', icon: '⊞', roles: ['commercial_manager','compliance_officer','operations_director','scheduler'] },
  { id: 'settings', label: 'Settings', icon: '⚙', roles: ['operations_director','compliance_officer'] },
];

export function Sidebar() {
  const { currentSection, setCurrentSection, currentRole, reNomProposals, complianceItems, ediMessages } = useApp();

  const pendingRenoms = reNomProposals.filter(r => r.kanbanCol === 'ai_proposed').length;
  const failedEdi = ediMessages.filter(e => e.status === 'failed').length;
  const complianceViolations = complianceItems.filter(c => c.status === 'violation' || c.status === 'at_risk').length;

  const getBadge = (id: string) => {
    if (id === 'renominations') return pendingRenoms;
    if (id === 'edi_inspector') return failedEdi;
    if (id === 'compliance') return complianceViolations;
    return 0;
  };

  const visibleItems = NAV_ITEMS.filter(item => item.roles.includes(currentRole));

  return (
    <div
      style={{
        width: '240px',
        flexShrink: 0,
        background: '#080d18',
        borderRight: '1px solid #151c2e',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Nav items */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {NAV_ITEMS.map(item => {
          const visible = item.roles.includes(currentRole);
          const active = currentSection === item.id;
          const badge = getBadge(item.id);
          if (!visible) return null;
          return (
            <button
              key={item.id}
              data-testid={`nav-${item.id}`}
              onClick={() => setCurrentSection(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                width: '100%', padding: '9px 16px', textAlign: 'left', border: 'none',
                background: active ? 'rgba(0,255,135,0.06)' : 'transparent',
                borderLeft: `2px solid ${active ? '#00FF87' : 'transparent'}`,
                color: active ? '#00FF87' : '#8B95A3',
                fontFamily: "'Inter', sans-serif",
                fontSize: '12px',
                fontWeight: active ? 600 : 400,
                transition: 'background 0.1s, color 0.1s',
                position: 'relative',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.02)'; }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
            >
              <span style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '11px',
                color: active ? '#00FF87' : '#4a5568',
                width: '14px',
                textAlign: 'center',
                flexShrink: 0,
              }}>
                {item.icon}
              </span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {badge > 0 && (
                <span
                  className="badge-pop"
                  style={{
                    background: item.id === 'renominations' ? '#FFB300' : '#FF3D3D',
                    color: '#000',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '8px', fontWeight: 700,
                    padding: '1px 5px', borderRadius: '2px', minWidth: '18px', textAlign: 'center',
                  }}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #151c2e' }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '8px', color: '#3a4a6a', letterSpacing: '0.5px', marginBottom: '3px' }}>
          NAESB WGQ v4.0 · FERC Form 567
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '9px', color: '#2a3a5a' }}>
          Production · East US 2 · Build 2026.05.27
        </div>
      </div>
    </div>
  );
}
