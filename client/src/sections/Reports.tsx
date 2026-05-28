import { useState } from "react";
import { useApp } from "@/lib/app-context";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

interface Report {
  id: string; name: string; category: string; description: string;
  lastRun: string; schedule: string | null;
}

const REPORTS: Report[] = [
  { id: "RPT-01", name: "Daily Nomination Summary", category: "Operations", description: "All nominations for the selected gas day — submitted, confirmed, failed, re-nominated. By shipper and cycle.", lastRun: "2024-04-28T10:00:00", schedule: "Daily 06:00" },
  { id: "RPT-02", name: "Cycle Performance Report", category: "Operations", description: "Per-cycle statistics: submission rate, confirmation rate, AI confidence score, re-nom count, MDQ settled.", lastRun: "2024-04-28T09:00:00", schedule: "Daily 09:00" },
  { id: "RPT-03", name: "Monthly Imbalance Summary", category: "Financial", description: "Aggregated scheduled vs actual flows by shipper. Cumulative imbalance, OBA tolerance status, true-up nominations filed.", lastRun: "2024-04-27T18:00:00", schedule: "Monthly" },
  { id: "RPT-04", name: "Shipper Confirmation Analytics", category: "Commercial", description: "30-day confirmation rate trend per shipper. On-time rate, latency distribution, EDI error frequency.", lastRun: "2024-04-28T07:00:00", schedule: "Weekly" },
  { id: "RPT-05", name: "Contract Revenue Forecast", category: "Financial", description: "Monthly and annual revenue projection by contract. MDQ utilization, rate variance, contract expiry pipeline.", lastRun: "2024-04-28T06:00:00", schedule: "Monthly" },
  { id: "RPT-06", name: "AI Re-Nomination Effectiveness", category: "AI Analytics", description: "AI proposal acceptance rate, confidence calibration, average imbalance reduction per re-nom, manual override rate.", lastRun: "2024-04-28T08:00:00", schedule: "Weekly" },
  { id: "RPT-07", name: "EDI Transmission Log", category: "Operations", description: "Complete 24-hour EDI message log with latency analysis, error rates, counterparty response times.", lastRun: "2024-04-28T10:00:00", schedule: "Daily 10:00" },
  { id: "RPT-08", name: "FERC Form 567 Draft", category: "Compliance", description: "Pre-populated FERC Form 567 with all scheduled and actual flow data. Readiness percentage and missing data checklist.", lastRun: "2024-04-28T06:00:00", schedule: "Monthly" },
  { id: "RPT-09", name: "Interconnect Utilization Report", category: "Operations", description: "Daily capacity vs flow for all 8 interconnects. Constraint events, maintenance impact, utilization trends.", lastRun: "2024-04-28T07:30:00", schedule: "Daily 07:30" },
  { id: "RPT-10", name: "Commercial Portfolio Snapshot", category: "Commercial", description: "Cross-shipper commercial summary: total MDQ, revenue run rate, expiring contracts, variance history, basis exposure.", lastRun: "2024-04-28T08:30:00", schedule: "Daily 08:30" },
];

const catColors: Record<string, string> = {
  Operations: "tag-blue", Financial: "tag-green", Commercial: "tag-purple",
  "AI Analytics": "tag-amber", Compliance: "tag-red",
};

// Mock chart data for selected report
const DAILY_NOM_DATA = [
  { cycle: "Timely", submitted: 11, confirmed: 10, reNoms: 2 },
  { cycle: "Evening", submitted: 11, confirmed: 11, reNoms: 1 },
  { cycle: "ID1", submitted: 9, confirmed: 6, reNoms: 3 },
  { cycle: "ID2", submitted: 0, confirmed: 0, reNoms: 0 },
];

const SHIPPER_CONFIRM_DATA = [
  { name: "Pioneer", rate: 97 }, { name: "Devon", rate: 94 }, { name: "EOG", rate: 95 },
  { name: "Apache", rate: 88 }, { name: "Diamondback", rate: 99 }, { name: "Coterra", rate: 92 },
  { name: "Matador", rate: 90 }, { name: "Permian Res", rate: 93 }, { name: "Vital", rate: 91 },
  { name: "ConocoPhil", rate: 96 }, { name: "Occidental", rate: 95 },
];

const REVENUE_DATA = [
  { month: "Nov", revenue: 142 }, { month: "Dec", revenue: 148 }, { month: "Jan", revenue: 151 },
  { month: "Feb", revenue: 155 }, { month: "Mar", revenue: 158 }, { month: "Apr", revenue: 162 },
];

const AI_EFFECTIVENESS = [
  { name: "Accepted", value: 71 }, { name: "Modified", value: 18 }, { name: "Rejected", value: 11 },
];
const PIE_COLORS = ["#00FF87", "#FFB300", "#FF3D3D"];

const INTERCONNECT_DATA = [
  { name: "Waha Hub", cap: 3200, flow: 2784 }, { name: "Kinder Waha", cap: 1800, flow: 1332 },
  { name: "PBM", cap: 2400, flow: 2208 }, { name: "CS-12", cap: 1200, flow: 936 },
  { name: "Delaware Rcpt", cap: 900, flow: 585 }, { name: "Midland Rcpt", cap: 1600, flow: 1408 },
  { name: "Gulf Coast", cap: 1400, flow: 1134 },
];

const REPORT_CHARTS: Record<string, JSX.Element> = {
  "RPT-01": (
    <div>
      <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Nominations by Cycle — April 28</div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={DAILY_NOM_DATA}>
            <XAxis dataKey="cycle" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
            <Bar dataKey="submitted" name="Submitted" fill="#60a5fa" radius={[2, 2, 0, 0]} />
            <Bar dataKey="confirmed" name="Confirmed" fill="#00FF87" radius={[2, 2, 0, 0]} />
            <Bar dataKey="reNoms" name="Re-Noms" fill="#FFB300" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  ),
  "RPT-04": (
    <div>
      <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">30-Day Confirmation Rate by Shipper</div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={SHIPPER_CONFIRM_DATA} layout="vertical">
            <XAxis type="number" domain={[80, 100]} tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" tick={{ fill: "#a1a1aa", fontSize: 10 }} axisLine={false} tickLine={false} width={72} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
            <Bar dataKey="rate" name="Confirm Rate %" fill="#00FF87" fillOpacity={0.8} radius={[0, 2, 2, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  ),
  "RPT-05": (
    <div>
      <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Monthly Revenue Trend ($ thousands)</div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={REVENUE_DATA}>
            <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
            <Line type="monotone" dataKey="revenue" stroke="#00FF87" strokeWidth={2.5} dot={{ fill: "#00FF87", r: 4 }} name="Revenue $K" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  ),
  "RPT-06": (
    <div>
      <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">AI Re-Nom Proposal Outcomes</div>
      <div className="flex items-center gap-8">
        <div className="h-48 w-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={AI_EFFECTIVENESS} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${value}%`} labelLine={false}>
                {AI_EFFECTIVENESS.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2">
          {AI_EFFECTIVENESS.map((d, i) => (
            <div key={d.name} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ background: PIE_COLORS[i] }} />
              <span className="text-zinc-300 text-[13px]">{d.name}</span>
              <span className="mono font-bold text-[13px]" style={{ color: PIE_COLORS[i] }}>{d.value}%</span>
            </div>
          ))}
          <div className="mt-4 pt-3 border-t border-zinc-800">
            <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Avg Imbalance Reduction</div>
            <div className="mono text-[20px] font-bold text-[#00FF87]">−8.4%</div>
          </div>
        </div>
      </div>
    </div>
  ),
  "RPT-09": (
    <div>
      <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Interconnect Utilization — Today</div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={INTERCONNECT_DATA}>
            <XAxis dataKey="name" tick={{ fill: "#71717a", fontSize: 9 }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
            <YAxis tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
            <Bar dataKey="cap" name="Capacity" fill="#27272a" radius={[2, 2, 0, 0]} />
            <Bar dataKey="flow" name="Flow" fill="#00FF87" fillOpacity={0.8} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  ),
};

export default function Reports() {
  const { addToast, addAuditEntry } = useApp();
  const [selected, setSelected] = useState<Report | null>(null);
  const [catFilter, setCatFilter] = useState("all");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleEmail, setScheduleEmail] = useState("");
  const [scheduleFreq, setScheduleFreq] = useState("daily");
  const [loading, setLoading] = useState<string | null>(null);

  const filtered = catFilter === "all" ? REPORTS : REPORTS.filter(r => r.category === catFilter);
  const categories = [...new Set(REPORTS.map(r => r.category))];

  const runReport = (rpt: Report) => {
    setLoading(rpt.id);
    setTimeout(() => {
      setLoading(null);
      setSelected(rpt);
      addToast("success", "Report Generated", `${rpt.name} — data refreshed as of ${new Date().toLocaleTimeString()}`);
      addAuditEntry("RUN_REPORT", "Report", rpt.id, `${rpt.name} executed`);
    }, 1400);
  };

  const exportToExcel = (rpt: Report) => {
    addToast("success", "Export Complete", `${rpt.name} exported to Excel (XLSX)`);
    addAuditEntry("EXPORT_REPORT", "Report", rpt.id, "Exported to XLSX");
  };

  const scheduleDelivery = () => {
    if (!scheduleEmail) { addToast("error", "Validation", "Please enter an email address"); return; }
    addToast("success", "Delivery Scheduled", `${selected?.name} will be delivered to ${scheduleEmail} — ${scheduleFreq}`);
    addAuditEntry("SCHEDULE_REPORT", "Report", selected?.id || "", `Scheduled ${scheduleFreq} delivery to ${scheduleEmail}`);
    setShowScheduleModal(false);
    setScheduleEmail("");
  };

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Reports</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">10 pre-built reports — click to run, filter, export, or schedule</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border border-zinc-700 rounded overflow-hidden">
            <button onClick={() => setCatFilter("all")} className={`px-3 py-1.5 text-[12px] transition-colors ${catFilter === "all" ? "bg-[#00FF87] text-black font-medium" : "text-zinc-400 hover:text-white"}`}>All</button>
            {categories.map(cat => (
              <button key={cat} onClick={() => setCatFilter(cat)} className={`px-3 py-1.5 text-[12px] transition-colors border-l border-zinc-700 ${catFilter === cat ? "bg-[#00FF87] text-black font-medium" : "text-zinc-400 hover:text-white"}`}>{cat}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 overflow-hidden flex">
        {/* Report List */}
        <div className="w-96 border-r border-zinc-800 overflow-y-auto">
          {filtered.map(rpt => (
            <div
              key={rpt.id}
              className={`p-4 border-b border-zinc-900 cursor-pointer transition-colors ${selected?.id === rpt.id ? "bg-zinc-900" : "hover:bg-zinc-950"}`}
              onClick={() => setSelected(rpt)}
              data-testid={`card-report-${rpt.id}`}
            >
              <div className="flex items-start justify-between mb-1.5">
                <span className="mono text-[#00FF87] text-[11px] font-semibold">{rpt.id}</span>
                <span className={catColors[rpt.category]}>{rpt.category}</span>
              </div>
              <div className="text-white font-semibold text-[14px] mb-1">{rpt.name}</div>
              <div className="text-zinc-500 text-[12px] leading-snug mb-2">{rpt.description}</div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-600 text-[11px]">Last: {new Date(rpt.lastRun).toLocaleString()}</span>
                {rpt.schedule && <span className="tag-grey text-[10px]">{rpt.schedule}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Report Detail */}
        <div className="flex-1 overflow-y-auto p-6">
          {selected ? (
            <div className="space-y-5">
              {/* Report Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="mono text-[#00FF87] font-semibold text-[13px]">{selected.id}</span>
                    <span className={catColors[selected.category]}>{selected.category}</span>
                  </div>
                  <div className="text-white font-bold text-[18px]">{selected.name}</div>
                  <div className="text-zinc-400 text-[13px] mt-1">{selected.description}</div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button className="btn-green text-[12px]" onClick={() => runReport(selected)} disabled={loading === selected.id} data-testid={`btn-run-${selected.id}`}>
                    {loading === selected.id ? "Running…" : "▶ Run Report"}
                  </button>
                  <button className="btn-outline text-[12px]" onClick={() => exportToExcel(selected)} data-testid={`btn-export-${selected.id}`}>Export XLSX</button>
                  <button className="btn-outline text-[12px]" onClick={() => setShowScheduleModal(true)} data-testid={`btn-schedule-${selected.id}`}>Schedule Delivery</button>
                </div>
              </div>

              {/* Filter Controls */}
              <div className="flex items-center gap-3 p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                <span className="text-zinc-500 text-[11px] uppercase tracking-widest">Filters:</span>
                <select className="select-dark text-[12px]">
                  <option>Gas Day: April 28, 2024</option>
                  <option>Gas Day: April 27, 2024</option>
                  <option>Gas Day: April 26, 2024</option>
                </select>
                <select className="select-dark text-[12px]">
                  <option>All Shippers</option>
                  <option>Pioneer Natural Resources</option>
                  <option>ConocoPhillips</option>
                </select>
                <select className="select-dark text-[12px]">
                  <option>All Cycles</option>
                  <option>Timely</option>
                  <option>Evening</option>
                  <option>ID1</option>
                </select>
                <button className="btn-outline text-[12px]" onClick={() => runReport(selected)} data-testid="btn-apply-filters">Apply</button>
              </div>

              {/* Chart */}
              {REPORT_CHARTS[selected.id] || (
                <div>
                  <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">{selected.name} — Data Preview</div>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={DAILY_NOM_DATA}>
                        <XAxis dataKey="cycle" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} />
                        <Bar dataKey="submitted" fill="#00FF87" fillOpacity={0.8} radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Data Table Preview */}
              <div>
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Data Table Preview</div>
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      {["Shipper", "Cycle", "MDQ Req.", "MDQ Conf.", "Status", "Re-Noms", "Variance"].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-zinc-600 uppercase text-[11px]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Pioneer Natural Resources", "ID1", "380", "380", "Confirmed", "1", "+8.2%"],
                      ["Devon Energy", "ID1", "290", "261", "Re-nominated", "1", "+10.0%"],
                      ["EOG Resources", "ID1", "245", "245", "Confirmed", "0", "—"],
                      ["Apache Corporation", "ID1", "310", "—", "Submitted", "0", "—"],
                      ["ConocoPhillips", "ID1", "475", "475", "Confirmed", "0", "—"],
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-zinc-900 hover:bg-zinc-900/50">
                        {row.map((cell, j) => (
                          <td key={j} className={`px-3 py-2 ${j >= 2 && j <= 3 ? "mono text-zinc-300" : j === 4 ? "" : "text-white"}`}>
                            {j === 4 ? <span className={cell === "Confirmed" ? "tag-green" : cell === "Re-nominated" ? "tag-purple" : "tag-blue"}>{cell}</span> : cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Schedule info */}
              {selected.schedule && (
                <div className="card-dark p-3 flex items-center justify-between">
                  <div>
                    <div className="text-zinc-400 text-[11px] uppercase tracking-widest">Current Schedule</div>
                    <div className="text-white text-[13px] mt-0.5">{selected.schedule}</div>
                  </div>
                  <button className="btn-outline text-[12px]" onClick={() => setShowScheduleModal(true)} data-testid="btn-modify-schedule">Modify Schedule</button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-600 text-[14px]">
              Select a report from the left to view and run
            </div>
          )}
        </div>
      </div>

      {/* Schedule Modal */}
      {showScheduleModal && selected && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={e => { if (e.target === e.currentTarget) setShowScheduleModal(false); }}>
          <div className="bg-zinc-950 border border-zinc-700 rounded-lg w-[420px]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div className="section-title text-[13px]">Schedule Recurring Delivery</div>
              <button className="text-zinc-500 hover:text-white" onClick={() => setShowScheduleModal(false)}>✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Report</label>
                <div className="text-white text-[13px]">{selected.name}</div>
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Recipient Email</label>
                <input className="input-dark w-full text-[13px]" type="email" placeholder="email@company.com" value={scheduleEmail} onChange={e => setScheduleEmail(e.target.value)} data-testid="input-schedule-email" />
              </div>
              <div>
                <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Frequency</label>
                <select className="select-dark w-full text-[13px]" value={scheduleFreq} onChange={e => setScheduleFreq(e.target.value)} data-testid="select-schedule-freq">
                  <option value="daily">Daily at 06:00 CST</option>
                  <option value="weekly">Weekly — Monday 07:00 CST</option>
                  <option value="monthly">Monthly — 1st of Month</option>
                  <option value="post_cycle">After Every Cycle</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-zinc-800">
                <button className="btn-outline text-[13px]" onClick={() => setShowScheduleModal(false)}>Cancel</button>
                <button className="btn-green text-[13px]" onClick={scheduleDelivery} data-testid="btn-confirm-schedule">Confirm Schedule</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
