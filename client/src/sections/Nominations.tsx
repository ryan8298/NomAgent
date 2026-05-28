import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

const STATUSES = ["Drafted", "Submitted", "Confirmed", "Curtailed", "Failed", "Re-nominated"] as const;
type NomStatus = typeof STATUSES[number];

interface Nomination {
  id: string; shipper: string; cycle: string; gasDay: string; receiptPoint: string; deliveryPoint: string;
  mdqRequested: number; mdqConfirmed: number; status: NomStatus; submittedAt: string; confirmedAt: string;
  contractId: string; baId: string; notes: string;
  audit: Array<{ ts: string; action: string; user: string; detail: string }>;
}

const NOMINATIONS: Nomination[] = [
  { id: "NOM-2024-0581", shipper: "Pioneer Natural Resources", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Waha Hub", deliveryPoint: "Kinder Waha", mdqRequested: 380, mdqConfirmed: 380, status: "Confirmed", submittedAt: "2024-04-28T08:14:22", confirmedAt: "2024-04-28T09:42:10", contractId: "CNT-2024-001", baId: "BA-0042", notes: "", audit: [{ ts: "08:14:22", action: "SUBMITTED", user: "T. Holloway", detail: "Initial nomination submitted via NAESB EDI" }, { ts: "09:42:10", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Counterparty confirmation received" }] },
  { id: "NOM-2024-0582", shipper: "Devon Energy", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", mdqRequested: 290, mdqConfirmed: 261, status: "Re-nominated", submittedAt: "2024-04-28T08:10:05", confirmedAt: "", contractId: "CNT-2024-002", baId: "BA-0091", notes: "Spot price variance +8.8% — re-nom in progress", audit: [{ ts: "08:10:05", action: "SUBMITTED", user: "M. Tanner", detail: "Initial nomination submitted" }, { ts: "09:15:30", action: "VARIANCE_DETECTED", user: "AI-Agent", detail: "Spot basis moved +8.8% — re-nom triggered" }] },
  { id: "NOM-2024-0583", shipper: "EOG Resources", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Midland Delivery", deliveryPoint: "Waha Hub", mdqRequested: 245, mdqConfirmed: 245, status: "Confirmed", submittedAt: "2024-04-28T08:05:44", confirmedAt: "2024-04-28T09:38:00", contractId: "CNT-2024-003", baId: "BA-0077", notes: "", audit: [{ ts: "08:05:44", action: "SUBMITTED", user: "J. Ruiz", detail: "Auto-nominated via EDI template" }, { ts: "09:38:00", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Confirmed at full MDQ" }] },
  { id: "NOM-2024-0584", shipper: "Apache Corporation", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Waha Hub", deliveryPoint: "Gulf Coast", mdqRequested: 310, mdqConfirmed: 0, status: "Submitted", submittedAt: "2024-04-28T08:22:11", confirmedAt: "", contractId: "CNT-2024-004", baId: "BA-0033", notes: "Awaiting Midland pipeline confirmation", audit: [{ ts: "08:22:11", action: "SUBMITTED", user: "D. Vasquez", detail: "Nomination submitted — confirmation pending" }] },
  { id: "NOM-2024-0585", shipper: "Diamondback Energy", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", mdqRequested: 180, mdqConfirmed: 180, status: "Confirmed", submittedAt: "2024-04-28T07:55:00", confirmedAt: "2024-04-28T09:10:30", contractId: "CNT-2024-005", baId: "BA-0055", notes: "", audit: [{ ts: "07:55:00", action: "SUBMITTED", user: "C. Patel", detail: "Submitted on time" }, { ts: "09:10:30", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Full MDQ confirmed" }] },
  { id: "NOM-2024-0586", shipper: "Coterra Energy", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Delaware Basin", deliveryPoint: "El Paso Natural Gas", mdqRequested: 220, mdqConfirmed: 205, status: "Confirmed", submittedAt: "2024-04-28T08:30:00", confirmedAt: "2024-04-28T09:55:15", contractId: "CNT-2024-006", baId: "BA-0068", notes: "Partial confirmation — 15 MMBtu curtailed by pipeline", audit: [{ ts: "08:30:00", action: "SUBMITTED", user: "A. Hollins", detail: "Submitted" }, { ts: "09:55:15", action: "CONFIRMED_PARTIAL", user: "NAESB-AUTO", detail: "205 of 220 MMBtu confirmed, 15 curtailed by EPNG" }] },
  { id: "NOM-2024-0587", shipper: "Matador Resources", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Delaware Basin", deliveryPoint: "Waha Hub", mdqRequested: 95, mdqConfirmed: 95, status: "Confirmed", submittedAt: "2024-04-28T08:01:30", confirmedAt: "2024-04-28T09:20:00", contractId: "CNT-2024-007", baId: "BA-0084", notes: "", audit: [{ ts: "08:01:30", action: "SUBMITTED", user: "T. Ellison", detail: "Submitted via EDI" }, { ts: "09:20:00", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Confirmed at full MDQ" }] },
  { id: "NOM-2024-0588", shipper: "Permian Resources", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Delaware Basin", deliveryPoint: "Permian Basin Mainline", mdqRequested: 160, mdqConfirmed: 0, status: "Drafted", submittedAt: "", confirmedAt: "", contractId: "CNT-2024-008", baId: "BA-0093", notes: "Pending scheduler review", audit: [] },
  { id: "NOM-2024-0589", shipper: "Vital Energy", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", mdqRequested: 130, mdqConfirmed: 0, status: "Failed", submittedAt: "2024-04-28T08:45:00", confirmedAt: "", contractId: "CNT-2024-009", baId: "BA-0101", notes: "NAESB transmission error — retry required", audit: [{ ts: "08:45:00", action: "SUBMITTED", user: "N. Cole", detail: "Nomination submitted" }, { ts: "08:46:12", action: "FAILED", user: "NAESB-AUTO", detail: "EDI transmission failure — segment error in 820 message" }] },
  { id: "NOM-2024-0590", shipper: "ConocoPhillips", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Waha Hub", deliveryPoint: "Gulf Coast", mdqRequested: 475, mdqConfirmed: 475, status: "Confirmed", submittedAt: "2024-04-28T07:45:00", confirmedAt: "2024-04-28T08:58:44", contractId: "CNT-2024-010", baId: "BA-0012", notes: "", audit: [{ ts: "07:45:00", action: "SUBMITTED", user: "H. Park", detail: "Submitted at system open" }, { ts: "08:58:44", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Full MDQ confirmed — fastest confirmation this cycle" }] },
  { id: "NOM-2024-0591", shipper: "Occidental Petroleum", cycle: "ID1", gasDay: "2024-04-28", receiptPoint: "Waha Hub", deliveryPoint: "Kinder Waha", mdqRequested: 355, mdqConfirmed: 355, status: "Confirmed", submittedAt: "2024-04-28T08:00:00", confirmedAt: "2024-04-28T09:30:20", contractId: "CNT-2024-012", baId: "BA-0029", notes: "", audit: [{ ts: "08:00:00", action: "SUBMITTED", user: "S. Reeves", detail: "On-time submission" }, { ts: "09:30:20", action: "CONFIRMED", user: "NAESB-AUTO", detail: "Full MDQ confirmed" }] },
  { id: "NOM-2024-0570", shipper: "Pioneer Natural Resources", cycle: "Timely", gasDay: "2024-04-27", receiptPoint: "Champion", deliveryPoint: "Kinder Waha", mdqRequested: 380, mdqConfirmed: 345, status: "Re-nominated", submittedAt: "2024-04-27T04:30:00", confirmedAt: "2024-04-27T05:15:22", contractId: "CNT-2024-001", baId: "BA-0042", notes: "Re-nom submitted for +8.2% Waha basis adjustment", audit: [{ ts: "04:30:00", action: "SUBMITTED", user: "T. Holloway", detail: "Timely cycle submission" }, { ts: "05:15:22", action: "CONFIRMED_PARTIAL", user: "NAESB-AUTO", detail: "345/380 confirmed — variance flagged" }, { ts: "05:30:00", action: "RENOMINATED", user: "AI-Agent", detail: "AI re-nom submitted for residual 35 MMBtu" }] },
];

const statusColor: Record<NomStatus, string> = {
  Drafted: "tag-grey", Submitted: "tag-blue", Confirmed: "tag-green", Curtailed: "tag-amber", Failed: "tag-red", "Re-nominated": "tag-purple",
};

const STATUS_ACCENT: Record<NomStatus, string> = {
  Drafted: '#6B7280',
  Submitted: '#4a9eff',
  Confirmed: '#00FF87',
  Curtailed: '#FFB300',
  Failed: '#FF3D3D',
  'Re-nominated': '#a78bfa',
};

export default function Nominations() {
  const { addToast, addAuditEntry } = useApp();
  const [nominations, setNominations] = useState(NOMINATIONS);
  const [search, setSearch] = useState("");
  const [cycleFilter, setCycleFilter] = useState("all");
  const [shipperFilter, setShipperFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [receiptFilter, setReceiptFilter] = useState("all");
  const [selected, setSelected] = useState<Nomination | null>(null);
  const [sortCol, setSortCol] = useState<"id" | "shipper" | "mdqRequested" | "submittedAt">("submittedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState<string | null>(null);

  const shippers = [...new Set(NOMINATIONS.map(n => n.shipper))];
  const cycles = [...new Set(NOMINATIONS.map(n => n.cycle))];
  const receipts = [...new Set(NOMINATIONS.map(n => n.receiptPoint))];

  const filtered = useMemo(() => {
    return nominations.filter(n => {
      const s = search.toLowerCase();
      const matchSearch = !s || n.id.toLowerCase().includes(s) || n.shipper.toLowerCase().includes(s) || n.receiptPoint.toLowerCase().includes(s) || n.deliveryPoint.toLowerCase().includes(s);
      const matchCycle = cycleFilter === "all" || n.cycle === cycleFilter;
      const matchShipper = shipperFilter === "all" || n.shipper === shipperFilter;
      const matchStatus = statusFilter === "all" || n.status === statusFilter;
      const matchReceipt = receiptFilter === "all" || n.receiptPoint === receiptFilter;
      return matchSearch && matchCycle && matchShipper && matchStatus && matchReceipt;
    }).sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortCol === "mdqRequested") return mul * (a.mdqRequested - b.mdqRequested);
      return mul * (a[sortCol] || "").localeCompare(b[sortCol] || "");
    });
  }, [nominations, search, cycleFilter, shipperFilter, statusFilter, receiptFilter, sortCol, sortDir]);

  const handleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("desc"); }
  };

  const submitNom = (nom: Nomination) => {
    setLoading(nom.id);
    setTimeout(() => {
      setNominations(prev => prev.map(n => n.id === nom.id ? { ...n, status: "Submitted", submittedAt: new Date().toISOString() } : n));
      setSelected(prev => prev ? { ...prev, status: "Submitted" } : prev);
      addToast("success", "Nomination Submitted", `${nom.id} — ${nom.shipper} submitted via NAESB EDI 820`);
      addAuditEntry("SUBMIT_NOM", "Nomination", nom.id, `Submitted ${nom.mdqRequested} MMBtu — ${nom.receiptPoint} → ${nom.deliveryPoint}`);
      setLoading(null);
    }, 1400);
  };

  const reNominate = (nom: Nomination) => {
    setLoading(nom.id);
    setTimeout(() => {
      setNominations(prev => prev.map(n => n.id === nom.id ? { ...n, status: "Re-nominated" } : n));
      setSelected(prev => prev ? { ...prev, status: "Re-nominated" } : prev);
      addToast("warn", "Re-Nomination Queued", `AI re-nom proposal created for ${nom.shipper}`);
      addAuditEntry("RENOMINATE", "Nomination", nom.id, `Re-nom triggered by user — moved to Kanban queue`);
      setLoading(null);
    }, 1400);
  };

  const retryFailed = (nom: Nomination) => {
    setLoading(nom.id);
    setTimeout(() => {
      setNominations(prev => prev.map(n => n.id === nom.id ? { ...n, status: "Submitted" } : n));
      setSelected(prev => prev ? { ...prev, status: "Submitted" } : prev);
      addToast("success", "Retry Successful", `EDI 820 re-transmitted for ${nom.id}`);
      addAuditEntry("RETRY_NOM", "Nomination", nom.id, "EDI 820 message re-transmitted after initial failure");
      setLoading(null);
    }, 1400);
  };

  const SortHeader = ({ col, label }: { col: typeof sortCol; label: string }) => (
    <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase cursor-pointer hover:text-[#00FF87] transition-colors" onClick={() => handleSort(col)}>
      {label} {sortCol === col ? (sortDir === "asc" ? "↑" : "↓") : ""}
    </th>
  );

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Nominations</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">{filtered.length} nominations — click any row for NAESB form detail</div>
        </div>
        <input className="input-dark w-60 text-[13px]" placeholder="Search ID, shipper, points…" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-nom-search" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-zinc-800 bg-zinc-950">
        <span className="text-zinc-600 text-[11px] uppercase tracking-widest">Filter:</span>
        <select className="select-dark text-[12px]" value={cycleFilter} onChange={e => setCycleFilter(e.target.value)} data-testid="select-nom-cycle">
          <option value="all">All Cycles</option>
          {cycles.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="select-dark text-[12px]" value={shipperFilter} onChange={e => setShipperFilter(e.target.value)} data-testid="select-nom-shipper">
          <option value="all">All Shippers</option>
          {shippers.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="select-dark text-[12px]" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} data-testid="select-nom-status">
          <option value="all">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="select-dark text-[12px]" value={receiptFilter} onChange={e => setReceiptFilter(e.target.value)} data-testid="select-nom-receipt">
          <option value="all">All Receipt Points</option>
          {receipts.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <button className="btn-outline text-[12px] ml-auto" onClick={() => { setCycleFilter("all"); setShipperFilter("all"); setStatusFilter("all"); setReceiptFilter("all"); setSearch(""); }}>
          Clear Filters
        </button>
      </div>

      {/* Status Summary Chips */}
      <div className="flex items-center gap-2 px-6 py-2 border-b border-zinc-900">
        {STATUSES.map(s => {
          const count = nominations.filter(n => n.status === s).length;
          return (
            <button key={s} onClick={() => setStatusFilter(s === statusFilter ? "all" : s)}
              style={statusFilter === s ? {
                border: `1px solid ${STATUS_ACCENT[s]}`,
                background: `${STATUS_ACCENT[s]}20`,
                color: STATUS_ACCENT[s],
                fontFamily: "'Inter', sans-serif",
                fontSize: '11px', fontWeight: 600,
                borderRadius: '20px', padding: '3px 10px',
                display: 'flex', alignItems: 'center', gap: '6px',
                cursor: 'pointer',
              } : {
                border: '1px solid #1e2740',
                background: 'transparent',
                color: '#8B95A3',
                fontFamily: "'Inter', sans-serif",
                fontSize: '11px', fontWeight: 500,
                borderRadius: '20px', padding: '3px 10px',
                display: 'flex', alignItems: 'center', gap: '6px',
                cursor: 'pointer',
              }}>
              <span>{s}</span>
              <span className="mono font-bold">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-nominations">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              <SortHeader col="id" label="Nom ID" />
              <SortHeader col="shipper" label="Shipper" />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Cycle</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Receipt → Delivery</th>
              <SortHeader col="mdqRequested" label="MDQ Req." />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">MDQ Conf.</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Status</th>
              <SortHeader col="submittedAt" label="Submitted" />
            </tr>
          </thead>
          <tbody>
            {filtered.map(n => (
              <tr key={n.id} className="table-row-hover border-b border-zinc-900 cursor-pointer" onClick={() => setSelected(n)} data-testid={`row-nom-${n.id}`}>
                <td className="px-4 py-3 mono text-[#00FF87] font-semibold">{n.id}</td>
                <td className="px-4 py-3 text-white font-medium text-[14px]">{n.shipper}</td>
                <td className="px-4 py-3"><span className="tag-blue mono">{n.cycle}</span></td>
                <td className="px-4 py-3 text-zinc-400 text-[12px]">{n.receiptPoint} → {n.deliveryPoint}</td>
                <td className="px-4 py-3 mono text-white font-semibold">{n.mdqRequested.toLocaleString()}</td>
                <td className="px-4 py-3 mono">
                  <span className={n.mdqConfirmed === n.mdqRequested ? "text-[#00FF87]" : n.mdqConfirmed > 0 ? "text-[#FFB300]" : "text-zinc-600"}>
                    {n.mdqConfirmed > 0 ? n.mdqConfirmed.toLocaleString() : "—"}
                  </span>
                </td>
                <td className="px-4 py-3"><span className={statusColor[n.status]}>{n.status.toUpperCase()}</span></td>
                <td className="px-4 py-3 mono text-zinc-400 text-[12px]">{n.submittedAt ? new Date(n.submittedAt).toLocaleTimeString() : "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-zinc-600 text-[13px]">No nominations match your filters</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Nomination Detail Drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.id || ""} subtitle={`${selected?.shipper} · ${selected?.cycle} Cycle · Gas Day ${selected?.gasDay}`} width={760}>
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className={statusColor[selected.status]}>{selected.status.toUpperCase()}</span>
              <div className="flex gap-2">
                {selected.status === "Drafted" && (
                  <button className="btn-green text-[12px]" onClick={() => submitNom(selected)} disabled={loading === selected.id} data-testid="btn-submit-nom">
                    {loading === selected.id ? "Submitting…" : "Submit Nomination"}
                  </button>
                )}
                {selected.status === "Failed" && (
                  <button className="btn-outline text-[12px]" onClick={() => retryFailed(selected)} disabled={loading === selected.id} data-testid="btn-retry-nom">
                    {loading === selected.id ? "Retrying…" : "Retry EDI Transmission"}
                  </button>
                )}
                {(selected.status === "Confirmed" || selected.status === "Submitted") && (
                  <button className="btn-outline text-[12px]" onClick={() => reNominate(selected)} disabled={loading === selected.id} data-testid="btn-renom-action">
                    {loading === selected.id ? "Queuing…" : "Re-Nominate"}
                  </button>
                )}
                <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Exported", `NAESB form for ${selected.id} exported`)} data-testid="btn-export-nom">
                  Export NAESB Form
                </button>
              </div>
            </div>

            {/* NAESB Form Fields */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nomination ID">{selected.id}</Field>
              <Field label="BA ID">{selected.baId}</Field>
              <Field label="Shipper">{selected.shipper}</Field>
              <Field label="Contract">{selected.contractId}</Field>
              <Field label="Gas Day">{selected.gasDay}</Field>
              <Field label="Cycle">{selected.cycle}</Field>
              <Field label="Receipt Point">{selected.receiptPoint}</Field>
              <Field label="Delivery Point">{selected.deliveryPoint}</Field>
              <Field label="MDQ Requested"><span className="mono text-white font-bold text-[15px]">{selected.mdqRequested.toLocaleString()} MMBtu</span></Field>
              <Field label="MDQ Confirmed">
                <span className={`mono font-bold text-[15px] ${selected.mdqConfirmed === selected.mdqRequested ? "text-[#00FF87]" : selected.mdqConfirmed > 0 ? "text-[#FFB300]" : "text-zinc-600"}`}>
                  {selected.mdqConfirmed > 0 ? `${selected.mdqConfirmed.toLocaleString()} MMBtu` : "Pending"}
                </span>
              </Field>
              <Field label="Submitted At">{selected.submittedAt ? new Date(selected.submittedAt).toLocaleString() : "—"}</Field>
              <Field label="Confirmed At">{selected.confirmedAt ? new Date(selected.confirmedAt).toLocaleString() : "—"}</Field>
            </div>

            {selected.notes && (
              <div className="card-dark p-3 border border-zinc-700">
                <div className="text-zinc-500 text-[11px] uppercase tracking-widest mb-1">Notes</div>
                <p className="text-[13px] text-[#B0B7C3]">{selected.notes}</p>
              </div>
            )}

            {/* Audit Trail */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Audit Trail</div>
              {selected.audit.length === 0 ? (
                <div className="text-zinc-600 text-[13px]">No activity yet</div>
              ) : (
                <div className="space-y-1">
                  {selected.audit.map((e, i) => (
                    <div key={i} className="flex items-start gap-3 py-2 border-b border-zinc-900">
                      <span className="mono text-zinc-500 text-[11px] w-16 shrink-0">{e.ts}</span>
                      <span className={`tag-blue text-[10px] shrink-0`}>{e.action}</span>
                      <span className="text-zinc-400 text-[12px]">{e.detail}</span>
                      <span className="text-zinc-600 text-[11px] ml-auto shrink-0">{e.user}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
