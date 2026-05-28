import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const SHIPPERS_FULL = [
  {
    id: "pioneer", name: "Pioneer Natural Resources", ticker: "PXD", type: "E&P", baId: "BA-0042",
    mdq: 380, confirmed: 97, onTime: 98, avgVariance: 1.2,
    contacts: [
      { name: "Travis Holloway", role: "Gas Scheduling Lead", phone: "+1 (972) 444-2100", email: "t.holloway@pxd.com" },
      { name: "Sarah Kim", role: "Commercial Manager", phone: "+1 (972) 444-2201", email: "s.kim@pxd.com" },
    ],
    contracts: ["CNT-2024-001", "CNT-2024-009"],
    receiptPoints: ["Waha Hub", "Champion"],
    deliveryPoints: ["Waha Hub", "Kinder Waha"],
    throughput: [310, 325, 348, 360, 355, 372, 380, 376, 365, 382, 378, 380],
    ediLog: [
      { ts: "10:14:22", dir: "IN", type: "850 CONFIRM", status: "OK" },
      { ts: "09:47:05", dir: "OUT", type: "820 NOM", status: "OK" },
      { ts: "08:30:11", dir: "IN", type: "997 ACK", status: "OK" },
    ],
    bio: "Pioneer Natural Resources is one of the largest producers in the Permian Basin, operating primarily in the Midland Basin. Peak scheduling month: April.",
    status: "active",
  },
  {
    id: "devon", name: "Devon Energy", ticker: "DVN", type: "E&P", baId: "BA-0091",
    mdq: 290, confirmed: 94, onTime: 96, avgVariance: 1.8,
    contacts: [
      { name: "Mark Tanner", role: "Gas Scheduling", phone: "+1 (405) 235-5100", email: "m.tanner@dvn.com" },
      { name: "Lisa Nguyen", role: "Transportation Analyst", phone: "+1 (405) 235-5201", email: "l.nguyen@dvn.com" },
    ],
    contracts: ["CNT-2024-002"],
    receiptPoints: ["Midland Basin", "Waha Hub"],
    deliveryPoints: ["Waha Hub", "Oasis Pipeline"],
    throughput: [240, 255, 268, 275, 270, 285, 290, 288, 282, 291, 287, 290],
    ediLog: [
      { ts: "10:11:44", dir: "IN", type: "850 CONFIRM", status: "OK" },
      { ts: "09:42:10", dir: "OUT", type: "820 NOM", status: "OK" },
    ],
    bio: "Devon Energy operates in the Delaware Basin and Midland Basin. Strong EDI compliance record with sub-2% variance average.",
    status: "active",
  },
  {
    id: "eog", name: "EOG Resources", ticker: "EOG", type: "E&P", baId: "BA-0077",
    mdq: 245, confirmed: 95, onTime: 97, avgVariance: 1.4,
    contacts: [
      { name: "Jake Ruiz", role: "Gas Marketing", phone: "+1 (713) 651-6000", email: "j.ruiz@eog.com" },
    ],
    contracts: ["CNT-2024-003"],
    receiptPoints: ["Midland Delivery", "Delaware Basin"],
    deliveryPoints: ["Waha Hub"],
    throughput: [200, 215, 225, 230, 235, 238, 245, 242, 240, 246, 243, 245],
    ediLog: [
      { ts: "10:09:00", dir: "IN", type: "850 CONFIRM", status: "OK" },
      { ts: "09:38:44", dir: "OUT", type: "820 NOM", status: "OK" },
    ],
    bio: "EOG Resources focuses on Permian Basin and Eagle Ford shale. High auto-confirm rate due to consistent nomination patterns.",
    status: "active",
  },
  {
    id: "apache", name: "Apache Corporation", ticker: "APA", type: "E&P", baId: "BA-0033",
    mdq: 310, confirmed: 88, onTime: 91, avgVariance: 3.1,
    contacts: [
      { name: "Don Vasquez", role: "Midstream Scheduler", phone: "+1 (713) 296-6000", email: "d.vasquez@apa.com" },
    ],
    contracts: ["CNT-2024-004"],
    receiptPoints: ["Waha Hub", "Midland Basin"],
    deliveryPoints: ["Waha Hub", "Gulf Coast"],
    throughput: [280, 290, 300, 295, 305, 298, 310, 302, 295, 308, 304, 300],
    ediLog: [
      { ts: "10:07:30", dir: "IN", type: "850 CONFIRM", status: "PENDING" },
      { ts: "09:35:20", dir: "OUT", type: "820 NOM", status: "OK" },
    ],
    bio: "Apache Corporation operates Alpine High and Permian assets. Higher variance rate due to Midland congestion events.",
    status: "active",
  },
  {
    id: "diamondback", name: "Diamondback Energy", ticker: "FANG", type: "E&P", baId: "BA-0055",
    mdq: 180, confirmed: 99, onTime: 99, avgVariance: 0.5,
    contacts: [
      { name: "Chris Patel", role: "Gas Scheduler", phone: "+1 (432) 221-7400", email: "c.patel@fang.com" },
    ],
    contracts: ["CNT-2024-005"],
    receiptPoints: ["Midland Basin"],
    deliveryPoints: ["Waha Hub"],
    throughput: [155, 160, 165, 168, 170, 173, 180, 178, 177, 181, 179, 180],
    ediLog: [
      { ts: "10:05:11", dir: "IN", type: "850 CONFIRM", status: "OK" },
    ],
    bio: "Diamondback Energy operates exclusively in the Permian Basin. Best-in-class confirmation rate at 99% with near-zero variance.",
    status: "active",
  },
  {
    id: "coterra", name: "Coterra Energy", ticker: "CTRA", type: "E&P", baId: "BA-0068",
    mdq: 220, confirmed: 92, onTime: 94, avgVariance: 2.2,
    contacts: [
      { name: "Amy Hollins", role: "Gas Scheduling", phone: "+1 (713) 840-8000", email: "a.hollins@ctra.com" },
    ],
    contracts: ["CNT-2024-006"],
    receiptPoints: ["Delaware Basin", "Anadarko"],
    deliveryPoints: ["Waha Hub", "El Paso Natural Gas"],
    throughput: [190, 198, 205, 210, 208, 214, 220, 218, 215, 221, 219, 220],
    ediLog: [
      { ts: "10:03:55", dir: "IN", type: "850 CONFIRM", status: "OK" },
    ],
    bio: "Coterra Energy has Permian Basin, Anadarko Basin, and Marcellus Shale assets. Notable for multi-basin scheduling complexity.",
    status: "active",
  },
  {
    id: "matador", name: "Matador Resources", ticker: "MTDR", type: "E&P", baId: "BA-0084",
    mdq: 95, confirmed: 90, onTime: 93, avgVariance: 2.8,
    contacts: [
      { name: "Tom Ellison", role: "Gas Marketing", phone: "+1 (972) 371-5200", email: "t.ellison@mtdr.com" },
    ],
    contracts: ["CNT-2024-007"],
    receiptPoints: ["Delaware Basin"],
    deliveryPoints: ["Waha Hub"],
    throughput: [80, 82, 85, 88, 87, 90, 95, 93, 91, 96, 94, 95],
    ediLog: [
      { ts: "10:01:20", dir: "IN", type: "850 CONFIRM", status: "OK" },
    ],
    bio: "Matador Resources focuses on Delaware Basin. Smaller operator with growing volumes from new Permian completions.",
    status: "active",
  },
  {
    id: "permian_res", name: "Permian Resources", ticker: "PR", type: "E&P", baId: "BA-0093",
    mdq: 160, confirmed: 93, onTime: 95, avgVariance: 1.9,
    contacts: [
      { name: "Rachel Stern", role: "Scheduling Analyst", phone: "+1 (432) 704-1800", email: "r.stern@permianres.com" },
    ],
    contracts: ["CNT-2024-008"],
    receiptPoints: ["Delaware Basin", "Midland Basin"],
    deliveryPoints: ["Waha Hub", "Permian Basin Mainline"],
    throughput: [135, 140, 145, 148, 150, 153, 160, 158, 156, 161, 159, 160],
    ediLog: [
      { ts: "09:58:44", dir: "IN", type: "850 CONFIRM", status: "OK" },
    ],
    bio: "Permian Resources (formerly Centennial and Colgate) recently merged, combining Delaware and Midland basin operations.",
    status: "active",
  },
  {
    id: "vital", name: "Vital Energy", ticker: "VTLE", type: "E&P", baId: "BA-0101",
    mdq: 130, confirmed: 91, onTime: 92, avgVariance: 2.4,
    contacts: [
      { name: "Nathan Cole", role: "Gas Operations", phone: "+1 (432) 221-7500", email: "n.cole@vtle.com" },
    ],
    contracts: ["CNT-2024-009"],
    receiptPoints: ["Midland Basin"],
    deliveryPoints: ["Waha Hub"],
    throughput: [108, 112, 116, 119, 121, 124, 130, 128, 126, 131, 129, 130],
    ediLog: [
      { ts: "09:55:10", dir: "IN", type: "850 CONFIRM", status: "OK" },
    ],
    bio: "Vital Energy (formerly Centennial) operates in the Permian Basin Midland sub-basin with a focus on oil-weighted development.",
    status: "active",
  },
  {
    id: "conoco", name: "ConocoPhillips", ticker: "COP", type: "E&P", baId: "BA-0012",
    mdq: 475, confirmed: 96, onTime: 98, avgVariance: 1.1,
    contacts: [
      { name: "Helen Park", role: "Gas Supply Scheduler", phone: "+1 (281) 293-1000", email: "h.park@cop.com" },
      { name: "David Martin", role: "Commercial Gas", phone: "+1 (281) 293-1100", email: "d.martin@cop.com" },
    ],
    contracts: ["CNT-2024-010", "CNT-2024-011"],
    receiptPoints: ["Waha Hub", "Permian Basin Mainline", "Delaware Basin"],
    deliveryPoints: ["Waha Hub", "Gulf Coast"],
    throughput: [420, 435, 445, 455, 460, 462, 475, 470, 465, 477, 473, 475],
    ediLog: [
      { ts: "10:16:00", dir: "IN", type: "850 CONFIRM", status: "OK" },
      { ts: "09:50:22", dir: "OUT", type: "820 NOM", status: "OK" },
      { ts: "09:10:05", dir: "IN", type: "997 ACK", status: "OK" },
    ],
    bio: "ConocoPhillips is the largest shipper on the system. Permian Basin, Eagle Ford, and Bakken assets. Critical counterparty — highest MDQ on system.",
    status: "active",
  },
  {
    id: "oxy", name: "Occidental Petroleum", ticker: "OXY", type: "E&P", baId: "BA-0029",
    mdq: 355, confirmed: 95, onTime: 96, avgVariance: 1.3,
    contacts: [
      { name: "Sandra Reeves", role: "Gas Transportation", phone: "+1 (713) 215-7000", email: "s.reeves@oxy.com" },
    ],
    contracts: ["CNT-2024-012"],
    receiptPoints: ["Waha Hub", "Midland Basin", "Delaware Basin"],
    deliveryPoints: ["Waha Hub", "Kinder Waha"],
    throughput: [310, 320, 330, 335, 340, 345, 355, 350, 345, 357, 353, 355],
    ediLog: [
      { ts: "10:13:15", dir: "IN", type: "850 CONFIRM", status: "OK" },
      { ts: "09:45:30", dir: "OUT", type: "820 NOM", status: "OK" },
    ],
    bio: "Occidental Petroleum has extensive Permian Basin acreage across Delaware and Midland sub-basins. OxyChem midstream assets provide additional flow assurance.",
    status: "active",
  },
];

const MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

export default function Shippers() {
  const { addToast, addAuditEntry } = useApp();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<typeof SHIPPERS_FULL[0] | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "contacts" | "contracts" | "edi">("overview");
  const [editMode, setEditMode] = useState(false);
  const [editedMdq, setEditedMdq] = useState("");
  const [sortCol, setSortCol] = useState<"name" | "mdq" | "confirmed" | "variance">("mdq");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return SHIPPERS_FULL
      .filter(sh => sh.name.toLowerCase().includes(s) || sh.ticker.toLowerCase().includes(s) || sh.baId.toLowerCase().includes(s))
      .sort((a, b) => {
        const mul = sortDir === "asc" ? 1 : -1;
        if (sortCol === "name") return mul * a.name.localeCompare(b.name);
        if (sortCol === "mdq") return mul * (a.mdq - b.mdq);
        if (sortCol === "confirmed") return mul * (a.confirmed - b.confirmed);
        if (sortCol === "variance") return mul * (a.avgVariance - b.avgVariance);
        return 0;
      });
  }, [search, sortCol, sortDir]);

  const openShipper = (sh: typeof SHIPPERS_FULL[0]) => {
    setSelected(sh);
    setActiveTab("overview");
    setEditMode(false);
    setEditedMdq(String(sh.mdq));
  };

  const handleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("desc"); }
  };

  const saveEdit = () => {
    addToast("success", "Shipper Updated", `MDQ for ${selected?.name} updated to ${editedMdq} MMBtu`);
    addAuditEntry("UPDATE_SHIPPER_MDQ", "Shipper", selected?.id || "", `MDQ changed to ${editedMdq} MMBtu`);
    setEditMode(false);
  };

  const throughputData = selected?.throughput.map((v, i) => ({ month: MONTHS[i], mmBtu: v })) || [];

  const SortHeader = ({ col, label }: { col: typeof sortCol; label: string }) => (
    <th
      className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase cursor-pointer hover:text-[#00FF87] transition-colors"
      onClick={() => handleSort(col)}
    >
      {label} {sortCol === col ? (sortDir === "asc" ? "↑" : "↓") : ""}
    </th>
  );

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Shippers</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">11 active counterparties — click any shipper for full profile</div>
        </div>
        <div className="flex items-center gap-3">
          <input
            className="input-dark w-56 text-[13px]"
            placeholder="Search by name, ticker, BA ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-shipper-search"
          />
          <button className="btn-green text-[13px]" onClick={() => addToast("info", "Add Shipper", "New shipper onboarding form opening…")} data-testid="btn-add-shipper">
            + Add Shipper
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-4 gap-px border-b border-zinc-800 bg-zinc-800">
        {[
          { label: "TOTAL SHIPPERS", value: "11" },
          { label: "TOTAL SYSTEM MDQ", value: `${SHIPPERS_FULL.reduce((a, s) => a + s.mdq, 0).toLocaleString()} MMBtu` },
          { label: "AVG CONFIRM RATE", value: `${Math.round(SHIPPERS_FULL.reduce((a, s) => a + s.confirmed, 0) / SHIPPERS_FULL.length)}%` },
          { label: "AVG VARIANCE", value: `±${(SHIPPERS_FULL.reduce((a, s) => a + s.avgVariance, 0) / SHIPPERS_FULL.length).toFixed(1)}%` },
        ].map(s => (
          <div key={s.label} className="px-6 py-4" style={{ background: '#0A0E1A' }}>
            <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
            <div className="mono text-[32px] font-bold text-[#00FF87] mt-1" style={{ lineHeight: 1.1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-shippers">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Shipper</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Ticker</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">BA ID</th>
              <SortHeader col="mdq" label="MDQ (MMBtu)" />
              <SortHeader col="confirmed" label="Confirm Rate" />
              <SortHeader col="variance" label="Avg Variance" />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Active Contracts</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(sh => (
              <tr
                key={sh.id}
                className="table-row-hover border-b border-zinc-900 cursor-pointer"
                onClick={() => openShipper(sh)}
                data-testid={`row-shipper-${sh.id}`}
              >
                <td className="px-4 py-3">
                  <div className="text-white font-semibold text-[14px]">{sh.name}</div>
                </td>
                <td className="px-4 py-3 mono text-[#00FF87] font-semibold">{sh.ticker}</td>
                <td className="px-4 py-3 mono text-zinc-400">{sh.baId}</td>
                <td className="px-4 py-3 mono text-white font-semibold">{sh.mdq.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${sh.confirmed}%`, background: sh.confirmed >= 95 ? "#00FF87" : sh.confirmed >= 90 ? "#FFB300" : "#FF3D3D" }} />
                    </div>
                    <span className="mono text-zinc-300">{sh.confirmed}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 mono">
                  <span className={sh.avgVariance > 2.5 ? "text-[#FF3D3D]" : sh.avgVariance > 1.5 ? "text-[#FFB300]" : "text-zinc-400"}>
                    ±{sh.avgVariance}%
                  </span>
                </td>
                <td className="px-4 py-3 mono text-zinc-400">{sh.contracts.length}</td>
                <td className="px-4 py-3"><span className="tag-green">ACTIVE</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Shipper Profile Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name || ""}
        subtitle={`${selected?.ticker} · ${selected?.baId} · MDQ ${selected?.mdq.toLocaleString()} MMBtu`}
        width={860}
      >
        {selected && (
          <div className="space-y-5">
            {/* Tab Bar */}
            <div className="flex border-b border-zinc-800 gap-1">
              {(["overview", "contacts", "contracts", "edi"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-[12px] font-medium uppercase tracking-widest transition-colors ${
                    activeTab === tab ? "text-[#00FF87] border-b-2 border-[#00FF87]" : "text-zinc-500 hover:text-white"
                  }`}
                  data-testid={`tab-shipper-${tab}`}
                >
                  {tab}
                </button>
              ))}
              <div className="ml-auto flex gap-2 pb-1">
                {!editMode ? (
                  <button className="btn-outline text-[12px]" onClick={() => setEditMode(true)} data-testid="btn-edit-shipper">Edit</button>
                ) : (
                  <>
                    <button className="btn-green text-[12px]" onClick={saveEdit} data-testid="btn-save-shipper">Save</button>
                    <button className="btn-outline text-[12px]" onClick={() => setEditMode(false)}>Cancel</button>
                  </>
                )}
              </div>
            </div>

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-5">
                <p className="text-[13px] text-[#B0B7C3] leading-relaxed">{selected.bio}</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="MDQ (MMBtu/d)">
                    {editMode ? (
                      <input className="input-dark text-[13px] w-full mt-1" value={editedMdq} onChange={e => setEditedMdq(e.target.value)} data-testid="input-edit-mdq" />
                    ) : (
                      <span className="mono text-white text-[15px] font-bold">{selected.mdq.toLocaleString()}</span>
                    )}
                  </Field>
                  <Field label="On-Time Confirmation">{selected.onTime}%</Field>
                  <Field label="Receipt Points">{selected.receiptPoints.join(", ")}</Field>
                  <Field label="Delivery Points">{selected.deliveryPoints.join(", ")}</Field>
                </div>

                {/* Throughput Chart */}
                <div>
                  <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Monthly Throughput (MMBtu/d — last 12 months)</div>
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={throughputData} margin={{ top: 2, right: 4, bottom: 0, left: -20 }}>
                        <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 4 }}
                          labelStyle={{ color: "#a1a1aa", fontSize: 12 }}
                          itemStyle={{ color: "#00FF87", fontFamily: "JetBrains Mono, monospace", fontSize: 12 }}
                        />
                        <Bar dataKey="mmBtu" fill="#00FF87" fillOpacity={0.8} radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Avg Variance", value: `±${selected.avgVariance}%` },
                    { label: "Confirm Rate", value: `${selected.confirmed}%` },
                    { label: "Active Contracts", value: String(selected.contracts.length) },
                  ].map(k => (
                    <div key={k.label} className="card-dark p-3 text-center">
                      <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{k.label}</div>
                      <div className="mono text-[18px] font-bold text-[#00FF87] mt-1">{k.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contacts Tab */}
            {activeTab === "contacts" && (
              <div className="space-y-3">
                {selected.contacts.map((c, i) => (
                  <div key={i} className="card-dark p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-white font-semibold text-[14px]">{c.name}</div>
                        <div className="text-zinc-400 text-[12px] mt-0.5">{c.role}</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="btn-outline text-[12px]"
                          onClick={() => addToast("info", "Calling…", `Initiating call to ${c.name} at ${c.phone}`)}
                          data-testid={`btn-call-${i}`}
                        >
                          📞 Call
                        </button>
                        <button
                          className="btn-outline text-[12px]"
                          onClick={() => addToast("info", "Email Draft", `Opening email draft to ${c.email}`)}
                          data-testid={`btn-email-${i}`}
                        >
                          ✉ Email
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Field label="Phone">{c.phone}</Field>
                      <Field label="Email">{c.email}</Field>
                    </div>
                  </div>
                ))}
                <button className="btn-outline w-full text-[13px] mt-2" onClick={() => addToast("info", "Add Contact", "New contact form opening…")} data-testid="btn-add-contact">
                  + Add Contact
                </button>
              </div>
            )}

            {/* Contracts Tab */}
            {activeTab === "contracts" && (
              <div className="space-y-2">
                {selected.contracts.map(cid => (
                  <div key={cid} className="card-dark p-4 flex items-center justify-between">
                    <div>
                      <span className="mono text-[#00FF87] font-semibold">{cid}</span>
                      <span className="text-zinc-400 text-[12px] ml-3">Transportation Agreement · MDQ {selected.mdq} MMBtu</span>
                    </div>
                    <span className="tag-green">ACTIVE</span>
                  </div>
                ))}
              </div>
            )}

            {/* EDI Log Tab */}
            {activeTab === "edi" && (
              <div>
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Last 24-Hour EDI Exchanges</div>
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-zinc-800">
                      {["Timestamp", "Direction", "Form Type", "Status", "Action"].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-zinc-600 uppercase text-[11px]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.ediLog.map((e, i) => (
                      <tr key={i} className="border-b border-zinc-900 hover:bg-zinc-900/50">
                        <td className="px-3 py-2 mono text-zinc-400">{e.ts}</td>
                        <td className="px-3 py-2">
                          <span className={e.dir === "IN" ? "tag-blue" : "tag-purple"}>{e.dir}</span>
                        </td>
                        <td className="px-3 py-2 mono text-white">{e.type}</td>
                        <td className="px-3 py-2">
                          <span className={e.status === "OK" ? "tag-green" : e.status === "PENDING" ? "tag-amber" : "tag-red"}>{e.status}</span>
                        </td>
                        <td className="px-3 py-2">
                          <button className="text-[#00FF87] hover:text-white text-[11px]" onClick={() => addToast("info", "EDI Message", `Viewing raw payload for ${e.type} at ${e.ts}`)}>
                            View Payload
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
