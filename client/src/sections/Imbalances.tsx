import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, ReferenceLine } from "recharts";

const SHIPPERS = ["Pioneer Natural Resources", "Devon Energy", "EOG Resources", "Apache Corporation", "Diamondback Energy", "Coterra Energy", "Matador Resources", "Permian Resources", "Vital Energy", "ConocoPhillips", "Occidental Petroleum"];

const HOURLY_DATA = Array.from({ length: 24 }, (_, h) => ({
  hour: `${String(h).padStart(2, "0")}:00`,
  scheduled: 300 + Math.round(Math.sin(h / 3) * 40 + Math.random() * 20),
  actual: 300 + Math.round(Math.sin(h / 3) * 38 + (Math.random() - 0.5) * 35),
})).map(d => ({ ...d, imbalance: d.actual - d.scheduled }));

function genDailyImbalances(shipper: string) {
  const days = [];
  for (let d = 1; d <= 28; d++) {
    const scheduled = Math.round(200 + Math.random() * 280);
    const actual = Math.round(scheduled * (0.92 + Math.random() * 0.16));
    const imbalance = actual - scheduled;
    days.push({
      date: `2024-04-${String(d).padStart(2, "0")}`,
      shipper,
      scheduled,
      actual,
      imbalance,
      cumulative: 0,
      status: Math.abs(imbalance) < 10 ? "balanced" as const : imbalance > 20 ? "over" as const : imbalance < -20 ? "under" as const : "minor" as const,
      trueUpNom: Math.abs(imbalance) > 15 ? `TU-${String(d).padStart(3, "0")}` : null,
    });
  }
  // compute cumulative
  let cum = 0;
  for (const day of days) { cum += day.imbalance; day.cumulative = cum; }
  return days;
}

const ALL_IMBALANCES = SHIPPERS.flatMap(s => genDailyImbalances(s));

type ViewMode = "daily" | "monthly";

export default function Imbalances() {
  const { addToast, addAuditEntry } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>("daily");
  const [shipperFilter, setShipperFilter] = useState("all");
  const [selectedCell, setSelectedCell] = useState<{ shipper: string; date: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const displayShippers = shipperFilter === "all" ? SHIPPERS : [shipperFilter];

  const getRow = (shipper: string) => ALL_IMBALANCES.filter(r => r.shipper === shipper);

  const openCell = (shipper: string, date: string) => setSelectedCell({ shipper, date });
  const cellData = selectedCell ? ALL_IMBALANCES.find(r => r.shipper === selectedCell.shipper && r.date === selectedCell.date) : null;

  const proposeTrueUp = () => {
    if (!cellData) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      addToast("success", "True-Up Nomination Proposed", `AI generated true-up nomination for ${cellData.shipper} on ${cellData.date}`);
      addAuditEntry("PROPOSE_TRUEUP", "Imbalance", `${cellData.shipper}:${cellData.date}`, `True-up nomination proposed: ${Math.abs(cellData.imbalance)} MMBtu`);
    }, 1400);
  };

  const imbalanceColor = (v: number) => {
    if (Math.abs(v) < 10) return "#00FF87";
    if (Math.abs(v) < 20) return "#FFB300";
    return "#FF3D3D";
  };

  const monthlySummary = SHIPPERS.map(s => {
    const rows = getRow(s);
    const totalScheduled = rows.reduce((a, r) => a + r.scheduled, 0);
    const totalActual = rows.reduce((a, r) => a + r.actual, 0);
    const netImbalance = totalActual - totalScheduled;
    const overDays = rows.filter(r => r.imbalance > 20).length;
    const underDays = rows.filter(r => r.imbalance < -20).length;
    return { shipper: s, totalScheduled, totalActual, netImbalance, overDays, underDays, cumulative: rows[rows.length - 1]?.cumulative || 0 };
  });

  const DAYS = Array.from({ length: 28 }, (_, i) => String(i + 1).padStart(2, "0"));

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Imbalances</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">Scheduled vs actual flow · click any cell for hourly detail</div>
        </div>
        <div className="flex items-center gap-3">
          <select className="select-dark text-[12px]" value={shipperFilter} onChange={e => setShipperFilter(e.target.value)} data-testid="select-imb-shipper">
            <option value="all">All Shippers</option>
            {SHIPPERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="flex border border-zinc-700 rounded overflow-hidden">
            {(["daily", "monthly"] as ViewMode[]).map(v => (
              <button key={v} onClick={() => setViewMode(v)} className={`px-4 py-1.5 text-[12px] font-medium uppercase transition-colors ${viewMode === v ? "bg-[#00FF87] text-black" : "text-zinc-400 hover:text-white"}`} data-testid={`btn-view-${v}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Daily View — Heatmap Grid */}
      {viewMode === "daily" && (
        <div className="flex-1 overflow-auto p-4">
          <div className="min-w-max">
            {/* Day headers */}
            <div className="flex mb-1 sticky top-0 z-10 pb-1" style={{ background: '#0A0E1A' }}>
              <div className="w-48 shrink-0" />
              {DAYS.map(d => (
                <div key={d} className="w-9 text-center text-zinc-600 text-[10px] mono">{d}</div>
              ))}
            </div>
            {displayShippers.map(shipper => {
              const row = getRow(shipper);
              return (
                <div key={shipper} className="flex items-center mb-1 group">
                  <div className="w-48 shrink-0 text-white text-[13px] font-medium pr-3 truncate group-hover:text-[#00FF87] transition-colors">{shipper.split(" ").slice(0, 2).join(" ")}</div>
                  {DAYS.map(d => {
                    const date = `2024-04-${d}`;
                    const cell = row.find(r => r.date === date);
                    const v = cell?.imbalance || 0;
                    const bg = Math.abs(v) < 5 ? "#1A2A1F" : Math.abs(v) < 15 ? "#2A2415" : "#2A1515";
                    const text = "#FFFFFF";
                    return (
                      <div
                        key={d}
                        className="w-9 h-7 flex items-center justify-center rounded cursor-pointer hover:ring-1 hover:ring-white/30 transition-all text-[10px] mono font-bold"
                        style={{ background: bg, color: text }}
                        onClick={() => openCell(shipper, date)}
                        title={`${shipper} · ${date} · ${v > 0 ? "+" : ""}${v} MMBtu`}
                        data-testid={`cell-imb-${shipper.replace(/\s/g, "")}-${d}`}
                      >
                        {v > 0 ? `+${v}` : v}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            <div className="flex items-center mt-4 gap-4">
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded" style={{ background: "#1A2A1F" }} /><span className="text-zinc-500 text-[11px]">Balanced (&lt;5)</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded" style={{ background: "#2A2415" }} /><span className="text-zinc-500 text-[11px]">Minor (&lt;15)</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded" style={{ background: "#2A1515" }} /><span className="text-zinc-500 text-[11px]">Material (&gt;15)</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly View — Summary Table */}
      {viewMode === "monthly" && (
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-[13px]">
            <thead className="sticky top-0 bg-zinc-950 z-10">
              <tr className="border-b border-zinc-800">
                {["Shipper", "Total Scheduled", "Total Actual", "Net Imbalance", "Over-Delivery Days", "Under-Delivery Days", "Cumulative"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthlySummary.filter(s => shipperFilter === "all" || s.shipper === shipperFilter).map(s => (
                <tr key={s.shipper} className="table-row-hover border-b border-zinc-900 cursor-pointer" onClick={() => openCell(s.shipper, "2024-04-28")}>
                  <td className="px-4 py-3 text-white font-medium text-[14px]">{s.shipper}</td>
                  <td className="px-4 py-3 mono text-zinc-300">{s.totalScheduled.toLocaleString()}</td>
                  <td className="px-4 py-3 mono text-zinc-300">{s.totalActual.toLocaleString()}</td>
                  <td className="px-4 py-3 mono font-bold" style={{ color: imbalanceColor(s.netImbalance) }}>{s.netImbalance > 0 ? "+" : ""}{s.netImbalance}</td>
                  <td className="px-4 py-3 mono text-[#FFB300]">{s.overDays}</td>
                  <td className="px-4 py-3 mono text-[#FF3D3D]">{s.underDays}</td>
                  <td className="px-4 py-3 mono font-bold" style={{ color: imbalanceColor(s.cumulative) }}>{s.cumulative > 0 ? "+" : ""}{s.cumulative}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cell Detail Drawer */}
      <Drawer open={!!selectedCell} onClose={() => setSelectedCell(null)} title={`Imbalance Detail`} subtitle={`${selectedCell?.shipper} · ${selectedCell?.date}`} width={820}>
        {cellData && (
          <div className="space-y-5">
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Scheduled", value: `${cellData.scheduled.toLocaleString()} MMBtu` },
                { label: "Actual", value: `${cellData.actual.toLocaleString()} MMBtu` },
                { label: "Imbalance", value: `${cellData.imbalance > 0 ? "+" : ""}${cellData.imbalance} MMBtu` },
                { label: "Status", value: cellData.status.toUpperCase() },
              ].map(s => (
                <div key={s.label} className="card-dark p-3 text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
                  <div className="mono text-[16px] font-bold mt-1" style={{ color: s.label === "Imbalance" ? imbalanceColor(cellData.imbalance) : "#00FF87" }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Hourly Chart */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Hourly Flow — {selectedCell?.date}</div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={HOURLY_DATA} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                    <XAxis dataKey="hour" tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
                    <YAxis tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
                    <ReferenceLine y={cellData.scheduled} stroke="#3f3f46" strokeDasharray="4 2" />
                    <Line type="monotone" dataKey="scheduled" stroke="#3f3f46" strokeWidth={1.5} dot={false} name="Scheduled" />
                    <Line type="monotone" dataKey="actual" stroke="#00FF87" strokeWidth={2} dot={false} name="Actual" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Imbalance Bar */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Hourly Imbalance (MMBtu)</div>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={HOURLY_DATA} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                    <XAxis dataKey="hour" tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
                    <YAxis tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }} itemStyle={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }} />
                    <ReferenceLine y={0} stroke="#3f3f46" />
                    <Bar dataKey="imbalance" name="Imbalance" fill="#FFB300" radius={[1, 1, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* True-Up */}
            <div className="card-dark p-4 border border-zinc-700">
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">True-Up Nomination</div>
              {cellData.trueUpNom ? (
                <div className="flex items-center justify-between">
                  <span className="mono text-[#00FF87]">{cellData.trueUpNom} — {Math.abs(cellData.imbalance)} MMBtu true-up filed</span>
                  <span className="tag-green">FILED</span>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 text-[13px]">No true-up nomination on file for this day</span>
                  <button className="btn-green text-[12px]" onClick={proposeTrueUp} disabled={loading} data-testid="btn-propose-trueup">
                    {loading ? "Generating…" : "Propose True-Up Nom"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
