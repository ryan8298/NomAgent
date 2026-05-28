import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";
import type { Cycle } from "@/lib/types";

const MOCK_HISTORY: Array<Cycle & {
  totalNoms: number; submitted: number; confirmed: number; reNoms: number;
  aiConfidence: number; variance: number; status: "completed" | "live" | "pending";
  postReview: string; duration: number; settledMdq: number;
}> = [
  { id: "C-2024-090", name: "Timely 4/28", gasDay: "2024-04-28", type: "timely", deadline: "05:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 10, reNoms: 2, aiConfidence: 91, variance: 1.4, postReview: "All counterparties confirmed within cycle window. Pioneer minor variance resolved via AI re-nom at +8.2% Waha. Devon confirmed at adjusted capacity.", duration: 47, settledMdq: 2840 },
  { id: "C-2024-091", name: "Evening 4/28", gasDay: "2024-04-28", type: "evening", deadline: "14:30", status: "completed", totalNoms: 11, submitted: 11, confirmed: 11, reNoms: 1, aiConfidence: 96, variance: 0.7, postReview: "Clean cycle. All noms confirmed. Single re-nom for EOG due to Midland spot move resolved autonomously. No manual overrides required.", duration: 38, settledMdq: 2910 },
  { id: "C-2024-092", name: "ID1 4/28", gasDay: "2024-04-28", type: "id1", deadline: "19:00", status: "live", totalNoms: 11, submitted: 9, confirmed: 6, reNoms: 3, aiConfidence: 87, variance: 2.1, postReview: "LIVE — cycle not yet complete.", duration: 0, settledMdq: 0 },
  { id: "C-2024-093", name: "Timely 4/27", gasDay: "2024-04-27", type: "timely", deadline: "05:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 11, reNoms: 0, aiConfidence: 98, variance: 0.3, postReview: "Perfect cycle. Zero re-nominations required. All MDQ confirmed on first submission. Auto-confirm rate 100%.", duration: 42, settledMdq: 2960 },
  { id: "C-2024-094", name: "Evening 4/27", gasDay: "2024-04-27", type: "evening", deadline: "14:30", status: "completed", totalNoms: 11, submitted: 10, confirmed: 10, reNoms: 1, aiConfidence: 93, variance: 1.1, postReview: "Matador reduced Permian Basin volumes mid-cycle. AI re-nom filed and confirmed within 18 min. Minor MDQ imbalance offset against April true-up.", duration: 41, settledMdq: 2875 },
  { id: "C-2024-095", name: "ID1 4/27", gasDay: "2024-04-27", type: "id1", deadline: "19:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 10, reNoms: 2, aiConfidence: 89, variance: 1.8, postReview: "Volatile intraday session. Two re-noms filed — Apache Midland congestion and Coterra Delaware volume uplift. Both resolved. One confirmation pending close of business.", duration: 55, settledMdq: 2820 },
  { id: "C-2024-096", name: "Timely 4/26", gasDay: "2024-04-26", type: "timely", deadline: "05:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 11, reNoms: 0, aiConfidence: 99, variance: 0.1, postReview: "Lowest variance month-to-date. System AI correctly predicted all shipper volumes within 0.1% MDQ.", duration: 39, settledMdq: 2995 },
  { id: "C-2024-097", name: "Evening 4/26", gasDay: "2024-04-26", type: "evening", deadline: "14:30", status: "completed", totalNoms: 11, submitted: 10, confirmed: 9, reNoms: 3, aiConfidence: 82, variance: 3.2, postReview: "Difficult session. Waha congestion event triggered cascading re-noms across Pioneer, Devon, EOG. All resolved by 16:45. Imbalance charges estimated $14,200.", duration: 68, settledMdq: 2710 },
  { id: "C-2024-098", name: "Timely 4/25", gasDay: "2024-04-25", type: "timely", deadline: "05:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 10, reNoms: 1, aiConfidence: 94, variance: 0.9, postReview: "Smooth timely cycle. Single re-nom for Vital Energy reflecting updated wellhead pressure data. Confirmed within window.", duration: 44, settledMdq: 2900 },
  { id: "C-2024-099", name: "Evening 4/25", gasDay: "2024-04-25", type: "evening", deadline: "14:30", status: "completed", totalNoms: 11, submitted: 11, confirmed: 11, reNoms: 0, aiConfidence: 97, variance: 0.4, postReview: "Excellent evening cycle. Perfect confirmation rate.", duration: 36, settledMdq: 2945 },
  { id: "C-2024-100", name: "Timely 4/24", gasDay: "2024-04-24", type: "timely", deadline: "05:00", status: "completed", totalNoms: 11, submitted: 11, confirmed: 9, reNoms: 4, aiConfidence: 78, variance: 4.1, postReview: "Difficult session. Force majeure at Waha Hub reduced throughput capacity 12%. Four emergency re-noms filed. All resolved via AI-assisted rerouting through Permian Basin Mainline.", duration: 82, settledMdq: 2640 },
];

const SHIPPER_FINAL_NOMS: Record<string, Array<{ shipper: string; mdq: number; submitted: number; confirmed: number; variance: number; status: string; reNom?: string }>> = {
  "C-2024-090": [
    { shipper: "Pioneer Natural Resources", mdq: 380, submitted: 380, confirmed: 345, variance: 8.2, status: "re-nominated", reNom: "AI re-nom +8.2% Waha basis adj." },
    { shipper: "Devon Energy", mdq: 290, submitted: 290, confirmed: 261, variance: 8.8, status: "re-nominated", reNom: "Spot price correction" },
    { shipper: "EOG Resources", mdq: 245, submitted: 245, confirmed: 245, variance: 0, status: "confirmed" },
    { shipper: "Apache Corporation", mdq: 310, submitted: 310, confirmed: 310, variance: 0, status: "confirmed" },
    { shipper: "Diamondback Energy", mdq: 180, submitted: 180, confirmed: 180, variance: 0, status: "confirmed" },
    { shipper: "Coterra Energy", mdq: 220, submitted: 220, confirmed: 220, variance: 0, status: "confirmed" },
    { shipper: "Matador Resources", mdq: 95, submitted: 95, confirmed: 95, variance: 0, status: "confirmed" },
    { shipper: "Permian Resources", mdq: 160, submitted: 160, confirmed: 160, variance: 0, status: "confirmed" },
    { shipper: "Vital Energy", mdq: 130, submitted: 130, confirmed: 130, variance: 0, status: "confirmed" },
    { shipper: "ConocoPhillips", mdq: 475, submitted: 475, confirmed: 475, variance: 0, status: "confirmed" },
    { shipper: "Occidental Petroleum", mdq: 355, submitted: 355, confirmed: 355, variance: 0, status: "confirmed" },
  ],
};

type FilterType = "all" | "completed" | "live";
type CycleTypeFilter = "all" | "timely" | "evening" | "id1" | "id2";

export default function CycleHistory() {
  const { addToast } = useApp();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterType>("all");
  const [typeFilter, setTypeFilter] = useState<CycleTypeFilter>("all");
  const [selectedCycle, setSelectedCycle] = useState<typeof MOCK_HISTORY[0] | null>(null);
  const [replayMode, setReplayMode] = useState(false);
  const [replayStep, setReplayStep] = useState(0);

  const filtered = useMemo(() => {
    return MOCK_HISTORY.filter(c => {
      const matchSearch = search === "" || c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()) || c.gasDay.includes(search);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      const matchType = typeFilter === "all" || c.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [search, statusFilter, typeFilter]);

  const openCycle = (c: typeof MOCK_HISTORY[0]) => {
    setSelectedCycle(c);
    setReplayMode(false);
    setReplayStep(0);
  };

  const startReplay = () => {
    setReplayMode(true);
    setReplayStep(0);
    addToast("info", "Cycle Replay Started", `Replaying ${selectedCycle?.name} — step 1 of 4`);
  };

  const advanceReplay = () => {
    const next = replayStep + 1;
    setReplayStep(next);
    if (next >= 4) {
      addToast("success", "Replay Complete", "Post-cycle review loaded");
      setReplayMode(false);
    } else {
      addToast("info", `Replay Step ${next + 1} / 4`, REPLAY_STEPS[next]);
    }
  };

  const REPLAY_STEPS = [
    "Initial nominations filed by all shippers",
    "AI variance detection pass — flagging outliers",
    "Re-nominations submitted for flagged entries",
    "Final confirmations received — cycle closed",
  ];

  const finalNoms = selectedCycle ? (SHIPPER_FINAL_NOMS[selectedCycle.id] || SHIPPER_FINAL_NOMS["C-2024-090"].map(n => ({ ...n, variance: 0, status: "confirmed", reNom: undefined }))) : [];

  const statusTag = (s: string) => {
    if (s === "completed") return <span className="tag-green">COMPLETED</span>;
    if (s === "live") return <span className="tag-amber animate-pulse">LIVE</span>;
    return <span className="tag-grey">PENDING</span>;
  };

  const cycleTypeLabel = (t: string) => {
    const m: Record<string, string> = { timely: "TIMELY", evening: "EVENING", id1: "ID1", id2: "ID2" };
    return m[t] || t.toUpperCase();
  };

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Cycle History</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">90-day cycle archive — click any row to replay</div>
        </div>
        <div className="flex items-center gap-3">
          <input
            className="input-dark w-56 text-[13px]"
            placeholder="Search cycles, dates…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-cycle-search"
          />
          <select className="select-dark text-[13px]" value={statusFilter} onChange={e => setStatusFilter(e.target.value as FilterType)} data-testid="select-status-filter">
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="live">Live</option>
          </select>
          <select className="select-dark text-[13px]" value={typeFilter} onChange={e => setTypeFilter(e.target.value as CycleTypeFilter)} data-testid="select-type-filter">
            <option value="all">All Types</option>
            <option value="timely">Timely</option>
            <option value="evening">Evening</option>
            <option value="id1">ID1</option>
            <option value="id2">ID2</option>
          </select>
          <button className="btn-outline text-[13px]" onClick={() => addToast("success", "Exported", "Cycle history exported to Excel")} data-testid="btn-export">
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-5 gap-px border-b border-zinc-800 bg-zinc-800">
        {[
          { label: "CYCLES (90d)", value: String(MOCK_HISTORY.length) },
          { label: "AVG AI CONFIDENCE", value: `${Math.round(MOCK_HISTORY.reduce((a, c) => a + c.aiConfidence, 0) / MOCK_HISTORY.length)}%` },
          { label: "TOTAL RE-NOMS", value: String(MOCK_HISTORY.reduce((a, c) => a + c.reNoms, 0)) },
          { label: "AVG VARIANCE", value: `${(MOCK_HISTORY.filter(c => c.status === "completed").reduce((a, c) => a + c.variance, 0) / MOCK_HISTORY.filter(c => c.status === "completed").length).toFixed(1)}%` },
          { label: "AUTO-RESOLVED", value: "94%" },
        ].map(s => (
          <div key={s.label} className="px-6 py-4" style={{ background: '#0A0E1A' }}>
            <div className="text-zinc-500 text-[11px] font-medium tracking-widest uppercase">{s.label}</div>
            <div className="mono text-[22px] font-bold text-[#00FF87] mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Timeline Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-cycle-history">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              {["Cycle ID", "Name", "Gas Day", "Type", "Status", "Noms", "Confirmed", "Re-Noms", "AI Confidence", "Variance", "Duration", "Action"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr
                key={c.id}
                className="table-row-hover border-b border-zinc-900 cursor-pointer"
                onClick={() => openCycle(c)}
                data-testid={`row-cycle-${c.id}`}
              >
                <td className="px-4 py-3 mono text-[#00FF87] font-semibold">{c.id}</td>
                <td className="px-4 py-3 text-white font-medium">{c.name}</td>
                <td className="px-4 py-3 mono text-zinc-300">{c.gasDay}</td>
                <td className="px-4 py-3">
                  <span className="tag-blue mono">{cycleTypeLabel(c.type)}</span>
                </td>
                <td className="px-4 py-3">{statusTag(c.status)}</td>
                <td className="px-4 py-3 mono text-zinc-300">{c.totalNoms}</td>
                <td className="px-4 py-3 mono text-zinc-300">{c.confirmed}/{c.submitted}</td>
                <td className="px-4 py-3 mono">
                  <span className={c.reNoms > 0 ? "text-[#FFB300]" : "text-zinc-500"}>{c.reNoms}</span>
                </td>
                <td className="px-4 py-3 mono">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${c.aiConfidence}%`, background: c.aiConfidence >= 90 ? "#00FF87" : c.aiConfidence >= 80 ? "#FFB300" : "#FF3D3D" }} />
                    </div>
                    <span className="text-zinc-300">{c.aiConfidence}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 mono">
                  <span className={c.variance > 2 ? "text-[#FF3D3D]" : c.variance > 1 ? "text-[#FFB300]" : "text-zinc-400"}>{c.variance > 0 ? `±${c.variance}%` : "—"}</span>
                </td>
                <td className="px-4 py-3 mono text-zinc-400">{c.duration > 0 ? `${c.duration}m` : "—"}</td>
                <td className="px-4 py-3">
                  <button
                    className="text-[#00FF87] hover:text-white transition-colors text-[12px] font-medium"
                    onClick={e => { e.stopPropagation(); openCycle(c); }}
                    data-testid={`btn-replay-${c.id}`}
                  >
                    Replay →
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={12} className="px-4 py-12 text-center text-zinc-600 text-[13px]">No cycles match your filters</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Cycle Detail Drawer */}
      <Drawer
        open={!!selectedCycle}
        onClose={() => setSelectedCycle(null)}
        title={selectedCycle?.name || ""}
        subtitle={`${selectedCycle?.id} — Gas Day ${selectedCycle?.gasDay}`}
        width={820}
      >
        {selectedCycle && (
          <div className="space-y-6">
            {/* Cycle Stats Row */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Status", value: selectedCycle.status.toUpperCase() },
                { label: "AI Confidence", value: `${selectedCycle.aiConfidence}%` },
                { label: "Re-Noms Filed", value: String(selectedCycle.reNoms) },
                { label: "MDQ Settled", value: selectedCycle.settledMdq > 0 ? `${selectedCycle.settledMdq.toLocaleString()} MMBtu` : "In Progress" },
              ].map(s => (
                <div key={s.label} className="card-dark p-4 text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
                  <div className="mono text-[18px] font-bold text-[#00FF87] mt-1">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Replay Controls */}
            <div className="card-dark p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white font-medium text-[13px]">Cycle Replay</span>
                {!replayMode ? (
                  <button className="btn-green text-[12px]" onClick={startReplay} data-testid="btn-start-replay">
                    ▶ Start Replay
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button className="btn-outline text-[12px]" onClick={advanceReplay} data-testid="btn-next-step">
                      Next Step →
                    </button>
                    <button className="btn-danger text-[12px]" onClick={() => { setReplayMode(false); setReplayStep(0); }} data-testid="btn-stop-replay">
                      Stop
                    </button>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {REPLAY_STEPS.map((step, i) => (
                  <div key={i} className={`flex-1 rounded p-2 border text-[11px] transition-all ${
                    i < replayStep ? "border-[#00FF87] bg-[#00FF87]/10 text-[#00FF87]" :
                    i === replayStep && replayMode ? "border-[#FFB300] bg-[#FFB300]/10 text-[#FFB300] animate-pulse" :
                    "border-zinc-800 text-zinc-600"
                  }`}>
                    <div className="font-semibold mb-0.5">Step {i + 1}</div>
                    <div className="leading-tight">{step}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Final Nominations Grid */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Final Nominations Grid</div>
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="border-b border-zinc-800">
                    {["Shipper", "MDQ (MMBtu)", "Submitted", "Confirmed", "Variance", "Status", "Re-Nom Note"].map(h => (
                      <th key={h} className="text-left px-3 py-2 text-zinc-600 font-medium text-[11px] uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {finalNoms.map((n, i) => (
                    <tr key={i} className="border-b border-zinc-900 hover:bg-zinc-900/50">
                      <td className="px-3 py-2 text-white text-[13px]">{n.shipper}</td>
                      <td className="px-3 py-2 mono text-zinc-300">{n.mdq.toLocaleString()}</td>
                      <td className="px-3 py-2 mono text-zinc-300">{n.submitted.toLocaleString()}</td>
                      <td className="px-3 py-2 mono text-zinc-300">{n.confirmed.toLocaleString()}</td>
                      <td className="px-3 py-2 mono">
                        <span className={n.variance > 0 ? "text-[#FFB300]" : "text-zinc-500"}>
                          {n.variance > 0 ? `+${n.variance}%` : "—"}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={n.status === "confirmed" ? "tag-green" : "tag-amber"}>{n.status.toUpperCase()}</span>
                      </td>
                      <td className="px-3 py-2 text-[#B0B7C3] italic">{n.reNom || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Post-Cycle Review */}
            <div className="card-dark p-4 border border-zinc-700">
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Post-Cycle Review</div>
              <p className="text-[13px] text-[#B0B7C3] leading-relaxed">{selectedCycle.postReview}</p>
              <div className="mt-3 flex gap-2">
                <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Report Exported", `Post-cycle review for ${selectedCycle.id} exported`)} data-testid="btn-export-review">
                  Export PDF
                </button>
                <button className="btn-outline text-[12px]" onClick={() => addToast("info", "Scheduled", "Post-cycle report will be emailed at 06:00 tomorrow")} data-testid="btn-schedule-review">
                  Schedule Email
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
