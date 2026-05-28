import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

interface ComplianceItem {
  id: string; category: "NAESB_WGQ" | "FERC_567" | "OBA" | "TARIFF";
  rule: string; description: string; status: "compliant" | "exception" | "warning" | "pending_review";
  lastChecked: string; linkedNoms: string[]; linkedEdi: string[];
  exceptionDetail: string; remediation: string; dueDate: string;
  severity: "low" | "medium" | "high" | "critical";
  auditTrail: Array<{ ts: string; action: string; user: string; detail: string }>;
}

const COMPLIANCE_ITEMS: ComplianceItem[] = [
  { id: "CMP-001", category: "NAESB_WGQ", rule: "WGQ 0.2.1", description: "Nomination submission within NAESB timely cycle deadline", status: "compliant", lastChecked: "2024-04-28T10:00:00", linkedNoms: ["NOM-2024-0590", "NOM-2024-0581", "NOM-2024-0583"], linkedEdi: ["EDI-001", "EDI-002"], exceptionDetail: "", remediation: "", dueDate: "", severity: "low", auditTrail: [{ ts: "10:00:00", action: "AUTO_CHECK", user: "AI-Agent", detail: "All nominations submitted within timely window. 11/11 compliant." }] },
  { id: "CMP-002", category: "NAESB_WGQ", rule: "WGQ 0.3.1", description: "EDI 820 transmission format compliance — ANSI X12 v4010", status: "exception", lastChecked: "2024-04-28T08:46:12", linkedNoms: ["NOM-2024-0589"], linkedEdi: ["EDI-006"], exceptionDetail: "Vital Energy (BA-0101) EDI 820 transmitted with segment sequencing error in Loop 2000. Error code 007 returned via 824 rejection.", remediation: "Re-transmit corrected 820 for NOM-2024-0589. Scheduler notified. Expected resolution by 12:00 CST.", dueDate: "2024-04-28T12:00:00", severity: "high", auditTrail: [{ ts: "08:46:12", action: "EXCEPTION_RAISED", user: "AI-Agent", detail: "824 rejection received — segment error in 820 for NOM-2024-0589" }, { ts: "08:47:00", action: "ALERT_SENT", user: "AI-Agent", detail: "Scheduler notified via in-app notification" }, { ts: "09:00:00", action: "REMEDIATION_INITIATED", user: "J. Smith (Scheduler)", detail: "Retry queued in outbound stack" }] },
  { id: "CMP-003", category: "FERC_567", rule: "Form 567 §3.4", description: "Monthly throughput reporting — actual vs scheduled variance documentation", status: "compliant", lastChecked: "2024-04-28T06:00:00", linkedNoms: [], linkedEdi: [], exceptionDetail: "", remediation: "", dueDate: "", severity: "low", auditTrail: [{ ts: "06:00:00", action: "MONTHLY_CHECK", user: "AI-Agent", detail: "April monthly report data compiled. All variance events documented." }] },
  { id: "CMP-004", category: "FERC_567", rule: "Form 567 §5.1", description: "FERC Form 567 submission deadline — 30 days after month end", status: "warning", lastChecked: "2024-04-28T06:00:00", linkedNoms: [], linkedEdi: [], exceptionDetail: "April 2024 Form 567 due May 30. Current completion: 78%. Missing documentation for 3 imbalance events.", remediation: "Scheduler to complete imbalance event narratives by May 15. Compliance officer review by May 25.", dueDate: "2024-05-30", severity: "medium", auditTrail: [{ ts: "06:00:00", action: "READINESS_CHECK", user: "AI-Agent", detail: "Form 567 progress: 78%. 3 items pending." }] },
  { id: "CMP-005", category: "OBA", rule: "OBA §2.1(b)", description: "Operational Balancing Agreement — daily imbalance tolerance ±5%", status: "exception", lastChecked: "2024-04-28T10:00:00", linkedNoms: ["NOM-2024-0582"], linkedEdi: ["EDI-003"], exceptionDetail: "Devon Energy (BA-0091) daily imbalance exceeded 5% OBA tolerance on April 27 and April 28. Net imbalance: +14.2 MMBtu over two days.", remediation: "True-up nomination to be filed for Devon Energy before ID2 cycle close. OBA penalty estimated $1,890.", dueDate: "2024-04-28T19:00:00", severity: "high", auditTrail: [{ ts: "10:00:00", action: "OBA_BREACH_DETECTED", user: "AI-Agent", detail: "+14.2 MMBtu over 2-day tolerance window for Devon Energy" }, { ts: "10:01:00", action: "ALERT_SENT", user: "AI-Agent", detail: "Commercial Manager notified of OBA breach" }] },
  { id: "CMP-006", category: "NAESB_WGQ", rule: "WGQ 0.2.14", description: "Re-nomination submission within intraday cycle window", status: "compliant", lastChecked: "2024-04-28T10:00:00", linkedNoms: ["NOM-2024-0570"], linkedEdi: [], exceptionDetail: "", remediation: "", dueDate: "", severity: "low", auditTrail: [{ ts: "10:00:00", action: "AUTO_CHECK", user: "AI-Agent", detail: "All re-noms submitted within applicable intraday windows." }] },
  { id: "CMP-007", category: "TARIFF", rule: "Tariff §4.8", description: "Maximum Daily Quantity — all nominations within contractual MDQ limits", status: "compliant", lastChecked: "2024-04-28T10:00:00", linkedNoms: [], linkedEdi: [], exceptionDetail: "", remediation: "", dueDate: "", severity: "low", auditTrail: [{ ts: "10:00:00", action: "AUTO_CHECK", user: "AI-Agent", detail: "All nominations within MDQ. Zero tariff violations." }] },
  { id: "CMP-008", category: "FERC_567", rule: "Form 567 §8.2", description: "Affiliate transaction disclosure — arms-length pricing documentation", status: "pending_review", lastChecked: "2024-04-28T06:00:00", linkedNoms: ["NOM-2024-0590"], linkedEdi: [], exceptionDetail: "ConocoPhillips intercompany transaction flagged for affiliate disclosure review. Pending legal sign-off.", remediation: "Legal team reviewing CNT-2024-010 pricing terms. Expected clearance by May 5.", dueDate: "2024-05-05", severity: "medium", auditTrail: [{ ts: "06:00:00", action: "FLAG_RAISED", user: "AI-Agent", detail: "Potential affiliate transaction detected for review" }] },
];

const catColor: Record<string, string> = { NAESB_WGQ: "tag-blue", FERC_567: "tag-purple", OBA: "tag-amber", TARIFF: "tag-grey" };
const sevColor: Record<string, string> = { low: "tag-green", medium: "tag-amber", high: "tag-red", critical: "tag-red" };
const statusColor: Record<string, string> = { compliant: "tag-green", exception: "tag-red", warning: "tag-amber", pending_review: "tag-blue" };

export default function Compliance() {
  const { addToast, addAuditEntry } = useApp();
  const [selected, setSelected] = useState<ComplianceItem | null>(null);
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return COMPLIANCE_ITEMS.filter(c => {
      const matchCat = catFilter === "all" || c.category === catFilter;
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchCat && matchStatus;
    });
  }, [catFilter, statusFilter]);

  const resolveException = (item: ComplianceItem) => {
    setLoading(item.id);
    setTimeout(() => {
      setLoading(null);
      addToast("success", "Exception Resolved", `${item.id} marked as resolved — pending next auto-check`);
      addAuditEntry("RESOLVE_EXCEPTION", "Compliance", item.id, `Exception resolved by user. Remediation: ${item.remediation}`);
    }, 1400);
  };

  const exportReport = () => {
    addToast("success", "Compliance Report Exported", "FERC 567 readiness report exported to PDF");
    addAuditEntry("EXPORT_COMPLIANCE", "Compliance", "ALL", "Full compliance report exported");
  };

  const summary = {
    compliant: COMPLIANCE_ITEMS.filter(c => c.status === "compliant").length,
    exceptions: COMPLIANCE_ITEMS.filter(c => c.status === "exception").length,
    warnings: COMPLIANCE_ITEMS.filter(c => c.status === "warning").length,
    pending: COMPLIANCE_ITEMS.filter(c => c.status === "pending_review").length,
  };

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Compliance & Audit</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">NAESB WGQ · FERC Form 567 · OBA · Tariff</div>
        </div>
        <div className="flex items-center gap-3">
          <select className="select-dark text-[12px]" value={catFilter} onChange={e => setCatFilter(e.target.value)} data-testid="select-cmp-cat">
            <option value="all">All Categories</option>
            <option value="NAESB_WGQ">NAESB WGQ</option>
            <option value="FERC_567">FERC Form 567</option>
            <option value="OBA">OBA</option>
            <option value="TARIFF">Tariff</option>
          </select>
          <select className="select-dark text-[12px]" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} data-testid="select-cmp-status">
            <option value="all">All Status</option>
            <option value="compliant">Compliant</option>
            <option value="exception">Exception</option>
            <option value="warning">Warning</option>
            <option value="pending_review">Pending Review</option>
          </select>
          <button className="btn-green text-[13px]" onClick={exportReport} data-testid="btn-export-compliance">Export FERC 567</button>
        </div>
      </div>

      {/* Summary Scorecard */}
      <div className="grid grid-cols-4 gap-px border-b border-zinc-800 bg-zinc-800">
        {[
          { label: "COMPLIANT", value: summary.compliant, color: "#00FF87" },
          { label: "EXCEPTIONS", value: summary.exceptions, color: "#FF3D3D" },
          { label: "WARNINGS", value: summary.warnings, color: "#FFB300" },
          { label: "PENDING REVIEW", value: summary.pending, color: "#60a5fa" },
        ].map(s => (
          <div key={s.label} className="px-6 py-4" style={{ background: '#0A0E1A' }}>
            <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
            <div className="mono text-[24px] font-bold mt-1" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* FERC Readiness Bar */}
      <div className="px-6 py-3 border-b border-zinc-800 flex items-center gap-4">
        <span className="text-zinc-400 text-[12px] uppercase tracking-widest whitespace-nowrap">FERC 567 Readiness</span>
        <div className="flex-1 h-3 bg-zinc-900 rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: "78%", background: "linear-gradient(90deg, #00FF87, #FFB300)" }} />
        </div>
        <span className="mono text-[#FFB300] font-bold text-[13px]">78%</span>
        <span className="text-zinc-500 text-[12px]">Due: May 30, 2024</span>
      </div>

      {/* Compliance Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-compliance">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              {["ID", "Category", "Rule", "Description", "Status", "Severity", "Last Checked", "Action"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} className="table-row-hover border-b border-zinc-900 cursor-pointer" onClick={() => setSelected(item)} data-testid={`row-cmp-${item.id}`}>
                <td className="px-4 py-3 mono text-[#00FF87] font-semibold">{item.id}</td>
                <td className="px-4 py-3"><span className={catColor[item.category]}>{item.category.replace("_", " ")}</span></td>
                <td className="px-4 py-3 mono text-zinc-300 text-[12px]">{item.rule}</td>
                <td className="px-4 py-3 text-zinc-300 text-[13px] max-w-xs truncate">{item.description}</td>
                <td className="px-4 py-3"><span className={statusColor[item.status]}>{item.status.replace("_", " ").toUpperCase()}</span></td>
                <td className="px-4 py-3"><span className={sevColor[item.severity]}>{item.severity.toUpperCase()}</span></td>
                <td className="px-4 py-3 mono text-zinc-400 text-[12px]">{new Date(item.lastChecked).toLocaleTimeString()}</td>
                <td className="px-4 py-3">
                  <button className="text-[#00FF87] hover:text-white text-[12px]" onClick={e => { e.stopPropagation(); setSelected(item); }}>View →</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Compliance Detail Drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.id || ""} subtitle={`${selected?.category?.replace("_", " ")} · ${selected?.rule}`} width={780}>
        {selected && (
          <div className="space-y-5">
            {/* Status + Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={statusColor[selected.status]}>{selected.status.replace("_", " ").toUpperCase()}</span>
                <span className={sevColor[selected.severity]}>{selected.severity.toUpperCase()} SEVERITY</span>
              </div>
              <div className="flex gap-2">
                {(selected.status === "exception" || selected.status === "warning") && (
                  <button className="btn-green text-[12px]" onClick={() => resolveException(selected)} disabled={loading === selected.id} data-testid="btn-resolve-exception">
                    {loading === selected.id ? "Resolving…" : "Mark Resolved"}
                  </button>
                )}
                <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Exported", `${selected.id} exception report exported`)} data-testid="btn-export-exception">Export</button>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rule Reference">{selected.rule}</Field>
              <Field label="Category">{selected.category.replace("_", " ")}</Field>
              <Field label="Last Checked">{new Date(selected.lastChecked).toLocaleString()}</Field>
              <Field label="Due Date">{selected.dueDate ? new Date(selected.dueDate).toLocaleString() : "—"}</Field>
            </div>

            <Field label="Description"><p className="text-[13px] text-[#B0B7C3] mt-1">{selected.description}</p></Field>

            {/* Exception Detail */}
            {selected.exceptionDetail && (
              <div className="card-dark p-4 border border-[#FF3D3D]/30">
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Exception Detail</div>
                <p className="text-[13px] text-[#FF3D3D] leading-relaxed">{selected.exceptionDetail}</p>
              </div>
            )}

            {/* Remediation */}
            {selected.remediation && (
              <div className="card-dark p-4 border border-[#FFB300]/30">
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Remediation Plan</div>
                <p className="text-[13px] text-[#B0B7C3] leading-relaxed">{selected.remediation}</p>
              </div>
            )}

            {/* Linked Nominations */}
            {selected.linkedNoms.length > 0 && (
              <div>
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Linked Nominations</div>
                <div className="flex flex-wrap gap-2">
                  {selected.linkedNoms.map(n => <span key={n} className="mono text-[#00FF87] text-[11px] bg-[#00FF87]/10 px-2 py-1 rounded">{n}</span>)}
                </div>
              </div>
            )}

            {/* Linked EDI */}
            {selected.linkedEdi.length > 0 && (
              <div>
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Linked EDI Messages</div>
                <div className="flex flex-wrap gap-2">
                  {selected.linkedEdi.map(e => <span key={e} className="mono text-blue-400 text-[11px] bg-blue-400/10 px-2 py-1 rounded">{e}</span>)}
                </div>
              </div>
            )}

            {/* Audit Trail */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Audit Trail</div>
              <div className="space-y-1">
                {selected.auditTrail.map((e, i) => (
                  <div key={i} className="flex items-start gap-3 py-2 border-b border-zinc-900">
                    <span className="mono text-zinc-500 text-[11px] w-16 shrink-0">{e.ts}</span>
                    <span className="tag-blue text-[10px] shrink-0">{e.action}</span>
                    <span className="text-zinc-400 text-[12px] flex-1">{e.detail}</span>
                    <span className="text-zinc-600 text-[11px] shrink-0">{e.user}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
