import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

const INITIAL_CONTRACTS = [
  { id: "CNT-2024-001", shipper: "Pioneer Natural Resources", type: "FT", mdq: 380, startDate: "2024-04-01", endDate: "2025-03-31", receiptPoint: "Waha Hub", deliveryPoint: "Kinder Waha", rate: 0.18, status: "active", fuel: 0.5, mop: 1000 },
  { id: "CNT-2024-002", shipper: "Devon Energy", type: "FT", mdq: 290, startDate: "2024-01-01", endDate: "2024-12-31", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", rate: 0.16, status: "active", fuel: 0.5, mop: 850 },
  { id: "CNT-2024-003", shipper: "EOG Resources", type: "IT", mdq: 245, startDate: "2024-03-15", endDate: "2025-03-14", receiptPoint: "Midland Delivery", deliveryPoint: "Waha Hub", rate: 0.14, status: "active", fuel: 0.4, mop: 700 },
  { id: "CNT-2024-004", shipper: "Apache Corporation", type: "FT", mdq: 310, startDate: "2024-02-01", endDate: "2025-01-31", receiptPoint: "Waha Hub", deliveryPoint: "Gulf Coast", rate: 0.22, status: "active", fuel: 0.6, mop: 950 },
  { id: "CNT-2024-005", shipper: "Diamondback Energy", type: "FT", mdq: 180, startDate: "2024-04-01", endDate: "2026-03-31", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", rate: 0.15, status: "active", fuel: 0.45, mop: 550 },
  { id: "CNT-2024-006", shipper: "Coterra Energy", type: "IT", mdq: 220, startDate: "2023-11-01", endDate: "2024-10-31", receiptPoint: "Delaware Basin", deliveryPoint: "El Paso Natural Gas", rate: 0.12, status: "expiring", fuel: 0.4, mop: 650 },
  { id: "CNT-2024-007", shipper: "Matador Resources", type: "FT", mdq: 95, startDate: "2024-06-01", endDate: "2025-05-31", receiptPoint: "Delaware Basin", deliveryPoint: "Waha Hub", rate: 0.14, status: "active", fuel: 0.45, mop: 300 },
  { id: "CNT-2024-008", shipper: "Permian Resources", type: "FT", mdq: 160, startDate: "2024-01-01", endDate: "2024-12-31", receiptPoint: "Delaware Basin", deliveryPoint: "Permian Basin Mainline", rate: 0.16, status: "active", fuel: 0.5, mop: 480 },
  { id: "CNT-2024-009", shipper: "Vital Energy", type: "IT", mdq: 130, startDate: "2024-03-01", endDate: "2024-08-31", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", rate: 0.13, status: "expiring", fuel: 0.4, mop: 380 },
  { id: "CNT-2024-010", shipper: "ConocoPhillips", type: "FT", mdq: 475, startDate: "2023-10-01", endDate: "2026-09-30", receiptPoint: "Waha Hub", deliveryPoint: "Gulf Coast", rate: 0.20, status: "active", fuel: 0.55, mop: 1400 },
  { id: "CNT-2024-011", shipper: "ConocoPhillips", type: "IT", mdq: 120, startDate: "2024-04-01", endDate: "2024-09-30", receiptPoint: "Delaware Basin", deliveryPoint: "Waha Hub", rate: 0.11, status: "active", fuel: 0.35, mop: 350 },
  { id: "CNT-2024-012", shipper: "Occidental Petroleum", type: "FT", mdq: 355, startDate: "2024-02-15", endDate: "2025-02-14", receiptPoint: "Waha Hub", deliveryPoint: "Kinder Waha", rate: 0.19, status: "active", fuel: 0.5, mop: 1050 },
];

type Contract = typeof INITIAL_CONTRACTS[0];

const NEW_CONTRACT_BLANK: Omit<Contract, "id"> = {
  shipper: "", type: "FT", mdq: 0, startDate: "", endDate: "", receiptPoint: "", deliveryPoint: "", rate: 0, status: "active", fuel: 0.5, mop: 0,
};

const SHIPPERS = ["Pioneer Natural Resources", "Devon Energy", "EOG Resources", "Apache Corporation", "Diamondback Energy", "Coterra Energy", "Matador Resources", "Permian Resources", "Vital Energy", "ConocoPhillips", "Occidental Petroleum"];
const RECEIPT_POINTS = ["Waha Hub", "Midland Basin", "Delaware Basin", "Midland Delivery", "Anadarko", "Permian Basin Mainline"];
const DELIVERY_POINTS = ["Waha Hub", "Kinder Waha", "Gulf Coast", "El Paso Natural Gas", "Permian Basin Mainline", "Oasis Pipeline"];

export default function Contracts() {
  const { addToast, addAuditEntry } = useApp();
  const [contracts, setContracts] = useState(INITIAL_CONTRACTS);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Contract | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Contract | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState<Omit<Contract, "id">>({ ...NEW_CONTRACT_BLANK });
  const [sortCol, setSortCol] = useState<"id" | "shipper" | "mdq" | "rate" | "endDate">("mdq");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    return contracts.filter(c => {
      const s = search.toLowerCase();
      const matchSearch = !s || c.id.toLowerCase().includes(s) || c.shipper.toLowerCase().includes(s) || c.receiptPoint.toLowerCase().includes(s) || c.deliveryPoint.toLowerCase().includes(s);
      const matchType = typeFilter === "all" || c.type === typeFilter;
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    }).sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortCol === "mdq") return mul * (a.mdq - b.mdq);
      if (sortCol === "rate") return mul * (a.rate - b.rate);
      if (sortCol === "endDate") return mul * a.endDate.localeCompare(b.endDate);
      return mul * a[sortCol].localeCompare(b[sortCol]);
    });
  }, [contracts, search, typeFilter, statusFilter, sortCol, sortDir]);

  const openContract = (c: Contract) => { setSelected(c); setEditMode(false); setEditForm({ ...c }); };

  const handleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("desc"); }
  };

  const saveEdit = () => {
    if (!editForm) return;
    setContracts(prev => prev.map(c => c.id === editForm.id ? editForm : c));
    setSelected(editForm);
    setEditMode(false);
    addToast("success", "Contract Updated", `${editForm.id} saved successfully`);
    addAuditEntry("UPDATE_CONTRACT", "Contract", editForm.id, `MDQ updated to ${editForm.mdq} MMBtu, rate updated to $${editForm.rate}/MMBtu`);
  };

  const submitNew = () => {
    if (!newForm.shipper || !newForm.startDate || !newForm.endDate) {
      addToast("error", "Validation Error", "Please fill in all required fields");
      return;
    }
    const id = `CNT-2024-${String(contracts.length + 1).padStart(3, "0")}`;
    const contract: Contract = { id, ...newForm };
    setContracts(prev => [...prev, contract]);
    setShowNew(false);
    setNewForm({ ...NEW_CONTRACT_BLANK });
    addToast("success", "Contract Created", `${id} for ${newForm.shipper} created successfully`);
    addAuditEntry("CREATE_CONTRACT", "Contract", id, `New ${newForm.type} contract for ${newForm.shipper}, MDQ ${newForm.mdq} MMBtu`);
  };

  const statusTag = (s: string) => {
    if (s === "active") return <span className="tag-green">ACTIVE</span>;
    if (s === "expiring") return <span className="tag-amber">EXPIRING</span>;
    if (s === "expired") return <span className="tag-red">EXPIRED</span>;
    return <span className="tag-grey">{s.toUpperCase()}</span>;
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
          <div className="section-title">Contracts</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">Transportation agreements — {contracts.length} total</div>
        </div>
        <div className="flex items-center gap-3">
          <input className="input-dark w-52 text-[13px]" placeholder="Search ID, shipper, points…" value={search} onChange={e => setSearch(e.target.value)} data-testid="input-contract-search" />
          <select className="select-dark text-[13px]" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} data-testid="select-contract-type">
            <option value="all">All Types</option>
            <option value="FT">FT</option>
            <option value="IT">IT</option>
          </select>
          <select className="select-dark text-[13px]" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} data-testid="select-contract-status">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="expiring">Expiring</option>
            <option value="expired">Expired</option>
          </select>
          <button className="btn-green text-[13px]" onClick={() => setShowNew(true)} data-testid="btn-new-contract">
            + New Contract
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-px border-b border-zinc-800 bg-zinc-800">
        {[
          { label: "TOTAL CONTRACTS", value: String(contracts.length) },
          { label: "FT CONTRACTS", value: String(contracts.filter(c => c.type === "FT").length) },
          { label: "TOTAL MDQ", value: `${contracts.filter(c => c.type === "FT").reduce((a, c) => a + c.mdq, 0).toLocaleString()} MMBtu` },
          { label: "EXPIRING SOON", value: String(contracts.filter(c => c.status === "expiring").length) },
        ].map(s => (
          <div key={s.label} className="px-6 py-4" style={{ background: '#0A0E1A' }}>
            <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
            <div className="mono text-[20px] font-bold text-[#00FF87] mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-contracts">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              <SortHeader col="id" label="Contract #" />
              <SortHeader col="shipper" label="Shipper" />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Type</th>
              <SortHeader col="mdq" label="MDQ (MMBtu)" />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Receipt</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Delivery</th>
              <SortHeader col="rate" label="Rate ($/MMBtu)" />
              <SortHeader col="endDate" label="End Date" />
              <th className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="table-row-hover border-b border-zinc-900 cursor-pointer" onClick={() => openContract(c)} data-testid={`row-contract-${c.id}`}>
                <td className="px-4 py-3 mono text-[#00FF87] font-semibold">{c.id}</td>
                <td className="px-4 py-3 text-white font-medium text-[14px]">{c.shipper}</td>
                <td className="px-4 py-3"><span className={c.type === "FT" ? "tag-blue" : "tag-purple"}>{c.type}</span></td>
                <td className="px-4 py-3 mono text-white font-semibold">{c.mdq.toLocaleString()}</td>
                <td className="px-4 py-3 text-zinc-400 text-[12px]">{c.receiptPoint}</td>
                <td className="px-4 py-3 text-zinc-400 text-[12px]">{c.deliveryPoint}</td>
                <td className="px-4 py-3 mono text-zinc-300">${c.rate.toFixed(2)}</td>
                <td className="px-4 py-3 mono text-zinc-300">{c.endDate}</td>
                <td className="px-4 py-3">{statusTag(c.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Contract Detail Drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={selected?.id || ""} subtitle={`${selected?.shipper} · ${selected?.type} Agreement`} width={700}>
        {selected && editForm && (
          <div className="space-y-5">
            <div className="flex justify-end gap-2">
              {!editMode ? (
                <>
                  <button className="btn-outline text-[12px]" onClick={() => setEditMode(true)} data-testid="btn-edit-contract">Edit</button>
                  <button className="btn-danger text-[12px]" onClick={() => { addToast("warn", "Contract Terminated", `${selected.id} marked for termination — pending legal review`); addAuditEntry("TERMINATE_CONTRACT", "Contract", selected.id, "Initiated by user"); }} data-testid="btn-terminate-contract">Terminate</button>
                </>
              ) : (
                <>
                  <button className="btn-green text-[12px]" onClick={saveEdit} data-testid="btn-save-contract">Save Changes</button>
                  <button className="btn-outline text-[12px]" onClick={() => setEditMode(false)}>Cancel</button>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {editMode ? (
                <>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Shipper</label>
                    <select className="select-dark w-full text-[13px]" value={editForm.shipper} onChange={e => setEditForm(f => f ? { ...f, shipper: e.target.value } : f)}>
                      {SHIPPERS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">MDQ (MMBtu)</label>
                    <input className="input-dark w-full text-[13px]" type="number" value={editForm.mdq} onChange={e => setEditForm(f => f ? { ...f, mdq: Number(e.target.value) } : f)} />
                  </div>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Rate ($/MMBtu)</label>
                    <input className="input-dark w-full text-[13px]" type="number" step="0.01" value={editForm.rate} onChange={e => setEditForm(f => f ? { ...f, rate: Number(e.target.value) } : f)} />
                  </div>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">End Date</label>
                    <input className="input-dark w-full text-[13px]" type="date" value={editForm.endDate} onChange={e => setEditForm(f => f ? { ...f, endDate: e.target.value } : f)} />
                  </div>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Receipt Point</label>
                    <select className="select-dark w-full text-[13px]" value={editForm.receiptPoint} onChange={e => setEditForm(f => f ? { ...f, receiptPoint: e.target.value } : f)}>
                      {RECEIPT_POINTS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Delivery Point</label>
                    <select className="select-dark w-full text-[13px]" value={editForm.deliveryPoint} onChange={e => setEditForm(f => f ? { ...f, deliveryPoint: e.target.value } : f)}>
                      {DELIVERY_POINTS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <Field label="Contract ID">{selected.id}</Field>
                  <Field label="Shipper">{selected.shipper}</Field>
                  <Field label="Contract Type">{selected.type === "FT" ? "Firm Transportation (FT)" : "Interruptible Transportation (IT)"}</Field>
                  <Field label="MDQ">{selected.mdq.toLocaleString()} MMBtu/d</Field>
                  <Field label="Rate">${selected.rate.toFixed(2)}/MMBtu</Field>
                  <Field label="Fuel Retention">{selected.fuel}%</Field>
                  <Field label="Max Operating Pressure">{selected.mop} PSIG</Field>
                  <Field label="Receipt Point">{selected.receiptPoint}</Field>
                  <Field label="Delivery Point">{selected.deliveryPoint}</Field>
                  <Field label="Start Date">{selected.startDate}</Field>
                  <Field label="End Date">{selected.endDate}</Field>
                  <Field label="Status">{statusTag(selected.status)}</Field>
                </>
              )}
            </div>

            {/* Financial Summary */}
            <div className="card-dark p-4">
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Financial Summary</div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Daily Revenue</div>
                  <div className="mono text-[16px] font-bold text-[#00FF87] mt-1">${(selected.mdq * selected.rate).toLocaleString()}</div>
                </div>
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Annual Revenue</div>
                  <div className="mono text-[16px] font-bold text-[#00FF87] mt-1">${Math.round(selected.mdq * selected.rate * 365 / 1000)}K</div>
                </div>
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Contract Value</div>
                  <div className="mono text-[16px] font-bold text-[#00FF87] mt-1">${Math.round(selected.mdq * selected.rate * 365 / 1000 * 1.2)}K</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* New Contract Modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50" onClick={e => { if (e.target === e.currentTarget) setShowNew(false); }}>
          <div className="bg-zinc-950 border border-zinc-700 rounded-lg w-[640px] max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div className="section-title text-[14px]">New Contract</div>
              <button className="text-zinc-500 hover:text-white" onClick={() => setShowNew(false)}>✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Shipper *</label>
                  <select className="select-dark w-full text-[13px]" value={newForm.shipper} onChange={e => setNewForm(f => ({ ...f, shipper: e.target.value }))} data-testid="select-new-shipper">
                    <option value="">Select Shipper…</option>
                    {SHIPPERS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Contract Type *</label>
                  <select className="select-dark w-full text-[13px]" value={newForm.type} onChange={e => setNewForm(f => ({ ...f, type: e.target.value as "FT" | "IT" }))}>
                    <option value="FT">Firm Transportation (FT)</option>
                    <option value="IT">Interruptible Transportation (IT)</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">MDQ (MMBtu/d) *</label>
                  <input className="input-dark w-full text-[13px]" type="number" placeholder="0" value={newForm.mdq || ""} onChange={e => setNewForm(f => ({ ...f, mdq: Number(e.target.value) }))} data-testid="input-new-mdq" />
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Rate ($/MMBtu) *</label>
                  <input className="input-dark w-full text-[13px]" type="number" step="0.01" placeholder="0.00" value={newForm.rate || ""} onChange={e => setNewForm(f => ({ ...f, rate: Number(e.target.value) }))} data-testid="input-new-rate" />
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Receipt Point *</label>
                  <select className="select-dark w-full text-[13px]" value={newForm.receiptPoint} onChange={e => setNewForm(f => ({ ...f, receiptPoint: e.target.value }))}>
                    <option value="">Select…</option>
                    {RECEIPT_POINTS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Delivery Point *</label>
                  <select className="select-dark w-full text-[13px]" value={newForm.deliveryPoint} onChange={e => setNewForm(f => ({ ...f, deliveryPoint: e.target.value }))}>
                    <option value="">Select…</option>
                    {DELIVERY_POINTS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Start Date *</label>
                  <input className="input-dark w-full text-[13px]" type="date" value={newForm.startDate} onChange={e => setNewForm(f => ({ ...f, startDate: e.target.value }))} data-testid="input-new-start" />
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">End Date *</label>
                  <input className="input-dark w-full text-[13px]" type="date" value={newForm.endDate} onChange={e => setNewForm(f => ({ ...f, endDate: e.target.value }))} data-testid="input-new-end" />
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Fuel Retention (%)</label>
                  <input className="input-dark w-full text-[13px]" type="number" step="0.1" value={newForm.fuel} onChange={e => setNewForm(f => ({ ...f, fuel: Number(e.target.value) }))} />
                </div>
                <div>
                  <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">MOP (PSIG)</label>
                  <input className="input-dark w-full text-[13px]" type="number" value={newForm.mop || ""} onChange={e => setNewForm(f => ({ ...f, mop: Number(e.target.value) }))} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-zinc-800">
                <button className="btn-outline text-[13px]" onClick={() => setShowNew(false)}>Cancel</button>
                <button className="btn-green text-[13px]" onClick={submitNew} data-testid="btn-submit-new-contract">Create Contract</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
