import { useState } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

interface Node {
  id: string; name: string; type: "receipt" | "delivery" | "compressor" | "hub" | "interconnect";
  x: number; y: number; utilization: number; capacityMmBtu: number; flowMmBtu: number;
  status: "normal" | "constrained" | "offline" | "maintenance";
  pressure: number; temp: number; counterparties: string[];
  maintenance: Array<{ date: string; desc: string; duration: string }>;
  capacityHistory: Array<{ month: string; cap: number; flow: number }>;
}

const NODES: Node[] = [
  { id: "n1", name: "Waha Hub", type: "hub", x: 310, y: 220, utilization: 87, capacityMmBtu: 3200, flowMmBtu: 2784, status: "normal", pressure: 820, temp: 68, counterparties: ["El Paso Natural Gas", "Kinder Morgan", "Trans-Western Pipeline"], maintenance: [{ date: "2024-05-12", desc: "Annual meter calibration", duration: "4hr" }], capacityHistory: [{ month: "Jan", cap: 3200, flow: 2650 }, { month: "Feb", cap: 3200, flow: 2710 }, { month: "Mar", cap: 3200, flow: 2780 }, { month: "Apr", cap: 3200, flow: 2784 }] },
  { id: "n2", name: "Kinder Waha", type: "delivery", x: 480, y: 180, utilization: 74, capacityMmBtu: 1800, flowMmBtu: 1332, status: "normal", pressure: 780, temp: 65, counterparties: ["Kinder Morgan Texas Pipeline"], maintenance: [], capacityHistory: [{ month: "Jan", cap: 1800, flow: 1250 }, { month: "Feb", cap: 1800, flow: 1290 }, { month: "Mar", cap: 1800, flow: 1310 }, { month: "Apr", cap: 1800, flow: 1332 }] },
  { id: "n3", name: "Permian Basin Mainline", type: "interconnect", x: 160, y: 280, utilization: 92, capacityMmBtu: 2400, flowMmBtu: 2208, status: "constrained", pressure: 640, temp: 72, counterparties: ["ONEOK", "Enable Midstream"], maintenance: [{ date: "2024-04-30", desc: "Pig run scheduled", duration: "6hr" }], capacityHistory: [{ month: "Jan", cap: 2400, flow: 1900 }, { month: "Feb", cap: 2400, flow: 2050 }, { month: "Mar", cap: 2400, flow: 2180 }, { month: "Apr", cap: 2400, flow: 2208 }] },
  { id: "n4", name: "CS-12 Compressor", type: "compressor", x: 260, y: 340, utilization: 78, capacityMmBtu: 1200, flowMmBtu: 936, status: "normal", pressure: 720, temp: 85, counterparties: [], maintenance: [{ date: "2024-06-15", desc: "Scheduled overhaul Unit B", duration: "72hr" }], capacityHistory: [{ month: "Jan", cap: 1200, flow: 880 }, { month: "Feb", cap: 1200, flow: 900 }, { month: "Mar", cap: 1200, flow: 920 }, { month: "Apr", cap: 1200, flow: 936 }] },
  { id: "n5", name: "Delaware Basin Receipt", type: "receipt", x: 90, y: 180, utilization: 65, capacityMmBtu: 900, flowMmBtu: 585, status: "normal", pressure: 580, temp: 70, counterparties: ["Coterra Energy", "Matador Resources"], maintenance: [], capacityHistory: [{ month: "Jan", cap: 900, flow: 520 }, { month: "Feb", cap: 900, flow: 545 }, { month: "Mar", cap: 900, flow: 565 }, { month: "Apr", cap: 900, flow: 585 }] },
  { id: "n6", name: "Midland Basin Receipt", type: "receipt", x: 200, y: 120, utilization: 88, capacityMmBtu: 1600, flowMmBtu: 1408, status: "normal", pressure: 710, temp: 69, counterparties: ["Pioneer Natural Resources", "Devon Energy", "EOG Resources"], maintenance: [], capacityHistory: [{ month: "Jan", cap: 1600, flow: 1280 }, { month: "Feb", cap: 1600, flow: 1320 }, { month: "Mar", cap: 1600, flow: 1365 }, { month: "Apr", cap: 1600, flow: 1408 }] },
  { id: "n7", name: "CS-14 Compressor", type: "compressor", x: 120, y: 340, utilization: 0, capacityMmBtu: 800, flowMmBtu: 0, status: "offline", pressure: 0, temp: 0, counterparties: [], maintenance: [{ date: "2024-04-28", desc: "Emergency repair — Unit A bearing failure", duration: "TBD" }], capacityHistory: [{ month: "Jan", cap: 800, flow: 640 }, { month: "Feb", cap: 800, flow: 650 }, { month: "Mar", cap: 800, flow: 660 }, { month: "Apr", cap: 800, flow: 0 }] },
  { id: "n8", name: "Gulf Coast Delivery", type: "delivery", x: 500, y: 330, utilization: 81, capacityMmBtu: 1400, flowMmBtu: 1134, status: "normal", pressure: 760, temp: 74, counterparties: ["Texas Eastern", "Transco"], maintenance: [], capacityHistory: [{ month: "Jan", cap: 1400, flow: 1050 }, { month: "Feb", cap: 1400, flow: 1080 }, { month: "Mar", cap: 1400, flow: 1110 }, { month: "Apr", cap: 1400, flow: 1134 }] },
];

const PIPES = [
  { from: "n6", to: "n1" }, { from: "n5", to: "n3" }, { from: "n3", to: "n4" },
  { from: "n4", to: "n1" }, { from: "n7", to: "n3" }, { from: "n1", to: "n2" },
  { from: "n1", to: "n8" }, { from: "n4", to: "n8" },
];

const statusColor: Record<Node["status"], string> = {
  normal: "#00FF87", constrained: "#FFB300", offline: "#FF3D3D", maintenance: "#60a5fa",
};

const typeIcon: Record<Node["type"], string> = {
  receipt: "◆", delivery: "▲", compressor: "⊕", hub: "●", interconnect: "⬟",
};

export default function Interconnects() {
  const { addToast, addAuditEntry } = useApp();
  const [selected, setSelected] = useState<Node | null>(null);

  const getNode = (id: string) => NODES.find(n => n.id === id)!;

  const SVG_W = 620, SVG_H = 440;

  const reportOutage = (node: Node) => {
    addToast("warn", "Outage Reported", `${node.name} outage reported — maintenance ticket created`);
    addAuditEntry("REPORT_OUTAGE", "Interconnect", node.id, `Outage reported for ${node.name}`);
  };

  const scheduleMaintenanceAlert = (node: Node) => {
    addToast("info", "Maintenance Scheduled", `Maintenance window for ${node.name} added to calendar`);
    addAuditEntry("SCHEDULE_MAINTENANCE", "Interconnect", node.id, `Maintenance scheduled for ${node.name}`);
  };

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Interconnects</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">SVG pipeline map — click any node for capacity detail</div>
        </div>
        <div className="flex items-center gap-4 text-[12px]">
          {Object.entries(statusColor).map(([s, c]) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
              <span className="text-zinc-400 capitalize">{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* SVG Map */}
        <div className="flex-1 flex items-center justify-center p-6">
          <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-full max-w-2xl" style={{ background: "#0a0a0a", borderRadius: 12, border: "1px solid #1f1f1f" }}>
            {/* Grid */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1a1a1a" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Pipes */}
            {PIPES.map((pipe, i) => {
              const a = getNode(pipe.from);
              const b = getNode(pipe.to);
              const isConstrained = a.status === "constrained" || b.status === "constrained" || a.status === "offline" || b.status === "offline";
              return (
                <line key={i}
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={isConstrained ? (a.status === "offline" || b.status === "offline" ? "#FF3D3D44" : "#FFB30044") : "#00FF8722"}
                  strokeWidth={isConstrained ? 2 : 2.5}
                  strokeDasharray={isConstrained ? "6 3" : "none"}
                />
              );
            })}

            {/* Nodes */}
            {NODES.map(node => {
              const color = statusColor[node.status];
              const pct = node.utilization / 100;
              const r = node.type === "hub" ? 22 : 16;
              return (
                <g key={node.id} style={{ cursor: "pointer" }} onClick={() => setSelected(node)} data-testid={`node-${node.id}`}>
                  {/* Glow */}
                  <circle cx={node.x} cy={node.y} r={r + 8} fill={color} fillOpacity={0.06} />
                  {/* Ring */}
                  <circle cx={node.x} cy={node.y} r={r} fill="#0d0d0d" stroke={color} strokeWidth={node.status === "offline" ? 1 : 2} />
                  {/* Utilization arc */}
                  {node.status !== "offline" && (
                    <circle
                      cx={node.x} cy={node.y} r={r - 4}
                      fill="none"
                      stroke={color}
                      strokeWidth={4}
                      strokeDasharray={`${pct * 2 * Math.PI * (r - 4)} ${2 * Math.PI * (r - 4)}`}
                      strokeDashoffset={0.25 * 2 * Math.PI * (r - 4)}
                      strokeLinecap="round"
                      fillOpacity={0.7}
                    />
                  )}
                  {/* Icon */}
                  <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize={node.type === "hub" ? 13 : 11} fill={color} fontFamily="monospace">{typeIcon[node.type]}</text>
                  {/* Label */}
                  <text x={node.x} y={node.y + r + 12} textAnchor="middle" fontSize={9} fill="#a1a1aa" fontFamily="Inter, sans-serif">{node.name.split(" ").slice(0, 2).join(" ")}</text>
                  {/* Utilization */}
                  <text x={node.x} y={node.y + r + 21} textAnchor="middle" fontSize={8} fill={color} fontFamily="JetBrains Mono, monospace">{node.status === "offline" ? "OFFLINE" : `${node.utilization}%`}</text>
                  {/* Pulse for constrained */}
                  {node.status === "constrained" && (
                    <circle cx={node.x} cy={node.y} r={r + 10} fill="none" stroke="#FFB300" strokeWidth={1} strokeOpacity={0.4}>
                      <animate attributeName="r" from={r + 8} to={r + 18} dur="2s" repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" from="0.4" to="0" dur="2s" repeatCount="indefinite" />
                    </circle>
                  )}
                  {node.status === "offline" && (
                    <text x={node.x + r - 4} y={node.y - r + 4} textAnchor="middle" fontSize={10} fill="#FF3D3D">✕</text>
                  )}
                </g>
              );
            })}

            {/* Labels: flow annotations */}
            {PIPES.slice(0, 4).map((pipe, i) => {
              const a = getNode(pipe.from);
              const b = getNode(pipe.to);
              const mx = (a.x + b.x) / 2 + (i % 2 === 0 ? 10 : -10);
              const my = (a.y + b.y) / 2 - 8;
              const flow = Math.round((a.flowMmBtu + b.flowMmBtu) / 2);
              return (
                <text key={i} x={mx} y={my} textAnchor="middle" fontSize={8} fill="#3f3f46" fontFamily="JetBrains Mono, monospace">{flow}</text>
              );
            })}
          </svg>
        </div>

        {/* Side Panel — System Summary */}
        <div className="w-64 border-l border-zinc-800 p-4 space-y-3 overflow-y-auto">
          <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">System Status</div>
          {NODES.map(node => (
            <div key={node.id} className="flex items-center justify-between cursor-pointer hover:bg-zinc-900/50 rounded px-2 py-1.5 transition-colors" onClick={() => setSelected(node)} data-testid={`list-node-${node.id}`}>
              <div>
                <div className="text-white text-[12px] font-medium">{node.name.split(" ").slice(0, 3).join(" ")}</div>
                <div className="text-zinc-500 text-[10px] capitalize">{node.type}</div>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <div className="mono text-[11px] font-bold" style={{ color: statusColor[node.status] }}>
                  {node.status === "offline" ? "OFFLINE" : `${node.utilization}%`}
                </div>
                <div className="mono text-[10px] text-zinc-600">{node.flowMmBtu.toLocaleString()} MMBtu</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Node Detail Drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.name || ""} subtitle={`${selected?.type?.toUpperCase()} · ${selected?.status?.toUpperCase()}`} width={760}>
        {selected && (
          <div className="space-y-5">
            {/* Actions */}
            <div className="flex gap-2">
              {selected.status === "offline" && (
                <button className="btn-danger text-[12px]" onClick={() => reportOutage(selected)} data-testid="btn-report-outage">Report Outage to OPS</button>
              )}
              <button className="btn-outline text-[12px]" onClick={() => scheduleMaintenanceAlert(selected)} data-testid="btn-schedule-maintenance">Schedule Maintenance</button>
              <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Exported", `${selected.name} capacity report exported`)} data-testid="btn-export-node">Export Report</button>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Utilization", value: selected.status === "offline" ? "OFFLINE" : `${selected.utilization}%` },
                { label: "Flow (MMBtu)", value: selected.flowMmBtu.toLocaleString() },
                { label: "Capacity (MMBtu)", value: selected.capacityMmBtu.toLocaleString() },
                { label: "Pressure (PSIG)", value: selected.status === "offline" ? "—" : String(selected.pressure) },
              ].map(k => (
                <div key={k.label} className="card-dark p-3 text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{k.label}</div>
                  <div className="mono text-[16px] font-bold mt-1" style={{ color: statusColor[selected.status] }}>{k.value}</div>
                </div>
              ))}
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Node Type">{selected.type.charAt(0).toUpperCase() + selected.type.slice(1)}</Field>
              <Field label="Pressure">{selected.status === "offline" ? "—" : `${selected.pressure} PSIG`}</Field>
              <Field label="Temperature">{selected.status === "offline" ? "—" : `${selected.temp}°F`}</Field>
              <Field label="Status"><span style={{ color: statusColor[selected.status] }}>{selected.status.toUpperCase()}</span></Field>
            </div>

            {/* Counterparties */}
            {selected.counterparties.length > 0 && (
              <div>
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Connected Counterparties</div>
                <div className="flex flex-wrap gap-2">
                  {selected.counterparties.map(cp => (
                    <span key={cp} className="tag-blue text-[11px]">{cp}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Capacity History */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Capacity vs Flow (last 4 months)</div>
              <div className="space-y-2">
                {selected.capacityHistory.map(h => (
                  <div key={h.month} className="flex items-center gap-3">
                    <span className="text-zinc-500 text-[11px] w-8">{h.month}</span>
                    <div className="flex-1 h-4 bg-zinc-900 rounded overflow-hidden">
                      <div className="h-full rounded" style={{ width: `${(h.flow / h.cap) * 100}%`, background: (h.flow / h.cap) > 0.9 ? "#FF3D3D" : (h.flow / h.cap) > 0.8 ? "#FFB300" : "#00FF87" }} />
                    </div>
                    <span className="mono text-[11px] text-zinc-400 w-24">{h.flow.toLocaleString()} / {h.cap.toLocaleString()}</span>
                    <span className="mono text-[11px] w-10" style={{ color: (h.flow / h.cap) > 0.9 ? "#FF3D3D" : "#00FF87" }}>{Math.round(h.flow / h.cap * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Maintenance */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Maintenance Schedule</div>
              {selected.maintenance.length === 0 ? (
                <div className="text-zinc-600 text-[13px]">No scheduled maintenance</div>
              ) : (
                <div className="space-y-2">
                  {selected.maintenance.map((m, i) => (
                    <div key={i} className="card-dark p-3 flex items-center justify-between">
                      <div>
                        <div className="text-white text-[13px]">{m.desc}</div>
                        <div className="text-zinc-500 text-[11px] mt-0.5">{m.date} · Duration: {m.duration}</div>
                      </div>
                      <span className="tag-amber">SCHEDULED</span>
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
