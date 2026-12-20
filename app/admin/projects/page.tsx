"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Home,
  ArrowRight,
  DatabaseZap,
  MapPin,
  Layers,
  LayoutGrid,
  FileWarning,
  X,
  Building2,
  Settings2,
  Loader2,
} from "lucide-react";
import ProjectForm from "@/componets/sections/ProjectForm";
import Button from "@/componets/ui/Button";
import type { ProjectRecord } from "@/lib/types/project";

const statusBadgeClass = (status: ProjectRecord["status"]) => {
  switch (status) {
    case "متاح الآن":
      return "border-[var(--success)]/20 bg-[var(--success)]/10 text-[var(--success)]";
    case "تحت الإنشاء":
      return "border-[var(--warning)]/20 bg-[var(--warning)]/10 text-[var(--warning)]";
    default:
      return "border-[var(--primary)]/20 bg-[var(--primary)]/10 text-[var(--primary)]";
  }
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "bad"; msg: string } | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const showToast = useCallback(
    (type: "ok" | "bad", msg: string) => setToast({ type, msg }),
    []
  );

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/projects", { method: "GET", cache: "no-store" });
      const data = (await res.json()) as
        | { ok: true; projects: ProjectRecord[] }
        | { ok: false; error: string };
      if (!res.ok || !data.ok) throw new Error((data as { error: string }).error);
      setProjects(data.projects);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر تحميل المشاريع";
      showToast("bad", msg);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadProjects();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadProjects]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return projects;
    const lower = q.toLowerCase();
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.projectNumber.toLowerCase().includes(lower) ||
        p.locationText.toLowerCase().includes(lower) ||
        (p.orientation ?? "").toLowerCase().includes(lower)
    );
  }, [projects, query]);

  const stats = useMemo(() => {
    const total = projects.length;
    const totalUnits = projects.reduce(
      (a, p) => a + Number(p.totalUnits || 0),
      0
    );
    const available = projects.filter((p) => p.status === "متاح الآن").length;
    const underConstruction = projects.filter(
      (p) => p.status === "تحت الإنشاء"
    ).length;
    return { total, totalUnits, available, underConstruction };
  }, [projects]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (p: ProjectRecord) => {
    setEditing(p);
    setFormOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleFormSubmit = async (record: ProjectRecord) => {
    try {
      setBusy(true);
      if (editing && editing.id) {
        const { id: _id, createdAt: _c, totalUnits: _t, ...rest } = record;
        void _id;
        void _c;
        void _t;
        const res = await fetch(`/api/projects/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rest),
        });
        const data = (await res.json()) as
          | { ok: true; project: ProjectRecord }
          | { ok: false; error: string };
        if (!res.ok || !data.ok)
          throw new Error((data as { error: string }).error);
        showToast("ok", `تم تعديل ${record.title} بنجاح`);
      } else {
        const { id: _id, createdAt: _c, updatedAt: _u, totalUnits: _t, ...rest } =
          record;
        void _id;
        void _c;
        void _u;
        void _t;
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rest),
        });
        const data = (await res.json()) as
          | { ok: true; project: ProjectRecord }
          | { ok: false; error: string };
        if (!res.ok || !data.ok)
          throw new Error((data as { error: string }).error);
        showToast("ok", `تم إضافة ${record.title} بنجاح`);
      }
      handleFormClose();
      await loadProjects();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر حفظ المشروع";
      showToast("bad", msg);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    const p = projects.find((x) => x.id === id);
    try {
      setBusy(true);
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      const data = (await res.json()) as
        | { ok: true }
        | { ok: false; error: string };
      if (!res.ok || !data.ok) throw new Error((data as { error: string }).error);
      showToast("ok", p ? `تم حذف ${p.title}` : "تم الحذف بنجاح");
      await loadProjects();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر الحذف";
      showToast("bad", msg);
    } finally {
      setBusy(false);
      setConfirmDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ===== Page Header ===== */}
      <section
        className="
          relative overflow-hidden text-white
          bg-gradient-to-br from-[var(--navy)] via-[#0c2a4c] to-[var(--navy-soft)]
        "
      >
        <div
          className="
            pointer-events-none absolute -top-16 -end-16 h-64 w-64 rounded-full
            bg-[var(--primary)]/25 blur-[120px]
          "
        />
        <div className="container-main pt-32 pb-20 md:pt-36 md:pb-24 relative">
          <nav aria-label="breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs text-white/55 md:text-sm">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                >
                  <Home size={13} />
                  الرئيسية
                </Link>
              </li>
              <li className="flex items-center gap-2 text-white/35">
                <ArrowRight size={12} />
                <span className="text-white/80">لوحة الإدارة</span>
              </li>
              <li className="flex items-center gap-2 text-white/35">
                <ArrowRight size={12} />
                <span className="text-white">إدارة المشاريع (Supabase)</span>
              </li>
            </ol>
          </nav>

          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-[var(--accent)]" />
              <span className="text-xs tracking-wide text-white/65 md:text-sm">
                لوحة تحكم أولية — قاعدة البيانات الفعلية
              </span>
            </div>

            <h1 className="text-[40px] font-medium leading-[1.22] tracking-[-0.02em] md:text-[48px]">
              إدارة مشاريعنا
              <span className="block text-[var(--accent)]">متصلة بقاعدة البيانات</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/60 md:text-base md:leading-8">
              جميع عمليات الإضافة والتعديل والحذف تُنفذ مباشرة إلى قاعدة
              Supabase. صور الغلاف تُرفع إلى حاوية masakendata.
            </p>
          </div>
        </div>

        <div
          className="
            pointer-events-none absolute inset-x-0 bottom-0 h-32
            bg-gradient-to-t from-[var(--background)] via-[var(--background)]/45 to-transparent
          "
        />
      </section>

      <section className="container-main -mt-10 relative pb-24 md:-mt-16">
        {/* ===== Stats ===== */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "إجمالي المشاريع",
              value: stats.total,
              suffix: "مشروع",
              icon: Building2,
              tone: "primary",
            },
            {
              label: "إجمالي الوحدات",
              value: stats.totalUnits,
              suffix: "وحدة",
              icon: LayoutGrid,
              tone: "navy",
            },
            {
              label: "متاح الآن",
              value: stats.available,
              suffix: "مشروع",
              icon: MapPin,
              tone: "success",
            },
            {
              label: "تحت الإنشاء",
              value: stats.underConstruction,
              suffix: "مشروع",
              icon: Layers,
              tone: "warning",
            },
          ].map((c) => {
            const Icon = c.icon;
            const toneBg = {
              primary: "from-[var(--primary)] to-[#1757b8]",
              navy: "from-[var(--navy)] to-[var(--navy-soft)]",
              success: "from-[var(--success)] to-[#0e6b33]",
              warning: "from-[var(--warning)] to-[#a96d00]",
            }[c.tone];

            return (
              <div
                key={c.label}
                className="
                  group relative overflow-hidden rounded-[var(--radius-lg)]
                  border border-white/10
                  bg-white shadow-[var(--shadow-md)]
                  transition-all duration-300
                  hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]
                "
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-l ${toneBg}`}
                />
                <div className="flex items-center justify-between gap-3 p-5">
                  <div>
                    <p className="text-[11px] tracking-wide text-[var(--muted)]">
                      {c.label}
                    </p>
                    <div className="mt-1.5 flex items-end gap-1.5">
                      <span className="text-[28px] font-medium text-[var(--text-main)]">
                        {c.value}
                      </span>
                      <span className="mb-1 text-[11px] text-[var(--muted)]">
                        {c.suffix}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`
                      flex h-11 w-11 items-center justify-center rounded-2xl
                      text-white bg-gradient-to-br ${toneBg}
                      shadow-[var(--shadow-sm)]
                      transition-transform duration-300
                      group-hover:scale-105
                    `}
                  >
                    <Icon size={18} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ===== Toolbar ===== */}
        <div
          className="
            mb-6 flex flex-col items-stretch gap-4 rounded-[var(--radius-xl)]
            border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-sm)]
            md:flex-row md:items-center md:justify-between
          "
        >
          <div className="relative flex-1 md:max-w-sm">
            <span className="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-3.5 text-[var(--muted)]">
              <Search size={16} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المشروع، الرقم، الموقع..."
              className="
                block w-full rounded-[var(--radius-md)] border border-[var(--border)]
                bg-white ps-4 pe-11 py-2.5 text-[13px] text-[var(--text-main)]
                placeholder:text-[var(--muted-light)]
                transition-all duration-150
                focus:border-[var(--primary)] focus:outline-none
                focus:shadow-[0_0_0_4px_rgba(10,102,255,0.12)]
              "
            />
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="/db/migrations/001_create_projects.sql"
              download
              className="
                inline-flex items-center gap-2 rounded-[var(--radius-md)]
                border border-[var(--border)] bg-white px-4 py-2.5
                text-[12px] font-semibold text-[var(--text-soft)]
                transition-all
                hover:bg-[var(--surface-soft)]
              "
            >
              <DatabaseZap size={15} />
              سكربت قاعدة البيانات
            </a>
            <button
              type="button"
              onClick={() => {
                void loadProjects();
              }}
              className="
                inline-flex items-center gap-2 rounded-[var(--radius-md)]
                border border-[var(--border)] bg-white px-4 py-2.5
                text-[12px] font-semibold text-[var(--text-soft)]
                transition-all
                hover:bg-[var(--surface-soft)]
              "
              title="تحديث القائمة من قاعدة البيانات"
            >
              {loading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <DatabaseZap size={15} />
              )}
              تحديث القائمة
            </button>
            <Button color="navy" onClick={openAdd} disabled={busy || loading}>
              <span className="inline-flex items-center gap-2">
                <Plus size={15} />
                إضافة مشروع جديد
              </span>
            </Button>
          </div>
        </div>

        {/* ===== Projects Table ===== */}
        <div
          className="
            overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)]
            bg-white shadow-[var(--shadow-sm)]
          "
        >
          {loading ? (
            <div className="flex items-center justify-center px-6 py-20 text-[var(--muted)]">
              <div className="flex items-center gap-2.5 text-[13px]">
                <Loader2 size={18} className="animate-spin text-[var(--primary)]" />
                جاري تحميل المشاريع من قاعدة البيانات...
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1060px] text-right text-[13px]">
                <thead>
                  <tr className="bg-[var(--surface-soft)]/70 text-[var(--text-soft)]">
                    <th className="pe-5 ps-4 py-3 text-[11px] font-medium">
                      المشروع
                    </th>
                    <th className="px-4 py-3 text-start text-[11px] font-medium">
                      الموقع / الاتجاه
                    </th>
                    <th className="px-4 py-3 text-center text-[11px] font-medium">
                      الأدوار
                    </th>
                    <th className="px-4 py-3 text-center text-[11px] font-medium">
                      الوحدات / الدور
                    </th>
                    <th className="px-4 py-3 text-center text-[11px] font-medium">
                      وحدات الروف
                    </th>
                    <th className="px-4 py-3 text-center text-[11px] font-medium">
                      إجمالي الوحدات
                    </th>
                    <th className="px-4 py-3 text-center text-[11px] font-medium">
                      الحالة
                    </th>
                    <th className="pe-4 ps-5 py-3 text-end text-[11px] font-medium">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-16">
                        <div className="mx-auto max-w-sm text-center">
                          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-soft)] text-[var(--muted)]">
                            <FileWarning size={24} />
                          </div>
                          <p className="text-[14px] font-medium text-[var(--text-main)]">
                            {projects.length === 0
                              ? "لا توجد مشاريع بعد فـي قاعدة البيانات"
                              : "لا توجد نتائج مطابقة للبحث"}
                          </p>
                          <p className="mt-2 text-[12px] text-[var(--muted)]">
                            {projects.length === 0
                              ? "ابدأ بإضافة أول مشروع باستخدام زر الإضافة أعلاه."
                              : "جرب تغيير كلمات البحث أو اضغط تحديث القائمة."}
                          </p>
                          {projects.length === 0 ? (
                            <div className="mt-5">
                              <Button
                                color="navy"
                                onClick={openAdd}
                                disabled={busy}
                              >
                                <span className="inline-flex items-center gap-2">
                                  <Plus size={15} />
                                  إضافة أول مشروع
                                </span>
                              </Button>
                            </div>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((p) => (
                      <tr
                        key={p.id}
                        className="
                          text-[var(--text-main)]
                          transition-colors
                          hover:bg-[var(--surface-soft)]/50
                        "
                      >
                        <td className="pe-5 ps-4 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="
                                flex h-11 w-11 shrink-0 items-center justify-center
                                rounded-2xl border border-[var(--border)]
                                bg-[var(--primary-soft)] text-[var(--primary)]
                              "
                            >
                              <Building2 size={18} />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-[14px] font-medium">
                                {p.title}
                              </div>
                              <div className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
                                رقم:{" "}
                                <span className="font-medium text-[var(--text-soft)]">
                                  {p.projectNumber}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-start">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-soft)]">
                              <MapPin
                                size={13}
                                className="text-[var(--muted)] shrink-0"
                              />
                              <span className="truncate">{p.locationText}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                              <span>الاتجاه:</span>
                              <span className="font-medium text-[var(--text-soft)]">
                                {p.orientation || "—"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex items-center justify-center rounded-lg bg-[var(--surface-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-soft)]">
                            <Layers
                              size={13}
                              className="ms-1.5 text-[var(--muted)]"
                            />
                            {p.floorsCount} دور
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center text-[12px] text-[var(--text-soft)]">
                          {p.unitsPerFloor}
                        </td>
                        <td className="px-4 py-4 text-center text-[12px] text-[var(--text-soft)]">
                          {p.hasRoofFloor ? (
                            <span className="inline-flex items-center justify-center rounded-lg border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--warning)]">
                              {p.roofUnits}
                            </span>
                          ) : (
                            <span className="text-[var(--muted-light)]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex items-center justify-center rounded-xl border border-[var(--primary)]/20 bg-[var(--primary-soft)] px-3 py-1 text-[13px] font-semibold text-[var(--primary)]">
                            {p.totalUnits}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={`
                              inline-flex items-center justify-center rounded-full
                              border px-2.5 py-1 text-[11px] font-medium
                              ${statusBadgeClass(p.status)}
                            `}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="pe-4 ps-5 py-4">
                          <div className="flex flex-row-reverse items-center gap-1.5">
                            <Link
                              href={`/admin/projects/${p.id}`}
                              className="
                                inline-flex items-center gap-1.5 rounded-lg
                                border border-[var(--primary)]/20 bg-[var(--primary-soft)]
                                px-2.5 h-8 text-[11px] font-semibold text-[var(--primary)]
                                transition-all
                                hover:bg-[var(--primary)] hover:text-white
                              "
                              title="إدارة تفصيلية للمشروع"
                            >
                              <Settings2 size={13} />
                              إدارة
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              disabled={busy}
                              className="
                                inline-flex h-8 w-8 items-center justify-center
                                rounded-lg border border-[var(--border)] bg-white
                                text-[var(--text-soft)]
                                transition-all
                                hover:border-[var(--primary)]/30 hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]
                                disabled:opacity-60
                              "
                              aria-label={`تعديل ${p.title}`}
                              title="تعديل"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(p.id)}
                              disabled={busy}
                              className="
                                inline-flex h-8 w-8 items-center justify-center
                                rounded-lg border border-[var(--border)] bg-white
                                text-[var(--text-soft)]
                                transition-all
                                hover:border-[var(--danger)]/30 hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]
                                disabled:opacity-60
                              "
                              aria-label={`حذف ${p.title}`}
                              title="حذف"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ===== Form Drawer / Modal ===== */}
      {formOpen ? (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto px-4 py-10 md:py-16">
          <div
            className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
            onClick={busy ? undefined : handleFormClose}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-[880px]">
            {busy ? (
              <div
                className="
                  pointer-events-none absolute inset-0 z-20 flex items-center justify-center
                  rounded-[var(--radius-xl)] bg-black/30 text-white backdrop-blur-[1px]
                "
              >
                <div className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-black/50 px-5 py-3 text-[12px]">
                  <Loader2 size={16} className="animate-spin" />
                  جاري الحفظ فـي قاعدة البيانات...
                </div>
              </div>
            ) : null}
            <ProjectForm
              initial={editing}
              onCancel={handleFormClose}
              onSubmit={handleFormSubmit}
            />
          </div>
        </div>
      ) : null}

      {/* ===== Delete Confirmation ===== */}
      {confirmDelete ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
            onClick={busy ? undefined : () => setConfirmDelete(null)}
            aria-hidden="true"
          />
          <div
            className="
              relative z-10 w-full max-w-md overflow-hidden
              rounded-[var(--radius-xl)] border border-white/10
              bg-white shadow-[var(--shadow-lg)]
            "
          >
            <div className="flex items-start gap-4 p-6">
              <div
                className="
                  flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl
                  bg-[var(--danger)]/10 text-[var(--danger)]
                "
              >
                {busy ? (
                  <Loader2 size={22} className="animate-spin" />
                ) : (
                  <Trash2 size={22} />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-[16px] font-medium text-[var(--text-main)]">
                  تأكيد حذف المشروع
                </h3>
                <p className="mt-2 text-[13px] leading-7 text-[var(--muted)]">
                  سيتم حذف المشروع نهائياً من قاعدة البيانات مع صورة الغلاف.
                  هذا الإجراء لا يمكن التراجع عنه.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={busy}
                className="
                  flex h-9 w-9 items-center justify-center rounded-xl
                  border border-[var(--border)] text-[var(--muted)]
                  hover:text-[var(--text-main)]
                  disabled:opacity-60
                "
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-row-reverse items-center gap-2.5 border-t border-[var(--border)] bg-[var(--surface-soft)]/50 px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  void handleDelete(confirmDelete);
                }}
                disabled={busy}
                className="
                  inline-flex items-center justify-center rounded-[var(--radius-md)]
                  bg-[var(--danger)] px-5 py-2.5 text-[12px] font-semibold text-white
                  transition-all
                  hover:bg-[#b62f2f]
                  disabled:opacity-60
                "
              >
                {busy ? "جاري الحذف..." : "نعم، احذف المشروع"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={busy}
                className="
                  inline-flex items-center justify-center rounded-[var(--radius-md)]
                  border border-[var(--border)] bg-white px-5 py-2.5
                  text-[12px] font-semibold text-[var(--text-soft)]
                  hover:bg-[var(--surface-soft)]
                  disabled:opacity-60
                "
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ===== Toast ===== */}
      {toast ? (
        <div className="fixed start-1/2 bottom-6 z-[120] -translate-x-1/2">
          <div
            className={`
              inline-flex items-center gap-2.5 rounded-2xl border px-5 py-3
              text-[13px] font-medium shadow-[var(--shadow-lg)] backdrop-blur
              ${
                toast.type === "ok"
                  ? "border-[var(--success)]/20 bg-white/95 text-[var(--success)]"
                  : "border-[var(--danger)]/20 bg-white/95 text-[var(--danger)]"
              }
            `}
          >
            {toast.type === "ok" ? (
              <Building2 size={16} />
            ) : (
              <FileWarning size={16} />
            )}
            {toast.msg}
          </div>
        </div>
      ) : null}
    </div>
  );
}
