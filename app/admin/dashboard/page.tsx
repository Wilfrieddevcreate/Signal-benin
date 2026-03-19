"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineInboxStack,
  HiOutlineCog6Tooth,
  HiOutlineXMark,
  HiOutlineTrash,
  HiOutlineArrowsUpDown,
  HiOutlineChevronLeft,
  HiOutlineArrowPath,
} from "react-icons/hi2";
import Input from "@/components/ui/input";
import LogoIcon from "@/components/ui/logo-icon";
import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import CategoryIcon from "@/components/ui/category-icon";
import { TableSkeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/ui/empty-state";
import {
  CATEGORIES,
  STATUSES,
  PRIORITIES,
  getCategoryLabel,
  getStatusInfo,
  getPriorityInfo,
} from "@/lib/constants";

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  address: string;
  status: string;
  priority: string;
  createdAt: string;
  latitude: number | null;
  longitude: number | null;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDate().toString().padStart(2, "0");
  const months = ["jan", "fév", "mar", "avr", "mai", "jun", "jul", "aoû", "sep", "oct", "nov", "déc"];
  return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateLong(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDate();
  const months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

const PRIORITY_ORDER: Record<string, number> = { urgent: 0, high: 1, normal: 2, low: 3 };

export default function AdminDashboard() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Report | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "priority">("date");
  const [updating, setUpdating] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");

  // Settings
  const [showSettings, setShowSettings] = useState(false);
  const [settingsEmail, setSettingsEmail] = useState("");
  const [settingsPassword, setSettingsPassword] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/me").then(async (res) => {
      if (!res.ok) { router.push("/admin/login"); return; }
      const data = await res.json();
      setAdminEmail(data.email);
    });
  }, [router]);

  useEffect(() => {
    let active = true;
    async function fetchReports() {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (priorityFilter) params.set("priority", priorityFilter);
      const res = await fetch(`/api/reports?${params}`);
      const data: Report[] = await res.json();
      if (!active) return;
      setReports(data);
      setLoading(false);
    }
    fetchReports();
    return () => { active = false; };
  }, [categoryFilter, statusFilter, priorityFilter]);

  async function refreshReports() {
    setRefreshing(true);
    const params = new URLSearchParams();
    if (categoryFilter) params.set("category", categoryFilter);
    if (statusFilter) params.set("status", statusFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    const res = await fetch(`/api/reports?${params}`);
    const data: Report[] = await res.json();
    setReports(data);
    setRefreshing(false);
  }

  // Client-side sort
  const sortedReports = [...reports].sort((a, b) => {
    if (sortBy === "priority") {
      const diff = (PRIORITY_ORDER[a.priority] ?? 2) - (PRIORITY_ORDER[b.priority] ?? 2);
      if (diff !== 0) return diff;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  async function updateField(id: string, field: "status" | "priority", value: string) {
    setUpdating(id);
    const res = await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      const updated = await res.json();
      setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
      if (selected?.id === id) setSelected(updated);
    }
    setUpdating(null);
  }

  async function deleteReport(id: string) {
    if (!confirm("Supprimer définitivement ce signalement ?")) return;
    await fetch(`/api/reports/${id}`, { method: "DELETE" });
    setReports((prev) => prev.filter((r) => r.id !== id));
    if (selected?.id === id) setSelected(null);
  }

  async function saveSettings() {
    if (!settingsEmail.trim() && !settingsPassword.trim()) {
      setSettingsMsg({ type: "err", text: "Rien à modifier" }); return;
    }
    setSettingsSaving(true); setSettingsMsg(null);
    try {
      const res = await fetch("/api/admin/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: settingsEmail.trim() || undefined, newPassword: settingsPassword.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.email) setAdminEmail(data.email);
      setSettingsPassword("");
      setSettingsMsg({ type: "ok", text: "Modifications enregistrées" });
    } catch (err) {
      setSettingsMsg({ type: "err", text: err instanceof Error ? err.message : "Erreur" });
    } finally { setSettingsSaving(false); }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  // Stats
  const total = reports.length;
  const statusCounts = STATUSES.map((s) => ({ ...s, count: reports.filter((r) => r.status === s.value).length }));
  const urgentCount = reports.filter((r) => r.priority === "urgent" || r.priority === "high").length;
  const hasFilters = !!(categoryFilter || statusFilter || priorityFilter);

  // Mobile detail view
  if (selected) {
    return (
      <div className="min-h-screen bg-surface">
        {/* Mobile detail - full screen on mobile, side panel on desktop handled below */}
        <div className="lg:hidden">
          <header className="bg-white border-b border-border/60 sticky top-0 z-50">
            <div className="px-4 h-14 flex items-center gap-3">
              <button onClick={() => setSelected(null)} className="p-2 -ml-2 rounded-xl text-muted hover:text-foreground">
                <HiOutlineChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-semibold text-foreground truncate">{selected.title}</span>
            </div>
          </header>
          <div className="p-4 space-y-5 pb-20">
            {selected.imageUrl && (
              <div className="relative w-full h-56 rounded-2xl overflow-hidden">
                <Image src={selected.imageUrl} alt={selected.title} fill className="object-cover" sizes="100vw" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-foreground">{selected.title}</h2>
              <div className="flex items-center gap-2 text-sm text-muted mt-2">
                <CategoryIcon category={selected.category} className="w-4 h-4 text-green-primary" />
                {getCategoryLabel(selected.category)} — {formatDateLong(selected.createdAt)}
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant={getStatusInfo(selected.status).color as "success" | "warning" | "danger" | "info" | "default"}>
                {getStatusInfo(selected.status).label}
              </Badge>
              <Badge variant={getPriorityInfo(selected.priority).color as "success" | "warning" | "danger" | "info" | "default"}>
                {getPriorityInfo(selected.priority).label}
              </Badge>
            </div>
            <p className="text-sm text-foreground leading-relaxed">{selected.description}</p>
            <div className="rounded-xl bg-white border border-border p-4">
              <p className="text-xs font-medium text-muted mb-1">Adresse</p>
              <p className="text-sm text-foreground">{selected.address}</p>
            </div>
            {selected.latitude && selected.longitude && (
              <p className="text-xs text-muted">GPS : {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</p>
            )}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Statut</label>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button key={s.value} disabled={updating === selected.id || selected.status === s.value}
                    onClick={() => updateField(selected.id, "status", s.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer transition-all ${
                      selected.status === s.value ? "bg-green-primary text-white border-green-primary" : "bg-white text-muted border-border"
                    } disabled:opacity-50`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-3">Priorité</label>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map((p) => (
                  <button key={p.value} disabled={updating === selected.id || selected.priority === p.value}
                    onClick={() => updateField(selected.id, "priority", p.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer transition-all ${
                      selected.priority === p.value
                        ? p.value === "urgent" ? "bg-red-alert text-white border-red-alert"
                          : p.value === "high" ? "bg-yellow-accent text-foreground border-yellow-accent"
                          : "bg-green-primary text-white border-green-primary"
                        : "bg-white text-muted border-border"
                    } disabled:opacity-50`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <Button variant="danger" size="sm" className="w-full gap-2" onClick={() => deleteReport(selected.id)}>
              <HiOutlineTrash className="w-4 h-4" /> Supprimer
            </Button>
          </div>
        </div>

        {/* Desktop: show list + detail side by side */}
        <div className="hidden lg:block">
          <DesktopLayout
            selected={selected} setSelected={setSelected}
            sortedReports={sortedReports} loading={loading}
            categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
            sortBy={sortBy} setSortBy={setSortBy}
            total={total} statusCounts={statusCounts} urgentCount={urgentCount} hasFilters={hasFilters}
            updating={updating} updateField={updateField} deleteReport={deleteReport}
            refreshReports={refreshReports} refreshing={refreshing}
            adminEmail={adminEmail} handleLogout={handleLogout}
            setShowSettings={setShowSettings} setSettingsEmail={setSettingsEmail}
            setSettingsPassword={setSettingsPassword} setSettingsMsg={setSettingsMsg}
          />
        </div>

        <SettingsModal show={showSettings} onClose={() => setShowSettings(false)}
          email={settingsEmail} setEmail={setSettingsEmail}
          password={settingsPassword} setPassword={setSettingsPassword}
          saving={settingsSaving} msg={settingsMsg} onSave={saveSettings} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile & Desktop list view */}
      <header className="bg-white border-b border-border/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogoIcon className="w-8 h-8 rounded-lg" />
            <div className="leading-none">
              <span className="font-bold text-foreground text-sm sm:text-base">SignalBenin</span>
              <span className="hidden sm:block text-[0.6rem] text-muted uppercase tracking-widest">Administration</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted hidden sm:block">{adminEmail}</span>
            <button onClick={() => { setSettingsEmail(adminEmail); setSettingsPassword(""); setSettingsMsg(null); setShowSettings(true); }}
              className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface transition-colors" title="Paramètres">
              <HiOutlineCog6Tooth className="w-5 h-5" />
            </button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="hidden sm:flex">Déconnexion</Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 sm:py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 mb-6">
          <div onClick={() => setStatusFilter("")}
            className={`bg-white rounded-xl border p-3 sm:p-4 cursor-pointer transition-all hover:shadow-sm ${!statusFilter && !priorityFilter ? "border-green-primary ring-1 ring-green-primary/20" : "border-border"}`}>
            <div className="text-xl sm:text-2xl font-bold text-foreground">{total}</div>
            <div className="text-[0.65rem] sm:text-xs text-muted">Total</div>
          </div>
          {statusCounts.map((s) => (
            <div key={s.value} onClick={() => setStatusFilter((prev) => prev === s.value ? "" : s.value)}
              className={`bg-white rounded-xl border p-3 sm:p-4 cursor-pointer transition-all hover:shadow-sm ${statusFilter === s.value ? "border-green-primary ring-1 ring-green-primary/20" : "border-border"}`}>
              <div className="text-xl sm:text-2xl font-bold text-foreground">{s.count}</div>
              <div className="text-[0.65rem] sm:text-xs text-muted">{s.label}</div>
            </div>
          ))}
          <div onClick={() => { setPriorityFilter((p) => p ? "" : "urgent"); setSortBy("priority"); }}
            className={`bg-white rounded-xl border p-3 sm:p-4 cursor-pointer transition-all hover:shadow-sm ${priorityFilter === "urgent" ? "border-red-alert ring-1 ring-red-alert/20" : "border-border"}`}>
            <div className="text-xl sm:text-2xl font-bold text-red-alert">{urgentCount}</div>
            <div className="text-[0.65rem] sm:text-xs text-muted">Urgent</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <button onClick={refreshReports} disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-white text-sm text-muted hover:text-foreground hover:border-green-primary/30 transition-colors disabled:opacity-50"
            title="Rafraîchir les signalements">
            <HiOutlineArrowPath className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Rafraîchir</span>
          </button>
          <div className="w-px h-6 bg-border hidden sm:block" />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-primary/20">
            <option value="">Catégorie</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-primary/20">
            <option value="">Priorité</option>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <button onClick={() => setSortBy((s) => s === "date" ? "priority" : "date")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm transition-colors ${
              sortBy === "priority" ? "border-green-primary bg-green-50 text-green-primary" : "border-border bg-white text-muted hover:text-foreground"
            }`}>
            <HiOutlineArrowsUpDown className="w-4 h-4" />
            <span className="hidden sm:inline">{sortBy === "priority" ? "Par priorité" : "Par date"}</span>
          </button>
          {hasFilters && (
            <button onClick={() => { setCategoryFilter(""); setStatusFilter(""); setPriorityFilter(""); }}
              className="px-3 py-2 rounded-xl text-sm text-muted hover:text-foreground transition-colors">
              Effacer
            </button>
          )}
        </div>

        {/* List */}
        <div className="flex gap-6">
          <div className="flex-1 min-w-0">
            {loading ? (
              <TableSkeleton rows={6} />
            ) : sortedReports.length === 0 ? (
              <EmptyState
                icon={<HiOutlineInboxStack className="w-8 h-8" />}
                title="Aucun signalement"
                description="Aucun signalement ne correspond aux filtres."
              />
            ) : (
              <div className="space-y-2">
                {sortedReports.map((report) => {
                  const statusInfo = getStatusInfo(report.status);
                  const priorityInfo = getPriorityInfo(report.priority);
                  return (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => setSelected(report)}
                      className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-xl border cursor-pointer transition-all hover:shadow-sm active:scale-[0.99] ${
                        report.priority === "urgent" ? "border-red-alert/30" : "border-border"
                      }`}
                    >
                      {report.imageUrl ? (
                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <Image src={report.imageUrl} alt="" fill className="object-cover" sizes="48px" />
                        </div>
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                          <CategoryIcon category={report.category} className="w-5 h-5 text-green-primary" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground text-sm truncate">{report.title}</h3>
                        <p className="text-xs text-muted truncate mt-0.5">
                          {report.address} — {formatDate(report.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <Badge variant={statusInfo.color as "success" | "warning" | "danger" | "info" | "default"}>
                          {statusInfo.label}
                        </Badge>
                        <Badge variant={priorityInfo.color as "success" | "warning" | "danger" | "info" | "default"}>
                          {priorityInfo.label}
                        </Badge>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop detail panel placeholder */}
          <div className="hidden lg:block w-[420px] flex-shrink-0">
            <div className="bg-white/50 rounded-xl border border-dashed border-border p-12 text-center sticky top-24">
              <HiOutlineInboxStack className="w-8 h-8 text-muted mx-auto mb-3" />
              <p className="text-sm text-muted">Sélectionnez un signalement</p>
            </div>
          </div>
        </div>
      </div>

      <SettingsModal show={showSettings} onClose={() => setShowSettings(false)}
        email={settingsEmail} setEmail={setSettingsEmail}
        password={settingsPassword} setPassword={setSettingsPassword}
        saving={settingsSaving} msg={settingsMsg} onSave={saveSettings} />
    </div>
  );
}

// Desktop layout with selected report (reused from main component)
function DesktopLayout(props: {
  selected: Report; setSelected: (r: Report | null) => void;
  sortedReports: Report[]; loading: boolean;
  categoryFilter: string; setCategoryFilter: (v: string) => void;
  statusFilter: string; setStatusFilter: (v: string) => void;
  priorityFilter: string; setPriorityFilter: (v: string) => void;
  sortBy: "date" | "priority"; setSortBy: (v: "date" | "priority") => void;
  total: number; statusCounts: { value: string; label: string; color: string; count: number }[];
  urgentCount: number; hasFilters: boolean;
  updating: string | null; updateField: (id: string, field: "status" | "priority", value: string) => void;
  deleteReport: (id: string) => void;
  refreshReports: () => void; refreshing: boolean;
  adminEmail: string; handleLogout: () => void;
  setShowSettings: (v: boolean) => void; setSettingsEmail: (v: string) => void;
  setSettingsPassword: (v: string) => void; setSettingsMsg: (v: null) => void;
}) {
  const { selected, setSelected, sortedReports, updating, updateField, deleteReport,
    refreshReports, refreshing,
    adminEmail, handleLogout, setShowSettings, setSettingsEmail, setSettingsPassword, setSettingsMsg,
    categoryFilter, setCategoryFilter, statusFilter, setStatusFilter,
    priorityFilter, setPriorityFilter, sortBy, setSortBy,
    total, statusCounts, urgentCount, hasFilters, loading } = props;

  return (
    <>
      <header className="bg-white border-b border-border/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoIcon className="w-8 h-8 rounded-lg" />
            <div className="leading-none">
              <span className="font-bold text-foreground">SignalBenin</span>
              <span className="block text-[0.6rem] text-muted uppercase tracking-widest">Administration</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted">{adminEmail}</span>
            <button onClick={() => { setSettingsEmail(adminEmail); setSettingsPassword(""); setSettingsMsg(null); setShowSettings(true); }}
              className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface transition-colors">
              <HiOutlineCog6Tooth className="w-5 h-5" />
            </button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>Déconnexion</Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-6 gap-3 mb-6">
          <div onClick={() => setStatusFilter("")}
            className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${!statusFilter && !priorityFilter ? "border-green-primary ring-1 ring-green-primary/20" : "border-border"}`}>
            <div className="text-2xl font-bold text-foreground">{total}</div>
            <div className="text-xs text-muted">Total</div>
          </div>
          {statusCounts.map((s) => (
            <div key={s.value} onClick={() => setStatusFilter(statusFilter === s.value ? "" : s.value)}
              className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${statusFilter === s.value ? "border-green-primary ring-1 ring-green-primary/20" : "border-border"}`}>
              <div className="text-2xl font-bold text-foreground">{s.count}</div>
              <div className="text-xs text-muted">{s.label}</div>
            </div>
          ))}
          <div onClick={() => { setPriorityFilter(priorityFilter ? "" : "urgent"); setSortBy("priority"); }}
            className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${priorityFilter === "urgent" ? "border-red-alert ring-1 ring-red-alert/20" : "border-border"}`}>
            <div className="text-2xl font-bold text-red-alert">{urgentCount}</div>
            <div className="text-xs text-muted">Urgent</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button onClick={refreshReports} disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-white text-sm text-muted hover:text-foreground hover:border-green-primary/30 transition-colors disabled:opacity-50"
            title="Rafraîchir les signalements">
            <HiOutlineArrowPath className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Rafraîchir
          </button>
          <div className="w-px h-6 bg-border" />
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-primary/20">
            <option value="">Catégorie</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-primary/20">
            <option value="">Priorité</option>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <button onClick={() => setSortBy(sortBy === "date" ? "priority" : "date")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm transition-colors ${
              sortBy === "priority" ? "border-green-primary bg-green-50 text-green-primary" : "border-border bg-white text-muted"
            }`}>
            <HiOutlineArrowsUpDown className="w-4 h-4" />
            {sortBy === "priority" ? "Par priorité" : "Par date"}
          </button>
          {hasFilters && (
            <button onClick={() => { setCategoryFilter(""); setStatusFilter(""); setPriorityFilter(""); }}
              className="px-3 py-2 rounded-xl text-sm text-muted hover:text-foreground">Effacer</button>
          )}
        </div>

        <div className="flex gap-6">
          {/* List */}
          <div className="flex-1 min-w-0">
            {loading ? <TableSkeleton rows={6} /> : sortedReports.length === 0 ? (
              <EmptyState icon={<HiOutlineInboxStack className="w-8 h-8" />} title="Aucun signalement" description="Aucun signalement ne correspond aux filtres." />
            ) : (
              <div className="space-y-2">
                {sortedReports.map((report) => {
                  const si = getStatusInfo(report.status);
                  const pi = getPriorityInfo(report.priority);
                  return (
                    <div key={report.id} onClick={() => setSelected(report)}
                      className={`flex items-center gap-4 p-4 bg-white rounded-xl border cursor-pointer transition-all hover:shadow-sm ${
                        selected.id === report.id ? "border-green-primary ring-1 ring-green-primary/20"
                          : report.priority === "urgent" ? "border-red-alert/30" : "border-border"
                      }`}>
                      {report.imageUrl ? (
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <Image src={report.imageUrl} alt="" fill className="object-cover" sizes="48px" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                          <CategoryIcon category={report.category} className="w-5 h-5 text-green-primary" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground text-sm truncate">{report.title}</h3>
                        <p className="text-xs text-muted truncate mt-0.5">{report.address} — {formatDate(report.createdAt)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={si.color as "success" | "warning" | "danger" | "info" | "default"}>{si.label}</Badge>
                        <Badge variant={pi.color as "success" | "warning" | "danger" | "info" | "default"}>{pi.label}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail panel */}
          <div className="w-[420px] flex-shrink-0">
            <div className="bg-white rounded-xl border border-border p-6 sticky top-24 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted uppercase tracking-wider">Détail</span>
                <button onClick={() => setSelected(null)} className="p-1 rounded-lg text-muted hover:text-foreground hover:bg-surface transition-colors">
                  <HiOutlineXMark className="w-4 h-4" />
                </button>
              </div>
              {selected.imageUrl && (
                <div className="relative w-full h-48 rounded-xl overflow-hidden">
                  <Image src={selected.imageUrl} alt={selected.title} fill className="object-cover" sizes="420px" />
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-foreground">{selected.title}</h2>
                <div className="flex items-center gap-1.5 text-sm text-muted mt-1">
                  <CategoryIcon category={selected.category} className="w-4 h-4 text-green-primary" />
                  {getCategoryLabel(selected.category)} — {formatDateLong(selected.createdAt)}
                </div>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{selected.description}</p>
              <div className="rounded-xl bg-surface p-3">
                <p className="text-xs font-medium text-muted mb-1">Adresse</p>
                <p className="text-sm text-foreground">{selected.address}</p>
              </div>
              {selected.latitude && selected.longitude && (
                <p className="text-xs text-muted">GPS : {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</p>
              )}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Statut</label>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button key={s.value} disabled={updating === selected.id || selected.status === s.value}
                      onClick={() => updateField(selected.id, "status", s.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-all ${
                        selected.status === s.value ? "bg-green-primary text-white border-green-primary" : "bg-white text-muted border-border hover:border-green-primary/40"
                      } disabled:opacity-50`}>{s.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Priorité</label>
                <div className="flex flex-wrap gap-2">
                  {PRIORITIES.map((p) => (
                    <button key={p.value} disabled={updating === selected.id || selected.priority === p.value}
                      onClick={() => updateField(selected.id, "priority", p.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-all ${
                        selected.priority === p.value
                          ? p.value === "urgent" ? "bg-red-alert text-white border-red-alert"
                            : p.value === "high" ? "bg-yellow-accent text-foreground border-yellow-accent"
                            : "bg-green-primary text-white border-green-primary"
                          : "bg-white text-muted border-border hover:border-green-primary/40"
                      } disabled:opacity-50`}>{p.label}</button>
                  ))}
                </div>
              </div>
              <Button variant="danger" size="sm" className="w-full gap-2" onClick={() => deleteReport(selected.id)}>
                <HiOutlineTrash className="w-4 h-4" /> Supprimer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Settings modal extracted
function SettingsModal(props: {
  show: boolean; onClose: () => void;
  email: string; setEmail: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  saving: boolean; msg: { type: "ok" | "err"; text: string } | null;
  onSave: () => void;
}) {
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [localError, setLocalError] = useState("");

  function handleSave() {
    setLocalError("");
    if (props.password && props.password.length < 6) {
      setLocalError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    if (props.password && props.password !== confirmPassword) {
      setLocalError("Les mots de passe ne correspondent pas");
      return;
    }
    props.onSave();
  }

  function handleClose() {
    setConfirmPassword("");
    setShowPw(false);
    setLocalError("");
    props.onClose();
  }

  return (
    <AnimatePresence>
      {props.show && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
          onClick={handleClose}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-border shadow-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">Paramètres</h2>
              <button onClick={handleClose} className="p-1.5 rounded-xl text-muted hover:text-foreground hover:bg-surface transition-colors">
                <HiOutlineXMark className="w-5 h-5" />
              </button>
            </div>

            <Input id="s-email" label="Email" type="email" value={props.email} onChange={(e) => props.setEmail(e.target.value)} />

            {/* Password with show/hide */}
            <div>
              <label htmlFor="s-pass" className="block text-sm font-medium text-foreground mb-1.5">
                Nouveau mot de passe
              </label>
              <div className="relative">
                <input
                  id="s-pass"
                  type={showPw ? "text" : "password"}
                  value={props.password}
                  onChange={(e) => props.setPassword(e.target.value)}
                  placeholder="Laisser vide pour ne pas changer"
                  className="w-full px-4 py-3 pr-12 rounded-2xl border border-border/80 bg-white text-foreground placeholder:text-muted/60 transition-all focus:outline-none focus:ring-2 focus:ring-green-primary/20 focus:border-green-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-foreground transition-colors"
                >
                  {showPw ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirm password - only shown when password is being changed */}
            {props.password && (
              <div>
                <label htmlFor="s-confirm" className="block text-sm font-medium text-foreground mb-1.5">
                  Confirmer le mot de passe
                </label>
                <input
                  id="s-confirm"
                  type={showPw ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setLocalError(""); }}
                  placeholder="Retapez le mot de passe"
                  className={`w-full px-4 py-3 rounded-2xl border bg-white text-foreground placeholder:text-muted/60 transition-all focus:outline-none focus:ring-2 focus:ring-green-primary/20 focus:border-green-primary ${
                    localError && confirmPassword ? "border-red-alert" : "border-border/80"
                  }`}
                />
              </div>
            )}

            {(localError || props.msg) && (
              <p className={`text-sm ${localError ? "text-red-alert" : props.msg?.type === "ok" ? "text-green-primary" : "text-red-alert"}`}>
                {localError || props.msg?.text}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={handleClose}>Annuler</Button>
              <Button className="flex-1" loading={props.saving} onClick={handleSave}>Enregistrer</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
