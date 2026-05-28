import { useState } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

type KanbanCol = "AI Proposed" | "Pending Review" | "Submitted" | "Confirmed" | "Rejected";

interface ReNomCard {
  id: string; shipper: string; cycle: string; mdqOriginal: number; mdqProposed: number;
  rationale: string; confidence: number; col: KanbanCol; submittedAt: string;
  receiptPoint: string; deliveryPoint: string; basis: string; basisMove: number;
}

const KANBAN_COLS: KanbanCol[] = ["AI Proposed", "Pending Review", "Submitted", "Confirmed", "Rejected"];

const colStyles: Record<KanbanCol, { header: string; border: string; count: string }> = {
  "AI Proposed":    { header: "text-[#00FF87]", border: "border-[#00FF87]/30", count: "bg-[#00FF87]/20 text-[#00FF87]" },
  "Pending Review": { header: "text-[#FFB300]", border: "border-[#FFB300]/30", count: "bg-[#FFB300]/20 text-[#FFB300]" },
  "Submitted":      { header: "text-blue-400",  border: "border-blue-400/30",  count: "bg-blue-400/20 text-blue-400" },
  "Confirmed":      { header: "text-[#00FF87]", border: "border-[#00FF87]/30", count: "bg-[#00FF87]/20 text-[#00FF87]" },
  "Rejected":       { header: "text-[#FF3D3D]", border: "border-[#FF3D3D]/30", count: "bg-[#FF3D3D]/20 text-[#FF3D3D]" },
};

export default function ReNominations() {
  const { reNomProposals, addToast, addAuditEntry } = useApp();

  const [cards, setCards] = useState<ReNomCard[]>([
    { id: "RN-2024-001", shipper: "Pioneer Natural Resources", cycle: "ID1", mdqOriginal: 380, mdqProposed: 345, rationale: "Waha basis moved +8.2% intraday — reducing MDQ to align with favorable spot pricing window. Midland receipt constraint confirmed by SCADA telemetry at 14:22 CST.", confidence: 91, col: "Confirmed", submittedAt: "09:15", receiptPoint: "Waha Hub", deliveryPoint: "Kinder Waha", basis: "Waha", basisMove: 8.2 },
    { id: "RN-2024-002", shipper: "Devon Energy", cycle: "ID1", mdqOriginal: 290, mdqProposed: 261, rationale: "Spot price basis adjustment required for Midland delivery. Pipeline telemetry shows 10% reduction in upstream supply. Recommend adjusting confirmed MDQ downward by 10.0% to avoid imbalance charges.", confidence: 87, col: "Pending Review", submittedAt: "", receiptPoint: "Midland Basin", deliveryPoint: "Waha Hub", basis: "Midland", basisMove: 10.0 },
    { id: "RN-2024-003", shipper: "Apache Corporation", cycle: "Timely", mdqOriginal: 310, mdqProposed: 295, rationale: "Midland congestion event detected via SCADA. Reducing volume 4.8% to avoid OBA imbalance. Historical pattern suggests 4–6hr congestion window — re-nominating to secondary delivery path via Permian Basin Mainline.", confidence: 84, col: "AI Proposed", submittedAt: "", receiptPoint: "Waha Hub", deliveryPoint: "Gulf Coast", basis: "Waha", basisMove: 4.8 },
    { id: "RN-2024-004", shipper: "Matador Resources", cycle: "ID1", mdqOriginal: 95, mdqProposed: 102, rationale: "Upstream wellhead pressure increase detected (+7.4% above scheduled flow). Opportunity to increase nomination volume and capture favorable Waha basis. Recommend increase to 102 MMBtu/d.", confidence: 78, col: "AI Proposed", submittedAt: "", receiptPoint: "Delaware Basin", deliveryPoint: "Waha Hub", basis: "Waha", basisMove: -3.1 },
    { id: "RN-2024-005", shipper: "Permian Resources", cycle: "ID1", mdqOriginal: 160, mdqProposed: 148, rationale: "Delaware Basin supply curtailment — compressor station CS-14 offline since 13:45. Recommend 7.5% volume reduction to avoid OBA penalties. Estimated restoration 18:00 CST per field operations.", confidence: 89, col: "Submitted", submittedAt: "10:05", receiptPoint: "Delaware Basin", deliveryPoint: "Permian Basin Mainline", basis: "El Paso", basisMove: 6.2 },
  ]);

  const [selected, setSelected] = useState<ReNomCard | null>(null);
  const [editingRationale, setEditingRationale] = useState(false);
  const [rationaleText, setRationaleText] = useState("");
  const [editedMdq, setEditedMdq] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  // sync with autonomous proposals from context
  const allCards = [
    ...cards,
    ...reNomProposals
      .filter(p => !cards.find(c => c.id === p.id))
      .map(p => {
        const baseQty = Math.abs(p.mmbtuDelta || 0);
        const mdqOrig = baseQty > 0 ? baseQty + Math.round(baseQty * 0.05) : 300;
        const mdqProp = baseQty > 0 ? baseQty : 280;
        return {
          id: p.id,
          shipper: (p.shipperName || p.shipperId || "Unknown Shipper"),
          cycle: p.cycleLabel || "ID1",
          mdqOriginal: mdqOrig,
          mdqProposed: mdqProp,
          rationale: p.rationale || p.varianceSummary || "AI-generated re-nom proposal",
          confidence: p.confidence || 80,
          col: (p.kanbanCol === "proposed" ? "AI Proposed" : p.kanbanCol === "pending_review" ? "Pending Review" : p.kanbanCol === "submitted" ? "Submitted" : p.kanbanCol === "confirmed" ? "Confirmed" : p.kanbanCol === "rejected" ? "Rejected" : "AI Proposed") as KanbanCol,
          submittedAt: p.submittedAt || "",
          receiptPoint: "Waha Hub",
          deliveryPoint: "Waha Hub",
          basis: p.hub || "Waha",
          basisMove: p.mmbtuDelta ? Math.abs(p.mmbtuDelta / mdqOrig * 100).toFixed(1) as unknown as number : 0,
        };
      }),
  ];

  const openCard = (card: ReNomCard) => {
    setSelected(card);
    setEditingRationale(false);
    setRationaleText(card.rationale);
    setEditedMdq(String(card.mdqProposed));
  };

  const moveCard = (id: string, toCol: KanbanCol) => {
    setCards(prev => {
      const existing = prev.find(c => c.id === id);
      if (existing) return prev.map(c => c.id === id ? { ...c, col: toCol } : c);
      // card came from context
      const ctxCard = reNomProposals.find(p => p.id === id);
      if (ctxCard) {
        const bq = Math.abs(ctxCard.mmbtuDelta || 0);
        const orig = bq > 0 ? bq + Math.round(bq * 0.05) : 300;
        return [...prev, { id: ctxCard.id, shipper: ctxCard.shipperName || ctxCard.shipperId || "Unknown", cycle: ctxCard.cycleLabel || "ID1", mdqOriginal: orig, mdqProposed: bq > 0 ? bq : 280, rationale: ctxCard.rationale || ctxCard.varianceSummary || "", confidence: ctxCard.confidence || 80, col: toCol, submittedAt: "", receiptPoint: "Waha Hub", deliveryPoint: "Waha Hub", basis: ctxCard.hub || "Waha", basisMove: bq ? Math.abs(bq / orig * 100) : 0 }];
      }
      return prev;
    });
  };

  const submitCard = (card: ReNomCard) => {
    setLoading(card.id);
    setTimeout(() => {
      moveCard(card.id, "Submitted");
      if (selected?.id === card.id) setSelected(s => s ? { ...s, col: "Submitted", submittedAt: new Date().toLocaleTimeString().slice(0, 5) } : s);
      addToast("success", "Re-Nom Submitted", `${card.id} — ${card.shipper} re-nom filed via NAESB EDI 820`);
      addAuditEntry("SUBMIT_RENOM", "ReNom", card.id, `Re-nom submitted: ${card.mdqProposed} MMBtu (was ${card.mdqOriginal})`);
      setLoading(null);
    }, 1400);
  };

  const rejectCard = (card: ReNomCard) => {
    moveCard(card.id, "Rejected");
    if (selected?.id === card.id) setSelected(s => s ? { ...s, col: "Rejected" } : s);
    addToast("warn", "Re-Nom Rejected", `${card.id} rejected — original nomination preserved`);
    addAuditEntry("REJECT_RENOM", "ReNom", card.id, "AI proposal rejected by scheduler");
  };

  const saveRationale = () => {
    setCards(prev => prev.map(c => c.id === selected?.id ? { ...c, rationale: rationaleText, mdqProposed: Number(editedMdq) } : c));
    setSelected(s => s ? { ...s, rationale: rationaleText, mdqProposed: Number(editedMdq) } : s);
    setEditingRationale(false);
    addToast("success", "Re-Nom Updated", "Rationale and proposed MDQ saved");
    addAuditEntry("EDIT_RENOM", "ReNom", selected?.id || "", `Rationale updated, proposed MDQ set to ${editedMdq}`);
  };

  const colCards = (col: KanbanCol) => allCards.filter(c => c.col === col);

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">Re-Nominations</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">AI-driven re-nom proposals — drag cards or click to open drafting workspace</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-[13px]">
            <div className="pulse-dot w-2 h-2 rounded-full bg-[#00FF87]" />
            <span className="text-[#00FF87] font-medium mono">AI Monitoring Active</span>
          </div>
          <button className="btn-outline text-[13px]" onClick={() => addToast("success", "Exported", "All re-nom proposals exported to Excel")} data-testid="btn-export-renoms">
            Export All
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-3 h-full p-4 min-w-max">
          {KANBAN_COLS.map(col => {
            const style = colStyles[col];
            const cards = colCards(col);
            return (
              <div
                key={col}
                className={`flex flex-col w-64 bg-zinc-950 rounded-lg border ${style.border} overflow-hidden`}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); if (dragId) { moveCard(dragId, col); setDragId(null); } }}
                data-testid={`kanban-col-${col.replace(/\s/g, "-")}`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-800">
                  <span className={`text-[11px] font-bold uppercase tracking-widest ${style.header}`}>{col}</span>
                  <span className={`mono text-[11px] px-2 py-0.5 rounded-full font-bold ${style.count}`}>{cards.length}</span>
                </div>

                {/* Cards */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {cards.map(card => (
                    <div
                      key={card.id}
                      className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 cursor-pointer hover:border-zinc-600 transition-all select-none"
                      draggable
                      onDragStart={() => setDragId(card.id)}
                      onClick={() => openCard(card)}
                      data-testid={`card-renom-${card.id}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="mono text-[10px] text-[#00FF87]">{card.id}</span>
                        <span className="mono text-[10px] text-zinc-500">{card.confidence}%</span>
                      </div>
                      <div className="text-white text-[12px] font-semibold leading-tight mb-1">{card.shipper.split(" ").slice(0, 2).join(" ")}</div>
                      <div className="text-zinc-500 text-[11px] mb-2">{card.cycle} · {card.basis}</div>
                      <div className="flex items-center gap-1 mb-2">
                        <span className="mono text-zinc-500 text-[11px]">{card.mdqOriginal}</span>
                        <span className="text-zinc-600 text-[10px]">→</span>
                        <span className={`mono text-[11px] font-bold ${card.mdqProposed > card.mdqOriginal ? "text-[#00FF87]" : "text-[#FFB300]"}`}>{card.mdqProposed}</span>
                        <span className="text-zinc-600 text-[10px] ml-1">MMBtu</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] font-medium ${card.basisMove > 0 ? "text-[#FFB300]" : "text-[#00FF87]"}`}>
                          {card.basisMove > 0 ? "▲" : "▼"} {Math.abs(card.basisMove)}% basis
                        </span>
                      </div>
                      {/* Confidence bar */}
                      <div className="mt-2 h-0.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${card.confidence}%`, background: card.confidence >= 90 ? "#00FF87" : card.confidence >= 80 ? "#FFB300" : "#FF3D3D" }} />
                      </div>
                      <p className="text-[#B0B7C3] text-[11px] leading-tight mt-2 line-clamp-2" style={{ fontSize: "11px" }}>{card.rationale}</p>
                    </div>
                  ))}
                  {cards.length === 0 && (
                    <div className="text-zinc-700 text-[12px] text-center py-8">No cards</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Re-Nom Drafting Workspace Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.id || ""}
        subtitle={`${selected?.shipper} · ${selected?.cycle} Cycle · ${selected?.col}`}
        width={820}
      >
        {selected && (
          <div className="space-y-5">
            {/* Action Bar */}
            <div className="flex items-center gap-3">
              {(selected.col === "AI Proposed" || selected.col === "Pending Review") && (
                <>
                  <button className="btn-green text-[13px]" onClick={() => submitCard(selected)} disabled={loading === selected.id} data-testid="btn-submit-renom">
                    {loading === selected.id ? "Submitting…" : "✓ Submit Re-Nom"}
                  </button>
                  <button className="btn-outline text-[13px]" onClick={() => { setEditingRationale(true); }} data-testid="btn-edit-renom">
                    ✎ Edit
                  </button>
                  <button className="btn-danger text-[13px]" onClick={() => rejectCard(selected)} data-testid="btn-reject-renom">
                    ✕ Reject
                  </button>
                  <button className="btn-outline text-[13px]" onClick={() => { moveCard(selected.id, "Pending Review"); setSelected(s => s ? { ...s, col: "Pending Review" } : s); addToast("info", "Moved", `${selected.id} moved to Pending Review`); }}>
                    → Queue Review
                  </button>
                </>
              )}
              {selected.col === "Submitted" && <span className="tag-blue">SUBMITTED — AWAITING CONFIRMATION</span>}
              {selected.col === "Confirmed" && <span className="tag-green">CONFIRMED BY COUNTERPARTY</span>}
              {selected.col === "Rejected" && <span className="tag-red">REJECTED — NO ACTION REQUIRED</span>}
            </div>

            {/* Variance Data Panel */}
            <div className="card-dark p-4">
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-3">Variance Analysis</div>
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Original MDQ</div>
                  <div className="mono text-[18px] font-bold text-zinc-300 mt-1">{selected.mdqOriginal}</div>
                </div>
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Proposed MDQ</div>
                  <div className={`mono text-[18px] font-bold mt-1 ${selected.mdqProposed > selected.mdqOriginal ? "text-[#00FF87]" : "text-[#FFB300]"}`}>{selected.mdqProposed}</div>
                </div>
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">Basis Move</div>
                  <div className={`mono text-[18px] font-bold mt-1 ${selected.basisMove > 0 ? "text-[#FFB300]" : "text-[#00FF87]"}`}>
                    {selected.basisMove > 0 ? "+" : ""}{selected.basisMove}%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-zinc-500 text-[11px] uppercase tracking-widest">AI Confidence</div>
                  <div className={`mono text-[18px] font-bold mt-1 ${selected.confidence >= 90 ? "text-[#00FF87]" : selected.confidence >= 80 ? "text-[#FFB300]" : "text-[#FF3D3D]"}`}>{selected.confidence}%</div>
                </div>
              </div>
            </div>

            {/* Route Info */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Shipper">{selected.shipper}</Field>
              <Field label="Cycle">{selected.cycle}</Field>
              <Field label="Receipt Point">{selected.receiptPoint}</Field>
              <Field label="Delivery Point">{selected.deliveryPoint}</Field>
              <Field label="Basis Hub">{selected.basis}</Field>
              <Field label="Submitted At">{selected.submittedAt || "—"}</Field>
            </div>

            {/* Rationale */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-zinc-400 text-[11px] uppercase tracking-widest">AI Rationale</div>
                {!editingRationale && (selected.col === "AI Proposed" || selected.col === "Pending Review") && (
                  <button className="text-[#00FF87] text-[11px] hover:text-white" onClick={() => setEditingRationale(true)} data-testid="btn-edit-rationale">Edit Rationale</button>
                )}
              </div>
              {editingRationale ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-zinc-500 text-[11px] uppercase tracking-widest block mb-1">Proposed MDQ (MMBtu)</label>
                    <input className="input-dark w-full text-[13px]" type="number" value={editedMdq} onChange={e => setEditedMdq(e.target.value)} data-testid="input-edit-proposed-mdq" />
                  </div>
                  <textarea
                    className="input-dark w-full h-32 text-[13px] leading-relaxed resize-none"
                    value={rationaleText}
                    onChange={e => setRationaleText(e.target.value)}
                    placeholder="Enter rationale…"
                    data-testid="textarea-rationale"
                  />
                  <div className="flex gap-2">
                    <button className="btn-green text-[12px]" onClick={saveRationale} data-testid="btn-save-rationale">Save Changes</button>
                    <button className="btn-outline text-[12px]" onClick={() => setEditingRationale(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="card-dark p-4 border border-zinc-700">
                  <p className="text-[13px] text-[#B0B7C3] leading-relaxed">{selected.rationale}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
