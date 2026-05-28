import type {
  Shipper, Contract, Nomination, ReNomProposal, EdiMessage,
  ImbalanceRow, Interconnect, ComplianceItem, AuditEntry, Notification, Cycle,
  CycleId, NomCell, VarianceTier
} from './types';

// ─── Cycles ──────────────────────────────────────────────────────────────────

export const CYCLES: Cycle[] = [
  { id: 'timely',  label: 'Timely',   shortLabel: 'T',   status: 'completed', windowStart: 7,    windowEnd: 11.5,  color: '#4a9eff', deadline: '11:30 CT' },
  { id: 'evening', label: 'Evening',  shortLabel: 'EVE', status: 'completed', windowStart: 14.5, windowEnd: 17.5,  color: '#a78bfa', deadline: '17:30 CT' },
  { id: 'id1',     label: 'ID-1',     shortLabel: 'ID1', status: 'live',      windowStart: 17.5, windowEnd: 20.25, color: '#00FF87', deadline: '20:15 CT' },
  { id: 'id2',     label: 'ID-2',     shortLabel: 'ID2', status: 'pending',   windowStart: 20.25,windowEnd: 23.5,  color: '#6B7280', deadline: '23:30 CT' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function cell(nom: number, conf: number, hub?: string, nomId?: string): NomCell {
  const v = (nom - conf) / conf;
  const abs = Math.abs(v);
  const tier: VarianceTier = abs < 0.02 ? 'ok' : abs < 0.05 ? 'warn' : 'critical';
  return { nominated: nom, confirmed: conf, variance: v, tier, hub, nomId };
}

function fmt(n: number) { return n.toLocaleString('en-US'); }

let _idSeq = 1000;
export function nextId(prefix = 'id') { return `${prefix}-${++_idSeq}`; }

function randBetween(lo: number, hi: number) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }

// ─── Shippers ─────────────────────────────────────────────────────────────────

export const SHIPPERS: Shipper[] = [
  {
    id: 'pioneer', name: 'Pioneer Natural Resources', shortName: 'Pioneer', ticker: 'PXD',
    phone: '+1 214-981-0700', email: 'gas-scheduling@pxd.com', contactName: 'James Whitfield', contactTitle: 'Gas Scheduling Manager',
    state: 'TX', onTimeRate: 0.94, avgVariancePct: 2.8, activeContracts: 3,
    cycles: {
      timely:  cell(52400, 51800, undefined, 'NOM-T-8801'),
      evening: cell(48600, 48200, undefined, 'NOM-E-8802'),
      id1:     cell(47250, 43650, 'Waha', 'NOM-I1-8803'),
      id2:     cell(45000, 44500, undefined, 'NOM-I2-8804'),
    },
    monthlyThroughput: [48200,50100,51400,49800,52300,50900,53100,51700,50400,52800,51200,53600],
  },
  {
    id: 'devon', name: 'Devon Energy', shortName: 'Devon', ticker: 'DVN',
    phone: '+1 405-235-3611', email: 'scheduling@devon.com', contactName: 'Sarah Chen', contactTitle: 'Scheduling Analyst',
    state: 'OK', onTimeRate: 0.91, avgVariancePct: 3.2, activeContracts: 2,
    cycles: {
      timely:  cell(38200, 35100, undefined, 'NOM-T-8805'),
      evening: cell(36500, 36100, undefined, 'NOM-E-8806'),
      id1:     cell(34800, 34500, undefined, 'NOM-I1-8807'),
      id2:     cell(33000, 32800, undefined, 'NOM-I2-8808'),
    },
    monthlyThroughput: [34100,35200,36800,35400,37100,36200,38000,36900,35700,37500,36400,38200],
  },
  {
    id: 'eog', name: 'EOG Resources', shortName: 'EOG', ticker: 'EOG',
    phone: '+1 713-651-7000', email: 'gas-ops@eogresources.com', contactName: 'Michael Torres', contactTitle: 'Senior Gas Scheduler',
    state: 'TX', onTimeRate: 0.97, avgVariancePct: 1.9, activeContracts: 4,
    cycles: {
      timely:  cell(61200, 60800, undefined, 'NOM-T-8809'),
      evening: cell(59400, 58900, undefined, 'NOM-E-8810'),
      id1:     cell(55700, 51400, 'Midland', 'NOM-I1-8811'),
      id2:     cell(53000, 52500, undefined, 'NOM-I2-8812'),
    },
    monthlyThroughput: [58200,59800,61400,60100,62200,59700,63100,61400,60300,62700,60800,63500],
  },
  {
    id: 'apache', name: 'Apache Corporation', shortName: 'Apache', ticker: 'APA',
    phone: '+1 713-296-6000', email: 'pipeline@apachecorp.com', contactName: 'Robert Kim', contactTitle: 'Gas Scheduler',
    state: 'TX', onTimeRate: 0.89, avgVariancePct: 4.1, activeContracts: 2,
    cycles: {
      timely:  cell(29800, 29400, undefined, 'NOM-T-8813'),
      evening: cell(28600, 28100, 'Waha', 'NOM-E-8814'),
      id1:     cell(27500, 26900, 'El Paso', 'NOM-I1-8815'),
      id2:     cell(26200, 25900, undefined, 'NOM-I2-8816'),
    },
    monthlyThroughput: [27400,28100,29200,27800,30100,28500,29800,28200,27600,29900,28100,30000],
  },
  {
    id: 'diamondback', name: 'Diamondback Energy', shortName: 'Diamondback', ticker: 'FANG',
    phone: '+1 432-221-7400', email: 'scheduling@diamondbackenergy.com', contactName: 'Lisa Okafor', contactTitle: 'Scheduling Coordinator',
    state: 'TX', onTimeRate: 0.96, avgVariancePct: 2.1, activeContracts: 2,
    cycles: {
      timely:  cell(43100, 42700, undefined, 'NOM-T-8817'),
      evening: cell(41800, 40900, undefined, 'NOM-E-8818'),
      id1:     cell(40200, 39500, undefined, 'NOM-I1-8819'),
      id2:     cell(38800, 38400, undefined, 'NOM-I2-8820'),
    },
    monthlyThroughput: [40200,41300,42800,41100,43500,41900,44200,42600,41400,43800,42200,44500],
  },
  {
    id: 'coterra', name: 'Coterra Energy', shortName: 'Coterra', ticker: 'CTRA',
    phone: '+1 832-796-1000', email: 'gas-sched@coteraenergy.com', contactName: 'Nguyen Van Linh', contactTitle: 'Gas Scheduling Lead',
    state: 'TX', onTimeRate: 0.93, avgVariancePct: 2.5, activeContracts: 3,
    cycles: {
      timely:  cell(35600, 35200, undefined, 'NOM-T-8821'),
      evening: cell(34100, 33700, undefined, 'NOM-E-8822'),
      id1:     cell(32800, 32500, undefined, 'NOM-I1-8823'),
      id2:     cell(31400, 31100, undefined, 'NOM-I2-8824'),
    },
    monthlyThroughput: [33100,34200,35600,33900,36400,34800,37100,35500,34300,36800,35200,37500],
  },
  {
    id: 'matador', name: 'Matador Resources', shortName: 'Matador', ticker: 'MTDR',
    phone: '+1 972-371-5200', email: 'operations@matadorresources.com', contactName: 'Carlos Vega', contactTitle: 'Scheduling Analyst',
    state: 'TX', onTimeRate: 0.90, avgVariancePct: 3.8, activeContracts: 1,
    cycles: {
      timely:  cell(18400, 18100, undefined, 'NOM-T-8825'),
      evening: cell(17600, 17400, undefined, 'NOM-E-8826'),
      id1:     cell(16900, 16600, undefined, 'NOM-I1-8827'),
      id2:     cell(16200, 16000, undefined, 'NOM-I2-8828'),
    },
    monthlyThroughput: [16800,17300,18100,17200,18700,17600,19100,18200,17500,18900,17800,19400],
  },
  {
    id: 'permian_res', name: 'Permian Resources', shortName: 'Perm. Res.', ticker: 'PR',
    phone: '+1 432-288-0700', email: 'gas@permianresources.com', contactName: 'Amanda Frost', contactTitle: 'Senior Scheduler',
    state: 'TX', onTimeRate: 0.95, avgVariancePct: 2.0, activeContracts: 2,
    cycles: {
      timely:  cell(22700, 22400, undefined, 'NOM-T-8829'),
      evening: cell(21800, 21500, undefined, 'NOM-E-8830'),
      id1:     cell(20900, 20600, undefined, 'NOM-I1-8831'),
      id2:     cell(20100, 19800, undefined, 'NOM-I2-8832'),
    },
    monthlyThroughput: [20400,21100,22300,21000,23100,21800,23700,22400,21600,23400,22100,24000],
  },
  {
    id: 'vital', name: 'Vital Energy', shortName: 'Vital', ticker: 'VTLE',
    phone: '+1 432-684-3000', email: 'scheduling@vitalenergy.com', contactName: 'Derek Marsh', contactTitle: 'Gas Scheduler',
    state: 'TX', onTimeRate: 0.88, avgVariancePct: 4.5, activeContracts: 1,
    cycles: {
      timely:  cell(15200, 15000, undefined, 'NOM-T-8833'),
      evening: cell(14600, 14300, undefined, 'NOM-E-8834'),
      id1:     cell(14100, 13800, undefined, 'NOM-I1-8835'),
      id2:     cell(13500, 13300, undefined, 'NOM-I2-8836'),
    },
    monthlyThroughput: [13800,14300,15000,13900,15600,14600,16100,15100,14400,15900,14800,16400],
  },
  {
    id: 'conoco', name: 'ConocoPhillips', shortName: 'ConocoPhillips', ticker: 'COP',
    phone: '+1 281-293-1000', email: 'gas-marketing@conocophillips.com', contactName: 'Patricia Haines', contactTitle: 'Pipeline Coordinator',
    state: 'TX', onTimeRate: 0.98, avgVariancePct: 1.4, activeContracts: 5,
    cycles: {
      timely:  cell(74800, 74200, undefined, 'NOM-T-8837'),
      evening: cell(72100, 71600, undefined, 'NOM-E-8838'),
      id1:     cell(69800, 69300, undefined, 'NOM-I1-8839'),
      id2:     cell(67400, 67000, undefined, 'NOM-I2-8840'),
    },
    monthlyThroughput: [71200,72800,74500,72100,76000,73600,77200,75100,73400,76600,74400,78100],
  },
  {
    id: 'oxy', name: 'Occidental Petroleum', shortName: 'Occidental', ticker: 'OXY',
    phone: '+1 713-215-7000', email: 'gas-scheduling@oxy.com', contactName: 'Steven Park', contactTitle: 'Lead Gas Scheduler',
    state: 'TX', onTimeRate: 0.92, avgVariancePct: 2.9, activeContracts: 3,
    cycles: {
      timely:  cell(58300, 57900, undefined, 'NOM-T-8841'),
      evening: cell(56200, 55800, undefined, 'NOM-E-8842'),
      id1:     cell(54100, 53700, undefined, 'NOM-I1-8843'),
      id2:     cell(52000, 51600, undefined, 'NOM-I2-8844'),
    },
    monthlyThroughput: [55100,56800,58300,56200,59800,57400,60900,58700,57100,60200,58100,61400],
  },
];

// ─── Contracts ────────────────────────────────────────────────────────────────

export const CONTRACTS: Contract[] = [
  { id: 'c-001', contractNum: 'PMC-FT-2024-001', shipperId: 'pioneer', shipperName: 'Pioneer Natural Resources', type: 'FT', mdq: 55000, effectiveDate: '2024-01-01', expirationDate: '2026-12-31', receiptPoint: 'Waha Hub', deliveryPoint: 'Katy Hub', ratePerMmbtu: 0.142, status: 'active', notes: 'Primary firm transport. Annual MDQ step-up clause.' },
  { id: 'c-002', contractNum: 'PMC-IT-2025-007', shipperId: 'pioneer', shipperName: 'Pioneer Natural Resources', type: 'IT', mdq: 15000, effectiveDate: '2025-04-01', expirationDate: '2026-03-31', receiptPoint: 'Midland Basin', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.065, status: 'active', notes: 'Interruptible. Secondary capacity.' },
  { id: 'c-003', contractNum: 'PMC-FT-2023-004', shipperId: 'devon', shipperName: 'Devon Energy', type: 'FT', mdq: 40000, effectiveDate: '2023-06-01', expirationDate: '2027-05-31', receiptPoint: 'Delaware Basin', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.128, status: 'active', notes: 'Multi-year FT. Force majeure provisions apply.' },
  { id: 'c-004', contractNum: 'PMC-FT-2024-012', shipperId: 'eog', shipperName: 'EOG Resources', type: 'FT', mdq: 65000, effectiveDate: '2024-03-15', expirationDate: '2029-03-14', receiptPoint: 'Midland Hub', deliveryPoint: 'Agua Dulce', ratePerMmbtu: 0.155, status: 'active', notes: '5-year firm transport. Volume incentive schedule attached.' },
  { id: 'c-005', contractNum: 'PMC-ITS-2026-003', shipperId: 'eog', shipperName: 'EOG Resources', type: 'ITS', mdq: 20000, effectiveDate: '2026-01-01', expirationDate: '2026-12-31', receiptPoint: 'Permian Highway', deliveryPoint: 'Katy Hub', ratePerMmbtu: 0.072, status: 'active', notes: 'ITS. Available capacity basis.' },
  { id: 'c-006', contractNum: 'PMC-FT-2022-019', shipperId: 'conoco', shipperName: 'ConocoPhillips', type: 'FT', mdq: 80000, effectiveDate: '2022-07-01', expirationDate: '2027-06-30', receiptPoint: 'Waha Hub', deliveryPoint: 'Henry Hub', ratePerMmbtu: 0.168, status: 'active', notes: 'Anchor shipper. Includes fuel gas retention clause.' },
  { id: 'c-007', contractNum: 'PMC-FT-2025-002', shipperId: 'oxy', shipperName: 'Occidental Petroleum', type: 'FT', mdq: 60000, effectiveDate: '2025-01-01', expirationDate: '2028-12-31', receiptPoint: 'Permian Basin', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.138, status: 'active', notes: '4-year FT. Quarterly MDQ adjustment rights.' },
  { id: 'c-008', contractNum: 'PMC-IT-2026-001', shipperId: 'apache', shipperName: 'Apache Corporation', type: 'IT', mdq: 30000, effectiveDate: '2026-01-15', expirationDate: '2026-07-14', receiptPoint: 'El Paso Natural Gas', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.058, status: 'active', notes: '6-month IT. Renewal pending commercial review.' },
  { id: 'c-009', contractNum: 'PMC-FT-2024-008', shipperId: 'diamondback', shipperName: 'Diamondback Energy', type: 'FT', mdq: 45000, effectiveDate: '2024-08-01', expirationDate: '2027-07-31', receiptPoint: 'Midland Basin', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.135, status: 'active', notes: '3-year firm. Annual capacity test required.' },
  { id: 'c-010', contractNum: 'PMC-FT-2023-011', shipperId: 'coterra', shipperName: 'Coterra Energy', type: 'FT', mdq: 38000, effectiveDate: '2023-09-01', expirationDate: '2026-08-31', receiptPoint: 'Delaware Basin', deliveryPoint: 'Waha Hub', ratePerMmbtu: 0.131, status: 'active', notes: 'Expires Aug 2026. Renewal negotiation underway.' },
];

// ─── Nominations ──────────────────────────────────────────────────────────────

function buildNominations(): Nomination[] {
  const noms: Nomination[] = [];
  const today = '2026-05-27';
  const statuses = ['confirmed', 'confirmed', 'confirmed', 'submitted', 'renominated'] as const;
  SHIPPERS.forEach(s => {
    (['timely','evening','id1','id2'] as CycleId[]).forEach((cId, ci) => {
      const c = CYCLES.find(x => x.id === cId)!;
      const cell = s.cycles[cId];
      noms.push({
        id: nextId('nom'),
        nomId: cell.nomId || `NOM-${cId.toUpperCase()}-${9000 + noms.length}`,
        shipperId: s.id,
        shipperName: s.name,
        cycleId: cId,
        cycleLabel: c.label,
        date: today,
        nominated: cell.nominated,
        confirmed: cell.confirmed,
        status: ci < 2 ? 'confirmed' : ci === 2 ? (cell.tier === 'critical' ? 'renominated' : 'submitted') : 'drafted',
        receiptPoint: cell.hub || 'Waha Hub',
        deliveryPoint: cId === 'id1' ? 'Katy Hub' : 'Agua Dulce',
        submittedAt: ci < 3 ? `2026-05-27 ${['08:42','15:17','18:03',''][ci]}` : '',
        confirmedAt: ci < 2 ? `2026-05-27 ${['09:14','15:58'][ci]}` : undefined,
        schedulerNotes: ci < 2 ? 'Auto-confirmed within tolerance. No action required.' : '',
        contractId: s.activeContracts > 0 ? 'c-001' : undefined,
      });
    });
  });
  // Add some historical noms
  for (let d = 1; d <= 14; d++) {
    const date = `2026-05-${String(27 - d).padStart(2,'0')}`;
    SHIPPERS.slice(0, 4).forEach(s => {
      noms.push({
        id: nextId('nom'),
        nomId: `NOM-HIST-${9500 + noms.length}`,
        shipperId: s.id, shipperName: s.name,
        cycleId: 'id1', cycleLabel: 'ID-1', date,
        nominated: s.cycles.id1.nominated + randBetween(-2000, 2000),
        confirmed: s.cycles.id1.confirmed,
        status: 'confirmed',
        receiptPoint: 'Waha Hub', deliveryPoint: 'Katy Hub',
        submittedAt: `${date} 18:12`,
        confirmedAt: `${date} 18:44`,
      });
    });
  }
  return noms;
}

export const NOMINATIONS: Nomination[] = buildNominations();

// ─── Re-Nom Proposals ─────────────────────────────────────────────────────────

export const RENOM_PROPOSALS: ReNomProposal[] = [
  {
    id: 'rn-001', shipperId: 'pioneer', shipperName: 'Pioneer Natural Resources',
    cycleId: 'id1', cycleLabel: 'ID-1',
    varianceSummary: '+8.2% over confirmed (47,250 nominated vs 43,650 confirmed at Waha hub)',
    proposedAction: 'Reduce ID-1 nomination by 3,850 MMBtu to align with confirmed schedule',
    rationale: `Per NAESB WGQ 5.3.50 standard, shipper is reducing intraday nomination quantity to match physical flow signal received from upstream meter MS-202 Pyote at 14:12 CT. No alternative receipt point requested. Revised quantity of 43,650 MMBtu reflects confirmed capacity allocation at Waha Hub interconnect effective this cycle. Audit trail archived to EDI transaction ID NOM-20260527-8840. No force majeure condition declared.`,
    confidence: 94, mmbtuDelta: -3850, kanbanCol: 'ai_proposed', createdAt: '2026-05-27 14:18', hub: 'Waha', resolvedNominated: 43400,
  },
  {
    id: 'rn-002', shipperId: 'devon', shipperName: 'Devon Energy',
    cycleId: 'timely', cycleLabel: 'Timely',
    varianceSummary: '+8.8% over confirmed (38,200 nominated vs 35,100 confirmed)',
    proposedAction: 'Reduce Timely nomination by 3,100 MMBtu to resolve over-confirmation',
    rationale: `Shipper submitted Timely cycle nomination of 38,200 MMBtu against confirmed pipeline capacity of 35,100 MMBtu, exceeding NAESB tolerance thresholds per WGQ 5.3.2. Variance attributed to upstream production uplift at South Midland gathering segment, meter KM-417, signal received 06:44 CT. Re-nomination reduces to confirmed quantity. No delivery point substitution requested. Reference NAESB EDI 867 batch NOM-20260527-8841.`,
    confidence: 91, mmbtuDelta: -3100, kanbanCol: 'pending_review', createdAt: '2026-05-27 07:01', resolvedNominated: 35100,
  },
  {
    id: 'rn-003', shipperId: 'eog', shipperName: 'EOG Resources',
    cycleId: 'id1', cycleLabel: 'ID-1',
    varianceSummary: '+8.4% over confirmed (55,700 nominated vs 51,400 confirmed at Midland hub)',
    proposedAction: 'Reduce ID-1 nomination by 4,300 MMBtu to match confirmed hub allocation',
    rationale: `Intraday 1 nomination of 55,700 MMBtu exceeds confirmed Midland Hub allocation by 4,300 MMBtu per NAESB WGQ 5.3.50 cycle tolerance standards. Flow deviation detected at metering station TX-089 Stanton interconnect, 13:58 CT signal. Upstream compressor unit C-4 operating at reduced capacity. Revised nomination of 51,400 MMBtu aligns with confirmed schedule. No downstream delivery point changes required. Batch ref NOM-20260527-8842.`,
    confidence: 88, mmbtuDelta: -4300, kanbanCol: 'ai_proposed', createdAt: '2026-05-27 14:04', hub: 'Midland', resolvedNominated: 51400,
  },
  {
    id: 'rn-004', shipperId: 'apache', shipperName: 'Apache Corporation',
    cycleId: 'evening', cycleLabel: 'Evening',
    varianceSummary: '+3.9% over confirmed (28,600 nominated vs 27,530)',
    proposedAction: 'Reduce Evening nomination by 1,070 MMBtu — within NAESB 5% tolerance',
    rationale: `Evening cycle nomination marginally exceeds confirmed Waha Hub allocation by 3.9%, approaching NAESB WGQ tolerance ceiling of 5.0% per WGQ 5.3.2. Proactive re-nomination recommended to prevent forced curtailment. Revised quantity of 27,530 MMBtu confirmed by pipeline operator at 13:45 CT. EDI 867 acknowledgment pending. Ref NOM-20260527-8843.`,
    confidence: 79, mmbtuDelta: -1070, kanbanCol: 'submitted', createdAt: '2026-05-27 13:52', submittedAt: '2026-05-27 14:08', resolvedNominated: 27530,
  },
  {
    id: 'rn-005', shipperId: 'diamondback', shipperName: 'Diamondback Energy',
    cycleId: 'id1', cycleLabel: 'ID-1',
    varianceSummary: '+1.8% over confirmed — within tolerance threshold',
    proposedAction: 'No action required — variance within NAESB 2% auto-confirm band',
    rationale: `Variance of +1.8% falls within the configured auto-confirmation band of ±2.0%. System auto-confirmed. No scheduler action required. Logged to audit trail per policy P-SCH-007.`,
    confidence: 99, mmbtuDelta: -700, kanbanCol: 'confirmed', createdAt: '2026-05-27 13:44', submittedAt: '2026-05-27 13:44', confirmedAt: '2026-05-27 13:44', resolvedNominated: 39500,
  },
];

// ─── EDI Messages ─────────────────────────────────────────────────────────────

function makeEdi(dir: 'in'|'out', cp: string, form: 'NOM'|'CONF'|'SCHED'|'BAL'|'ACK', status: 'ok'|'pending'|'failed', ts: string, latency: number, nomId?: string): EdiMessage {
  const id = nextId('edi');
  return {
    id, timestamp: ts, direction: dir, counterparty: cp, formType: form,
    status, latencyMs: latency, nominationId: nomId,
    xmlPayload: `<?xml version="1.0" encoding="UTF-8"?>
<NomMessage xmlns="urn:naesb:wgq:v4.0" messageId="${id}" timestamp="${ts}">
  <Header>
    <Sender>PERMIAN-MIDSTREAM-CO</Sender>
    <Receiver>${cp.replace(/\s/g,'_').toUpperCase()}</Receiver>
    <FormType>${form}</FormType>
    <Version>4.0</Version>
  </Header>
  <Body>
    <Transaction>
      <TransactionId>${id}-TXN</TransactionId>
      <NominationId>${nomId || 'N/A'}</NominationId>
      <Quantity>${randBetween(10000,75000)}</Quantity>
      <ReceiptPoint>WAHA_HUB</ReceiptPoint>
      <DeliveryPoint>KATY_HUB</DeliveryPoint>
      <Cycle>${['TIMELY','EVENING','ID-1','ID-2'][randBetween(0,3)]}</Cycle>
    </Transaction>
  </Body>
</NomMessage>`,
    parsingResult: status === 'failed' ? 'ERROR: Quantity exceeds MDQ constraint. Schema validation passed. Business rule BL-442 violation.' : `Parsed OK. ${form} transaction validated against NAESB WGQ schema v4.0. ${form === 'CONF' ? 'Nomination status updated to CONFIRMED.' : form === 'NOM' ? 'Nomination submitted to queue.' : 'Processed.'}`,
    actionsTriggered: status === 'ok' ? (form === 'CONF' ? ['nomination.status → confirmed', 'scheduler.notify', 'audit.log'] : ['nomination.queue', 'audit.log']) : ['alert.scheduler', 'alert.operations'],
  };
}

export const EDI_MESSAGES: EdiMessage[] = [
  makeEdi('out','Pioneer Natural Resources','NOM','ok','2026-05-27 18:03:12',24,'NOM-I1-8803'),
  makeEdi('in','Pioneer Natural Resources','CONF','ok','2026-05-27 18:04:08',28,'NOM-I1-8803'),
  makeEdi('out','Devon Energy','NOM','ok','2026-05-27 08:42:05',21,'NOM-T-8805'),
  makeEdi('in','Devon Energy','CONF','ok','2026-05-27 08:43:17',19,'NOM-T-8805'),
  makeEdi('out','EOG Resources','NOM','ok','2026-05-27 18:01:44',31,'NOM-I1-8811'),
  makeEdi('in','EOG Resources','ACK','ok','2026-05-27 18:02:20',22,'NOM-I1-8811'),
  makeEdi('out','Apache Corporation','NOM','failed','2026-05-27 15:18:33',0,'NOM-E-8814'),
  makeEdi('in','ConocoPhillips','CONF','ok','2026-05-27 08:45:02',18,'NOM-T-8837'),
  makeEdi('out','Diamondback Energy','SCHED','ok','2026-05-27 11:30:00',26,'NOM-T-8817'),
  makeEdi('in','Occidental Petroleum','BAL','ok','2026-05-27 09:00:15',33,'NOM-T-8841'),
  makeEdi('out','Coterra Energy','NOM','pending','2026-05-27 18:05:00',0,'NOM-I1-8823'),
  makeEdi('in','Matador Resources','ACK','ok','2026-05-27 15:20:44',27,'NOM-E-8826'),
];

// ─── Imbalances ──────────────────────────────────────────────────────────────

export const IMBALANCES: ImbalanceRow[] = SHIPPERS.map(s => {
  const scheduled = s.cycles.id1.nominated;
  const actual = scheduled + randBetween(-3000, 3000);
  const imb = actual - scheduled;
  return {
    shipperId: s.id, shipperName: s.name,
    date: '2026-05-27',
    scheduled, actual, imbalance: imb,
    cumulative: imb + randBetween(-5000, 5000),
    trueUpDate: Math.abs(imb) > 1000 ? '2026-06-05' : undefined,
  };
});

// ─── Interconnects ────────────────────────────────────────────────────────────

export const INTERCONNECTS: Interconnect[] = [
  { id: 'waha', name: 'Waha Hub', shortName: 'Waha', type: 'hub', x: 28, y: 42, capacityMmbtu: 1800000, currentFlow: 1420000, utilization: 0.79, status: 'normal', counterparties: ['Pioneer','EOG','Apache','Devon'], lastAlert: undefined },
  { id: 'midland', name: 'Midland Basin Tie-in', shortName: 'Midland', type: 'tie-in', x: 44, y: 30, capacityMmbtu: 650000, currentFlow: 580000, utilization: 0.89, status: 'constrained', counterparties: ['Diamondback','EOG','Coterra'], lastAlert: '14:22 — Operating above 85% capacity threshold' },
  { id: 'agua_dulce', name: 'Agua Dulce Hub', shortName: 'Agua Dulce', type: 'hub', x: 35, y: 78, capacityMmbtu: 900000, currentFlow: 612000, utilization: 0.68, status: 'normal', counterparties: ['EOG','ConocoPhillips','OXY'], lastAlert: undefined },
  { id: 'elpaso', name: 'El Paso Natural Gas', shortName: 'El Paso', type: 'tie-in', x: 14, y: 52, capacityMmbtu: 480000, currentFlow: 390000, utilization: 0.81, status: 'normal', counterparties: ['Apache','Matador'], lastAlert: undefined },
  { id: 'php', name: 'Permian Highway Pipeline', shortName: 'PHP Tie-in', type: 'tie-in', x: 56, y: 48, capacityMmbtu: 750000, currentFlow: 498000, utilization: 0.66, status: 'normal', counterparties: ['EOG','ConocoPhillips'], lastAlert: undefined },
  { id: 'katy', name: 'Katy Hub', shortName: 'Katy', type: 'hub', x: 74, y: 55, capacityMmbtu: 2100000, currentFlow: 1580000, utilization: 0.75, status: 'normal', counterparties: ['Pioneer','Devon','ConocoPhillips','OXY'], lastAlert: undefined },
  { id: 'henry', name: 'Henry Hub', shortName: 'Henry', type: 'hub', x: 88, y: 40, capacityMmbtu: 3200000, currentFlow: 2240000, utilization: 0.70, status: 'normal', counterparties: ['ConocoPhillips'], lastAlert: undefined },
  { id: 'compress_w1', name: 'West Permian Compressor Station', shortName: 'W1 Compress', type: 'compressor', x: 20, y: 35, capacityMmbtu: 0, currentFlow: 0, utilization: 0.82, status: 'normal', counterparties: [], lastAlert: undefined },
];

// ─── Compliance ───────────────────────────────────────────────────────────────

export const COMPLIANCE_ITEMS: ComplianceItem[] = [
  { id: 'ci-001', standard: 'NAESB WGQ 5.3.50', description: 'Nomination submission within cycle deadline — Timely', status: 'compliant', lastChecked: '2026-05-27 11:30', linkedNomIds: [] },
  { id: 'ci-002', standard: 'NAESB WGQ 5.3.50', description: 'Nomination submission within cycle deadline — Evening', status: 'compliant', lastChecked: '2026-05-27 17:30', linkedNomIds: [] },
  { id: 'ci-003', standard: 'NAESB WGQ 5.3.51', description: 'Confirmation receipt within 15 minutes of submission', status: 'at_risk', lastChecked: '2026-05-27 18:04', dueDate: '2026-05-27 18:20', linkedNomIds: ['NOM-I1-8811'] },
  { id: 'ci-004', standard: 'NAESB WGQ 5.3.2', description: 'Variance tolerance ≤5% on all confirmed nominations', status: 'violation', lastChecked: '2026-05-27 14:18', linkedNomIds: ['NOM-I1-8803','NOM-T-8805','NOM-I1-8811'] },
  { id: 'ci-005', standard: 'FERC Form 567', description: 'Monthly pipeline safety report — May 2026', status: 'pending', lastChecked: '2026-05-01', dueDate: '2026-06-15', linkedNomIds: [] },
  { id: 'ci-006', standard: 'NAESB WGQ 1.3.2', description: 'EDI message format compliance — outbound', status: 'compliant', lastChecked: '2026-05-27 18:05', linkedNomIds: [] },
  { id: 'ci-007', standard: 'FERC Order 636', description: 'Unbundling and open access tariff compliance', status: 'compliant', lastChecked: '2026-05-15', linkedNomIds: [] },
  { id: 'ci-008', standard: 'NAESB WGQ 5.3.52', description: 'Re-nomination rationale must reference NAESB standard', status: 'compliant', lastChecked: '2026-05-27 14:09', linkedNomIds: ['rn-004'] },
];

// ─── Audit Log ────────────────────────────────────────────────────────────────

export const AUDIT_LOG: AuditEntry[] = [
  { id: 'al-001', timestamp: '2026-05-27 18:04:22', user: 'J. Whitfield', role: 'scheduler', action: 'submitted_renom', entity: 'ReNomProposal', entityId: 'rn-001', detail: 'Submitted re-nomination for Pioneer ID-1. Reduced by 3,850 MMBtu.', ipAddress: '10.1.4.22' },
  { id: 'al-002', timestamp: '2026-05-27 14:08:55', user: 'K. Nguyen', role: 'scheduler', action: 'submitted_renom', entity: 'ReNomProposal', entityId: 'rn-004', detail: 'Submitted re-nomination for Apache Evening. Reduced by 1,070 MMBtu.', ipAddress: '10.1.4.23' },
  { id: 'al-003', timestamp: '2026-05-27 09:14:01', user: 'SYSTEM', role: 'scheduler', action: 'auto_confirmed', entity: 'Nomination', entityId: 'NOM-T-8837', detail: 'Auto-confirmed within 2% tolerance threshold.', ipAddress: '10.1.0.1' },
  { id: 'al-004', timestamp: '2026-05-27 08:42:05', user: 'K. Nguyen', role: 'scheduler', action: 'submitted_nomination', entity: 'Nomination', entityId: 'NOM-T-8805', detail: 'Timely cycle nomination submitted for Devon Energy.', ipAddress: '10.1.4.23' },
  { id: 'al-005', timestamp: '2026-05-27 07:55:10', user: 'A. Reyes', role: 'compliance_officer', action: 'reviewed_compliance', entity: 'ComplianceItem', entityId: 'ci-004', detail: 'Reviewed variance tolerance violation. Escalated to scheduler.', ipAddress: '10.1.4.30' },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 'n-001', timestamp: '14:18 CT', type: 'warn', title: 'Variance detected · Pioneer ID-1', detail: '+8.2% at Waha Hub. Re-nom proposal queued.', read: false, section: 'scheduling_board' },
  { id: 'n-002', timestamp: '14:04 CT', type: 'warn', title: 'Variance detected · EOG ID-1', detail: '+8.4% at Midland Hub. Re-nom proposal queued.', read: false, section: 'renominations' },
  { id: 'n-003', timestamp: '18:04 CT', type: 'success', title: 'EDI Confirmation received · Pioneer', detail: 'Nomination NOM-I1-8803 confirmed by pipeline operator.', read: false, section: 'edi_inspector' },
  { id: 'n-004', timestamp: '18:03 CT', type: 'error', title: 'EDI transmission failed · Apache Evening', detail: 'Nomination NOM-E-8814 rejected — MDQ constraint violation.', read: false, section: 'edi_inspector' },
  { id: 'n-005', timestamp: '15:58 CT', type: 'success', title: 'Evening cycle locked', detail: 'All 11 shipper nominations confirmed. Post-cycle review generated.', read: true, section: 'cycle_history' },
  { id: 'n-006', timestamp: '09:14 CT', type: 'info', title: 'Auto-confirmed: 47 nominations', detail: 'Timely cycle complete. 47 auto-confirmed, 4 manual review.', read: true, section: 'scheduling_board' },
];
