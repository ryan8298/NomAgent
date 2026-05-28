import { useState } from "react";
import { useApp } from "@/lib/app-context";

type SettingsTab = "cycle_calendar" | "edi_endpoints" | "ai_model" | "roles" | "notifications" | "integrations" | "audit_log";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "cycle_calendar", label: "Cycle Calendar" },
  { id: "edi_endpoints", label: "NAESB EDI Endpoints" },
  { id: "ai_model", label: "AI Model Tuning" },
  { id: "roles", label: "User Roles & Permissions" },
  { id: "notifications", label: "Notification Routing" },
  { id: "integrations", label: "Integrations" },
  { id: "audit_log", label: "Audit Log" },
];

const ROLES = [
  { id: "scheduler", name: "Scheduler", users: 4, permissions: ["View Scheduling Board", "Submit Nominations", "File Re-Noms", "View EDI Inspector", "View Imbalances"] },
  { id: "commercial_manager", name: "Commercial Manager", users: 2, permissions: ["View Shippers", "Manage Contracts", "View Nominations", "View Imbalances", "View Reports"] },
  { id: "compliance_officer", name: "Compliance Officer", users: 1, permissions: ["View Cycle History", "View EDI Inspector", "Full Compliance Access", "Export FERC 567", "View Reports"] },
  { id: "operations_director", name: "Operations Director", users: 1, permissions: ["Full Access — All Sections", "User Management", "Settings Administration", "All Reports"] },
];

const AUDIT_LOG_ENTRIES = [
  { ts: "10:16:44", user: "J. Smith", action: "SUBMIT_NOM", entity: "NOM-2024-0590", detail: "ConocoPhillips ID1 nomination submitted — 475 MMBtu" },
  { ts: "10:14:22", user: "AI-Agent", action: "AUTO_CONFIRM", entity: "NOM-2024-0581", detail: "Pioneer EDI confirmation received — 380 MMBtu" },
  { ts: "10:11:05", user: "AI-Agent", action: "VARIANCE_DETECTED", entity: "RN-2024-002", detail: "Devon Energy +10% variance — re-nom proposal created" },
  { ts: "10:09:33", user: "M. Thompson", action: "EDIT_CONTRACT", entity: "CNT-2024-001", detail: "Pioneer MDQ updated 380 → 395 MMBtu" },
  { ts: "10:05:15", user: "AI-Agent", action: "SUBMIT_RENOM", entity: "RN-2024-005", detail: "Permian Resources re-nom submitted — 148 MMBtu" },
  { ts: "09:58:02", user: "J. Smith", action: "REJECT_RENOM", entity: "RN-2024-003", detail: "Apache Corporation re-nom rejected by scheduler" },
  { ts: "09:45:30", user: "S. Rivera", action: "EXPORT_REPORT", entity: "RPT-08", detail: "FERC Form 567 draft exported to PDF" },
  { ts: "09:30:00", user: "AI-Agent", action: "CYCLE_LOCKED", entity: "C-2024-092", detail: "ID1 cycle auto-locked — post-cycle review generated" },
  { ts: "09:22:10", user: "M. Thompson", action: "CREATE_CONTRACT", entity: "CNT-2024-013", detail: "New FT contract created for Coterra Energy — 240 MMBtu" },
  { ts: "08:46:12", user: "AI-Agent", action: "EDI_FAILURE", entity: "EDI-006", detail: "824 rejection for Vital Energy NOM-2024-0589 — segment error" },
];

export default function Settings() {
  const { addToast, addAuditEntry } = useApp();
  const [activeTab, setActiveTab] = useState<SettingsTab>("cycle_calendar");

  // Cycle Calendar state
  const [cycleTimes, setCycleTimes] = useState({ timely: "05:00", evening: "14:30", id1: "19:00", id2: "22:30" });
  // EDI state
  const [ediEndpoints, setEdiEndpoints] = useState({ host: "edi.naesb.org", port: "3000", protocol: "AS2", retryCount: "3", timeout: "30" });
  // AI state
  const [aiSettings, setAiSettings] = useState({ confidenceThreshold: "80", autoSubmit: false, varianceWindow: "12", maxReNoms: "5", model: "gpt-4o" });
  // Notifications
  const [notifSettings, setNotifSettings] = useState({ failedEdi: true, newReNom: true, cycleClose: true, oba: true, email: "ops@midstream.com", slack: "#scheduling-ops" });

  const save = (section: string, data?: Record<string, unknown>) => {
    addToast("success", "Settings Saved", `${section} settings updated`);
    addAuditEntry("UPDATE_SETTINGS", "Settings", section, `${section} configuration saved`);
  };

  const inputCls = "input-dark w-full text-[13px]";
  const labelCls = "text-zinc-500 text-[11px] uppercase tracking-widest block mb-1";

  return (
    <div className="flex h-full text-white overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Tab Sidebar */}
      <div className="w-52 border-r border-zinc-800 overflow-y-auto py-3">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors ${activeTab === tab.id ? "text-[#00FF87] bg-[#00FF87]/5 border-r-2 border-[#00FF87]" : "text-zinc-500 hover:text-white"}`}
            data-testid={`tab-settings-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-6">

        {/* Cycle Calendar */}
        {activeTab === "cycle_calendar" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <div className="section-title text-[14px]">Cycle Calendar Configuration</div>
              <div className="text-zinc-500 text-[13px] mt-1">Configure NAESB nomination cycle deadlines (all times in CST)</div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              {[
                { key: "timely" as const, label: "Timely Cycle Deadline", desc: "Primary nomination window" },
                { key: "evening" as const, label: "Evening Cycle Deadline", desc: "Intraday re-nomination window 1" },
                { key: "id1" as const, label: "ID1 Cycle Deadline", desc: "Intraday re-nomination window 2" },
                { key: "id2" as const, label: "ID2 Cycle Deadline", desc: "Late intraday window" },
              ].map(cycle => (
                <div key={cycle.key} className="card-dark p-4">
                  <label className={labelCls}>{cycle.label}</label>
                  <div className="text-zinc-500 text-[11px] mb-2">{cycle.desc}</div>
                  <input
                    className={inputCls}
                    type="time"
                    value={cycleTimes[cycle.key]}
                    onChange={e => setCycleTimes(p => ({ ...p, [cycle.key]: e.target.value }))}
                    data-testid={`input-cycle-${cycle.key}`}
                  />
                </div>
              ))}
            </div>
            <div className="card-dark p-4">
              <label className={labelCls}>Demo Cycle Duration (minutes)</label>
              <div className="text-zinc-500 text-[11px] mb-2">For demo purposes — how often the countdown clock resets</div>
              <input className={inputCls} type="number" defaultValue={4} data-testid="input-demo-cycle" />
            </div>
            <div className="card-dark p-4">
              <label className={labelCls}>Gas Day Start Time</label>
              <select className="select-dark w-full text-[13px]">
                <option>09:00 CST (standard)</option>
                <option>10:00 CST</option>
              </select>
            </div>
            <button className="btn-green text-[13px]" onClick={() => save("Cycle Calendar")} data-testid="btn-save-cycle-calendar">Save Cycle Calendar</button>
          </div>
        )}

        {/* EDI Endpoints */}
        {activeTab === "edi_endpoints" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <div className="section-title text-[14px]">NAESB EDI Endpoints</div>
              <div className="text-zinc-500 text-[13px] mt-1">Configure AS2/EDI transmission settings</div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div><label className={labelCls}>EDI Gateway Host</label><input className={inputCls} value={ediEndpoints.host} onChange={e => setEdiEndpoints(p => ({ ...p, host: e.target.value }))} data-testid="input-edi-host" /></div>
              <div><label className={labelCls}>Port</label><input className={inputCls} type="number" value={ediEndpoints.port} onChange={e => setEdiEndpoints(p => ({ ...p, port: e.target.value }))} data-testid="input-edi-port" /></div>
              <div><label className={labelCls}>Protocol</label>
                <select className="select-dark w-full text-[13px]" value={ediEndpoints.protocol} onChange={e => setEdiEndpoints(p => ({ ...p, protocol: e.target.value }))}>
                  <option>AS2</option><option>SFTP</option><option>VAN</option>
                </select>
              </div>
              <div><label className={labelCls}>Retry Count</label><input className={inputCls} type="number" value={ediEndpoints.retryCount} onChange={e => setEdiEndpoints(p => ({ ...p, retryCount: e.target.value }))} /></div>
              <div><label className={labelCls}>Timeout (seconds)</label><input className={inputCls} type="number" value={ediEndpoints.timeout} onChange={e => setEdiEndpoints(p => ({ ...p, timeout: e.target.value }))} /></div>
              <div><label className={labelCls}>ANSI X12 Version</label>
                <select className="select-dark w-full text-[13px]"><option>4010 (standard)</option><option>5010</option></select>
              </div>
            </div>
            <div className="card-dark p-4">
              <label className={labelCls}>Sender EDI ID (ISA06)</label>
              <input className={inputCls} defaultValue="NOMAGT01" data-testid="input-edi-sender-id" />
            </div>
            <div className="flex gap-3">
              <button className="btn-green text-[13px]" onClick={() => save("EDI Endpoints")} data-testid="btn-save-edi">Save EDI Settings</button>
              <button className="btn-outline text-[13px]" onClick={() => { addToast("info", "Testing…", "Sending EDI test ping to gateway…"); setTimeout(() => addToast("success", "Test Passed", "EDI gateway responded in 142ms"), 1400); }} data-testid="btn-test-edi">Test Connection</button>
            </div>
          </div>
        )}

        {/* AI Model Tuning */}
        {activeTab === "ai_model" && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <div className="section-title text-[14px]">AI Model Tuning</div>
              <div className="text-zinc-500 text-[13px] mt-1">Configure NomAgent AI behavior and autonomous thresholds</div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Base Model</label>
                <select className="select-dark w-full text-[13px]" value={aiSettings.model} onChange={e => setAiSettings(p => ({ ...p, model: e.target.value }))} data-testid="select-ai-model">
                  <option value="gpt-4o">GPT-4o (default)</option>
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Confidence Threshold (%)</label>
                <input className={inputCls} type="number" value={aiSettings.confidenceThreshold} onChange={e => setAiSettings(p => ({ ...p, confidenceThreshold: e.target.value }))} data-testid="input-confidence-threshold" />
                <div className="text-zinc-600 text-[11px] mt-1">Re-noms below this threshold require manual review</div>
              </div>
              <div>
                <label className={labelCls}>Variance Detection Window (seconds)</label>
                <input className={inputCls} type="number" value={aiSettings.varianceWindow} onChange={e => setAiSettings(p => ({ ...p, varianceWindow: e.target.value }))} data-testid="input-variance-window" />
              </div>
              <div>
                <label className={labelCls}>Max AI Re-Noms per Cycle</label>
                <input className={inputCls} type="number" value={aiSettings.maxReNoms} onChange={e => setAiSettings(p => ({ ...p, maxReNoms: e.target.value }))} />
              </div>
            </div>
            <div className="card-dark p-4 flex items-center justify-between">
              <div>
                <div className="text-white text-[13px] font-medium">Auto-Submit High-Confidence Re-Noms</div>
                <div className="text-zinc-500 text-[12px] mt-0.5">Automatically submit re-noms above confidence threshold without scheduler review</div>
              </div>
              <button
                onClick={() => setAiSettings(p => ({ ...p, autoSubmit: !p.autoSubmit }))}
                className={`relative w-12 h-6 rounded-full transition-colors ${aiSettings.autoSubmit ? "bg-[#00FF87]" : "bg-zinc-700"}`}
                data-testid="toggle-auto-submit"
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${aiSettings.autoSubmit ? "left-7" : "left-1"}`} />
              </button>
            </div>
            <button className="btn-green text-[13px]" onClick={() => save("AI Model")} data-testid="btn-save-ai">Save AI Settings</button>
          </div>
        )}

        {/* Roles & Permissions */}
        {activeTab === "roles" && (
          <div className="space-y-4 max-w-3xl">
            <div>
              <div className="section-title text-[14px]">User Roles & Permissions</div>
              <div className="text-zinc-500 text-[13px] mt-1">Manage role-based access control</div>
            </div>
            {ROLES.map(role => (
              <div key={role.id} className="card-dark p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-white font-semibold text-[15px]">{role.name}</div>
                    <div className="text-zinc-500 text-[12px] mt-0.5">{role.users} user{role.users !== 1 ? "s" : ""} assigned</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-outline text-[12px]" onClick={() => addToast("info", "Edit Role", `Editing permissions for ${role.name}`)} data-testid={`btn-edit-role-${role.id}`}>Edit</button>
                    <button className="btn-outline text-[12px]" onClick={() => addToast("info", "Manage Users", `Managing users for ${role.name}`)} data-testid={`btn-users-role-${role.id}`}>Manage Users</button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {role.permissions.map(p => <span key={p} className="tag-grey text-[11px]">{p}</span>)}
                </div>
              </div>
            ))}
            <button className="btn-green text-[13px]" onClick={() => addToast("info", "Create Role", "New role creation form opening…")} data-testid="btn-create-role">+ Create Role</button>
          </div>
        )}

        {/* Notification Routing */}
        {activeTab === "notifications" && (
          <div className="space-y-5 max-w-2xl">
            <div>
              <div className="section-title text-[14px]">Notification Routing</div>
              <div className="text-zinc-500 text-[13px] mt-1">Configure alerts and delivery channels</div>
            </div>
            <div className="card-dark p-5">
              <div className="text-zinc-400 text-[11px] uppercase tracking-widest mb-4">Alert Toggles</div>
              <div className="space-y-3">
                {[
                  { key: "failedEdi" as const, label: "Failed EDI Transmission", desc: "Alert when 824 rejection received" },
                  { key: "newReNom" as const, label: "New AI Re-Nom Proposal", desc: "Alert when AI creates a new re-nom proposal" },
                  { key: "cycleClose" as const, label: "Cycle Close Warning", desc: "Alert 15 min before cycle deadline" },
                  { key: "oba" as const, label: "OBA Breach Detected", desc: "Alert when imbalance exceeds tolerance" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-2 border-b border-zinc-800">
                    <div>
                      <div className="text-white text-[13px]">{item.label}</div>
                      <div className="text-zinc-500 text-[11px]">{item.desc}</div>
                    </div>
                    <button
                      onClick={() => setNotifSettings(p => ({ ...p, [item.key]: !p[item.key] }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${notifSettings[item.key] ? "bg-[#00FF87]" : "bg-zinc-700"}`}
                      data-testid={`toggle-notif-${item.key}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${notifSettings[item.key] ? "left-7" : "left-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Email Recipients</label><input className={inputCls} value={notifSettings.email} onChange={e => setNotifSettings(p => ({ ...p, email: e.target.value }))} placeholder="ops@company.com" data-testid="input-notif-email" /></div>
              <div><label className={labelCls}>Slack Channel</label><input className={inputCls} value={notifSettings.slack} onChange={e => setNotifSettings(p => ({ ...p, slack: e.target.value }))} placeholder="#channel" data-testid="input-notif-slack" /></div>
            </div>
            <button className="btn-green text-[13px]" onClick={() => save("Notifications")} data-testid="btn-save-notifications">Save Notification Settings</button>
          </div>
        )}

        {/* Integrations */}
        {activeTab === "integrations" && (
          <div className="space-y-4 max-w-3xl">
            <div>
              <div className="section-title text-[14px]">Integrations</div>
              <div className="text-zinc-500 text-[13px] mt-1">Connect NomAgent to upstream and downstream systems</div>
            </div>
            {[
              { name: "Microsoft Dynamics 365", type: "ERP / Finance", status: "connected", icon: "⚙", detail: "Syncing contract and invoice data every 15 minutes" },
              { name: "Bentek Energy Analytics", type: "Market Data", status: "connected", icon: "📊", detail: "Real-time Waha and Midland basis prices. Last sync: 10:15 CST" },
              { name: "SCADA Pipeline Monitor", type: "Operations", status: "connected", icon: "🔌", detail: "Live telemetry from 8 interconnect nodes. Polling interval: 60s" },
              { name: "ICE Natural Gas Trading", type: "Trading Platform", status: "disconnected", icon: "📈", detail: "Not configured — connect to pull live spot prices" },
              { name: "Bloomberg Terminal API", type: "Market Data", status: "disconnected", icon: "🔵", detail: "Not configured" },
              { name: "SharePoint Document Store", type: "Document Management", status: "connected", icon: "📁", detail: "FERC filing archive and contract repository synced" },
            ].map(intg => (
              <div key={intg.name} className="card-dark p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-2xl">{intg.icon}</div>
                  <div>
                    <div className="text-white font-semibold text-[14px]">{intg.name}</div>
                    <div className="text-zinc-500 text-[12px]">{intg.type}</div>
                    <div className="text-zinc-600 text-[11px] mt-0.5">{intg.detail}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={intg.status === "connected" ? "tag-green" : "tag-grey"}>{intg.status.toUpperCase()}</span>
                  <button
                    className="btn-outline text-[12px]"
                    onClick={() => { intg.status === "connected" ? addToast("warn", "Disconnecting…", `${intg.name} integration paused`) : addToast("info", "Connecting…", `Opening ${intg.name} authentication flow`); }}
                    data-testid={`btn-intg-${intg.name.replace(/\s/g, "-")}`}
                  >
                    {intg.status === "connected" ? "Disconnect" : "Connect"}
                  </button>
                  {intg.status === "connected" && (
                    <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Sync Complete", `${intg.name} data refreshed`)} data-testid={`btn-sync-${intg.name.replace(/\s/g, "-")}`}>Sync Now</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Audit Log */}
        {activeTab === "audit_log" && (
          <div className="space-y-4 max-w-4xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="section-title text-[14px]">Audit Log</div>
                <div className="text-zinc-500 text-[13px] mt-1">Complete activity history — all actions, all users</div>
              </div>
              <button className="btn-outline text-[12px]" onClick={() => addToast("success", "Exported", "Audit log exported to CSV")} data-testid="btn-export-audit">Export CSV</button>
            </div>
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-zinc-800">
                  {["Timestamp", "User", "Action", "Entity", "Detail"].map(h => (
                    <th key={h} className="text-left px-3 py-2 text-zinc-600 uppercase text-[11px]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {AUDIT_LOG_ENTRIES.map((e, i) => (
                  <tr key={i} className="border-b border-zinc-900 hover:bg-zinc-900/50">
                    <td className="px-3 py-2 mono text-zinc-400">{e.ts}</td>
                    <td className="px-3 py-2 text-white font-medium">{e.user}</td>
                    <td className="px-3 py-2"><span className="tag-blue text-[10px]">{e.action}</span></td>
                    <td className="px-3 py-2 mono text-[#00FF87] text-[11px]">{e.entity}</td>
                    <td className="px-3 py-2 text-zinc-400 text-[12px]">{e.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
