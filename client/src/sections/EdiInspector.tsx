import { useState, useMemo } from "react";
import { useApp } from "@/lib/app-context";
import { Drawer, Field } from "@/components/Drawer";

interface EdiMessage {
  id: string; ts: string; direction: "IN" | "OUT"; counterparty: string; formType: string;
  status: "OK" | "PENDING" | "FAILED"; latencyMs: number; nomId: string;
  xmlPayload: string; parseResult: string; actionsTriggered: string[];
}

const FORM_COLORS: Record<string, string> = {
  "820 NOM": "tag-blue", "850 CONFIRM": "tag-green", "997 ACK": "tag-grey",
  "824 REJECT": "tag-red", "820 RENOM": "tag-purple", "867 SUMMARY": "tag-amber",
};

const EDI_MESSAGES: EdiMessage[] = [
  {
    id: "EDI-001", ts: "10:16:00", direction: "IN", counterparty: "ConocoPhillips (BA-0012)", formType: "850 CONFIRM", status: "OK", latencyMs: 142, nomId: "NOM-2024-0590",
    xmlPayload: `<X12_850>
  <ISA>
    <senderQual>ZZ</senderQual><senderID>COPNOMAG</senderID>
    <receiverQual>ZZ</receiverQual><receiverID>NOMAGT01</receiverID>
    <ts>20240428T101600</ts><controlNum>000000001</controlNum>
  </ISA>
  <ST><transactionSet>850</transactionSet><controlNum>0001</controlNum></ST>
  <BEG>
    <purposeCode>00</purposeCode>
    <type>SA</type><nomID>NOM-2024-0590</nomID>
    <gasDay>2024-04-28</gasDay>
  </BEG>
  <REF><qualifier>CN</qualifier><value>CNT-2024-010</value></REF>
  <N1><idQual>SH</idQual><name>CONOCOPHILLIPS</name></N1>
  <QTY>
    <qualifier>47</qualifier>
    <qty>475</qty><uom>MCF</uom>
  </QTY>
  <DTM>
    <qualifier>D8</qualifier><date>20240428</date>
    <time>101600</time>
  </DTM>
</X12_850>`,
    parseResult: "Parsed OK — 850 Confirmation accepted. Qty 475 MCF confirmed for NOM-2024-0590.",
    actionsTriggered: ["NOM-2024-0590 status → CONFIRMED", "Auto-confirm counter incremented", "Audit log entry created"],
  },
  {
    id: "EDI-002", ts: "10:14:22", direction: "IN", counterparty: "Pioneer Natural Resources (BA-0042)", formType: "850 CONFIRM", status: "OK", latencyMs: 98, nomId: "NOM-2024-0581",
    xmlPayload: `<X12_850>
  <ISA>
    <senderQual>ZZ</senderQual><senderID>PXDNOMSCH</senderID>
    <receiverQual>ZZ</receiverQual><receiverID>NOMAGT01</receiverID>
    <ts>20240428T101422</ts><controlNum>000000002</controlNum>
  </ISA>
  <ST><transactionSet>850</transactionSet><controlNum>0002</controlNum></ST>
  <BEG>
    <purposeCode>00</purposeCode><type>SA</type>
    <nomID>NOM-2024-0581</nomID><gasDay>2024-04-28</gasDay>
  </BEG>
  <REF><qualifier>CN</qualifier><value>CNT-2024-001</value></REF>
  <N1><idQual>SH</idQual><name>PIONEER NATURAL RESOURCES</name></N1>
  <QTY><qualifier>47</qualifier><qty>380</qty><uom>MCF</uom></QTY>
</X12_850>`,
    parseResult: "Parsed OK — 850 Confirmation received. Qty 380 MCF confirmed.",
    actionsTriggered: ["NOM-2024-0581 status → CONFIRMED", "Scheduling board updated"],
  },
  {
    id: "EDI-003", ts: "10:11:44", direction: "IN", counterparty: "Devon Energy (BA-0091)", formType: "850 CONFIRM", status: "OK", latencyMs: 201, nomId: "NOM-2024-0582",
    xmlPayload: `<X12_850>
  <ISA><senderID>DVNENOMAG</senderID><receiverID>NOMAGT01</receiverID><ts>20240428T101144</ts></ISA>
  <BEG><nomID>NOM-2024-0582</nomID><gasDay>2024-04-28</gasDay></BEG>
  <QTY><qualifier>47</qualifier><qty>261</qty><uom>MCF</uom></QTY>
  <DTM><qualifier>D8</qualifier><date>20240428</date></DTM>
</X12_850>`,
    parseResult: "Parsed OK — Partial confirmation 261/290 MCF. Variance flagged for AI review.",
    actionsTriggered: ["NOM-2024-0582 partially confirmed (261 MCF)", "AI variance detection triggered", "Re-nom proposal created: RN-2024-002"],
  },
  {
    id: "EDI-004", ts: "10:09:00", direction: "IN", counterparty: "EOG Resources (BA-0077)", formType: "850 CONFIRM", status: "OK", latencyMs: 115, nomId: "NOM-2024-0583",
    xmlPayload: `<X12_850>
  <ISA><senderID>EOGRESGAS</senderID><receiverID>NOMAGT01</receiverID></ISA>
  <BEG><nomID>NOM-2024-0583</nomID></BEG>
  <QTY><qualifier>47</qualifier><qty>245</qty><uom>MCF</uom></QTY>
</X12_850>`,
    parseResult: "Parsed OK — Full confirmation 245 MCF.",
    actionsTriggered: ["NOM-2024-0583 status → CONFIRMED"],
  },
  {
    id: "EDI-005", ts: "09:47:05", direction: "OUT", counterparty: "Pioneer Natural Resources (BA-0042)", formType: "820 NOM", status: "OK", latencyMs: 77, nomId: "NOM-2024-0581",
    xmlPayload: `<X12_820>
  <ISA><senderID>NOMAGT01</senderID><receiverID>PXDNOMSCH</receiverID><ts>20240428T094705</ts></ISA>
  <BEG><type>820</type><nomID>NOM-2024-0581</nomID><gasDay>2024-04-28</gasDay><cycle>ID1</cycle></BEG>
  <REF><qualifier>CN</qualifier><value>CNT-2024-001</value></REF>
  <QTY><qualifier>47</qualifier><qty>380</qty><uom>MCF</uom></QTY>
  <N1><idQual>RP</idQual><name>WAHA HUB</name></N1>
  <N1><idQual>DP</idQual><name>KINDER WAHA</name></N1>
</X12_820>`,
    parseResult: "820 Nomination filed successfully. Awaiting 850 confirmation or 824 rejection.",
    actionsTriggered: ["Nomination NOM-2024-0581 submitted", "Awaiting counterparty confirmation"],
  },
  {
    id: "EDI-006", ts: "08:46:12", direction: "IN", counterparty: "Vital Energy (BA-0101)", formType: "824 REJECT", status: "FAILED", latencyMs: 5012, nomId: "NOM-2024-0589",
    xmlPayload: `<X12_824>
  <ISA><senderID>VITLENG01</senderID><receiverID>NOMAGT01</receiverID><ts>20240428T084612</ts></ISA>
  <BGN><type>824</type><referenceID>NOM-2024-0589</referenceID></BGN>
  <OTI>
    <appAckCode>E3</appAckCode>
    <refQual>CN</refQual><refID>CNT-2024-009</refID>
    <errorCode>007</errorCode>
    <errorText>SEGMENT SEQUENCING ERROR IN 820 TRANSACTION SET — LOOP 2000 OUT OF SEQUENCE</errorText>
  </OTI>
</X12_824>`,
    parseResult: "ERROR: 824 Application Rejection received. Error code 007 — segment sequencing error. Retry required.",
    actionsTriggered: ["NOM-2024-0589 status → FAILED", "Alert sent to scheduler", "Retry queued in outbound EDI stack"],
  },
  {
    id: "EDI-007", ts: "08:30:11", direction: "IN", counterparty: "Pioneer Natural Resources (BA-0042)", formType: "997 ACK", status: "OK", latencyMs: 44, nomId: "NOM-2024-0581",
    xmlPayload: `<X12_997>
  <ISA><senderID>PXDNOMSCH</senderID><receiverID>NOMAGT01</receiverID></ISA>
  <AK1><transactionSetID>820</transactionSetID><groupControlNum>0001</groupControlNum></AK1>
  <AK9><ackCode>A</ackCode></AK9>
</X12_997>`,
    parseResult: "997 Functional Acknowledgement received. 820 accepted by trading partner.",
    actionsTriggered: ["EDI 820 acknowledged by PXDNOMSCH"],
  },
  {
    id: "EDI-008", ts: "10:05:30", direction: "OUT", counterparty: "Permian Resources (BA-0093)", formType: "820 RENOM", status: "PENDING", latencyMs: 0, nomId: "NOM-2024-0588",
    xmlPayload: `<X12_820>
  <ISA><senderID>NOMAGT01</senderID><receiverID>PERMRES01</receiverID><ts>20240428T100530</ts></ISA>
  <BEG><type>820</type><nomID>NOM-2024-0588</nomID><gasDay>2024-04-28</gasDay><cycle>ID1</cycle><purpose>RE-NOMINATION</purpose></BEG>
  <QTY><qualifier>47</qualifier><qty>148</qty><uom>MCF</uom></QTY>
</X12_820>`,
    parseResult: "Re-nomination 820 transmitted. Awaiting 997 ACK from counterparty.",
    actionsTriggered: ["Re-nom RN-2024-005 submitted via EDI"],
  },
];

export default function EdiInspector() {
  const { addToast, addAuditEntry, ediMessages: ctxMessages } = useApp();
  const [selected, setSelected] = useState<EdiMessage | null>(null);
  const [dirFilter, setDirFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formFilter, setFormFilter] = useState("all");
  const [loading, setLoading] = useState<string | null>(null);

  const allMessages = useMemo(() => {
    const FORM_MAP: Record<string, string> = { NOM: "820 NOM", CONF: "850 CONFIRM", ACK: "997 ACK", SCHED: "867 SUMMARY", BAL: "820 RENOM", REJECT: "824 REJECT" };
    const DIR_MAP: Record<string, "IN" | "OUT"> = { in: "IN", out: "OUT", IN: "IN", OUT: "OUT" };
    const STATUS_MAP: Record<string, "OK" | "PENDING" | "FAILED"> = { ok: "OK", pending: "PENDING", failed: "FAILED", OK: "OK", PENDING: "PENDING", FAILED: "FAILED" };
    const ctxEdi: EdiMessage[] = (ctxMessages || []).map(m => {
      const ts = (m as any).timestamp || (m as any).ts || "--:--";
      const formRaw = (m as any).formType || "NOM";
      const formMapped = FORM_MAP[formRaw] || formRaw;
      const dirRaw = (m as any).direction || "out";
      const dirMapped = DIR_MAP[dirRaw] || "OUT";
      const statusRaw = (m as any).status || "ok";
      const statusMapped = STATUS_MAP[statusRaw] || "OK";
      const shortTs = ts.includes(" ") ? ts.split(" ")[1]?.slice(0, 8) : ts;
      return {
        id: m.id, ts: shortTs, direction: dirMapped,
        counterparty: m.counterparty || "Unknown", formType: formMapped, status: statusMapped,
        latencyMs: m.latencyMs || 0, nomId: (m as any).nominationId || "",
        xmlPayload: (m as any).xmlPayload || `<X12_${formMapped.replace(/\s/g, "_")}>\n  <!-- Auto-generated -->\n  <ISA><ts>${shortTs}</ts></ISA>\n  <BEG><counterparty>${m.counterparty}</counterparty></BEG>\n</X12_${formMapped.replace(/\s/g, "_")}>`,
        parseResult: statusMapped === "OK" ? "Parsed OK — message accepted." : "Error — parsing failed.",
        actionsTriggered: statusMapped === "OK" ? ["Nomination status updated", "Audit log entry created"] : ["Alert triggered"],
      };
    });

    const ctxIds = new Set(ctxEdi.map(m => m.id));
    return [...ctxEdi, ...EDI_MESSAGES.filter(m => !ctxIds.has(m.id))].sort((a, b) => b.ts.localeCompare(a.ts));
  }, [ctxMessages]);

  const filtered = useMemo(() => {
    return allMessages.filter(m => {
      const matchDir = dirFilter === "all" || m.direction === dirFilter;
      const matchStatus = statusFilter === "all" || m.status === statusFilter;
      const matchForm = formFilter === "all" || m.formType.startsWith(formFilter);
      return matchDir && matchStatus && matchForm;
    });
  }, [allMessages, dirFilter, statusFilter, formFilter]);

  const retryMessage = (msg: EdiMessage) => {
    setLoading(msg.id);
    setTimeout(() => {
      setLoading(null);
      addToast("success", "Retry Successful", `EDI ${msg.formType} re-transmitted to ${msg.counterparty}`);
      addAuditEntry("RETRY_EDI", "EDI", msg.id, `Failed ${msg.formType} retransmitted to ${msg.counterparty}`);
    }, 1400);
  };

  const statusTag = (s: string) => {
    if (s === "OK") return <span className="tag-green">OK</span>;
    if (s === "PENDING") return <span className="tag-amber">PENDING</span>;
    return <span className="tag-red">FAILED</span>;
  };

  return (
    <div className="flex flex-col h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div>
          <div className="section-title">NAESB EDI Inspector</div>
          <div className="text-zinc-500 text-[13px] mt-0.5">Last 24-hour message log — click any row to inspect payload</div>
        </div>
        <div className="flex items-center gap-3">
          <select className="select-dark text-[12px]" value={dirFilter} onChange={e => setDirFilter(e.target.value)} data-testid="select-edi-dir">
            <option value="all">All Directions</option>
            <option value="IN">Inbound</option>
            <option value="OUT">Outbound</option>
          </select>
          <select className="select-dark text-[12px]" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} data-testid="select-edi-status">
            <option value="all">All Status</option>
            <option value="OK">OK</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
          <select className="select-dark text-[12px]" value={formFilter} onChange={e => setFormFilter(e.target.value)} data-testid="select-edi-form">
            <option value="all">All Form Types</option>
            <option value="820">820 (Nom)</option>
            <option value="850">850 (Confirm)</option>
            <option value="824">824 (Reject)</option>
            <option value="997">997 (ACK)</option>
          </select>
          <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Exported", "EDI log exported")} data-testid="btn-export-edi">
            Export Log
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-px border-b border-zinc-800 bg-zinc-800">
        {[
          { label: "MESSAGES (24h)", value: String(allMessages.length) },
          { label: "CONFIRMED OK", value: String(allMessages.filter(m => m.status === "OK").length) },
          { label: "PENDING", value: String(allMessages.filter(m => m.status === "PENDING").length) },
          { label: "FAILED", value: String(allMessages.filter(m => m.status === "FAILED").length) },
        ].map(s => (
          <div key={s.label} className="px-6 py-4" style={{ background: '#0A0E1A' }}>
            <div className="text-zinc-500 text-[11px] uppercase tracking-widest">{s.label}</div>
            <div className={`mono text-[20px] font-bold mt-1 ${s.label === "FAILED" ? "text-[#FF3D3D]" : s.label === "PENDING" ? "text-[#FFB300]" : "text-[#00FF87]"}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Message Log Table */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[13px]" data-testid="table-edi-log">
          <thead className="sticky top-0 bg-zinc-950 z-10">
            <tr className="border-b border-zinc-800">
              {["Timestamp", "Dir", "Counterparty", "Form Type", "Nom ID", "Status", "Latency", "Action"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-zinc-500 font-medium text-[11px] tracking-widest uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(msg => (
              <tr key={msg.id} className="table-row-hover border-b border-zinc-900 cursor-pointer" onClick={() => setSelected(msg)} data-testid={`row-edi-${msg.id}`}>
                <td className="px-4 py-3 mono text-zinc-300">{msg.ts}</td>
                <td className="px-4 py-3">
                  <span className={msg.direction === "IN" ? "tag-blue" : "tag-purple"}>{msg.direction}</span>
                </td>
                <td className="px-4 py-3 text-white text-[13px]">{msg.counterparty}</td>
                <td className="px-4 py-3">
                  <span className={FORM_COLORS[msg.formType] || "tag-grey"}>{msg.formType}</span>
                </td>
                <td className="px-4 py-3 mono text-zinc-400 text-[12px]">{msg.nomId || "—"}</td>
                <td className="px-4 py-3">{statusTag(msg.status)}</td>
                <td className="px-4 py-3 mono text-zinc-400">{msg.latencyMs > 0 ? `${msg.latencyMs}ms` : "—"}</td>
                <td className="px-4 py-3">
                  {msg.status === "FAILED" ? (
                    <button
                      className="text-[#FF3D3D] hover:text-white text-[12px] font-medium transition-colors"
                      onClick={e => { e.stopPropagation(); retryMessage(msg); }}
                      disabled={loading === msg.id}
                      data-testid={`btn-retry-edi-${msg.id}`}
                    >
                      {loading === msg.id ? "Retrying…" : "Retry →"}
                    </button>
                  ) : (
                    <button className="text-[#00FF87] hover:text-white text-[12px] transition-colors" onClick={e => { e.stopPropagation(); setSelected(msg); }}>
                      Inspect →
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* EDI Payload Drawer */}
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`${selected?.formType} — ${selected?.id}`} subtitle={`${selected?.counterparty} · ${selected?.ts}`} width={860}>
        {selected && (
          <div className="space-y-5">
            {/* Meta */}
            <div className="grid grid-cols-3 gap-3">
              <Field label="Direction"><span className={selected.direction === "IN" ? "tag-blue" : "tag-purple"}>{selected.direction}</span></Field>
              <Field label="Form Type">{selected.formType}</Field>
              <Field label="Status">{statusTag(selected.status)}</Field>
              <Field label="Counterparty">{selected.counterparty}</Field>
              <Field label="Nom ID">{selected.nomId || "—"}</Field>
              <Field label="Latency">{selected.latencyMs > 0 ? `${selected.latencyMs}ms` : "—"}</Field>
            </div>

            {/* Parse Result */}
            <div className={`card-dark p-3 border ${selected.status === "FAILED" ? "border-[#FF3D3D]/30" : "border-[#00FF87]/20"}`}>
              <div className="text-zinc-500 text-[11px] uppercase tracking-widest mb-1">Parse Result</div>
              <p className={`text-[13px] ${selected.status === "FAILED" ? "text-[#FF3D3D]" : "text-[#B0B7C3]"}`}>{selected.parseResult}</p>
            </div>

            {/* XML Payload Viewer */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">XML Payload</div>
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 overflow-x-auto text-[12px] leading-relaxed font-mono text-zinc-300 max-h-64 overflow-y-auto">
                {selected.xmlPayload.split("\n").map((line, i) => {
                  const isTag = line.trim().startsWith("<");
                  const isValue = !line.trim().startsWith("<") && line.trim() !== "";
                  const tagColor = line.includes("</") ? "#71717a" : isTag ? "#60a5fa" : "#a1a1aa";
                  return (
                    <span key={i} style={{ color: isValue ? "#00FF87" : tagColor }}>
                      {line}{"\n"}
                    </span>
                  );
                })}
              </pre>
              <button className="btn-outline text-[12px] mt-2" onClick={() => { navigator.clipboard?.writeText(selected.xmlPayload); addToast("success", "Copied", "XML payload copied to clipboard"); }} data-testid="btn-copy-xml">
                Copy XML
              </button>
            </div>

            {/* Actions Triggered */}
            <div>
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-2">Actions Triggered</div>
              <div className="space-y-1">
                {selected.actionsTriggered.map((a, i) => (
                  <div key={i} className="flex items-center gap-2 text-[13px]">
                    <span className="text-[#00FF87]">✓</span>
                    <span className="text-zinc-300">{a}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Retry for failed */}
            {selected.status === "FAILED" && (
              <button
                className="btn-danger w-full text-[13px]"
                onClick={() => retryMessage(selected)}
                disabled={loading === selected.id}
                data-testid="btn-retry-failed"
              >
                {loading === selected.id ? "Retrying EDI Transmission…" : "Retry Failed Message"}
              </button>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
