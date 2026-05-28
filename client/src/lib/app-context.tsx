import { createContext, useContext, useState, useEffect, useRef, useCallback, type ReactNode } from 'react';
import type {
  Shipper, Contract, Nomination, ReNomProposal, EdiMessage,
  ImbalanceRow, Interconnect, ComplianceItem, AuditEntry,
  Notification, Toast, UserRole, NomCell, ReNomKanbanCol, CycleId, ToastType
} from './types';
import {
  SHIPPERS as SEED_SHIPPERS,
  CONTRACTS, NOMINATIONS as SEED_NOMS,
  RENOM_PROPOSALS, EDI_MESSAGES as SEED_EDI,
  IMBALANCES, INTERCONNECTS, COMPLIANCE_ITEMS,
  AUDIT_LOG as SEED_AUDIT, INITIAL_NOTIFICATIONS, nextId
} from './seed-data';

// ─── Autonomous variance pool ─────────────────────────────────────────────────

const AUTO_VARIANCES = [
  { shipperId: 'apache', name: 'Apache Corporation', cycleId: 'id1' as CycleId, cycleLabel: 'ID-1', summary: '+2.4% variance at El Paso interconnect', action: 'Reduce ID-1 nomination by 700 MMBtu', confidence: 87, delta: -700, hub: 'El Paso' },
  { shipperId: 'matador', name: 'Matador Resources', cycleId: 'id1' as CycleId, cycleLabel: 'ID-1', summary: '+3.1% flow deviation at Waha meter M-441', action: 'Reduce ID-1 nomination by 520 MMBtu', confidence: 82, delta: -520, hub: 'Waha' },
  { shipperId: 'permian_res', name: 'Permian Resources', cycleId: 'id1' as CycleId, cycleLabel: 'ID-1', summary: '-1.9% under-delivery at PHP tie-in', action: 'Increase ID-1 nomination by 390 MMBtu', confidence: 78, delta: 390, hub: 'PHP' },
  { shipperId: 'vital', name: 'Vital Energy', cycleId: 'evening' as CycleId, cycleLabel: 'Evening', summary: '+4.2% excess at Midland Basin', action: 'Reduce Evening nomination by 610 MMBtu', confidence: 85, delta: -610, hub: 'Midland' },
  { shipperId: 'coterra', name: 'Coterra Energy', cycleId: 'id1' as CycleId, cycleLabel: 'ID-1', summary: '+2.8% upstream compressor variance', action: 'Reduce ID-1 nomination by 900 MMBtu', confidence: 89, delta: -900, hub: 'Waha' },
];

let autoVarIdx = 0;

// ─── Context interface ────────────────────────────────────────────────────────

interface AppContextValue {
  // State
  currentRole: UserRole;
  setCurrentRole: (r: UserRole) => void;
  currentSection: string;
  setCurrentSection: (s: string) => void;
  shippers: Shipper[];
  contracts: Contract[];
  nominations: Nomination[];
  reNomProposals: ReNomProposal[];
  ediMessages: EdiMessage[];
  imbalances: ImbalanceRow[];
  interconnects: Interconnect[];
  complianceItems: ComplianceItem[];
  auditLog: AuditEntry[];
  notifications: Notification[];
  unreadCount: number;
  toasts: Toast[];
  autoConfirmedCount: number;
  manualReviewCount: number;
  renomsSubmittedCount: number;
  // Cell overrides for scheduling board
  cellOverrides: Record<string, Partial<NomCell> & { flashGreen?: boolean }>;
  // Actions
  addToast: (type: ToastType, message: string, detail: string) => void;
  dismissToast: (id: string) => void;
  markAllRead: () => void;
  markNotifRead: (id: string) => void;
  submitReNom: (proposalId: string, editedRationale?: string) => void;
  rejectReNom: (proposalId: string, reason: string) => void;
  moveReNomKanban: (proposalId: string, col: ReNomKanbanCol) => void;
  updateNominationStatus: (nomId: string, status: Nomination['status']) => void;
  addAuditEntry: (action: string, entity: string, entityId: string, detail: string) => void;
  retryEdi: (ediId: string) => void;
  addContract: (c: Omit<Contract, 'id'>) => void;
  updateContract: (id: string, updates: Partial<Contract>) => void;
  overrideCell: (key: string, override: Partial<NomCell> & { flashGreen?: boolean }) => void;
}

const AppContext = createContext<AppContextValue>(null!);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentRole, setCurrentRole] = useState<UserRole>('scheduler');
  const [currentSection, setCurrentSection] = useState('scheduling_board');
  const [shippers] = useState<Shipper[]>(SEED_SHIPPERS);
  const [contracts, setContracts] = useState<Contract[]>(CONTRACTS);
  const [nominations, setNominations] = useState<Nomination[]>(SEED_NOMS);
  const [reNomProposals, setReNomProposals] = useState<ReNomProposal[]>(RENOM_PROPOSALS);
  const [ediMessages, setEdiMessages] = useState<EdiMessage[]>(SEED_EDI);
  const [imbalances] = useState<ImbalanceRow[]>(IMBALANCES);
  const [interconnects] = useState<Interconnect[]>(INTERCONNECTS);
  const [complianceItems] = useState<ComplianceItem[]>(COMPLIANCE_ITEMS);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(SEED_AUDIT);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [autoConfirmedCount, setAutoConfirmedCount] = useState(47);
  const [manualReviewCount, setManualReviewCount] = useState(4);
  const [renomsSubmittedCount, setRenomsSubmittedCount] = useState(6);
  const [cellOverrides, setCellOverrides] = useState<Record<string, Partial<NomCell> & { flashGreen?: boolean }>>({});

  // ── Toast helpers ─────────────────────────────────────────────────────────

  const dismissToast = useCallback((id: string) => {
    setToasts(ts => ts.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback((type: ToastType, message: string, detail: string) => {
    const id = nextId('toast');
    setToasts(ts => [...ts, { id, type, message, detail }]);
    setTimeout(() => dismissToast(id), 5000);
  }, [dismissToast]);

  // ── Notification helpers ──────────────────────────────────────────────────

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = useCallback(() => {
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
  }, []);

  const markNotifRead = useCallback((id: string) => {
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const addNotification = useCallback((type: ToastType, title: string, detail: string, section?: string) => {
    const id = nextId('notif');
    const ts = new Date();
    const time = `${String(ts.getHours()).padStart(2,'0')}:${String(ts.getMinutes()).padStart(2,'0')} CT`;
    setNotifications(ns => [{ id, timestamp: time, type, title, detail, read: false, section }, ...ns].slice(0, 30));
  }, []);

  // ── Audit log ─────────────────────────────────────────────────────────────

  const addAuditEntry = useCallback((action: string, entity: string, entityId: string, detail: string) => {
    const ts = new Date();
    const timestamp = `${ts.getFullYear()}-${String(ts.getMonth()+1).padStart(2,'0')}-${String(ts.getDate()).padStart(2,'0')} ${String(ts.getHours()).padStart(2,'0')}:${String(ts.getMinutes()).padStart(2,'0')}:${String(ts.getSeconds()).padStart(2,'0')}`;
    const entry: AuditEntry = {
      id: nextId('audit'), timestamp, user: 'Active User',
      role: currentRole, action, entity, entityId, detail,
      ipAddress: '10.1.4.22',
    };
    setAuditLog(log => [entry, ...log]);
  }, [currentRole]);

  // ── Re-nom actions ────────────────────────────────────────────────────────

  const submitReNom = useCallback((proposalId: string, editedRationale?: string) => {
    setReNomProposals(ps => ps.map(p => {
      if (p.id !== proposalId) return p;
      return {
        ...p,
        kanbanCol: 'submitted',
        rationale: editedRationale || p.rationale,
        submittedAt: new Date().toLocaleTimeString('en-US', { hour12: false }),
      };
    }));
    const p = reNomProposals.find(x => x.id === proposalId);
    if (p) {
      // Override cell in grid
      const key = `${p.shipperId}:${p.cycleId}`;
      setCellOverrides(prev => ({ ...prev, [key]: { nominated: p.resolvedNominated, tier: 'ok', variance: 0, flashGreen: true } }));
      setRenomsSubmittedCount(c => c + 1);
      const refNum = `NOM-20260527-${8840 + Math.floor(Math.random() * 10)}`;
      addToast('success', 'Re-nom submitted to EBB endpoint', `NAESB confirmation ${refNum} · Audit trail archived`);
      addNotification('success', `Re-nom submitted · ${p.shipperName}`, `${p.cycleLabel} · ${Math.abs(p.mmbtuDelta).toLocaleString()} MMBtu adjustment`, 'renominations');
      addAuditEntry('submitted_renom', 'ReNomProposal', proposalId, `Submitted re-nomination for ${p.shipperName} ${p.cycleLabel}. Delta: ${p.mmbtuDelta} MMBtu.`);
    }
  }, [reNomProposals, addToast, addNotification, addAuditEntry]);

  const rejectReNom = useCallback((proposalId: string, reason: string) => {
    setReNomProposals(ps => ps.map(p =>
      p.id === proposalId ? { ...p, kanbanCol: 'rejected', rejectedReason: reason } : p
    ));
    addToast('info', 'Re-nom rejected', reason);
    addAuditEntry('rejected_renom', 'ReNomProposal', proposalId, `Rejected: ${reason}`);
  }, [addToast, addAuditEntry]);

  const moveReNomKanban = useCallback((proposalId: string, col: ReNomKanbanCol) => {
    setReNomProposals(ps => ps.map(p =>
      p.id === proposalId ? { ...p, kanbanCol: col } : p
    ));
  }, []);

  const updateNominationStatus = useCallback((nomId: string, status: Nomination['status']) => {
    setNominations(ns => ns.map(n =>
      n.nomId === nomId ? { ...n, status } : n
    ));
  }, []);

  const retryEdi = useCallback((ediId: string) => {
    setEdiMessages(msgs => msgs.map(m =>
      m.id === ediId ? { ...m, status: 'pending' } : m
    ));
    setTimeout(() => {
      setEdiMessages(msgs => msgs.map(m =>
        m.id === ediId ? { ...m, status: 'ok', latencyMs: 28 } : m
      ));
      addToast('success', 'EDI message retransmitted', 'Retry successful. Status updated to OK.');
      addAuditEntry('edi_retry', 'EdiMessage', ediId, 'Manual retry initiated and succeeded.');
    }, 1800);
  }, [addToast, addAuditEntry]);

  const addContract = useCallback((c: Omit<Contract, 'id'>) => {
    const newC = { ...c, id: nextId('contract') };
    setContracts(cs => [newC, ...cs]);
    addToast('success', 'Contract created', `${newC.contractNum} — ${newC.shipperName}`);
    addAuditEntry('created_contract', 'Contract', newC.id, `New ${newC.type} contract for ${newC.shipperName}, MDQ ${newC.mdq.toLocaleString()} MMBtu/d`);
  }, [addToast, addAuditEntry]);

  const updateContract = useCallback((id: string, updates: Partial<Contract>) => {
    setContracts(cs => cs.map(c => c.id === id ? { ...c, ...updates } : c));
    addToast('success', 'Contract updated', `Contract ${id} saved.`);
    addAuditEntry('updated_contract', 'Contract', id, `Contract fields updated: ${Object.keys(updates).join(', ')}`);
  }, [addToast, addAuditEntry]);

  const overrideCell = useCallback((key: string, override: Partial<NomCell> & { flashGreen?: boolean }) => {
    setCellOverrides(prev => ({ ...prev, [key]: override }));
  }, []);

  // ── Autonomous agent behaviors ────────────────────────────────────────────

  // Every 12s: auto-detect new variance
  const autoVarRef = useRef(false);
  useEffect(() => {
    const id = setInterval(() => {
      const v = AUTO_VARIANCES[autoVarIdx % AUTO_VARIANCES.length];
      autoVarIdx++;
      const proposal: ReNomProposal = {
        id: nextId('rn'), shipperId: v.shipperId, shipperName: v.name,
        cycleId: v.cycleId, cycleLabel: v.cycleLabel,
        varianceSummary: v.summary, proposedAction: v.action,
        rationale: `Auto-detected variance of ${v.summary.split(' ')[0]} at ${v.hub || 'Waha'} interconnect. ${v.action}. Per NAESB WGQ 5.3.50 auto-detection protocol. Confidence ${v.confidence}% based on 14-day historical pattern. Scheduler review recommended before submission.`,
        confidence: v.confidence, mmbtuDelta: v.delta,
        kanbanCol: 'ai_proposed', createdAt: new Date().toLocaleTimeString('en-US', { hour12: false }),
        hub: v.hub, resolvedNominated: 0,
      };
      setReNomProposals(ps => [proposal, ...ps]);
      setManualReviewCount(c => c + 1);
      addToast('warn', `Variance auto-detected · ${v.name}`, `${v.summary} · New re-nom proposal queued`);
      addNotification('warn', `Variance · ${v.name} ${v.cycleLabel}`, v.summary, 'renominations');
    }, 12000);
    return () => clearInterval(id);
  }, [addToast, addNotification]);

  // Every 30s: inbound EDI confirmation
  useEffect(() => {
    const id = setInterval(() => {
      const shipper = SEED_SHIPPERS[Math.floor(Math.random() * SEED_SHIPPERS.length)];
      const ts = new Date();
      const tsFmt = `${ts.getFullYear()}-${String(ts.getMonth()+1).padStart(2,'0')}-${String(ts.getDate()).padStart(2,'0')} ${String(ts.getHours()).padStart(2,'0')}:${String(ts.getMinutes()).padStart(2,'0')}:${String(ts.getSeconds()).padStart(2,'0')}`;
      const msg: EdiMessage = {
        id: nextId('edi'), timestamp: tsFmt, direction: 'in',
        counterparty: shipper.name, formType: 'CONF', status: 'ok', latencyMs: 18 + Math.floor(Math.random()*20),
        nominationId: shipper.cycles.id1.nomId,
        xmlPayload: `<?xml version="1.0" encoding="UTF-8"?>\n<ConfirmMessage xmlns="urn:naesb:wgq:v4.0" timestamp="${tsFmt}">\n  <Header><Sender>${shipper.name.replace(/\s/g,'_').toUpperCase()}</Sender><Receiver>PERMIAN-MIDSTREAM-CO</Receiver><FormType>CONF</FormType></Header>\n  <Body><TransactionId>${nextId('txn')}</TransactionId><Status>CONFIRMED</Status><Quantity>${shipper.cycles.id1.confirmed}</Quantity></Body>\n</ConfirmMessage>`,
        parsingResult: 'CONF parsed OK. Nomination status updated to CONFIRMED.',
        actionsTriggered: ['nomination.status → confirmed', 'scheduler.notify', 'audit.log'],
      };
      setEdiMessages(msgs => [msg, ...msgs].slice(0, 50));
      addNotification('info', `EDI CONF received · ${shipper.shortName}`, `Nomination confirmed · ${shipper.cycles.id1.confirmed.toLocaleString()} MMBtu`, 'edi_inspector');
    }, 30000);
    return () => clearInterval(id);
  }, [addNotification]);

  // Every 90s: auto-confirmed counter +1
  useEffect(() => {
    const id = setInterval(() => {
      setAutoConfirmedCount(c => c + 1);
    }, 90000);
    return () => clearInterval(id);
  }, []);

  return (
    <AppContext.Provider value={{
      currentRole, setCurrentRole,
      currentSection, setCurrentSection,
      shippers, contracts, nominations, reNomProposals, ediMessages,
      imbalances, interconnects, complianceItems, auditLog, notifications,
      unreadCount, toasts, autoConfirmedCount, manualReviewCount, renomsSubmittedCount,
      cellOverrides,
      addToast, dismissToast, markAllRead, markNotifRead,
      submitReNom, rejectReNom, moveReNomKanban, updateNominationStatus,
      addAuditEntry, retryEdi, addContract, updateContract, overrideCell,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
