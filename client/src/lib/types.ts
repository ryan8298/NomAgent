// ─── Core domain types ────────────────────────────────────────────────────────

export type CycleId = 'timely' | 'evening' | 'id1' | 'id2';
export type CycleStatus = 'completed' | 'live' | 'pending' | 'locked';
export type VarianceTier = 'ok' | 'warn' | 'critical';
export type NomStatus = 'drafted' | 'submitted' | 'confirmed' | 'curtailed' | 'failed' | 'renominated';
export type ReNomKanbanCol = 'ai_proposed' | 'pending_review' | 'submitted' | 'confirmed' | 'rejected';
export type ContractType = 'FT' | 'IT' | 'ITS';
export type ContractStatus = 'active' | 'expired' | 'pending' | 'suspended';
export type EdiDirection = 'in' | 'out';
export type EdiFormType = 'NOM' | 'CONF' | 'SCHED' | 'BAL' | 'ACK';
export type EdiStatus = 'ok' | 'pending' | 'failed';
export type UserRole = 'scheduler' | 'commercial_manager' | 'compliance_officer' | 'operations_director';
export type ToastType = 'success' | 'warn' | 'error' | 'info';

export interface Cycle {
  id: CycleId;
  label: string;
  shortLabel: string;
  status: CycleStatus;
  windowStart: number; // hours CT
  windowEnd: number;
  color: string;
  deadline: string; // "20:15 CT"
}

export interface NomCell {
  nominated: number;
  confirmed: number;
  variance: number;
  tier: VarianceTier;
  hub?: string;
  nomId?: string;
}

export interface Shipper {
  id: string;
  name: string;
  shortName: string;
  ticker?: string;
  phone: string;
  email: string;
  contactName: string;
  contactTitle: string;
  state: string;
  onTimeRate: number; // 0-1
  avgVariancePct: number;
  activeContracts: number;
  cycles: Record<CycleId, NomCell>;
  monthlyThroughput: number[]; // last 12 months MMBtu
}

export interface Contract {
  id: string;
  contractNum: string;
  shipperId: string;
  shipperName: string;
  type: ContractType;
  mdq: number; // MMBtu/d
  effectiveDate: string;
  expirationDate: string;
  receiptPoint: string;
  deliveryPoint: string;
  ratePerMmbtu: number;
  status: ContractStatus;
  notes: string;
}

export interface Nomination {
  id: string;
  nomId: string;
  shipperId: string;
  shipperName: string;
  cycleId: CycleId;
  cycleLabel: string;
  date: string;
  nominated: number;
  confirmed: number;
  status: NomStatus;
  receiptPoint: string;
  deliveryPoint: string;
  submittedAt: string;
  confirmedAt?: string;
  schedulerNotes?: string;
  contractId?: string;
  ediMessageId?: string;
}

export interface ReNomProposal {
  id: string;
  shipperId: string;
  shipperName: string;
  cycleId: CycleId;
  cycleLabel: string;
  varianceSummary: string;
  proposedAction: string;
  rationale: string;
  confidence: number;
  mmbtuDelta: number;
  kanbanCol: ReNomKanbanCol;
  createdAt: string;
  submittedAt?: string;
  confirmedAt?: string;
  rejectedReason?: string;
  nominationId?: string;
  resolvedNominated?: number;
  hub?: string;
}

export interface EdiMessage {
  id: string;
  timestamp: string;
  direction: EdiDirection;
  counterparty: string;
  formType: EdiFormType;
  status: EdiStatus;
  latencyMs: number;
  nominationId?: string;
  xmlPayload: string;
  parsingResult: string;
  actionsTriggered: string[];
}

export interface ImbalanceRow {
  shipperId: string;
  shipperName: string;
  date: string;
  scheduled: number;
  actual: number;
  imbalance: number; // + = over, - = under
  cumulative: number;
  trueUpDate?: string;
}

export interface Interconnect {
  id: string;
  name: string;
  shortName: string;
  type: 'hub' | 'tie-in' | 'compressor' | 'meter';
  x: number; // SVG position 0-100
  y: number;
  capacityMmbtu: number;
  currentFlow: number;
  utilization: number; // 0-1
  status: 'normal' | 'constrained' | 'offline';
  counterparties: string[];
  lastAlert?: string;
}

export interface ComplianceItem {
  id: string;
  standard: string;
  description: string;
  status: 'compliant' | 'at_risk' | 'violation' | 'pending';
  lastChecked: string;
  dueDate?: string;
  linkedNomIds: string[];
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  entity: string;
  entityId: string;
  detail: string;
  ipAddress: string;
}

export interface Notification {
  id: string;
  timestamp: string;
  type: ToastType;
  title: string;
  detail: string;
  read: boolean;
  section?: string;
}

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  detail: string;
}
