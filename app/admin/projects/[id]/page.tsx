"use client";

import FallbackImage from "@/componets/ui/FallbackImage";

import type { FormEvent, ReactNode, ComponentType } from "react";
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Link from "next/link";

import { useParams, useRouter } from "next/navigation";
import {
  Home,
  ArrowRight,
  Building2,
  Hash,
  MapPin,
  Compass,
  Layers,
  LayoutGrid,
  CheckCheck,
  Home as HomeFlat,
  Pencil,
  Trash2,
  FileWarning,
  X,
  FolderKanban,
  Image as ImageIcon,
  FileSpreadsheet,
  Users,
  Settings as SettingsIcon,
  ChevronLeft,
  Link as LinkIcon,
  Loader2,
  Plus,
  Package,
  Layers3,
  Save,
  GripVertical,
  Shuffle,
  CheckCircle2,
  XCircle,
  SlidersHorizontal,
  PencilLine,
  Check,
  CheckSquare,
  BadgeDollarSign,
  PackageCheck,
  Clock,
  Info,
  FileText,
  Map,
  Download,
  UploadCloud,
  FileImage,
  Ruler,
  Paperclip,
  AlertTriangle,
  Images,
  File,
  LayoutTemplate,
  FolderCheck,
  BadgePercent,
  Flame,
  Coins,
  CalendarDays,
  DollarSign,
  Sparkles,
  CalendarRange,
  Tag,
  Eye,
  Star,
  Zap,
  Percent,
  Banknote,
} from "lucide-react";
import ContractsPublicationPanel from "@/componets/sections/ContractsPublicationPanel";
import ProjectForm from "@/componets/sections/ProjectForm";
import Button from "@/componets/ui/Button";
import type {
  ProjectRecord,
  ProjectUnitRecord,
  ProjectUnitStatus,
  UnitTemplateRecord,
  ProjectUnitStats,
  ProjectAsset,
  ProjectAssetType,
  PromotionalOfferRecord,
  OfferType,
  OfferStatus,
} from "@/lib/types/project";
import {
  UNIT_STATUS_LABELS,
  UNIT_STATUS_BADGE_COLORS,
  UNIT_STATUS_COLORS,
  UNIT_TYPE_LABELS,
  TEMPLATE_STATUS_LABELS,
  emptyUnitTemplate,
  emptyProjectUnit,
  ASSET_TYPE_LABELS,
  OFFER_TYPE_LABELS,
  formatFloorLabel,
} from "@/lib/types/project";
import UploadImage from "@/componets/ui/UploadImage";
import {
  AdminInput,
  AdminSelect,
  AdminSwitch,
  AdminTextarea,
} from "@/componets/ui/AdminFields";

const TABS = [
  {
    id: "overview",
    label: "نظرة عامة",
    icon: FolderKanban,
    desc: "بيانات المشروع الأساسية",
  },
  {
    id: "units",
    label: "الوحدات السكنية",
    icon: HomeFlat,
    desc: "إدارة الوحدات والأدوار (قريباً)",
  },
  {
    id: "gallery",
    label: "البروشور والمرفقات",
    icon: ImageIcon,
    desc: "بروشور PDF + مخططات + صور",
  },
  {
    id: "offers",
    label: "العروض الترويجية",
    icon: BadgePercent,
    desc: "إدارة عروض الخصم والتمويل والكاش باك",
  },
  {
    id: "contracts",
    label: "ربط العقود",
    icon: FileSpreadsheet,
    desc: "مطابقة الوحدات ونشر إعادة البيع",
  },
  {
    id: "team",
    label: "الفريق والتكاليف",
    icon: Users,
    desc: "المهندسون والتكاليف (قريباً)",
  },
  {
    id: "settings",
    label: "الإعدادات",
    icon: SettingsIcon,
    desc: "خيارات المتقدمة (قريباً)",
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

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

export default function AdminProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = Array.isArray(params?.id) ? params.id[0] : params?.id ?? "";

  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "bad"; msg: string } | null>(
    null
  );

  const showToast = useCallback(
    (type: "ok" | "bad", msg: string) => setToast({ type, msg }),
    []
  );

  const [offers, setOffers] = useState<PromotionalOfferRecord[]>([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PromotionalOfferRecord | null>(null);
  const [confirmDeleteOffer, setConfirmDeleteOffer] = useState<PromotionalOfferRecord | null>(null);
  const [offerModalBusy, setOfferModalBusy] = useState(false);

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      setNotFound(false);
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "GET",
        cache: "no-store",
      });
      const data = (await res.json()) as
        | { ok: true; project: ProjectRecord }
        | { ok: false; error: string };

      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok || !data.ok) {
        throw new Error((data as { error: string }).error);
      }
      setProject(data.project);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر تحميل المشروع";
      showToast("bad", msg);
    } finally {
      setLoading(false);
    }
  }, [projectId, showToast]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadProject();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadProject]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onProjectUpdated = async (record: ProjectRecord) => {
    try {
      setBusy(true);
      const { id: _i, createdAt: _c, totalUnits: _t, ...rest } = record;
      void _i;
      void _c;
      void _t;
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rest),
      });
      const data = (await res.json()) as
        | { ok: true; project: ProjectRecord }
        | { ok: false; error: string };
      if (!res.ok || !data.ok)
        throw new Error((data as { error: string }).error);
      setProject(data.project);
      showToast("ok", "تم تحديث بيانات المشروع بنجاح");
      setFormOpen(false);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر تحديث المشروع";
      showToast("bad", msg);
    } finally {
      setBusy(false);
    }
  };

  const onDeleteConfirmed = async () => {
    if (!project) return;
    try {
      setBusy(true);
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as
        | { ok: true }
        | { ok: false; error: string };
      if (!res.ok || !data.ok)
        throw new Error((data as { error: string }).error);
      showToast("ok", `تم حذف ${project.title}`);
      window.setTimeout(() => {
        router.push("/admin/projects");
      }, 1000);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر الحذف";
      showToast("bad", msg);
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  const loadOffers = useCallback(async () => {
    if (!projectId) return;
    try {
      setOffersLoading(true);
      const res = await fetch(`/api/offers?projectId=${projectId}`, { cache: "no-store" });
      const data = (await res.json()) as { ok: true; offers: PromotionalOfferRecord[] } | { ok: false; error?: string };
      if (res.ok && data.ok) setOffers(data.offers);
    } catch { /* no-op */ } finally { setOffersLoading(false); }
  }, [projectId]);

  const handleDeleteOfferConfirmed = async () => {
    if (!confirmDeleteOffer) return;
    const offer = confirmDeleteOffer;
    try {
      setOfferModalBusy(true);
      const res = await fetch(`/api/offers/${offer.id}`, { method: "DELETE" });
      const data = (await res.json()) as { ok: true } | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as { error?: string }).error || "تعذر الحذف");
      showToast("ok", `تم حذف العرض "${offer.title}" بنجاح`);
      setConfirmDeleteOffer(null);
      await loadOffers();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر الحذف";
      showToast("bad", msg);
    } finally {
      setOfferModalBusy(false);
    }
  };

  const handleQuickToggleOfferStatus = async (offer: PromotionalOfferRecord) => {
    try {
      const newStatus: OfferStatus = offer.status === "draft" ? "active" : offer.status === "active" ? "draft" : offer.status;
      if (newStatus === offer.status) return;
      const res = await fetch(`/api/offers/${offer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = (await res.json()) as { ok: true; offer: PromotionalOfferRecord } | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as { error?: string }).error || "تعذر تحديث الحالة");
      showToast("ok", newStatus === "active" ? "تم تنشيط العرض بنجاح" : "تم إيقاف العرض إلى مسودة");
      await loadOffers();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر تحديث الحالة";
      showToast("bad", msg);
    }
  };

  const handleOfferModalSubmit = async (values: PromotionalOfferRecord) => {
    try {
      setOfferModalBusy(true);
      const payload = { ...values, projectId };
      let res: Response;
      if (editingOffer?.id) {
        res = await fetch(`/api/offers/${editingOffer.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/offers`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      const data = (await res.json()) as { ok: true; offer?: PromotionalOfferRecord } | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as { error?: string }).error || "تعذر حفظ العرض");
      showToast("ok", editingOffer?.id ? "تم تحديث العرض بنجاح" : "تم إنشاء العرض بنجاح");
      setOfferModalOpen(false);
      setEditingOffer(null);
      await loadOffers();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر الحفظ";
      showToast("bad", msg);
    } finally {
      setOfferModalBusy(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOffers();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadOffers]);

  const coverDisplayUrl = useMemo(() => {
    if (!project) return undefined;
    if (project.coverImageUrl) return project.coverImageUrl;
    if (project.coverStoragePath && typeof window !== "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const base = (window as any).__NEXT_DATA__?.props?.pageProps
        ?.NEXT_PUBLIC_SUPABASE_URL as string | undefined;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const envBase = ((process as any).env?.NEXT_PUBLIC_SUPABASE_URL ??
        "") as string | undefined;
      const root = (base || envBase || "").replace(/\/+$/, "");
      if (root) {
        return `${root}/storage/v1/object/public/masakendata/${project.coverStoragePath.replace(
          /^\/+/,
          ""
        )}`;
      }
    }
    return undefined;
  }, [project]);

  const [coverBrokenRaw, setCoverBrokenRaw] = useState(false);
  const [lastCoverUrl, setLastCoverUrl] = useState<string | undefined>(
    undefined
  );
  if (coverDisplayUrl !== lastCoverUrl && coverBrokenRaw !== false) {
    setLastCoverUrl(coverDisplayUrl);
    // will trigger re-render; below we derive state synchronously
  }
  // derive "broken" fresh for each new coverDisplayUrl
  const coverBroken =
    coverDisplayUrl === lastCoverUrl ? coverBrokenRaw : false;

  const detailStats = useMemo(() => {
    if (!project) return [];
    return [
      {
        label: "عدد الأدوار",
        value: project.floorsCount,
        suffix: "دور",
        icon: Layers,
        tone: "navy",
      },
      {
        label: "وحدات الدور",
        value: project.unitsPerFloor,
        suffix: "وحدة",
        icon: LayoutGrid,
        tone: "primary",
      },
      {
        label: "وحدات الروف",
        value: project.hasRoofFloor ? project.roofUnits : 0,
        suffix: project.hasRoofFloor ? "وحدة" : "—",
        icon: Building2,
        tone: project.hasRoofFloor ? "warning" : "muted",
      },
      {
        label: "إجمالي الوحدات",
        value: project.totalUnits,
        suffix: "وحدة",
        icon: CheckCheck,
        tone: "success",
      },
    ];
  }, [project]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <div className="container-main pt-36 pb-24">
          <div className="flex items-center justify-center px-6 py-24 text-[var(--muted)]">
            <div className="flex items-center gap-2.5 text-[13px]">
              <Loader2
                size={18}
                className="animate-spin text-[var(--primary)]"
              />
              جاري تحميل بيانات المشروع من قاعدة البيانات...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <div className="container-main pt-36 pb-24">
          <div className="mx-auto max-w-lg rounded-[var(--radius-xl)] border border-[var(--border)] bg-white p-10 text-center shadow-[var(--shadow-md)]">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--danger)]/10 text-[var(--danger)]">
              <FileWarning size={24} />
            </div>
            <h1 className="text-[22px] font-medium text-[var(--text-main)]">
              المشروع غير موجود
            </h1>
            <p className="mt-2 text-[13px] leading-7 text-[var(--muted)]">
              لم نتمكن من العثور على المشروع فـي قاعدة البيانات.
            </p>
            <div className="mt-6">
              <Button
                color="navy"
                onClick={() => router.push("/admin/projects")}
              >
                <span className="inline-flex items-center gap-2">
                  <ChevronLeft size={15} />
                  العودة إلى إدارة المشاريع
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ===== Page Hero ===== */}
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
        {coverDisplayUrl && !coverBroken ? (
          <div
            className="
              pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay
            "
            style={{
              backgroundImage: `url("${coverDisplayUrl.replace(/"/g, '\\"')}")`,
              backgroundPosition: "center",
              backgroundSize: "cover",
              filter: "blur(2px)",
            }}
            aria-hidden="true"
          />
        ) : null}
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
                <Link
                  href="/admin/projects"
                  className="transition-colors hover:text-white/80"
                >
                  إدارة المشاريع
                </Link>
              </li>
              <li className="flex items-center gap-2 text-white/35">
                <ArrowRight size={12} />
                <span className="truncate max-w-[40ch] text-white">
                  {project?.title ?? "جاري التحميل..."}
                </span>
              </li>
            </ol>
          </nav>

          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--accent)]" />
                <span className="text-xs tracking-wide text-white/65 md:text-sm">
                  صفحة إدارة تفصيلية للمشروع
                </span>
              </div>

              <h1 className="flex flex-wrap items-center gap-3 text-[34px] font-medium leading-[1.22] tracking-[-0.02em] md:text-[42px]">
                {project?.title ?? "جاري التحميل..."}
                {project?.status ? (
                  <span
                    className={`
                      inline-flex items-center gap-1.5 rounded-full border px-3 py-1
                      text-[11px] font-medium
                      ${statusBadgeClass(project.status)}
                    `}
                    style={{
                      background:
                        project.status === "متاح الآن"
                          ? "rgba(16, 185, 129, 0.15)"
                          : project.status === "تحت الإنشاء"
                          ? "rgba(245, 158, 11, 0.15)"
                          : "rgba(10, 102, 255, 0.15)",
                      color: "white",
                    }}
                  >
                    {project.status}
                  </span>
                ) : null}
              </h1>

              <div className="mt-5 grid gap-x-6 gap-y-3 text-[13px] text-white/70 sm:grid-cols-2 md:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Hash size={14} className="text-[var(--accent)]" />
                  <span className="text-white/50">رقم المشروع:</span>
                  <span className="font-medium text-white">
                    {project?.projectNumber}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-[var(--accent)]" />
                  <span className="text-white/50">الموقع:</span>
                  <span className="font-medium text-white truncate">
                    {project?.locationText}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Compass size={14} className="text-[var(--accent)]" />
                  <span className="text-white/50">الاتجاه:</span>
                  <span className="font-medium text-white">
                    {project?.orientation || "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-shrink-0 flex-row-reverse items-center gap-2.5 md:flex-col md:items-end">
              <Button
                color="navy"
                variant="secondary"
                onClick={() => router.push("/admin/projects")}
              >
                <span className="inline-flex items-center gap-2">
                  <ChevronLeft size={14} />
                  العودة للقائمة
                </span>
              </Button>
              <div className="flex flex-row-reverse items-center gap-2 md:w-full md:justify-end">
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  disabled={busy || loading}
                  className="
                    inline-flex items-center gap-2 rounded-[var(--radius-md)]
                    border border-white/15 bg-white/10 px-4 py-2.5
                    text-[12px] font-semibold text-white backdrop-blur
                    transition-all
                    hover:bg-white/20
                    disabled:opacity-60
                  "
                >
                  {busy ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Pencil size={14} />
                  )}
                  تعديل البيانات
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy || loading}
                  className="
                    inline-flex items-center gap-2 rounded-[var(--radius-md)]
                    border border-[#ef4444]/40 bg-[#ef4444]/10 px-4 py-2.5
                    text-[12px] font-semibold text-white/95 backdrop-blur
                    transition-all
                    hover:bg-[#ef4444]/20
                    disabled:opacity-60
                  "
                >
                  <Trash2 size={14} />
                  حذف المشروع
                </button>
              </div>
            </div>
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
        {/* ===== Cover + Stats ===== */}
        <div className="mb-8 grid gap-5 lg:grid-cols-[1fr_1.35fr]">
          {project ? (
            <div
              className="
                relative overflow-hidden rounded-[var(--radius-xl)]
                border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]
              "
            >
              <div className="relative aspect-[4/3] w-full bg-[var(--surface-soft)]">
                {coverDisplayUrl && !coverBroken ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverDisplayUrl}
                    alt={project.title}
                    className="h-full w-full object-cover"
                    onError={() => setCoverBrokenRaw(true)}
                  />
                ) : (
                  <>
                    <FallbackImage alt="" fill sizes="(max-width: 1023px) 100vw, 42vw" className="object-cover" />
                    <p className="absolute inset-x-0 bottom-0 bg-black/65 px-4 py-3 text-center text-xs text-white">
                      {coverBroken ? "تعذّر تحميل صورة الغلاف" : "لا توجد صورة غلاف لهذا المشروع"}
                    </p>
                  </>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] p-4 text-[12px]">
                <span className="text-[var(--muted)]">صورة الغلاف للمشروع (Supabase Storage)</span>
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 text-[var(--primary)] transition-colors hover:text-[var(--primary-soft)] disabled:opacity-60"
                >
                  <Pencil size={13} />
                  تغيير الصورة
                </button>
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            {detailStats.map((c) => {
              const Icon = c.icon;
              const toneBg = {
                primary: "from-[var(--primary)] to-[#1757b8]",
                navy: "from-[var(--navy)] to-[var(--navy-soft)]",
                success: "from-[var(--success)] to-[#0e6b33]",
                warning: "from-[var(--warning)] to-[#a96d00]",
                muted: "from-[var(--muted)] to-[#4f6782]",
              }[c.tone];
              return (
                <div
                  key={c.label}
                  className="
                    group relative overflow-hidden rounded-[var(--radius-lg)]
                    border border-white/10 bg-white shadow-[var(--shadow-md)]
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

            {project ? (
              <div
                className="
                  rounded-[var(--radius-lg)] border border-[var(--border)]
                  bg-white p-5 shadow-[var(--shadow-sm)] sm:col-span-2
                "
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-medium text-[var(--text-main)]">
                    بيانات جغرافـية
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      void loadProject();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-soft)] hover:bg-[var(--surface-soft)]"
                  >
                    {loading ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <LinkIcon size={12} />
                    )}
                    تحديث
                  </button>
                </div>
                <div className="grid gap-3 text-[12.5px] md:grid-cols-2">
                  <div className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3.5">
                    <div>
                      <div className="text-[var(--muted)]">الموقع الوصفـي</div>
                      <div className="mt-1 font-medium text-[var(--text-main)]">
                        {project.locationText}
                      </div>
                    </div>
                    <MapPin size={16} className="text-[var(--primary)] mt-1" />
                  </div>
                  <div className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3.5">
                    <div>
                      <div className="text-[var(--muted)]">
                        رابط الموقع (Maps)
                      </div>
                      {project.locationUrl ? (
                        <a
                          href={project.locationUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex max-w-[30ch] items-center gap-1.5 truncate font-medium text-[var(--primary)] hover:underline"
                        >
                          <LinkIcon size={13} />
                          فتح الرابط
                        </a>
                      ) : (
                        <div className="mt-1 text-[var(--muted-light)]">
                          غير مُحدد
                        </div>
                      )}
                    </div>
                    <LinkIcon size={16} className="text-[var(--primary)] mt-1" />
                  </div>
                  <div className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3.5">
                    <div>
                      <div className="text-[var(--muted)]">
                        خط العرض (Latitude)
                      </div>
                      <div className="mt-1 font-medium text-[var(--text-main)]">
                        {project.latitude ?? "—"}
                      </div>
                    </div>
                    <Compass size={16} className="text-[var(--primary)] mt-1" />
                  </div>
                  <div className="flex items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3.5">
                    <div>
                      <div className="text-[var(--muted)]">
                        خط الطول (Longitude)
                      </div>
                      <div className="mt-1 font-medium text-[var(--text-main)]">
                        {project.longitude ?? "—"}
                      </div>
                    </div>
                    <Compass size={16} className="text-[var(--primary)] mt-1" />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* ===== Tabs ===== */}
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside
            className="
              rounded-[var(--radius-xl)] border border-[var(--border)]
              bg-white p-3 shadow-[var(--shadow-sm)] self-start
            "
          >
            <div className="px-2 pt-2 pb-3 text-[11px] font-medium tracking-wide text-[var(--muted)]">
              أقسام إدارة المشروع
            </div>
            <ul className="flex flex-col gap-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = t.id === activeTab;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`
                        flex w-full items-center gap-3 rounded-[var(--radius-md)]
                        px-3 py-2.5 text-start transition-all
                        ${
                          active
                            ? "bg-[var(--primary-soft)] text-[var(--primary)] shadow-[var(--shadow-sm)]"
                            : "text-[var(--text-soft)] hover:bg-[var(--surface-soft)]"
                        }
                      `}
                    >
                      <Icon size={16} className="shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-medium truncate">
                          {t.label}
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] truncate ${
                            active
                              ? "text-[var(--primary)]/75"
                              : "text-[var(--muted)]"
                          }`}
                        >
                          {t.desc}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div>
            {activeTab === "overview" && project ? (
              <div className="grid gap-5">
                <div
                  className="
                    rounded-[var(--radius-xl)] border border-[var(--border)]
                    bg-white p-6 shadow-[var(--shadow-sm)]
                  "
                >
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h2 className="text-[16px] font-medium text-[var(--text-main)]">
                      تفاصيل المشروع
                    </h2>
                    <button
                      type="button"
                      onClick={() => setFormOpen(true)}
                      disabled={busy}
                      className="
                        inline-flex items-center gap-1.5 rounded-[var(--radius-md)]
                        border border-[var(--border)] bg-white px-3 py-2
                        text-[12px] font-semibold text-[var(--text-soft)]
                        hover:bg-[var(--surface-soft)]
                        disabled:opacity-60
                      "
                    >
                      <Pencil size={13} />
                      تعديل
                    </button>
                  </div>
                  <dl className="grid gap-x-6 gap-y-4 text-[13px] sm:grid-cols-2">
                    {[
                      ["اسم المشروع", project.title],
                      ["رقم المشروع", project.projectNumber],
                      ["الموقع الوصفـي", project.locationText],
                      ["اتجاه المشروع", project.orientation ?? "—"],
                      ["حالة المشروع", project.status],
                      ["عدد الأدوار", `${project.floorsCount} دور`],
                      [
                        "الوحدات فـي الدور",
                        `${project.unitsPerFloor} وحدة / دور`,
                      ],
                      [
                        "هل يوجد روف؟",
                        project.hasRoofFloor
                          ? `نعم — ${project.roofUnits} وحدة`
                          : "لا",
                      ],
                      [
                        "إجمالي الوحدات (القديم)",
                        `${project.totalUnits} وحدة`,
                      ],
                      [
                        "تاريخ آخر تحديث",
                        project.updatedAt
                          ? new Date(project.updatedAt).toLocaleString("ar-SA")
                          : "—",
                      ],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3.5"
                      >
                        <dt className="text-[11px] text-[var(--muted)]">{k}</dt>
                        <dd className="mt-1 font-medium text-[var(--text-main)]">
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            ) : activeTab === "units" && project ? (
              <UnitsTab
                projectId={project.id}
                projectTitle={project.title}
                project={project}
                onToast={(type, msg) => showToast(type, msg)}
              />
            ) : activeTab === "gallery" && project ? (
              <AssetsMediaTab
                projectId={project.id}
                projectTitle={project.title}
                onToast={(type, msg) => showToast(type, msg)}
              />
            ) : activeTab === "contracts" && project ? (
              <ContractsPublicationPanel key={project.id} projectId={project.id} />
            ) : activeTab === "offers" && project ? (
              <OffersTabSection
                projectId={project.id}
                project={project}
                offers={offers}
                loading={offersLoading}
                onRefresh={() => { void loadOffers(); }}
                onToast={showToast}
                onCreate={() => { setEditingOffer(null); setOfferModalOpen(true); }}
                onEdit={(offer) => { setEditingOffer(offer); setOfferModalOpen(true); }}
                onDelete={(offer) => setConfirmDeleteOffer(offer)}
                onQuickToggle={(offer) => { void handleQuickToggleOfferStatus(offer); }}
              />
            ) : (
              <ComingSoonTab
                tabId={activeTab}
                tabLabel={TABS.find((t) => t.id === activeTab)?.label ?? ""}
              />
            )}
          </div>
        </div>
      </section>

      {/* ===== Edit Modal ===== */}
      {formOpen && project ? (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto px-4 py-10 md:py-16">
          <div
            className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
            onClick={busy ? undefined : () => setFormOpen(false)}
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
                  جاري تحديث البيانات فـي قاعدة البيانات...
                </div>
              </div>
            ) : null}
            <ProjectForm
              initial={project}
              onCancel={() => setFormOpen(false)}
              onSubmit={onProjectUpdated}
            />
          </div>
        </div>
      ) : null}

      {/* ===== Offer Modal ===== */}
      {offerModalOpen ? (
        <OfferModal
          initial={editingOffer}
          projectId={projectId}
          busy={offerModalBusy}
          onCancel={() => { if (!offerModalBusy) setOfferModalOpen(false); }}
          onSubmit={(v) => { void handleOfferModalSubmit(v); }}
        />
      ) : null}

      {/* ===== Delete Offer Confirmation ===== */}
      {confirmDeleteOffer ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
            onClick={offerModalBusy ? undefined : () => setConfirmDeleteOffer(null)}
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
                {offerModalBusy ? (
                  <Loader2 size={22} className="animate-spin" />
                ) : (
                  <Trash2 size={22} />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-[16px] font-medium text-[var(--text-main)]">
                  تأكيد حذف العرض الترويجي
                </h3>
                <p className="mt-2 text-[13px] leading-7 text-[var(--muted)]">
                  سيتم حذف (
                  <span className="font-medium text-[var(--text-main)]">
                    {confirmDeleteOffer.title}
                  </span>
                  ) نهائياً من قاعدة البيانات.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDeleteOffer(null)}
                disabled={offerModalBusy}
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
                  void handleDeleteOfferConfirmed();
                }}
                disabled={offerModalBusy}
                className="
                  inline-flex items-center justify-center rounded-[var(--radius-md)]
                  bg-[var(--danger)] px-5 py-2.5 text-[12px] font-semibold text-white
                  hover:bg-[#b62f2f]
                  disabled:opacity-60
                "
              >
                {offerModalBusy ? "جاري الحذف..." : "نعم، احذف العرض"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOffer(null)}
                disabled={offerModalBusy}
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

      {/* ===== Delete Confirmation ===== */}
      {confirmDelete && project ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
            onClick={busy ? undefined : () => setConfirmDelete(false)}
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
                  سيتم حذف (
                  <span className="font-medium text-[var(--text-main)]">
                    {project.title}
                  </span>
                  ) نهائياً من قاعدة البيانات مع صورة الغلاف.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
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
                  void onDeleteConfirmed();
                }}
                disabled={busy}
                className="
                  inline-flex items-center justify-center rounded-[var(--radius-md)]
                  bg-[var(--danger)] px-5 py-2.5 text-[12px] font-semibold text-white
                  hover:bg-[#b62f2f]
                  disabled:opacity-60
                "
              >
                {busy ? "جاري الحذف..." : "نعم، احذف المشروع"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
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

/* ============================================================
 *   مكوّن تبويب الوحدات: النماذج + الوحدات الفعلية + مولد الباركود
 * ============================================================*/

type UnitsInnerTab = "templates" | "units";

function UnitsTab({
  projectId,
  projectTitle,
  project,
  onToast,
}: {
  projectId: string;
  projectTitle: string;
  project: ProjectRecord;
  onToast: (type: "ok" | "bad", msg: string) => void;
}) {
  const [inner, setInner] = useState<UnitsInnerTab>("templates");
  const [templates, setTemplates] = useState<UnitTemplateRecord[]>([]);
  const [units, setUnits] = useState<ProjectUnitRecord[]>([]);
  const [stats, setStats] = useState<ProjectUnitStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Filters لوحدات
  const [filterStatus, setFilterStatus] = useState<ProjectUnitStatus | "all">(
    "all"
  );
  const [filterBuilding, setFilterBuilding] = useState<string>("all");
  const [filterFloor, setFilterFloor] = useState<string>("all");
  const [filterTemplate, setFilterTemplate] = useState<string>("all");

  // Drawer وحدة + فورم إنشاء نموذج/وحدة
  const [selectedUnit, setSelectedUnit] = useState<ProjectUnitRecord | null>(
    null
  );
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<UnitTemplateRecord | null>(
    null
  );
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<ProjectUnitRecord | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [initOpen, setInitOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  // ===== الجديد: وضع التحديد الجماعي + تغيير الحالة بالجملة =====
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedUnitIds, setSelectedUnitIds] = useState<Set<string>>(new Set());
  const [bulkStatusOpen, setBulkStatusOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [tpl, unt, st] = await Promise.all([
        fetch(`/api/unit-templates?projectId=${projectId}`, {
          cache: "no-store",
        }).then((r) => r.json()),
        fetch(`/api/units?projectId=${projectId}`, { cache: "no-store" }).then(
          (r) => r.json()
        ),
        fetch(`/api/units?projectId=${projectId}&stats=1`, {
          cache: "no-store",
        }).then((r) => r.json()),
      ]);
      if (tpl.ok) setTemplates(tpl.data as UnitTemplateRecord[]);
      if (unt.ok) setUnits(unt.data as ProjectUnitRecord[]);
      if (st.ok) setStats(st.data as ProjectUnitStats);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "تعذر تحميل البيانات";
      onToast("bad", msg);
    } finally {
      setLoading(false);
    }
  }, [projectId, onToast]);

  useEffect(() => {
    load();
  }, [load]);

  // ======= Actions =======
  const saveTemplate = async (values: UnitTemplateRecord) => {
    setBusy(true);
    try {
      const method = editingTemplate ? "PATCH" : "POST";
      const url = editingTemplate
        ? `/api/unit-templates?id=${editingTemplate.id}`
        : "/api/unit-templates";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, projectId }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "فشل الحفظ");
      onToast("ok", editingTemplate ? "تم تعديل النموذج ✓" : "تم إضافة النموذج ✓");
      setTemplateModalOpen(false);
      setEditingTemplate(null);
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل الحفظ");
    } finally {
      setBusy(false);
    }
  };

  const deleteTemplate = async (id: string, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف النموذج «${title}»؟\n(لن يتم الحذف إذا كانت هناك وحدات مرتبطة به)`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/unit-templates?id=${id}`, { method: "DELETE" });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "فشل الحذف");
      onToast("ok", "تم حذف النموذج ✓");
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل الحذف");
    } finally {
      setBusy(false);
    }
  };

  const saveUnit = async (values: ProjectUnitRecord) => {
    setBusy(true);
    try {
      const method = editingUnit ? "PATCH" : "POST";
      const url = editingUnit
        ? `/api/units?id=${editingUnit.id}`
        : "/api/units";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, projectId, templateId: values.templateId }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "فشل الحفظ");
      onToast("ok", editingUnit ? "تم تعديل الوحدة ✓" : "تم إضافة الوحدة ✓");
      setUnitModalOpen(false);
      setEditingUnit(null);
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل الحفظ");
    } finally {
      setBusy(false);
    }
  };

  const deleteUnit = async (id: string, n: string) => {
    if (!confirm(`هل أنت متأكد من حذف الوحدة «${n}»؟`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/units?id=${id}`, { method: "DELETE" });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "فشل الحذف");
      onToast("ok", "تم حذف الوحدة ✓");
      setSelectedUnit(null);
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل الحذف");
    } finally {
      setBusy(false);
    }
  };

  const changeUnitStatus = async (
    id: string,
    next: ProjectUnitStatus
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/units?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "فشل التعديل");
      onToast("ok", `تم تغيير الحالة إلى «${UNIT_STATUS_LABELS[next]}» ✓`);
      load();
      if (selectedUnit?.id === id) setSelectedUnit({ ...selectedUnit, status: next });
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل التعديل");
    } finally {
      setBusy(false);
    }
  };

  const buildings = useMemo(() => {
    const s = new Set<string>();
    units.forEach((u) => {
      if (u.buildingName) s.add(u.buildingName);
    });
    return Array.from(s);
  }, [units]);

  const floors = useMemo(() => {
    const s = new Set<number>();
    units.forEach((u) => s.add(u.floorNumber));
    return Array.from(s).sort((a, b) => a - b);
  }, [units]);

  const filteredUnits = useMemo(() => {
    return units.filter((u) => {
      if (filterStatus !== "all" && u.status !== filterStatus) return false;
      if (filterBuilding !== "all" && u.buildingName !== filterBuilding) return false;
      if (filterFloor !== "all" && String(u.floorNumber) !== String(filterFloor))
        return false;
      if (filterTemplate !== "all" && u.templateId !== filterTemplate) return false;
      return true;
    });
  }, [units, filterStatus, filterBuilding, filterFloor, filterTemplate]);

  const openNewTemplate = () => {
    setEditingTemplate(null);
    setTemplateModalOpen(true);
  };
  const openEditTemplate = (t: UnitTemplateRecord) => {
    setEditingTemplate(t);
    setTemplateModalOpen(true);
  };

  const openNewUnit = () => {
    if (!templates.length) {
      onToast(
        "bad",
        "الرجاء إنشاء نموذج واحد على الأقل قبل إضافة الوحدات."
      );
      return;
    }
    setEditingUnit(emptyProjectUnit(projectId, templates[0].id));
    setUnitModalOpen(true);
  };
  const openEditUnit = (u: ProjectUnitRecord) => {
    setEditingUnit(u);
    setUnitModalOpen(true);
  };

  const initUnitsFromProject = async (opts: {
    buildingName?: string;
    prefix?: string;
    defaultStatus?: ProjectUnitStatus;
    unitsPerFloorOverride?: number;
    floorsCountOverride?: number;
  }) => {
    setBusy(true);
    try {
      const res = await fetch("/api/units/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...opts, projectId }),
      });
      const data = (await res.json()) as
        | { ok: true; data: { created: number; duplicates: string[]; sample: string[]; totalExpected: number } }
        | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as any).error ?? "فشل التهيئة");
      setInitOpen(false);
      onToast(
        "ok",
        data.data.duplicates.length
          ? `تم إنشاء ${data.data.created} وحدة بنجاح، وتم تجاهل ${data.data.duplicates.length} أرقام مكررة.`
          : `تم إنشاء ${data.data.created} وحدة بنجاح ✓`
      );
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل التهيئة");
    } finally {
      setBusy(false);
    }
  };

  const batchLinkUnits = async (mode: "link" | "unlink", unitIds: string[], templateId?: string) => {
    setBusy(true);
    try {
      const body: any =
        mode === "link"
          ? { mode: "link", unitIds, templateId, projectId }
          : { mode: "unlink", unitIds };
      const res = await fetch("/api/units/batch", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as
        | { ok: true; data: { updated: number } }
        | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as any).error ?? "فشل الربط");
      setLinkOpen(false);
      onToast("ok",
        mode === "link"
          ? `تم ربط ${data.data.updated} وحدة بالنموذج بنجاح ✓`
          : `تم فك ارتباط ${data.data.updated} وحدة ✓`
      );
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل الربط");
    } finally {
      setBusy(false);
    }
  };

  // ===== الجديد: تغيير الحالة بالجملة =====
  const batchChangeStatus = async (unitIds: string[], newStatus: ProjectUnitStatus) => {
    setBusy(true);
    try {
      const res = await fetch("/api/units/batch", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "status", unitIds, newStatus }),
      });
      const data = (await res.json()) as
        | { ok: true; data: { updated: number } }
        | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as any).error ?? "فشل تغيير الحالة");
      setBulkStatusOpen(false);
      setSelectedUnitIds(new Set()); // مسح التحديد بعد النجاح
      onToast(
        "ok",
        `تم تغيير حالة ${data.data.updated} وحدة إلى «${UNIT_STATUS_LABELS[newStatus]}» بنجاح ✓`
      );
      load();
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل تغيير الحالة");
    } finally {
      setBusy(false);
    }
  };

  // دوال مساعدة للتحديد المتعدد
  const toggleUnitSelection = (id: string) => {
    setSelectedUnitIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectAllFiltered = () => {
    setSelectedUnitIds(new Set(filteredUnits.map((u) => u.id)));
  };
  const clearSelection = () => setSelectedUnitIds(new Set());

  const [assetsModalTemplateId, setAssetsModalTemplateId] = useState<string | null>(null);
  const [projectAssetsAll, setProjectAssetsAll] = useState<ProjectAsset[]>([]);

  const loadAllAssetsIfNeeded = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/assets`, {
        method: "GET",
        cache: "no-store",
      });
      const data = (await res.json()) as
        | { ok: true; data: ProjectAsset[] }
        | { ok: false; error?: string };
      if (res.ok && data.ok) {
        setProjectAssetsAll(data.data as ProjectAsset[]);
      }
    } catch {
      // ignore
    }
  }, [projectId]);

  const activeTemplate = useMemo(
    () =>
      assetsModalTemplateId
        ? templates.find((t) => t.id === assetsModalTemplateId) ?? null
        : null,
    [assetsModalTemplateId, templates]
  );

  return (
    <div className="grid gap-5">
      {/* ======= Header + Stats ======= */}
      <div
        className="
          overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)]
          bg-white shadow-[var(--shadow-sm)]
        "
      >
        <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-[12px] text-[var(--muted)]">
              الوحدات السكنية لمشروع: {projectTitle}
            </p>
            <h2 className="mt-1 text-[18px] font-medium text-[var(--text-main)]">
              إدارة نماذج الوحدات والوحدات الفعلية
            </h2>
            <p className="mt-2 text-[12px] leading-6 text-[var(--muted)]">
              قم بإنشاء النماذج أولاً (مواصفات القالب)، ثم أضف الوحدات الفعلية
              مرتبطة بالنموذج. يمكنك توليد الوحدات بالجملة لتوفـير الوقت.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                color="navy"
                variant="primary"
                size="sm"
                onClick={() => setInner("templates")}
                leftIcon={<Layers3 size={14} />}
                className={inner === "templates" ? "" : "!bg-white !text-[var(--navy)]"}
              >
                النماذج ({templates.length})
              </Button>
              <Button
                color="navy"
                variant="primary"
                size="sm"
                onClick={() => setInner("units")}
                leftIcon={<LayoutGrid size={14} />}
                className={inner === "units" ? "" : "!bg-white !text-[var(--navy)]"}
              >
                الوحدات ({units.length})
              </Button>
            </div>
          </div>

          <div
            className="
              grid grid-cols-2 gap-2 rounded-[var(--radius-lg)]
              bg-gradient-to-br from-[var(--primary-soft)] to-[var(--surface-soft)]
              p-4 sm:grid-cols-4
            "
          >
            {[
              ["إجمالي", stats?.totalUnits ?? 0, "border-[var(--primary)]/20 text-[var(--primary)]"],
              ["متاحة", stats?.availableUnits ?? 0, "border-emerald-500/20 text-emerald-700"],
              ["محجوزة", stats?.reservedUnits ?? 0, "border-amber-500/20 text-amber-700"],
              ["مباعة", stats?.soldUnits ?? 0, "border-rose-500/20 text-rose-700"],
            ].map(([l, v, cls]) => (
              <div
                key={String(l)}
                className={`rounded-[var(--radius-md)] border bg-white/80 p-3 text-center ${cls as string}`}
              >
                <div className="text-[11px] opacity-80">{l as string}</div>
                <div className="mt-0.5 text-[18px] font-semibold leading-none">
                  {v as number}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ======= التبويب الداخلي: النماذج ======= */}
      {inner === "templates" ? (
        <section
          className="
            rounded-[var(--radius-xl)] border border-[var(--border)]
            bg-white p-6 shadow-[var(--shadow-sm)]
          "
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[16px] font-medium text-[var(--text-main)]">
              نماذج الوحدات
            </h3>
            <Button
              onClick={openNewTemplate}
              color="navy"
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} />}
              disabled={busy}
            >
              إضافة نموذج جديد
            </Button>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[13px] text-[var(--muted)]">
              جاري التحميل...
            </div>
          ) : templates.length === 0 ? (
            <EmptyState
              icon={<Layers3 size={28} />}
              title="لا توجد نماذج بعد"
              subtitle="ابدأ بإضافة نموذج أول يمثل نوع الوحدة (شقة، فـيلا، إلخ) ومواصفاته."
              cta="إضافة نموذج"
              onCta={openNewTemplate}
            />
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-2">
              {templates.map((t) => (
                <TemplateCard
                  key={t.id}
                  t={t}
                  statsUnit={
                    units.filter((u) => u.templateId === t.id).length
                  }
                  onEdit={() => openEditTemplate(t)}
                  onDelete={() => deleteTemplate(t.id, t.title)}
                  onManageAssets={() => {
                    setAssetsModalTemplateId(t.id ?? null);
                    void loadAllAssetsIfNeeded();
                  }}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* ======= التبويب الداخلي: الوحدات ======= */}
      {inner === "units" ? (
        <section
          className="
            rounded-[var(--radius-xl)] border border-[var(--border)]
            bg-white p-6 shadow-[var(--shadow-sm)]
          "
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[16px] font-medium text-[var(--text-main)]">
              الوحدات الفعلية للمشروع
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {/* Toggle التحديد المتعدد */}
              <button
                type="button"
                onClick={() => {
                  setMultiSelectMode((m) => !m);
                  if (multiSelectMode) clearSelection();
                }}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                  multiSelectMode
                    ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "border-[var(--border)] bg-white text-[var(--muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <CheckSquare size={12} />
                {multiSelectMode ? "إيقاف التحديد المتعدد" : "تحديد متعدد"}
              </button>
              <Button
                onClick={() => setInitOpen(true)}
                color="navy"
                variant="primary"
                size="sm"
                leftIcon={<Layers size={14} />}
                disabled={busy}
              >
                إنشاء الوحدات من بيانات المشروع
              </Button>
              <Button
                onClick={() => setLinkOpen(true)}
                color="darkBlue"
                variant="secondary"
                size="sm"
                leftIcon={<LinkIcon size={14} />}
                disabled={busy || templates.length === 0}
              >
                ربط الوحدات بالنماذج
              </Button>
              <Button
                onClick={openNewUnit}
                color="navy"
                variant="secondary"
                size="sm"
                leftIcon={<Plus size={14} />}
                disabled={busy || templates.length === 0}
              >
                إضافة وحدة واحدة
              </Button>
            </div>
          </div>

          {/* شريط إجراءات التحديد المتعدد (يظهر فقط عند التفعيل) */}
          {multiSelectMode ? (
            <div
              className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border-2 p-4 ${
                selectedUnitIds.size > 0
                  ? "border-[var(--primary)]/40 bg-[var(--primary-soft)]/40"
                  : "border-[var(--border)] bg-[var(--surface-soft)]/40"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-[13px] font-semibold text-[var(--text-main)]">
                  {selectedUnitIds.size > 0
                    ? `✅ تم تحديد ${selectedUnitIds.size} وحدة من أصل ${filteredUnits.length}`
                    : `⏺ وضع التحديد متعدد المفعّل — ابدأ بتحديد الوحدات (من ${filteredUnits.length} وحدة)`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-[var(--navy)] border border-[var(--border)] hover:bg-[var(--primary-soft)]"
                  >
                    تحديد الكل
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={selectedUnitIds.size === 0}
                    className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-[var(--navy)] border border-[var(--border)] hover:bg-[var(--primary-soft)] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    مسح التحديد
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  color="navy"
                  variant="primary"
                  size="sm"
                  leftIcon={<PencilLine size={13} />}
                  disabled={selectedUnitIds.size === 0 || busy}
                  onClick={() => setBulkStatusOpen(true)}
                >
                  تغيير الحالة إلى...
                </Button>
                <Button
                  color="darkBlue"
                  variant="secondary"
                  size="sm"
                  leftIcon={<LinkIcon size={13} />}
                  disabled={selectedUnitIds.size === 0 || busy || templates.length === 0}
                  onClick={() => setLinkOpen(true)}
                >
                  ربط هذه بالنماذج
                </Button>
              </div>
            </div>
          ) : null}

          {/* فلاتر */}
          <div
            className="
              mb-5 grid gap-3 rounded-[var(--radius-lg)]
              border border-[var(--border)] bg-[var(--surface-soft)]/40 p-3
              sm:grid-cols-2 md:grid-cols-4
            "
          >
            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted)]">
                حسب الحالة
              </label>
              <select
                className="
                  w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white
                  px-3 py-2 text-[12px] outline-none focus:border-[var(--primary)]
                "
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <option value="all">— الكل —</option>
                {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map(
                  (k) => (
                    <option key={k} value={k}>
                      {UNIT_STATUS_LABELS[k]}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted)]">
                حسب المبنى / الكتلة
              </label>
              <select
                className="
                  w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white
                  px-3 py-2 text-[12px] outline-none focus:border-[var(--primary)]
                "
                value={filterBuilding}
                onChange={(e) => setFilterBuilding(e.target.value)}
              >
                <option value="all">— الكل —</option>
                {buildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted)]">
                حسب الطابق
              </label>
              <select
                className="
                  w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white
                  px-3 py-2 text-[12px] outline-none focus:border-[var(--primary)]
                "
                value={filterFloor}
                onChange={(e) => setFilterFloor(e.target.value)}
              >
                <option value="all">— الكل —</option>
                {floors.map((f) => (
                  <option key={f} value={String(f)}>
                    الطابق {f === 0 ? "الأرضي" : f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[var(--muted)]">
                حسب النموذج
              </label>
              <select
                className="
                  w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white
                  px-3 py-2 text-[12px] outline-none focus:border-[var(--primary)]
                "
                value={filterTemplate}
                onChange={(e) => setFilterTemplate(e.target.value)}
              >
                <option value="all">— الكل —</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} — {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[13px] text-[var(--muted)]">
              جاري التحميل...
            </div>
          ) : units.length === 0 ? (
            <EmptyState
              icon={<Layers size={28} />}
              title="لا توجد وحدات بعد"
              subtitle="ابدأ بالخطوة الأولى: اضغط على «إنشاء الوحدات من بيانات المشروع» لتوليد الأرقام تلقائياً حسب عدد الأدوار والوحدات فـي الدور التي أدخلتها فـي بيانات المشروع. ثم بعدها استخدم «ربط الوحدات بالنماذج» لتوزيع النماذج على الوحدات."
              cta="إنشاء الوحدات الآن"
              onCta={() => setInitOpen(true)}
            />
          ) : filteredUnits.length === 0 ? (
            <EmptyState
              icon={<SlidersHorizontal size={28} />}
              title="لا توجد نتائج مطابقة"
              subtitle="جرّب تغيير خيارات الفلترة."
              cta="عرض الكل"
              onCta={() => {
                setFilterStatus("all");
                setFilterBuilding("all");
                setFilterFloor("all");
                setFilterTemplate("all");
              }}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {filteredUnits.map((u) => (
                <UnitCard
                  key={u.id}
                  u={u}
                  onClick={() =>
                    multiSelectMode
                      ? toggleUnitSelection(u.id)
                      : setSelectedUnit(u)
                  }
                  multiSelectMode={multiSelectMode}
                  isSelected={selectedUnitIds.has(u.id)}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* ======= Drawer بيانات الوحدة ======= */}
      {selectedUnit ? (
        <UnitDrawer
          unit={selectedUnit}
          template={
            templates.find((t) => t.id === selectedUnit.templateId) ?? null
          }
          onClose={() => setSelectedUnit(null)}
          onEdit={() => openEditUnit(selectedUnit)}
          onDelete={() => deleteUnit(selectedUnit.id, selectedUnit.unitNumber)}
          onStatusChange={(s: ProjectUnitStatus) => changeUnitStatus(selectedUnit.id, s)}
        />
      ) : null}

      {/* ======= فورم النموذج ======= */}
      {templateModalOpen ? (
        <TemplateModal
          initial={editingTemplate ?? emptyUnitTemplate(projectId)}
          busy={busy}
          onCancel={() => {
            setTemplateModalOpen(false);
            setEditingTemplate(null);
          }}
          onSubmit={saveTemplate}
        />
      ) : null}

      {/* ======= فورم الوحدة ======= */}
      {unitModalOpen && editingUnit ? (
        <UnitModal
          initial={editingUnit}
          templates={templates}
          busy={busy}
          onCancel={() => {
            setUnitModalOpen(false);
            setEditingUnit(null);
          }}
          onSubmit={saveUnit}
        />
      ) : null}

      {/* ======= مولد الوحدات بالجملة (قديم — مخفـي بشكل افتراضي الآن) ======= */}
      {bulkOpen ? (
        <BulkGenerateModal
          projectId={projectId}
          templates={templates}
          busy={busy}
          onClose={() => setBulkOpen(false)}
          onDone={(n, dup) => {
            setBulkOpen(false);
            if (dup.length) {
              onToast(
                "ok",
                `تم إنشاء ${n} وحدة. (تم تجاهل ${dup.length} رقم مكرر موجود مسبقاً)`
              );
            } else {
              onToast("ok", `تم إنشاء ${n} وحدة بنجاح ✓`);
            }
            load();
          }}
          onToast={onToast}
        />
      ) : null}

      {/* ======= Modal جديد 1: تهيئة أولية للوحدات من بيانات المشروع ======= */}
      {initOpen ? (
        <InitUnitsModal
          projectTitle={projectTitle}
          project={project}
          busy={busy}
          onClose={() => setInitOpen(false)}
          onSubmit={initUnitsFromProject}
        />
      ) : null}

      {/* ======= Modal جديد 2: ربط الوحدات بالنماذج ======= */}
      {linkOpen ? (
        <LinkUnitsToTemplateModal
          units={units}
          templates={templates}
          busy={busy}
          onClose={() => setLinkOpen(false)}
          onSubmit={(mode, ids, tplId) => batchLinkUnits(mode, ids, tplId)}
        />
      ) : null}

      {/* ======= Modal جديد 3: تغيير الحالة بالجملة لتحديد متعدد ======= */}
      {bulkStatusOpen ? (
        <BulkUpdateStatusModal
          selectedCount={selectedUnitIds.size}
          busy={busy}
          onClose={() => setBulkStatusOpen(false)}
          onSubmit={(newStatus) =>
            batchChangeStatus(Array.from(selectedUnitIds), newStatus)
          }
        />
      ) : null}

      {/* ======= Modal جديد 4: إدارة ملفات النموذج ======= */}
      {activeTemplate ? (
        <TemplateAssetsModal
          template={activeTemplate}
          allAssets={projectAssetsAll}
          onClose={() => setAssetsModalTemplateId(null)}
          onAssetsChanged={(updated) => setProjectAssetsAll(updated)}
          projectId={projectId}
        />
      ) : null}
    </div>
  );
}


// ===== Card helpers =====
function TemplateCard({
  t,
  statsUnit,
  onEdit,
  onDelete,
  onManageAssets,
}: {
  t: UnitTemplateRecord;
  statsUnit: number;
  onEdit: () => void;
  onDelete: () => void;
  onManageAssets: () => void;
}) {
  const displayCover = t.coverImageUrl;
  return (
    <div
      className="
        group grid overflow-hidden rounded-[var(--radius-lg)] border
        border-[var(--border)] bg-[var(--surface-soft)]/30 transition
        hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] hover:bg-white
      "
    >
      <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-[var(--primary-soft)] to-white">
        {displayCover ? (
          <img
            src={displayCover}
            alt={t.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--primary)]/60">
            <Package size={44} />
          </div>
        )}
        <span
          className={`
            absolute start-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-medium
            ${
              t.status === "active"
                ? "bg-emerald-500 text-white"
                : t.status === "inactive"
                  ? "bg-amber-500 text-white"
                  : "bg-zinc-500 text-white"
            }
          `}
        >
          {TEMPLATE_STATUS_LABELS[t.status]}
        </span>
        <span className="absolute end-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[var(--text-main)] shadow">
          {t.code}
        </span>
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-[14px] font-medium text-[var(--text-main)]">
              {t.title}
            </h4>
            <p className="mt-0.5 text-[11px] text-[var(--muted)]">
              {UNIT_TYPE_LABELS[t.unitType]} • {t.bedroomsCount} غرفة •{" "}
              {t.netAreaSqm ?? t.builtUpAreaSqm ?? "—"} م²
            </p>
          </div>
          <div className="rounded-[var(--radius-sm)] bg-[var(--primary-soft)] px-2 py-1 text-[11px] font-medium text-[var(--primary)]">
            {statsUnit} وحدة
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px] text-[var(--text-soft)]">
          <span>حمام: {t.bathroomsCount}</span>
          <span>مستويات: {t.floorCountTemplate}</span>
          <span>
            سعر القالب:{" "}
            {t.basePrice.toLocaleString("ar-SA")} {t.currency}
          </span>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <Button
            color="navy"
            variant="secondary"
            size="xs"
            leftIcon={<Pencil size={12} />}
            onClick={onEdit}
          >
            تعديل
          </Button>
          <Button
            color="navy"
            variant="secondary"
            size="xs"
            leftIcon={<Paperclip size={12} />}
            onClick={onManageAssets}
          >
            ملفات النموذج
          </Button>
          <Button
            color="lightBlue"
            variant="secondary"
            size="xs"
            leftIcon={<Trash2 size={12} />}
            onClick={onDelete}
          >
            حذف
          </Button>
        </div>
      </div>
    </div>
  );
}

function UnitCard({
  u,
  onClick,
  multiSelectMode,
  isSelected,
}: {
  u: ProjectUnitRecord;
  onClick: () => void;
  multiSelectMode?: boolean;
  isSelected?: boolean;
}) {
  const unlinked = !u.templateId || u.templateId === "";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        relative group text-start rounded-[var(--radius-lg)] border
        bg-[var(--surface-soft)]/40 p-4 transition hover:-translate-y-0.5
        hover:shadow-[var(--shadow-md)] hover:bg-white overflow-hidden
        ${unlinked
          ? "border-rose-200 ring-1 ring-inset ring-rose-100"
          : "border-[var(--border)]"
        }
        ${isSelected
          ? "ring-2 ring-[var(--primary)] border-[var(--primary)] bg-[var(--primary-soft)]/30 shadow-[var(--shadow-md)]"
          : ""
        }
      `}
    >
      {/* Checkmark متعدد الاختيار فـي الأعلى-اليسار */}
      {multiSelectMode ? (
        <div
          className={`
            absolute top-3 left-3 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 transition
            ${isSelected
              ? "bg-[var(--primary)] border-[var(--primary)] text-white shadow-[var(--shadow-sm)]"
              : "bg-white/80 border-[var(--border)] text-transparent group-hover:border-[var(--primary)]/60"
            }
          `}
        >
          <Check size={13} strokeWidth={3} />
        </div>
      ) : null}

      {/* مؤشر غير مربوطة فـي الزاوية */}
      {unlinked ? (
        <div
          aria-hidden="true"
          className="
            absolute inset-x-0 top-0 h-1.5
            bg-gradient-to-r from-rose-400 via-amber-400 to-rose-400
          "
        />
      ) : null}

      <div className="flex items-start justify-between gap-2 pt-1">
        <div>
          <div className="text-[16px] font-semibold text-[var(--text-main)]">
            {u.unitNumber}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
            {u.buildingName ? `${u.buildingName} • ` : ""}
            الطابق {u.floorNumber === 0 ? "الأرضي" : u.floorNumber}
          </div>
        </div>
        <div className="flex flex-col gap-1 items-end">
          <span
            className={`
              rounded-full px-2.5 py-1 text-[10px] font-medium
              ${UNIT_STATUS_BADGE_COLORS[u.status]}
            `}
          >
            {UNIT_STATUS_LABELS[u.status]}
          </span>
          {unlinked ? (
            <span
              className="
                inline-flex items-center gap-1 rounded-full bg-rose-50
                border border-rose-200 px-2 py-0.5 text-[10px] font-medium
                text-rose-700
              "
            >
              <FileWarning size={11} />
              غير مربوطة
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-3 rounded-[var(--radius-md)] bg-white/80 p-3 text-[12px] text-[var(--text-soft)]">
        <div>
          النموذج: {unlinked
            ? <span className="text-rose-700 font-semibold">لم يتم الربط بعد</span>
            : u.templateTitle ?? u.templateCode ?? `#${u.templateId}`}
        </div>
        {u.unitType ? (
          <div className="mt-1">النوع: {UNIT_TYPE_LABELS[u.unitType]}</div>
        ) : null}
        <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[var(--muted)]">
          {u.bedroomsCount !== undefined ? (
            <span>🛏 {u.bedroomsCount}</span>
          ) : null}
          {u.bathroomsCount !== undefined ? (
            <span>🛁 {u.bathroomsCount}</span>
          ) : null}
          {u.netAreaSqm !== undefined ? (
            <span>📐 {u.netAreaSqm} م²</span>
          ) : u.builtUpAreaSqm !== undefined ? (
            <span>📐 {u.builtUpAreaSqm} م²</span>
          ) : null}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-[13px] font-semibold text-[var(--primary)]">
          {(u.finalPrice ?? 0).toLocaleString("ar-SA")} {u.currency}
        </div>
        {u.isFeatured ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] text-amber-700">
            مميزة
          </span>
        ) : null}
      </div>
    </button>
  );
}

function EmptyState({
  icon,
  title,
  subtitle,
  cta,
  onCta,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  cta?: string;
  onCta?: () => void;
}) {
  return (
    <div
      className="
        flex flex-col items-center gap-3 rounded-[var(--radius-lg)]
        border border-dashed border-[var(--border)] bg-[var(--surface-soft)]/30
        px-6 py-16 text-center
      "
    >
      <div
        className="
          flex h-14 w-14 items-center justify-center rounded-3xl
          bg-white text-[var(--primary)] shadow-[var(--shadow-sm)]
        "
      >
        {icon}
      </div>
      <div>
        <h4 className="text-[15px] font-medium text-[var(--text-main)]">
          {title}
        </h4>
        <p className="mt-1 text-[12px] leading-6 text-[var(--muted)]">
          {subtitle}
        </p>
      </div>
      {cta && onCta ? (
        <Button
          color="navy"
          variant="primary"
          size="sm"
          onClick={onCta}
          leftIcon={<Plus size={13} />}
          className="mt-2"
        >
          {cta}
        </Button>
      ) : null}
    </div>
  );
}


// ===== Drawer: تفاصيل الوحدة =====
function UnitDrawer({
  unit,
  template,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  unit: ProjectUnitRecord;
  template: UnitTemplateRecord | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (s: ProjectUnitStatus) => void;
}) {
  return (
    <div className="fixed inset-0 z-[90]">
      <div
        className="fixed inset-0 bg-[#06111f]/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        className="
          fixed inset-y-0 end-0 z-10 flex w-full flex-col overflow-hidden
          border-s border-[var(--border)] bg-white shadow-[var(--shadow-xl)]
          sm:w-[560px]
        "
      >
        <div
          className="
            flex items-center justify-between gap-3 border-b
            border-[var(--border)] px-5 py-4
          "
        >
          <div>
            <div className="text-[11px] text-[var(--muted)]">
              {template ? `${UNIT_TYPE_LABELS[template.unitType]} • ` : ""}
              رقم الوحدة
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--text-main)]">
              {unit.unitNumber}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="
              rounded-full border border-[var(--border)] p-2
              text-[var(--text-soft)] hover:bg-[var(--surface-soft)]
            "
            aria-label="إغلاق"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* شريط الحالة */}
          <div
            className={`
              mb-5 rounded-[var(--radius-lg)] px-4 py-3 text-[13px] font-medium
              ${UNIT_STATUS_BADGE_COLORS[unit.status]}
            `}
          >
            الحالة الحالية: {UNIT_STATUS_LABELS[unit.status]}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map(
                (k) => {
                  const active = unit.status === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onStatusChange(k)}
                      className={`
                        rounded-full border px-2.5 py-1 text-[11px] transition
                        ${
                          active
                            ? UNIT_STATUS_COLORS[k] +
                              " border-transparent shadow-inner"
                            : "border-black/5 bg-white/80 text-[var(--text-soft)] hover:bg-white"
                        }
                      `}
                    >
                      {UNIT_STATUS_LABELS[k]}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* السعر + الموقع */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3">
              <div className="text-[11px] text-[var(--muted)]">السعر النهائي</div>
              <div className="mt-1 text-[15px] font-semibold text-[var(--primary)]">
                {(unit.finalPrice ?? 0).toLocaleString("ar-SA")} {unit.currency}
              </div>
              {unit.pricePerSqm !== undefined ? (
                <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                  سعر المتر: {unit.pricePerSqm.toLocaleString("ar-SA")}
                </div>
              ) : null}
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/50 p-3">
              <div className="text-[11px] text-[var(--muted)]">الموقع</div>
              <div className="mt-1 text-[13px] font-medium text-[var(--text-main)]">
                {unit.buildingName || "—"}
                <br />
                الطابق: {unit.floorNumber === 0 ? "الأرضي" : unit.floorNumber}
              </div>
            </div>
          </div>

          {/* المواصفات (من النموذج) */}
          <div className="mb-5">
            <h4 className="mb-2 text-[13px] font-medium text-[var(--text-main)]">
              المواصفات (من النموذج)
            </h4>
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-3 text-[12px]">
              {template ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Spec label="النموذج" value={`${template.code} • ${template.title}`} />
                  <Spec label="النوع" value={UNIT_TYPE_LABELS[template.unitType]} />
                  <Spec label="غرف النوم" value={`${template.bedroomsCount}`} />
                  <Spec label="الحمامات" value={`${template.bathroomsCount}`} />
                  <Spec
                    label="المساحة المبنية"
                    value={
                      template.builtUpAreaSqm !== undefined
                        ? `${template.builtUpAreaSqm} م²`
                        : "—"
                    }
                  />
                  <Spec
                    label="المساحة الصافـية"
                    value={
                      template.netAreaSqm !== undefined
                        ? `${template.netAreaSqm} م²`
                        : "—"
                    }
                  />
                  <Spec
                    label="عدد المستويات"
                    value={`${template.floorCountTemplate}`}
                  />
                  <Spec
                    label="الاتجاه"
                    value={
                      template.orientation !== undefined
                        ? (TEMPLATE_STATUS_LABELS as any)[template.orientation] ??
                          String(template.orientation)
                        : "—"
                    }
                  />
                  <Spec
                    label="موقف خاص"
                    value={template.hasParking ? "نعم" : "لا"}
                  />
                  <Spec label="بلكونة" value={template.hasBalcony ? "نعم" : "لا"} />
                  <Spec label="حديقة" value={template.hasGarden ? "نعم" : "لا"} />
                  <Spec
                    label="غرفة خادمة"
                    value={template.hasMaidRoom ? "نعم" : "لا"}
                  />
                </div>
              ) : (
                <div className="text-[var(--muted)]">
                  لم يتم العثور على النموذج المرتبط.
                </div>
              )}
            </div>
          </div>

          {/* بيانات العميل والتواريخ */}
          <div className="mb-5">
            <h4 className="mb-2 text-[13px] font-medium text-[var(--text-main)]">
              بيانات العميل والتواريخ
            </h4>
            <div className="grid gap-2 rounded-[var(--radius-md)] border border-[var(--border)] p-3 text-[12px] sm:grid-cols-2">
              <Spec label="الاسم" value={unit.customerName || "—"} />
              <Spec label="الهاتف" value={unit.customerPhone || "—"} />
              <Spec label="البريد" value={unit.customerEmail || "—"} />
              <Spec
                label="تاريخ الحجز"
                value={unit.reservationDate || "—"}
              />
              <Spec label="تاريخ البيع" value={unit.saleDate || "—"} />
              <Spec
                label="التسليم المتوقع"
                value={unit.expectedDeliveryDate || "—"}
              />
              <Spec
                label="التسليم الفعلي"
                value={unit.actualDeliveryDate || "—"}
              />
              <Spec
                label="مميزة"
                value={unit.isFeatured ? "نعم" : "لا"}
              />
            </div>
          </div>

          {unit.notes ? (
            <div className="mb-5">
              <h4 className="mb-2 text-[13px] font-medium text-[var(--text-main)]">
                ملاحظات
              </h4>
              <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/40 p-3 text-[12px] leading-6 whitespace-pre-wrap">
                {unit.notes}
              </div>
            </div>
          ) : null}
        </div>

        {/* أزرار أسفل Drawer */}
        <div
          className="
            flex flex-wrap items-center justify-between gap-2 border-t
            border-[var(--border)] bg-[var(--surface-soft)]/50 px-5 py-3
          "
        >
          <Button
            color="lightBlue"
            variant="secondary"
            size="sm"
            leftIcon={<Trash2 size={13} />}
            onClick={onDelete}
          >
            حذف الوحدة
          </Button>
          <div className="flex gap-2">
            <Button
              color="navy"
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              إغلاق
            </Button>
            <Button
              color="navy"
              variant="primary"
              size="sm"
              leftIcon={<Pencil size={13} />}
              onClick={onEdit}
            >
              تعديل الوحدة
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-sm)] bg-[var(--surface-soft)]/60 px-3 py-2">
      <div className="text-[10px] text-[var(--muted)]">{label}</div>
      <div className="mt-0.5 text-[12px] font-medium text-[var(--text-main)]">
        {value}
      </div>
    </div>
  );
}

// ===== Modal helpers =====
function ModalShell({
  title,
  children,
  onCancel,
  busy,
  footer,
  maxW = "max-w-4xl",
}: {
  title: string;
  children: ReactNode;
  onCancel: () => void;
  busy: boolean;
  footer?: ReactNode;
  maxW?: string;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto px-4 py-10">
      <div
        className="fixed inset-0 bg-[#06111f]/70 backdrop-blur-md"
        onClick={busy ? undefined : onCancel}
      />
      <div
        className={`
          relative z-10 w-full ${maxW}
          rounded-[var(--radius-xl)] border border-[var(--border)] bg-white
          shadow-[var(--shadow-xl)]
        `}
      >
        <div
          className="
            flex items-center justify-between border-b border-[var(--border)]
            px-6 py-4
          "
        >
          <h3 className="text-[16px] font-medium text-[var(--text-main)]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="
              rounded-full border border-[var(--border)] p-2
              text-[var(--text-soft)] hover:bg-[var(--surface-soft)]
            "
            disabled={busy}
          >
            <X size={15} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer ? (
          <div
            className="
              flex flex-wrap items-center justify-end gap-2 border-t
              border-[var(--border)] bg-[var(--surface-soft)]/50 px-6 py-4
            "
          >
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ===== Modal: إضافة/تعديل نموذج =====
function TemplateModal({
  initial,
  busy,
  onCancel,
  onSubmit,
}: {
  initial: UnitTemplateRecord;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (values: UnitTemplateRecord) => void;
}) {
  const [values, setValues] = useState<UnitTemplateRecord>(initial);
  const set = <K extends keyof UnitTemplateRecord>(
    k: K,
    v: UnitTemplateRecord[K]
  ) => setValues((prev) => ({ ...prev, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!values.title || !values.code) {
      alert("اسم النموذج والكود حقول إلزامية.");
      return;
    }
    onSubmit(values);
  };

  return (
    <ModalShell
      title={initial.id ? "تعديل نموذج الوحدة" : "إضافة نموذج وحدة جديد"}
      busy={busy}
      onCancel={onCancel}
      footer={
        <>
          <Button color="navy" variant="secondary" size="sm" onClick={onCancel}>
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<Save size={13} />}
            onClick={() => submit({ preventDefault: () => {} } as FormEvent)}
            disabled={busy}
          >
            حفظ النموذج
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <UploadImage
          label="صورة غلاف النموذج (اختياري)"
          valueUrl={values.coverImageUrl}
          projectId={initial.projectId}
          prevCoverPath={values.coverStoragePath}
          onUploaded={({ imageUrl, coverPath }) => {
            set("coverImageUrl", imageUrl);
            set("coverStoragePath", coverPath);
          }}
          onRemoved={() => {
            set("coverImageUrl", undefined);
            set("coverStoragePath", undefined);
          }}
          hint="يمكنك إضافة صور أخرى ومخططات الطابق فـي المرحلة القادمة من تبويب النموذج."
        />
        <div className="grid gap-4 sm:col-span-1 sm:grid-cols-2">
          <AdminInput
            label="اسم النموذج"
            required
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="مثال: شقة 3 غرف فاخرة"
          />
          <AdminInput
            label="كود النموذج"
            required
            value={values.code}
            onChange={(e) => set("code", e.target.value.toUpperCase())}
            placeholder="مثال: APT-3LUX"
          />
          <AdminSelect
            label="نوع النموذج"
            required
            value={values.unitType}
            onChange={(e) => set("unitType", e.target.value as any)}
          >
            {(Object.keys(UNIT_TYPE_LABELS) as Array<
              keyof typeof UNIT_TYPE_LABELS
            >).map((k) => (
              <option key={k} value={k}>
                {UNIT_TYPE_LABELS[k]}
              </option>
            ))}
          </AdminSelect>
          <AdminSelect
            label="حالة النموذج"
            value={values.status}
            onChange={(e) => set("status", e.target.value as any)}
          >
            {(Object.keys(TEMPLATE_STATUS_LABELS) as Array<
              keyof typeof TEMPLATE_STATUS_LABELS
            >).map((k) => (
              <option key={k} value={k}>
                {TEMPLATE_STATUS_LABELS[k]}
              </option>
            ))}
          </AdminSelect>
        </div>

        <div className="grid gap-3 sm:col-span-2 sm:grid-cols-5">
          <AdminInput
            type="number"
            min={0}
            label="عدد غرف النوم"
            value={String(values.bedroomsCount)}
            onChange={(e) => set("bedroomsCount", Number(e.target.value))}
          />
          <AdminInput
            type="number"
            min={0}
            label="عدد الحمامات"
            value={String(values.bathroomsCount)}
            onChange={(e) => set("bathroomsCount", Number(e.target.value))}
          />
          <AdminInput
            type="number"
            min={0}
            step="0.01"
            label="المساحة المبنية م²"
            value={values.builtUpAreaSqm === undefined ? "" : String(values.builtUpAreaSqm)}
            onChange={(e) =>
              set(
                "builtUpAreaSqm",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
          />
          <AdminInput
            type="number"
            min={0}
            step="0.01"
            label="المساحة الصافـية م²"
            value={values.netAreaSqm === undefined ? "" : String(values.netAreaSqm)}
            onChange={(e) =>
              set(
                "netAreaSqm",
                e.target.value ? Number(e.target.value) : undefined
              )
            }
          />
          <AdminInput
            type="number"
            min={1}
            label="عدد المستويات"
            value={String(values.floorCountTemplate)}
            onChange={(e) =>
              set("floorCountTemplate", Number(e.target.value) || 1)
            }
          />
        </div>

        <div className="grid gap-3 sm:col-span-2 sm:grid-cols-5">
          <AdminSelect
            label="الاتجاه"
            value={values.orientation ?? ""}
            onChange={(e) =>
              set(
                "orientation",
                e.target.value
                  ? (e.target.value as any)
                  : undefined
              )
            }
          >
            <option value="">— غير محدد —</option>
            {[
              ["north", "شمال"],
              ["south", "جنوب"],
              ["east", "شرق"],
              ["west", "غرب"],
              ["north_east", "شمال شرقـي"],
              ["north_west", "شمال غربي"],
              ["south_east", "جنوب شرقـي"],
              ["south_west", "جنوب غربي"],
              ["360", "360 درجة"],
            ].map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </AdminSelect>
          <AdminInput
            type="number"
            min={0}
            label="السعر الأساسي"
            value={String(values.basePrice)}
            onChange={(e) => set("basePrice", Number(e.target.value) || 0)}
          />
          <AdminInput
            label="العملة"
            value={values.currency}
            onChange={(e) => set("currency", e.target.value.toUpperCase())}
          />
          <AdminInput
            label="ترتيب العرض"
            type="number"
            value={String(values.sortOrder)}
            onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
          />
          <div className="flex flex-wrap gap-2 sm:col-span-1 pt-6">
            <AdminSwitch
              label="موقف"
              checked={values.hasParking}
              onChange={(v: boolean) => set("hasParking", v)}
            />
            <AdminSwitch
              label="بلكونة"
              checked={values.hasBalcony}
              onChange={(v: boolean) => set("hasBalcony", v)}
            />
            <AdminSwitch
              label="حديقة"
              checked={values.hasGarden}
              onChange={(v: boolean) => set("hasGarden", v)}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:col-span-2 sm:grid-cols-4">
          <AdminSwitch
            label="غرفة خادمة"
            checked={values.hasMaidRoom}
            onChange={(v: boolean) => set("hasMaidRoom", v)}
          />
          <AdminSwitch
            label="مخزن"
            checked={values.hasStorage}
            onChange={(v: boolean) => set("hasStorage", v)}
          />
          <AdminSwitch
            label="مسبح خاص"
            checked={values.hasSwimmingPool}
            onChange={(v: boolean) => set("hasSwimmingPool", v)}
          />
          <AdminSwitch
            label="دخول مصعد"
            checked={values.hasElevatorAccess}
            onChange={(v: boolean) => set("hasElevatorAccess", v)}
          />
          <AdminSwitch
            label="سطح خاص"
            checked={values.hasRoofTerrace}
            onChange={(v: boolean) => set("hasRoofTerrace", v)}
          />
          <AdminSwitch
            label="مفروشة"
            checked={values.hasFurniture}
            onChange={(v: boolean) => set("hasFurniture", v)}
          />
        </div>

        <div className="sm:col-span-2 grid gap-3 sm:grid-cols-[2fr_3fr]">
          <AdminInput
            label="وصف قصير"
            value={values.shortDescription ?? ""}
            onChange={(e) => set("shortDescription", e.target.value)}
            placeholder="سطر واحد مختصر يظهر فـي البطاقات"
            maxLength={500}
          />
          <AdminTextarea
            label="وصف تفصيلي"
            value={values.description ?? ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="وصف طويل لنموذج الوحدة، يمكن إضافة المميزات والخيارات..."
            rows={4}
          />
        </div>
      </form>
    </ModalShell>
  );
}

// ===== Modal: إضافة/تعديل وحدة =====
function UnitModal({
  initial,
  templates,
  busy,
  onCancel,
  onSubmit,
}: {
  initial: ProjectUnitRecord;
  templates: UnitTemplateRecord[];
  busy: boolean;
  onCancel: () => void;
  onSubmit: (values: ProjectUnitRecord) => void;
}) {
  const [values, setValues] = useState<ProjectUnitRecord>(initial);
  const set = <K extends keyof ProjectUnitRecord>(
    k: K,
    v: ProjectUnitRecord[K]
  ) => setValues((prev) => ({ ...prev, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!values.unitNumber || !values.templateId) {
      alert("رقم الوحدة والنموذج حقول إلزامية.");
      return;
    }
    onSubmit(values);
  };

  return (
    <ModalShell
      title={initial.id ? "تعديل بيانات الوحدة" : "إضافة وحدة جديدة"}
      busy={busy}
      onCancel={onCancel}
      maxW="max-w-5xl"
      footer={
        <>
          <Button color="navy" variant="secondary" size="sm" onClick={onCancel}>
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<Save size={13} />}
            onClick={() => submit({ preventDefault: () => {} } as FormEvent)}
            disabled={busy}
          >
            حفظ الوحدة
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminInput
          label="رقم الوحدة"
          required
          value={values.unitNumber}
          onChange={(e) => set("unitNumber", e.target.value)}
          placeholder="مثال: A-101"
        />
        <AdminSelect
          label="النموذج"
          required
          value={values.templateId}
          onChange={(e) => set("templateId", e.target.value)}
        >
          <option value="">— اختر النموذج —</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.code} — {t.title}
            </option>
          ))}
        </AdminSelect>
        <AdminInput
          label="المبنى / الكتلة"
          value={values.buildingName ?? ""}
          onChange={(e) => set("buildingName", e.target.value)}
          placeholder="مثال: مبنى أ"
        />
        <AdminInput
          label="رقم الطابق"
          type="number"
          value={String(values.floorNumber)}
          onChange={(e) => set("floorNumber", Number(e.target.value) || 0)}
          hint="0 = الأرضي"
        />
        <AdminInput
          label="الترتيب فـي الطابق"
          type="number"
          min={1}
          value={
            values.unitSequenceInFloor === undefined
              ? ""
              : String(values.unitSequenceInFloor)
          }
          onChange={(e) =>
            set(
              "unitSequenceInFloor",
              e.target.value ? Number(e.target.value) : undefined
            )
          }
        />
        <AdminSelect
          label="حالة الوحدة"
          value={values.status}
          onChange={(e) => set("status", e.target.value as ProjectUnitStatus)}
        >
          {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map((k) => (
            <option key={k} value={k}>
              {UNIT_STATUS_LABELS[k]}
            </option>
          ))}
        </AdminSelect>
        <AdminInput
          type="number"
          min={0}
          label="سعر العرض (إن فارغ = سعر النموذج)"
          value={
            values.listingPrice === undefined ? "" : String(values.listingPrice)
          }
          onChange={(e) =>
            set(
              "listingPrice",
              e.target.value ? Number(e.target.value) : undefined
            )
          }
        />
        <AdminInput
          label="العملة"
          value={values.currency}
          onChange={(e) => set("currency", e.target.value.toUpperCase())}
        />
        <AdminInput
          label="ترتيب العرض"
          type="number"
          value={String(values.sortOrder)}
          onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
        />
        <div className="sm:col-span-1 lg:col-span-3">
          <AdminSwitch
            label="وحدة مميزة (تظهر فـي قسم مميزة)"
            checked={values.isFeatured}
            onChange={(v: boolean) => set("isFeatured", v)}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AdminInput
            label="اسم العميل"
            value={values.customerName ?? ""}
            onChange={(e) => set("customerName", e.target.value)}
          />
          <AdminInput
            label="رقم الجوال"
            value={values.customerPhone ?? ""}
            onChange={(e) => set("customerPhone", e.target.value)}
          />
          <AdminInput
            label="البريد الإلكتروني"
            type="email"
            value={values.customerEmail ?? ""}
            onChange={(e) => set("customerEmail", e.target.value)}
          />
          <AdminInput
            label="تاريخ الحجز"
            type="date"
            value={values.reservationDate ?? ""}
            onChange={(e) => set("reservationDate", e.target.value || undefined)}
          />
          <AdminInput
            label="تاريخ البيع"
            type="date"
            value={values.saleDate ?? ""}
            onChange={(e) => set("saleDate", e.target.value || undefined)}
          />
          <AdminInput
            label="تاريخ التسليم المتوقع"
            type="date"
            value={values.expectedDeliveryDate ?? ""}
            onChange={(e) =>
              set("expectedDeliveryDate", e.target.value || undefined)
            }
          />
          <AdminInput
            label="تاريخ التسليم الفعلي"
            type="date"
            value={values.actualDeliveryDate ?? ""}
            onChange={(e) =>
              set("actualDeliveryDate", e.target.value || undefined)
            }
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <AdminTextarea
            label="ملاحظات"
            value={values.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
            rows={4}
            placeholder="أي معلومات إضافـية عن الوحدة..."
          />
        </div>
      </form>
    </ModalShell>
  );
}

// ===== Modal: توليد الوحدات بالجملة =====
function BulkGenerateModal({
  projectId,
  templates,
  busy,
  onClose,
  onDone,
  onToast,
}: {
  projectId: string;
  templates: UnitTemplateRecord[];
  busy: boolean;
  onClose: () => void;
  onDone: (created: number, duplicates: string[]) => void;
  onToast: (type: "ok" | "bad", msg: string) => void;
}) {
  const [values, setValues] = useState({
    templateId: templates[0]?.id ?? "",
    prefix: "",
    buildingName: "",
    startFloor: 0,
    endFloor: 3,
    unitsPerFloor: 4,
    unitStartIndex: 1,
    includeFloorInNumber: true,
    defaultStatus: "available" as ProjectUnitStatus,
    defaultPrice: undefined as number | undefined,
  });
  const set = <K extends keyof typeof values>(k: K, v: (typeof values)[K]) =>
    setValues((p) => ({ ...p, [k]: v }));

  const run = async () => {
    if (!values.templateId) {
      onToast("bad", "اختر النموذج أولاً.");
      return;
    }
    if (values.endFloor < values.startFloor) {
      onToast("bad", "الطابق الأخير يجب أن يكون أكبر من أو يساوي الطابق الأول.");
      return;
    }
    if (values.unitsPerFloor < 1) {
      onToast("bad", "عدد الوحدات فـي الطابق يجب أن يكون أكبر من 0.");
      return;
    }
    try {
      const res = await fetch("/api/units/bulk-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, projectId }),
      });
      const data = (await res.json()) as
        | { ok: true; data: { created: number; duplicates: string[]; sample: string[] } }
        | { ok: false; error?: string };
      if (!res.ok || !data.ok) throw new Error((data as any).error ?? "فشل التوليد");
      onDone(data.data.created, data.data.duplicates);
    } catch (e) {
      onToast("bad", e instanceof Error ? e.message : "فشل التوليد");
    }
  };

  const sample = useMemo(() => {
    const result: string[] = [];
    const floors = [
      values.startFloor,
      Math.min(values.startFloor + 1, values.endFloor),
      values.endFloor,
    ].filter((f, i, arr) => arr.indexOf(f) === i);
    for (const f of floors) {
      for (let i = 0; i < Math.min(2, values.unitsPerFloor); i++) {
        const seq = values.unitStartIndex + i;
        let s: string;
        if (values.includeFloorInNumber) {
          const u = String(seq).padStart(2, "0");
          s = `${values.prefix}${f}${u}`;
        } else {
          const pos =
            (f - values.startFloor) * values.unitsPerFloor +
            (seq - values.unitStartIndex + 1);
          s = `${values.prefix}${String(pos).padStart(3, "0")}`;
        }
        result.push(s);
      }
    }
    return result.slice(0, 6);
  }, [values]);

  const estimate = useMemo(() => {
    const n =
      (Math.max(values.endFloor - values.startFloor, 0) + 1) *
      Math.max(values.unitsPerFloor, 0);
    return n;
  }, [values]);

  return (
    <ModalShell
      title="توليد الوحدات بالجملة (أسرع طريقة)"
      busy={busy}
      onCancel={onClose}
      maxW="max-w-4xl"
      footer={
        <>
          <Button color="navy" variant="secondary" size="sm" onClick={onClose}>
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<Shuffle size={13} />}
            onClick={run}
            disabled={busy || !templates.length}
          >
            توليد {estimate} وحدة الآن
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminSelect
          label="النموذج"
          required
          value={values.templateId}
          onChange={(e) => set("templateId", e.target.value)}
        >
          <option value="">— اختر النموذج —</option>
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.code} — {t.title}
            </option>
          ))}
        </AdminSelect>
        <AdminInput
          label="بادئة الرقم"
          value={values.prefix}
          onChange={(e) => set("prefix", e.target.value)}
          placeholder="مثال: A- أو T1-"
        />
        <AdminInput
          label="المبنى / الكتلة (اختياري)"
          value={values.buildingName}
          onChange={(e) => set("buildingName", e.target.value)}
          placeholder="مثال: مبنى أ"
        />
        <AdminInput
          label="الطابق الأول"
          type="number"
          value={String(values.startFloor)}
          onChange={(e) => set("startFloor", Number(e.target.value) || 0)}
        />
        <AdminInput
          label="الطابق الأخير"
          type="number"
          value={String(values.endFloor)}
          onChange={(e) => set("endFloor", Number(e.target.value) || 0)}
        />
        <AdminInput
          label="عدد الوحدات فـي كل طابق"
          type="number"
          min={1}
          value={String(values.unitsPerFloor)}
          onChange={(e) => set("unitsPerFloor", Number(e.target.value) || 1)}
        />
        <AdminInput
          label="أول رقم للوحدة فـي الطابق"
          type="number"
          min={1}
          value={String(values.unitStartIndex)}
          onChange={(e) =>
            set("unitStartIndex", Number(e.target.value) || 1)
          }
        />
        <AdminSelect
          label="الحالة الافتراضية"
          value={values.defaultStatus}
          onChange={(e) =>
            set("defaultStatus", e.target.value as ProjectUnitStatus)
          }
        >
          {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map((k) => (
            <option key={k} value={k}>
              {UNIT_STATUS_LABELS[k]}
            </option>
          ))}
        </AdminSelect>
        <AdminInput
          label="سعر الوحدة الافتراضي (اختياري)"
          type="number"
          min={0}
          value={values.defaultPrice === undefined ? "" : String(values.defaultPrice)}
          onChange={(e) =>
            set(
              "defaultPrice",
              e.target.value ? Number(e.target.value) : undefined
            )
          }
        />
        <div className="sm:col-span-2 lg:col-span-3 pt-1">
          <AdminSwitch
            label="تضمين رقم الطابق داخل رقم الوحدة (مثال A-101 بدلاً من A-001)"
            checked={values.includeFloorInNumber}
            onChange={(v: boolean) => set("includeFloorInNumber", v)}
          />
        </div>
      </div>

      {/* Sample + Estimate */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div
          className="
            rounded-[var(--radius-md)] border border-[var(--border)]
            bg-[var(--primary-soft)]/30 p-4
          "
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-[var(--muted)]">
              تقدير عدد الوحدات الجديدة
            </div>
            <CheckCircle2 size={16} className="text-emerald-600" />
          </div>
          <div className="mt-1 text-[28px] font-semibold text-[var(--primary)]">
            {estimate} وحدة
          </div>
          <p className="mt-2 text-[11px] text-[var(--muted)]">
            الأرقام المكررة الموجودة مسبقاً فـي المشروع سيتم تجاهلها تلقائياً.
          </p>
        </div>
        <div
          className="
            rounded-[var(--radius-md)] border border-[var(--border)]
            bg-white p-4
          "
        >
          <div className="flex items-center justify-between">
            <div className="text-[11px] text-[var(--muted)]">
              عينة من الأرقام المولدة
            </div>
            <GripVertical size={16} className="text-[var(--muted)]" />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {sample.map((s, i) => (
              <span
                key={i}
                className="
                  rounded-full border border-[var(--border)]
                  bg-[var(--surface-soft)] px-2.5 py-1 text-[11px]
                  text-[var(--text-soft)]
                "
              >
                {s}
              </span>
            ))}
            {sample.length === 0 ? (
              <span className="text-[11px] text-[var(--muted)]">
                اكمل إعدادات التوليد أولاً.
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/* ============================================================
 *   نهاية مكوّن تبويب الوحدات
 * ============================================================*/

// ===== Modal جديد 1: تهيئة أولية للوحدات من بيانات المشروع =====
function InitUnitsModal({
  projectTitle,
  project,
  busy,
  onClose,
  onSubmit,
}: {
  projectTitle: string;
  project: ProjectRecord;
  busy: boolean;
  onClose: () => void;
  onSubmit: (values: {
    buildingName?: string;
    prefix?: string;
    defaultStatus?: ProjectUnitStatus;
    unitsPerFloorOverride?: number;
    floorsCountOverride?: number;
  }) => void;
}) {
  const [prefix, setPrefix] = useState("");
  const [buildingName, setBuildingName] = useState("");
  const [defaultStatus, setDefaultStatus] =
    useState<ProjectUnitStatus>("available");
  const [unitsPerFloorOverride, setUnitsPerFloorOverride] = useState("");
  const [floorsCountOverride, setFloorsCountOverride] = useState("");

  // القـيم الفعالة (إما من التجاوز اليدوي أو من بيانات المشروع الأصلي)
  const effectiveFloors = useMemo(
    () =>
      floorsCountOverride.trim() !== ""
        ? Math.max(1, Number(floorsCountOverride) || 0)
        : Math.max(1, project.floorsCount ?? 1),
    [floorsCountOverride, project.floorsCount]
  );
  const effectiveUnitsPerFloor = useMemo(
    () =>
      unitsPerFloorOverride.trim() !== ""
        ? Math.max(0, Number(unitsPerFloorOverride) || 0)
        : Math.max(0, project.unitsPerFloor ?? 0),
    [unitsPerFloorOverride, project.unitsPerFloor]
  );
  const effectiveHasRoof = project.hasRoofFloor === true;
  const effectiveRoofUnits = Math.max(0, project.roofUnits ?? 0);
  const totalExpected =
    effectiveFloors * effectiveUnitsPerFloor +
    (effectiveHasRoof ? effectiveRoofUnits : 0);
  const isEmpty = totalExpected <= 0;

  const sample = useMemo(() => {
    const res: string[] = [];
    let idx = 1;
    for (let f = 0; f < Math.min(3, effectiveFloors); f++) {
      for (let u = 0; u < Math.min(2, effectiveUnitsPerFloor); u++) {
        res.push(`${prefix}${idx++}`);
      }
    }
    // عيّنة من وحدات السطح إن وجدت
    if (effectiveHasRoof && effectiveRoofUnits > 0) {
      const roofStart = effectiveFloors * effectiveUnitsPerFloor;
      for (let u = 0; u < Math.min(2, effectiveRoofUnits); u++) {
        res.push(`${prefix}${roofStart + u + 1}`);
      }
    }
    return res.slice(0, 8);
  }, [prefix, effectiveFloors, effectiveUnitsPerFloor, effectiveHasRoof, effectiveRoofUnits]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({
      buildingName: buildingName || undefined,
      prefix: prefix || undefined,
      defaultStatus,
      unitsPerFloorOverride: unitsPerFloorOverride
        ? Number(unitsPerFloorOverride)
        : undefined,
      floorsCountOverride: floorsCountOverride
        ? Number(floorsCountOverride)
        : undefined,
    });
  };

  return (
    <ModalShell
      title="إنشاء أولي للوحدات حسب بيانات المشروع (الخطوة ١)"
      busy={busy}
      onCancel={onClose}
      maxW="max-w-4xl"
      footer={
        <>
          <Button color="navy" variant="secondary" size="sm" onClick={onClose}>
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<Layers size={13} />}
            onClick={(e) => submit(e as unknown as FormEvent)}
            disabled={busy || isEmpty}
          >
            {isEmpty
              ? "لا يمكن الإنشاء (المجموع = 0)"
              : "إنشاء الوحدات الآن"}
          </Button>
        </>
      }
    >
      <div className="mb-5 rounded-[var(--radius-lg)] border border-[var(--primary)]/20 bg-[var(--primary-soft)]/40 p-4">
        <p className="text-[12px] leading-6 text-[var(--navy)]">
          💡 <b>المشروع:</b> {projectTitle}
          <br />
          البرنامج سيقرأ بيانات المشروع (عدد الأدوار × الوحدات فـي الدور + الوحدات السطحية إن وجدت) وسيقوم بتوليد أرقام متصلة تلقائياً:
          <br />
          مثلاً: <b>الدور الأرضي = 1, 2, 3, 4</b> &nbsp; • &nbsp; <b>الدور الأول = 5, 6, 7, 8</b> &nbsp; • &nbsp; <b>الدور الثاني = 9, 10, 11, 12</b> ...
          <br />
          جميع الوحدات ستبدأ بحالة <b>متاحة</b> وغرضها فقط هو حجز الأرقام. بعد ذلك تذهب إلى الخطوة ٢ (ربط بالنماذج).
        </p>
      </div>

      {/* ====== بطاقة ملخص بيانات المشروع ====== */}
      <div
        className={`mb-5 rounded-[var(--radius-lg)] border-2 p-4 ${
          isEmpty
            ? "border-rose-400/60 bg-rose-50/80"
            : "border-emerald-400/60 bg-emerald-50/80"
        }`}
      >
        <div className="mb-2.5 flex items-center justify-between">
          <div className="text-[13px] font-semibold text-[var(--text-main)]">
            📋 ملخص بيانات المشروع (قبل الإنشاء)
          </div>
          <div
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              isEmpty
                ? "bg-rose-500 text-white"
                : "bg-emerald-500 text-white"
            }`}
          >
            {isEmpty
              ? `❌ المجموع الكلي = ${totalExpected} وحدة`
              : `✅ المجموع الكلي = ${totalExpected} وحدة`}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            {
              label: "عدد الأدوار",
              value: effectiveFloors,
              icon: <Layers size={14} />,
              warn: effectiveFloors === 0,
              subtext: floorsCountOverride
                ? "قـيمة يدوية"
                : `(من المشروع: ${project.floorsCount ?? 0})`,
            },
            {
              label: "وحدات الدور",
              value: effectiveUnitsPerFloor,
              icon: <LayoutGrid size={14} />,
              warn: effectiveUnitsPerFloor === 0,
              subtext: unitsPerFloorOverride
                ? "قـيمة يدوية"
                : `(من المشروع: ${project.unitsPerFloor ?? 0})`,
            },
            {
              label: "وحدات السطح",
              value: effectiveHasRoof ? effectiveRoofUnits : "غير مفعّل",
              icon: <Building2 size={14} />,
              warn: effectiveHasRoof && effectiveRoofUnits === 0,
              subtext: effectiveHasRoof
                ? `من المشروع (مفعّل)`
                : "السطح غير مفعّل فـي المشروع",
            },
            {
              label: "المعادلة",
              value: `${effectiveFloors} × ${effectiveUnitsPerFloor}${
                effectiveHasRoof ? ` + ${effectiveRoofUnits}` : ""
              }`,
              icon: <Hash size={14} />,
              warn: false,
              subtext: "طريقة الحساب",
            },
          ].map((chip, idx) => (
            <div
              key={idx}
              className={`rounded-[var(--radius-md)] border p-3 ${
                chip.warn
                  ? "border-rose-200 bg-rose-50/60"
                  : "border-white/80 bg-white"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                    chip.warn
                      ? "bg-rose-500 text-white"
                      : "bg-[var(--primary-soft)] text-[var(--navy)]"
                  }`}
                >
                  {chip.icon}
                </span>
                {chip.warn ? (
                  <span className="text-[10px] font-semibold text-rose-600">
                    تحذير
                  </span>
                ) : null}
              </div>
              <div className="text-[14px] font-semibold text-[var(--text-main)]">
                {chip.value}
              </div>
              <div className="mt-0.5 text-[10px] text-[var(--muted)]">
                {chip.label}
              </div>
              <div className="mt-0.5 text-[9px] text-[var(--muted)]/80">
                {chip.subtext}
              </div>
            </div>
          ))}
        </div>
        {isEmpty ? (
          <div className="mt-3 rounded-[var(--radius-md)] bg-white p-3 text-[11px] leading-6 text-rose-700 border border-rose-200">
            ⚠️ <b>لن يتم إنشاء أي وحدة!</b><br />
            السبب: <b>وحدات الدور = 0</b>.
            <br />
            الحل: إما (1) اذهب لصفحة المشروع واملأ حقول «عدد الأدوار» و«وحدات فـي كل دور» بقـيم أكبر من صفر، أو (2) استخدم حقول «تجاوز» أدناه.
          </div>
        ) : null}
      </div>

      <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminInput
          label="بادئة الأرقام (اختياري)"
          value={prefix}
          onChange={(e) => setPrefix(e.target.value.toUpperCase())}
          placeholder="مثال: A- أو B-"
        />
        <AdminInput
          label="المبنى / الكتلة (اختياري)"
          value={buildingName}
          onChange={(e) => setBuildingName(e.target.value)}
          placeholder="مثال: مبنى أ"
        />
        <AdminSelect
          label="الحالة الافتراضية"
          value={defaultStatus}
          onChange={(e) =>
            setDefaultStatus(e.target.value as ProjectUnitStatus)
          }
        >
          {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map(
            (k) => (
              <option key={k} value={k}>
                {UNIT_STATUS_LABELS[k]}
              </option>
            )
          )}
        </AdminSelect>
        <AdminInput
          label="تجاوز عدد الأدوار (اختياري)"
          type="number"
          min={1}
          value={floorsCountOverride}
          onChange={(e) => setFloorsCountOverride(e.target.value)}
          hint="فارغ = أخذ القـيمة من بيانات المشروع"
        />
        <AdminInput
          label="تجاوز الوحدات فـي الدور (اختياري)"
          type="number"
          min={0}
          value={unitsPerFloorOverride}
          onChange={(e) => setUnitsPerFloorOverride(e.target.value)}
          hint="فارغ = أخذ القـيمة من بيانات المشروع"
        />
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-4">
          <div className="mb-2 text-[11px] text-[var(--muted)]">
            عينة الأرقام التي سيتم توليدها:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {sample.length ? (
              sample.map((s, i) => (
                <span
                  key={i}
                  className="
                    rounded-full border border-[var(--primary)]/20
                    bg-[var(--primary-soft)]/60 px-2.5 py-1 text-[11px]
                    text-[var(--navy)]
                  "
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[var(--muted)]">
                لا توجد بيانات كافـية.
              </span>
            )}
          </div>
        </div>
        <div
          className="
            rounded-[var(--radius-md)] border border-[var(--border)]
            bg-[var(--surface-soft)]/60 p-4 text-[11px] leading-6
            text-[var(--muted)]
          "
        >
          <p className="mb-1.5 text-[12px] font-semibold text-[var(--text-main)]">
            ⚠️ ملاحظات مهمة
          </p>
          <ul className="space-y-1 list-disc list-inside">
            <li>الأرقام الموجودة مسبقاً لن يتم حذفها أو تكرارها (تُضاف فقط الجديدة).</li>
            <li>بعد الإنشاء يمكنك تعديل حالة الوحدة أو حذفها بشكل فردي من واجهة الوحدات.</li>
            <li>الربط بالنماذج يتم من خلاله زر «ربط الوحدات بالنماذج» (الخطوة الثانية).</li>
          </ul>
        </div>
      </div>
    </ModalShell>
  );
}

// ===== Modal جديد 2: ربط الوحدات بالنماذج =====
function LinkUnitsToTemplateModal({
  units,
  templates,
  busy,
  onClose,
  onSubmit,
}: {
  units: ProjectUnitRecord[];
  templates: UnitTemplateRecord[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (
    mode: "link" | "unlink",
    unitIds: string[],
    templateId?: string
  ) => void;
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [selectedUnitIds, setSelectedUnitIds] = useState<Set<string>>(new Set());
  const [filterByFloor, setFilterByFloor] = useState<string>("all");
  const [onlyUnlinked, setOnlyUnlinked] = useState(true);

  // default أول نموذج فتح
  useEffect(() => {
    if (!selectedTemplateId && templates.length) {
      setSelectedTemplateId(String(templates[0].id));
    }
  }, [templates, selectedTemplateId]);

  const availableUnits = useMemo(() => {
    return units
      .filter((u) => {
        if (filterByFloor !== "all" && String(u.floorNumber) !== String(filterByFloor))
          return false;
        if (onlyUnlinked) {
          return !u.templateId || u.templateId === "";
        }
        return true;
      })
      .sort((a, b) => {
        // فرز أولاً بالطابق ثم بالترتيب التسلسلي
        const fa = a.floorNumber * 10_000 + (a.unitSequenceInFloor ?? 0);
        const fb = b.floorNumber * 10_000 + (b.unitSequenceInFloor ?? 0);
        return fa - fb;
      });
  }, [units, filterByFloor, onlyUnlinked]);

  const allAvailableIds = useMemo(
    () => availableUnits.map((u) => String(u.id)),
    [availableUnits]
  );

  const allSelected =
    availableUnits.length > 0 &&
    allAvailableIds.every((id) => selectedUnitIds.has(id));

  const toggleSelectAll = () => {
    if (allSelected) {
      // إلغاء تحديد الكل
      const next = new Set(selectedUnitIds);
      allAvailableIds.forEach((id) => next.delete(id));
      setSelectedUnitIds(next);
    } else {
      // تحديد الكل
      const next = new Set(selectedUnitIds);
      allAvailableIds.forEach((id) => next.add(id));
      setSelectedUnitIds(next);
    }
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedUnitIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedUnitIds(next);
  };

  const submitLink = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUnitIds.size) {
      alert("الرجاء اختيار وحدات أولاً.");
      return;
    }
    if (!selectedTemplateId) {
      alert("الرجاء اختيار النموذج المراد ربطه.");
      return;
    }
    onSubmit("link", Array.from(selectedUnitIds), selectedTemplateId);
  };

  const submitUnlink = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!selectedUnitIds.size) {
      alert("الرجاء اختيار وحدات أولاً.");
      return;
    }
    if (
      !confirm(
        `هل أنت متأكد من فك ارتباط ${selectedUnitIds.size} وحدة بالنماذج؟`
      )
    )
      return;
    onSubmit("unlink", Array.from(selectedUnitIds));
  };

  const floorsUnique = useMemo(() => {
    const s = new Set<number>();
    units.forEach((u) => s.add(u.floorNumber));
    return Array.from(s).sort((a, b) => a - b);
  }, [units]);

  return (
    <ModalShell
      title="ربط الوحدات بالنماذج (الخطوة ٢)"
      busy={busy}
      onCancel={onClose}
      maxW="max-w-5xl"
      footer={
        <>
          <Button
            color="lightBlue"
            variant="secondary"
            size="sm"
            leftIcon={<XCircle size={13} />}
            onClick={submitUnlink}
            disabled={busy || selectedUnitIds.size === 0}
          >
            فك ارتباط ({selectedUnitIds.size})
          </Button>
          <Button color="navy" variant="secondary" size="sm" onClick={onClose}>
            إغلاق
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<LinkIcon size={13} />}
            onClick={(e) => submitLink(e as unknown as FormEvent)}
            disabled={busy || selectedUnitIds.size === 0}
          >
            تم ربط {selectedUnitIds.size} وحدة بالنموذج
          </Button>
        </>
      }
    >
      <div className="mb-4 rounded-[var(--radius-lg)] border border-emerald-500/20 bg-emerald-50/50 p-4">
        <p className="text-[12px] leading-6 text-emerald-900">
          ✨ <b>طريقة الاستخدام:</b> اختر النموذج أولاً من القائمة → حدد الوحدات التي تنتمي إلى هذا النموذج (بالتحديد حتى لو من أدوار مختلفة) → اضغط زر «تم الربط». كرر العملية لكل نموذج!
        </p>
      </div>

      {/* الفلاتر + تحديد الكل */}
      <div className="grid gap-3 sm:grid-cols-4">
        <AdminSelect
          label="النموذج المراد ربطه"
          required
          value={selectedTemplateId}
          onChange={(e) => setSelectedTemplateId(e.target.value)}
        >
          <option value="">— اختر النموذج —</option>
          {templates.map((t) => (
            <option key={t.id} value={String(t.id)}>
              {t.code} • {t.title} ({UNIT_TYPE_LABELS[t.unitType]})
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          label="عرض حسب الطابق"
          value={filterByFloor}
          onChange={(e) => setFilterByFloor(e.target.value)}
        >
          <option value="all">— الكل —</option>
          {floorsUnique.map((f) => (
            <option key={f} value={String(f)}>
              الطابق {f === 0 ? "الأرضي" : f}
            </option>
          ))}
        </AdminSelect>
        <div className="flex items-end">
          <AdminSwitch
            label="عرض الغير مربوطة فقط (مستحسن)"
            checked={onlyUnlinked}
            onChange={(v: boolean) => setOnlyUnlinked(v)}
          />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="
              w-full rounded-[var(--radius-md)] border border-[var(--border)]
              bg-white px-3 py-2.5 text-left text-[12px] font-medium
              text-[var(--text-soft)] hover:bg-[var(--surface-soft)]
            "
          >
            {allSelected ? "إلغاء تحديد الكل" : "تحديد الكل المعروض"}
            <span className="mr-1 opacity-60">
              ({allAvailableIds.length})
            </span>
          </button>
        </div>
      </div>

      {/* قائمة الوحدات (Checkboxes) */}
      <div
        className="
          mt-5 max-h-[420px] overflow-y-auto rounded-[var(--radius-md)]
          border border-[var(--border)] bg-[var(--surface-soft)]/40 p-2
        "
      >
        {availableUnits.length === 0 ? (
          <div className="px-3 py-10 text-center text-[12px] text-[var(--muted)]">
            لا توجد وحدات تطابق المعايير. جرّب إيقاف «الغير مربوطة فقط» أو توليد
            وحدات جديدة أولاً.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
            {availableUnits.map((u) => {
              const id = String(u.id);
              const checked = selectedUnitIds.has(id);
              const linked = Boolean(u.templateId);
              return (
                <label
                  key={id}
                  className={`
                    flex cursor-pointer select-none items-start gap-2.5
                    rounded-[var(--radius-sm)] border p-3 transition
                    ${
                      checked
                        ? "border-[var(--primary)] bg-[var(--primary-soft)]/60"
                        : "border-[var(--border)] bg-white hover:bg-[var(--surface-soft)]/60"
                    }
                  `}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4"
                    checked={checked}
                    onChange={() => toggleOne(id)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-[var(--text-main)]">
                        {u.unitNumber}
                      </span>
                      {linked ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-200">
                          مربوطة
                        </span>
                      ) : (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700 border border-rose-200">
                          غير مربوطة
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[var(--muted)]">
                      الطابق {u.floorNumber === 0 ? "الأرضي" : u.floorNumber}
                      {u.unitSequenceInFloor !== undefined
                        ? ` • رقم ${u.unitSequenceInFloor} بالدور`
                        : ""}
                      {u.buildingName ? ` • ${u.buildingName}` : ""}
                      {u.templateTitle
                        ? ` • ${u.templateCode ?? ""} ${u.templateTitle}`
                        : ""}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

// ===== Modal جديد 3: تغيير الحالة بالجملة لوحدات محددة مسبقاً =====
function BulkUpdateStatusModal({
  selectedCount,
  busy,
  onClose,
  onSubmit,
}: {
  selectedCount: number;
  busy: boolean;
  onClose: () => void;
  onSubmit: (newStatus: ProjectUnitStatus) => void;
}) {
  const [newStatus, setNewStatus] = useState<ProjectUnitStatus>("available");

  // معلومات سريعة عن كل حالة للتوضيح للمستخدم قبل الضغط
  const statusNotes: Record<ProjectUnitStatus, string> = {
    available: "تكون جميع الوحدات المحددة متاحة للعرض والبيع.",
    reserved: "تُضاف تاريخ الحجز تلقائياً (اليوم) + الحالة محجوزة.",
    sold: "تُضاف تاريخ البيع تلقائياً (اليوم) + الحالة مباعة.",
    under_construction: "للوحدات قـيد الإنشاء حالياً.",
    delivered: "تُضاف تاريخ التسليم الفعلي تلقائياً (اليوم).",
    rented: "للوحدات المؤجرة حالياً وليست للبيع.",
    off_market: "لإخفاء الوحدات مؤقتاً من القوائم دون حذف.",
    cancelled: "للوحدات التي أُلغي بيعها أو حجزها وستُعاد للمخزون لاحقاً.",
  };

  return (
    <ModalShell
      title={`تغيير حالة ${selectedCount} وحدة بالجملة`}
      busy={busy}
      onCancel={onClose}
      maxW="max-w-3xl"
      footer={
        <>
          <Button color="navy" variant="secondary" size="sm" onClick={onClose}>
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<PencilLine size={13} />}
            disabled={busy || selectedCount === 0 || !newStatus}
            onClick={() => onSubmit(newStatus)}
          >
            ✅ حفظ وتغيير الحالة لـ {selectedCount} وحدة
          </Button>
        </>
      }
    >
      <div className="mb-5 rounded-[var(--radius-lg)] border border-[var(--primary)]/20 bg-[var(--primary-soft)]/40 p-4">
        <p className="text-[12px] leading-6 text-[var(--navy)]">
          💡 هذه العملية سوف تقوم بتحديث حقل <b>الحالة</b> لـ <b>{selectedCount} وحدة محددة</b> من خلال زر «تحديد متعدد».
          <br />
          إذا اخترت «محجوزة» أو «مباعة» أو «تم التسليم» — سيتم إدخال تاريخ اليوم تلقائياً فـي الحقول المقابلة (reservation_date / sale_date / actual_delivery_date).
        </p>
      </div>

      <div className="grid gap-5">
        <AdminSelect
          label="الحالة الجديدة (مطلوبة)"
          required
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as ProjectUnitStatus)}
        >
          {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map(
            (k) => (
              <option key={k} value={k}>
                {UNIT_STATUS_LABELS[k]}
              </option>
            )
          )}
        </AdminSelect>

        {/* ملاحظة حول الحالة المختارة */}
        <div
          className={`rounded-[var(--radius-md)] border p-3 text-[11.5px] leading-6 ${UNIT_STATUS_BADGE_COLORS[newStatus]} border-current`}
        >
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <span
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${UNIT_STATUS_COLORS[newStatus]}`}
            >
              {newStatus === "available" ? (
                <Check size={12} />
              ) : newStatus === "sold" ? (
                <BadgeDollarSign size={12} />
              ) : newStatus === "reserved" ? (
                <Clock size={12} />
              ) : newStatus === "delivered" ? (
                <PackageCheck size={12} />
              ) : (
                <Info size={12} />
              )}
            </span>
            الحالية المختارة: «{UNIT_STATUS_LABELS[newStatus]}»
          </div>
          <div className="opacity-90">{statusNotes[newStatus]}</div>
        </div>

        {/* عرض سريع لـ 8 حالات ألوان للتذكير */}
        <div>
          <div className="mb-2 text-[11px] font-medium text-[var(--muted)]">
            لوحة ألوان الحالات المرجعية (تظهر فـي بطاقات الوحدات):
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(UNIT_STATUS_LABELS) as ProjectUnitStatus[]).map(
              (k) => (
                <div
                  key={k}
                  onClick={() => setNewStatus(k)}
                  className={`rounded-[var(--radius-md)] border p-2 cursor-pointer transition ${
                    k === newStatus
                      ? "ring-2 ring-[var(--primary)] border-[var(--primary)]"
                      : "border-[var(--border)] bg-white hover:bg-[var(--surface-soft)]"
                  }`}
                >
                  <div
                    className={`mb-1 h-1.5 w-full rounded-full ${UNIT_STATUS_COLORS[k].split(" ")[0]}`}
                  />
                  <div className="text-[11px] font-semibold text-[var(--text-main)]">
                    {UNIT_STATUS_LABELS[k]}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

// ===== Modal: إدارة ملفات النموذج (3 تبويبات) =====
function TemplateAssetsModal({
  template,
  allAssets,
  onClose,
  onAssetsChanged,
  projectId,
}: {
  template: UnitTemplateRecord | null;
  allAssets: ProjectAsset[];
  onClose: () => void;
  onAssetsChanged: (updated: ProjectAsset[]) => void;
  projectId: string;
}) {
  const [activeTab, setActiveTab] = useState<"gallery" | "floor" | "brochure">("gallery");
  const [busyUpload, setBusyUpload] = useState(false);
  const [busyDeleteId, setBusyDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const templateId = template?.id ?? "";

  const fileNameFromStorage = (pth: string) =>
    pth ? pth.split("/").pop()?.split("?")[0] ?? "" : "";
  const assetDisplayName = (a: ProjectAsset) =>
      a.title?.trim() || fileNameFromStorage(a.storagePath) || undefined;
  const assetFileLabel = (a: ProjectAsset) => assetDisplayName(a) || "بدون عنوان";

  const localAssets = useMemo(
    () => allAssets.filter((a) => a.unitTemplateId === templateId),
    [allAssets, templateId]
  );

  const refreshAssets = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/assets`, {
        method: "GET",
        cache: "no-store",
      });
      const data = (await res.json()) as
        | { ok: true; data: ProjectAsset[] }
        | { ok: false; error?: string };
      if (res.ok && data.ok) {
        const arr = data.data as ProjectAsset[];
        onAssetsChanged(arr);
      }
    } catch {
      // ignore
    }
  }, [projectId, onAssetsChanged]);

  const galleryCount = localAssets.filter((a) => a.assetType === "unit_template_gallery").length;
  const floorCount = localAssets.filter((a) => a.assetType === "unit_template_floor_plan").length;
  const brochureCount = localAssets.filter((a) => a.assetType === "unit_template_brochure").length;

  const tabAssetType: Record<typeof activeTab, ProjectAssetType> = {
    gallery: "unit_template_gallery",
    floor: "unit_template_floor_plan",
    brochure: "unit_template_brochure",
  };

  const tabAccept: Record<typeof activeTab, string> = {
    gallery: "image/*",
    floor: "image/*",
    brochure: "application/pdf,.pdf",
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0 || !templateId) return;
    setBusyUpload(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const fd = new FormData();
        fd.append("file", f);
        fd.append("unitTemplateId", templateId);
        fd.append("assetType", tabAssetType[activeTab]);
        fd.append("projectId", projectId);
        const res = await fetch("/api/upload-asset", { method: "POST", body: fd });
        if (!res.ok) {
          const dt = await res.json().catch(() => ({}));
          const msg = (dt as { error?: string }).error ?? "فشل رفع الملف";
          alert(`خطأ فـي رفع ${f.name}: ${msg}`);
        }
      }
      await refreshAssets();
    } finally {
      setBusyUpload(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (assetId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الملف؟")) return;
    setBusyDeleteId(assetId);
    try {
      const res = await fetch(`/api/upload-asset?assetId=${encodeURIComponent(assetId)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({ ok: res.ok }))) as { ok?: boolean };
      if (res.ok && data.ok !== false) {
        await refreshAssets();
      } else {
        alert("فشل الحذف، حاول مرة أخرى.");
      }
    } finally {
      setBusyDeleteId(null);
    }
  };

  const currentType = tabAssetType[activeTab];
  const currentAssets = localAssets.filter((a) => a.assetType === currentType);
  const isImageTab = activeTab === "gallery" || activeTab === "floor";

  const tabBadge = (n: number) =>
    n > 0 ? (
      <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-[var(--primary)] text-white text-[10px] font-semibold ms-1.5">
        {n}
      </span>
    ) : null;

  return (
    <ModalShell
      title={`ملفات النموذج: ${template?.title ?? ""}`}
      busy={busyUpload}
      onCancel={onClose}
      maxW="max-w-5xl"
      footer={
        <Button color="navy" variant="secondary" size="sm" onClick={onClose}>
          إغلاق
        </Button>
      }
    >
      {/* ===== Tabs Pills ===== */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-[var(--radius-lg)] bg-[var(--surface-soft)]/60 p-2">
        <button
          type="button"
          onClick={() => setActiveTab("gallery")}
          className={`flex items-center gap-1.5 rounded-[var(--radius-md)] px-4 py-2 text-[12.5px] font-medium transition ${
            activeTab === "gallery"
              ? "bg-white text-[var(--navy)] shadow-[var(--shadow-sm)]"
              : "text-[var(--muted)] hover:text-[var(--text-main)] hover:bg-white/60"
          }`}
        >
          <Images size={15} />
          صور المعرض
          {tabBadge(galleryCount)}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("floor")}
          className={`flex items-center gap-1.5 rounded-[var(--radius-md)] px-4 py-2 text-[12.5px] font-medium transition ${
            activeTab === "floor"
              ? "bg-white text-[var(--navy)] shadow-[var(--shadow-sm)]"
              : "text-[var(--muted)] hover:text-[var(--text-main)] hover:bg-white/60"
          }`}
        >
          <Ruler size={15} />
          مخططات الطابق
          {tabBadge(floorCount)}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("brochure")}
          className={`flex items-center gap-1.5 rounded-[var(--radius-md)] px-4 py-2 text-[12.5px] font-medium transition ${
            activeTab === "brochure"
              ? "bg-white text-[var(--navy)] shadow-[var(--shadow-sm)]"
              : "text-[var(--muted)] hover:text-[var(--text-main)] hover:bg-white/60"
          }`}
        >
          <FileText size={15} />
          البروشور + المستندات
          {tabBadge(brochureCount)}
        </button>
      </div>

      {/* ===== Upload Zone ===== */}
      <div className="mb-5">
        <div
          onClick={() => !busyUpload && fileInputRef.current?.click()}
          className={`group relative cursor-pointer rounded-[var(--radius-lg)] border-2 border-dashed p-6 text-center transition ${
            busyUpload
              ? "border-[var(--primary)]/50 bg-[var(--primary)]/5"
              : "border-[var(--border)] bg-white hover:border-[var(--primary)]/50 hover:bg-[var(--surface-soft)]/60"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={tabAccept[activeTab]}
            multiple={isImageTab}
            onChange={(e) => void handleFileSelect(e.target.files)}
            disabled={busyUpload}
          />
          <div className="flex flex-col items-center gap-2.5">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full transition ${
                busyUpload
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--surface-soft)] text-[var(--primary)] group-hover:bg-[var(--primary-soft)]"
              }`}
            >
              {busyUpload ? (
                <Loader2 size={26} className="animate-spin" />
              ) : (
                <UploadCloud size={26} />
              )}
            </div>
            <div className="text-[14px] font-semibold text-[var(--text-main)]">
              {busyUpload
                ? "جاري رفع الملفات..."
                : activeTab === "gallery"
                ? "ارفع صور المعرض للنموذج"
                : activeTab === "floor"
                ? "ارفع صور مخططات الطابق"
                : "ارفع ملفات البروشور (PDF)"}
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              {activeTab === "brochure"
                ? "الصيغ المدعومة: PDF • يمكنك رفع ملفات متعددة"
                : "الصيغ المدعومة: JPG, PNG, WEBP • انقر للاختيار أو اسحب الملفات إلى هنا"}
            </div>
            {!busyUpload && (
              <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-[11px] text-[var(--muted)]">
                <FileImage size={12} />
                {isImageTab ? "اختيار صور" : "اختيار ملف PDF"}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== Assets Grid / List ===== */}
      {currentAssets.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-soft)]/40 p-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--muted)] shadow-[var(--shadow-sm)]">
            {isImageTab ? <LayoutTemplate size={24} /> : <File size={24} />}
          </div>
          <div className="text-[13px] font-medium text-[var(--text-main)]">
            {activeTab === "gallery"
              ? "لا توجد صور معرض مضافة بعد"
              : activeTab === "floor"
              ? "لا توجد مخططات طابق مضافة بعد"
              : "لا توجد ملفات بروشور مضافة بعد"}
          </div>
          <div className="mt-1 text-[12px] text-[var(--muted)]">
            استخدم منطقة الرفع أعلاه لإضافة الملفات الأولى.
          </div>
        </div>
      ) : isImageTab ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {currentAssets.map((a) => (
            <div
              key={a.id}
              className="group relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-white shadow-[var(--shadow-sm)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-soft)]">
                {a.publicUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.publicUrl}
                    alt={assetFileLabel(a)}
                    className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--muted)]">
                    <ImageIcon size={28} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(a.id)}
                  disabled={busyDeleteId === a.id}
                  className="absolute top-2 end-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-[var(--danger)] disabled:opacity-60"
                  aria-label="حذف"
                >
                  {busyDeleteId === a.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <X size={14} />
                  )}
                </button>
              </div>
              <div className="p-3">
                <div className="text-[12.5px] font-medium text-[var(--text-main)] truncate">
                  {assetFileLabel(a)}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--muted)]">
                  <span>{formatFileSize(a.fileSizeBytes)}</span>
                  {assetDisplayName(a) ? (
                    <span className="truncate max-w-[20ch] opacity-70">
                      {assetDisplayName(a)}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {currentAssets.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-3.5 shadow-[var(--shadow-sm)]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-rose-50 text-rose-600">
                <FileText size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-[var(--text-main)] truncate">
                  {assetFileLabel(a)}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--muted)]">
                  {assetDisplayName(a) ? (
                    <span className="truncate max-w-[30ch]">
                      <File size={11} className="inline ms-0.5 -translate-y-0.5" />{" "}
                      {assetDisplayName(a)}
                    </span>
                  ) : null}
                  <span>{formatFileSize(a.fileSizeBytes)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {a.publicUrl ? (
                  <a
                    href={a.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[var(--navy)] hover:bg-[var(--surface-soft)]"
                  >
                    <Download size={12} />
                    تحميل
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleDelete(a.id)}
                  disabled={busyDeleteId === a.id}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger)]/5 px-3 py-1.5 text-[11.5px] font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 disabled:opacity-60"
                >
                  {busyDeleteId === a.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <X size={12} />
                  )}
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* تحذير عدم وجود نموذج (احتياطي) */}
      {!template ? (
        <div className="mt-5 flex items-center gap-2 rounded-[var(--radius-md)] border border-amber-300/50 bg-amber-50 p-3 text-[12px] text-amber-800">
          <AlertTriangle size={16} />
          لم يتم تحديد نموذج صالح.
        </div>
      ) : (
        <div className="mt-5 flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)]/40 p-3 text-[12px] text-[var(--muted)]">
          <FolderCheck size={16} className="text-emerald-600" />
          النموذج الحالي: <span className="font-medium text-[var(--text-main)]">{template.code} • {template.title}</span>
        </div>
      )}
    </ModalShell>
  );
}

function formatFileSize(bytes?: number) {
  if (!bytes || bytes < 1024) return bytes ? `${bytes} بايت` : "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} ميجابايت`;
}

function getMimeCategory(mime?: string): "image" | "pdf" | "other" {
  if (!mime) return "other";
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "pdf";
  return "other";
}

function AssetDropZone({
  assetType,
  projectId,
  accept,
  single,
  label,
  hint,
  files,
  busy,
  onUploaded,
}: {
  assetType: ProjectAssetType;
  projectId: string;
  accept?: string;
  single?: boolean;
  label: string;
  hint?: string;
  files: ProjectAsset[];
  busy: boolean;
  onUploaded: (files: ProjectAsset[]) => void;
}) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const doUpload = useCallback(
    async (fileList: FileList) => {
      if (!fileList || fileList.length === 0) return;
      const toUpload = Array.from(fileList);
      const uploaded: ProjectAsset[] = [];
      for (const f of toUpload) {
        const fd = new FormData();
        fd.append("file", f);
        fd.append("projectId", projectId);
        fd.append("assetType", assetType);
        if (single) fd.append("replaceExisting", "true");
        const res = await fetch("/api/upload-asset", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as
          | { ok: true; data: ProjectAsset }
          | { ok: false; error?: string };
        if (res.ok && data.ok) uploaded.push(data.data);
      }
      onUploaded(uploaded);
    },
    [projectId, assetType, single, onUploaded]
  );

  return (
    <div className="space-y-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={async (e) => {
          e.preventDefault();
          setDrag(false);
          await doUpload(e.dataTransfer.files);
        }}
        className={`group relative cursor-pointer rounded-[var(--radius-lg)] border-2 border-dashed p-5 text-center transition ${
          drag
            ? "border-[var(--primary)] bg-[var(--primary)]/5"
            : "border-[var(--border)] bg-white hover:border-[var(--primary)]/50 hover:bg-[var(--surface-soft)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={!single}
          onChange={async (e) => {
            if (e.target.files) await doUpload(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="flex flex-col items-center gap-2">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ${
              drag
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--surface-soft)] text-[var(--primary)]"
            }`}
          >
            {busy ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <UploadCloud size={22} />
            )}
          </div>
          <div className="text-sm font-semibold text-[var(--text-main)]">
            {label}
          </div>
          {hint && (
            <div className="text-[12px] text-[var(--muted)]">{hint}</div>
          )}
          <div className="mt-1 text-[11px] text-[var(--muted)]">
            انقر للاختيار أو اسحب الملفات إلى هنا
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
          <table className="w-full text-[12px]">
            <thead className="bg-[var(--surface-soft)] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-2 text-right">الملف</th>
                <th className="hidden px-3 py-2 text-right md:table-cell">
                  النوع
                </th>
                <th className="hidden px-3 py-2 text-right md:table-cell">
                  الحجم
                </th>
                <th className="px-3 py-2 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {files.map((a) => (
                <tr
                  key={a.id}
                  className="border-t border-[var(--border)] last:border-none"
                >
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-md ${
                          getMimeCategory(a.mimeType) === "image"
                            ? "bg-sky-50 text-sky-700"
                            : getMimeCategory(a.mimeType) === "pdf"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {getMimeCategory(a.mimeType) === "image" ? (
                          <ImageIcon size={15} />
                        ) : (
                          <FileText size={15} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12px] font-semibold text-[var(--text-main)]">
                          {a.title || a.storagePath.split("/").pop() ||
                            "ملف"}
                        </div>
                        <div className="truncate text-[10px] text-[var(--muted)]">
                          {a.storagePath}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-2 md:table-cell">
                    <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
                      {a.mimeType || "—"}
                    </span>
                  </td>
                  <td className="hidden px-3 py-2 md:table-cell text-[var(--muted)]">
                    {formatFileSize(a.fileSizeBytes)}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-center gap-1">
                      <a
                        href={a.publicUrl}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="rounded-md p-1.5 text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary)]"
                        title="تحميل / فتح"
                      >
                        <Download size={14} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AssetsMediaTab({
  projectId,
  projectTitle,
  onToast,
}: {
  projectId: string;
  projectTitle: string;
  onToast: (type: "ok" | "bad", msg: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [assets, setAssets] = useState<ProjectAsset[]>([]);

  const loadAssets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/projects/${projectId}/assets?group=project`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as
          | { ok: true; data: ProjectAsset[] }
          | { ok: false; error?: string };
        if (data.ok) setAssets(data.data);
      }
    } catch {
      // لا شيء
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const byType = useMemo(() => {
    const map: Partial<Record<ProjectAssetType, ProjectAsset[]>> = {};
    for (const a of assets) {
      if (!map[a.assetType]) map[a.assetType] = [];
      map[a.assetType]!.push(a);
    }
    return map;
  }, [assets]);

  const brochure = byType.brochure?.[0];
  const sitePlans = byType.site_plan ?? [];
  const galleryImages = byType.gallery ?? [];

  const handleUploaded = useCallback(
    async (_assetType: ProjectAssetType, _uploaded: ProjectAsset[]) => {
      onToast("ok", `تم رفع ${_uploaded.length} ملف بنجاح ✓`);
      await loadAssets();
    },
    [onToast, loadAssets]
  );

  const sections: {
    key: ProjectAssetType;
    title: string;
    icon: ComponentType<{ size?: number | string; className?: string }>;
    hint: string;
    accept?: string;
    single?: boolean;
    files: ProjectAsset[];
    accent: string;
  }[] = [
    {
      key: "brochure",
      title: "📖 بروشور المشروع",
      icon: FileText,
      hint: "ملف PDF واحد رسمي للمشروع (المعلومات الكاملة للمشروع)",
      accept: ".pdf,application/pdf",
      single: true,
      files: brochure ? [brochure] : [],
      accent:
        "from-rose-50 to-rose-100 border-rose-200 text-rose-900",
    },
    {
      key: "site_plan",
      title: "🗺️ مخططات الموقع",
      icon: Map,
      hint: "مخطط أرضي / تقسيمي / موقعي. PDF أو صور PNG/JPG.",
      accept: ".pdf,application/pdf,image/*",
      files: sitePlans,
      accent:
        "from-amber-50 to-amber-100 border-amber-200 text-amber-900",
    },
    {
      key: "gallery",
      title: "🖼️ معرض الصور",
      icon: ImageIcon,
      hint: "صور داخلية / خارجية / تشطيبات / سيراميك. JPG/PNG/WebP.",
      accept: "image/*",
      files: galleryImages,
      accent:
        "from-sky-50 to-sky-100 border-sky-200 text-sky-900",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white/80 p-5 backdrop-blur">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-[18px] font-bold text-[var(--text-main)]">
              📎 المرفقات والوسائط الإعلانية — {projectTitle}
            </div>
            <div className="mt-1 text-[13px] text-[var(--muted)]">
              ارفع بروشور المشروع PDF ومخططاته وصور المعرض.
              كل الملفات تُحفظ تلقائياً فـي قاعدة البيانات والحاوية.
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void loadAssets()}
              leftIcon={<CheckCheck size={14} />}
            >
              تحديث
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <EmptyState
          icon={<Loader2 size={28} className="animate-spin" />}
          title="جاري تحميل المرفقات..."
          subtitle="ثواني فقط"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div
                  className={`mb-4 flex items-center gap-3 rounded-[var(--radius-md)] border bg-gradient-to-l px-4 py-3 ${s.accent}`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow-sm">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="text-[15px] font-bold">{s.title}</div>
                    <div className="mt-0.5 text-[11px] opacity-80">
                      {s.files.length > 0
                        ? `${s.files.length} ملف مرفوع`
                        : "لا توجد ملفات بعد"}
                    </div>
                  </div>
                </div>
                <AssetDropZone
                  assetType={s.key}
                  projectId={projectId}
                  label={`إضافة ${ASSET_TYPE_LABELS[s.key]}`}
                  hint={s.hint}
                  accept={s.accept}
                  single={s.single}
                  files={s.files}
                  busy={loading}
                  onUploaded={(u) => void handleUploaded(s.key, u)}
                />
              </div>
            );
          })}
        </div>
      )}

      {(byType.construction?.length ?? 0) +
        (byType.floor_plan?.length ?? 0) +
        (byType.project_3d_tour?.length ?? 0) +
        (byType.misc?.length ?? 0) >
        0 && (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-5">
          <div className="mb-3 text-[15px] font-bold text-[var(--text-main)]">
            📦 ملفات أخرى رفعت سابقاً
          </div>
          <div className="space-y-2">
            {[
              ...(byType.construction ?? []),
              ...(byType.floor_plan ?? []),
              ...(byType.project_3d_tour ?? []),
              ...(byType.misc ?? []),
            ].map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-soft)] p-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-slate-600 shadow-sm">
                    {getMimeCategory(a.mimeType) === "image" ? (
                      <ImageIcon size={14} />
                    ) : (
                      <FileText size={14} />
                    )}
                  </div>
                  <div>
                    <div className="text-[12px] font-semibold text-[var(--text-main)]">
                      {a.title || a.storagePath.split("/").pop() || "ملف"}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {ASSET_TYPE_LABELS[a.assetType] ?? a.assetType} •{" "}
                      {formatFileSize(a.fileSizeBytes)}
                    </div>
                  </div>
                </div>
                <a
                  href={a.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="rounded-md p-1.5 text-[var(--muted)] hover:bg-white hover:text-[var(--primary)]"
                >
                  <Download size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ComingSoonTab({
  tabId,
  tabLabel,
}: {
  tabId: string;
  tabLabel: string;
}) {
  const Icon = TABS.find((t) => t.id === tabId)?.icon ?? FolderKanban;
  return (
    <div
      className="
        rounded-[var(--radius-xl)] border border-[var(--border)]
        bg-white shadow-[var(--shadow-sm)]
      "
    >
      <div className="grid gap-6 p-8 md:grid-cols-[auto_1fr] md:items-center">
        <div
          className="
            flex h-16 w-16 items-center justify-center rounded-[28px]
            bg-[var(--primary-soft)] text-[var(--primary)]
            shadow-[var(--shadow-sm)]
          "
        >
          <Icon size={28} />
        </div>
        <div>
          <h2 className="text-[18px] font-medium text-[var(--text-main)]">
            قسم {tabLabel}
            <span className="text-[var(--muted)] font-normal"> — قريباً</span>
          </h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-7 text-[var(--muted)]">
            هذا القسم جزء من المرحلة القادمة من التطوير. حالياً المشروع
            متصل مباشرة بقاعدة البيانات ويحتوي على البيانات الأساسية وصورة
            الغلاف، وبهذا يكون جاهزاً قبل الانتقال إلى تفاصيل الوحدات
            والبروشور والعقود.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[12px]">
            {[
              "الوحدات السكنية",
              "البروشور والصور",
              "عقود الحجوزات",
              "الفريق والتكاليف",
              "إعدادات المشروع",
            ].map((x) => (
              <span
                key={x}
                className="
                  inline-flex items-center gap-1.5 rounded-full
                  border border-[var(--border)] bg-[var(--surface-soft)]/50
                  px-3 py-1 text-[var(--text-soft)]
                "
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {x}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== Offers: Helpers =====
function offerFormatSar(n?: number | null) {
  if (n == null || isNaN(n)) return "0";
  return n.toLocaleString("ar-SA", { maximumFractionDigits: 0 });
}

function offerDaysLeft(validUntil?: string) {
  if (!validUntil) return null;
  const d = new Date(validUntil).getTime();
  if (isNaN(d)) return null;
  const diff = Math.ceil((d - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
}

const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  draft: "مسودة",
  active: "نشط",
  expired: "منتهي",
  claimed: "مُستنفذ",
};

const OFFER_STATUS_BADGE: Record<OfferStatus, string> = {
  draft: "border-slate-300 bg-slate-100 text-slate-700",
  active: "border-emerald-300 bg-emerald-50 text-emerald-700",
  expired: "border-amber-300 bg-amber-50 text-amber-700",
  claimed: "border-rose-300 bg-rose-50 text-rose-700",
};

// ===== Offers: Tab Section =====
function OffersTabSection({
  projectId: _projectId,
  project,
  offers,
  loading,
  onRefresh,
  onToast: _onToast,
  onCreate,
  onEdit,
  onDelete,
  onQuickToggle,
}: {
  projectId: string;
  project: ProjectRecord;
  offers: PromotionalOfferRecord[];
  loading: boolean;
  onRefresh: () => void;
  onToast: (type: "ok" | "bad", msg: string) => void;
  onCreate: () => void;
  onEdit: (offer: PromotionalOfferRecord) => void;
  onDelete: (offer: PromotionalOfferRecord) => void;
  onQuickToggle: (offer: PromotionalOfferRecord) => void;
}) {
  void _projectId;
  void _onToast;
  const total = offers.length;
  const activeCount = offers.filter((o) => o.status === "active").length;
  const featuredCount = offers.filter((o) => o.isFeatured).length;

  if (loading) {
    return (
      <EmptyState
        icon={<Loader2 size={24} className="animate-spin" />}
        title="جاري تحميل العروض الترويجية..."
        subtitle="يرجى الانتظار"
      />
    );
  }

  if (offers.length === 0) {
    return (
      <div
        className="
          rounded-[var(--radius-xl)] border border-[var(--border)]
          bg-white shadow-[var(--shadow-sm)]
        "
      >
        <div className="grid gap-4 p-6 md:flex md:items-center md:justify-between">
          <div>
            <h2 className="text-[17px] font-bold text-[var(--text-main)]">
              العروض الترويجية — {project.title}
            </h2>
            <p className="mt-1 text-[12.5px] text-[var(--muted)]">
              أنشئ عروض خصم وتمويل وكاش باك لعرضها فـي صفحة العروض العامة.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1.5">
              <div className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
                إجمالي: <span className="font-bold text-[var(--text-main)]">{total}</span>
              </div>
              <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700">
                نشط: <span className="font-bold">{activeCount}</span>
              </div>
              <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-medium text-amber-700">
                مميز ⭐️: <span className="font-bold">{featuredCount}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 pb-8">
          <EmptyState
            icon={<Flame size={28} />}
            title="لا يوجد عروض ترويجية بعد"
            subtitle="ابدأ بإنشاء أول عرض ترويجي لهذا المشروع. يمكنك إضافة خصومات مباشرة، خطط تمويل، أو عروض كاش باك."
            cta="➕ إنشاء أول عرض ترويجي"
            onCta={onCreate}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div
        className="
          rounded-[var(--radius-xl)] border border-[var(--border)]
          bg-white shadow-[var(--shadow-sm)] p-5
        "
      >
        <div className="grid gap-4 md:flex md:items-center md:justify-between">
          <div>
            <h2 className="text-[17px] font-bold text-[var(--text-main)]">
              العروض الترويجية — {project.title}
            </h2>
            <p className="mt-1 text-[12.5px] text-[var(--muted)]">
              إدارة عروض الخصم والتمويل والكاش باك المرتبطة بهذا المشروع.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1.5">
              <div className="rounded-full border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
                إجمالي: <span className="font-bold text-[var(--text-main)]">{total}</span>
              </div>
              <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700">
                نشط: <span className="font-bold">{activeCount}</span>
              </div>
              <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-medium text-amber-700">
                مميز ⭐️: <span className="font-bold">{featuredCount}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                color="navy"
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                leftIcon={<Loader2 size={13} />}
              >
                تحديث
              </Button>
              <Button
                color="navy"
                variant="primary"
                size="sm"
                onClick={onCreate}
                leftIcon={<Plus size={13} />}
              >
                ➕ إضافة عرض جديد
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {offers.map((offer) => (
          <OfferCardAdmin
            key={offer.id}
            offer={offer}
            onEdit={onEdit}
            onDelete={onDelete}
            onQuickToggle={onQuickToggle}
          />
        ))}
      </div>
    </div>
  );
}

// ===== Offers: Admin Card =====
function OfferCardAdmin({
  offer,
  onEdit,
  onDelete,
  onQuickToggle,
}: {
  offer: PromotionalOfferRecord;
  onEdit: (offer: PromotionalOfferRecord) => void;
  onDelete: (offer: PromotionalOfferRecord) => void;
  onQuickToggle: (offer: PromotionalOfferRecord) => void;
}) {
  const discountPct =
    offer.discountPercent && Number.isFinite(offer.discountPercent)
      ? Math.max(0, Math.min(100, Number(offer.discountPercent)))
      : offer.originalPrice > 0 && offer.offerPrice < offer.originalPrice
        ? Math.round((1 - offer.offerPrice / offer.originalPrice) * 100)
        : 0;
  const saved = Math.max(0, (offer.originalPrice || 0) - (offer.offerPrice || 0));
  const daysLeft = offerDaysLeft(offer.validUntil);

  return (
    <article
      className="
        flex h-full flex-col overflow-hidden
        rounded-[var(--radius-xl)] border border-[var(--border)]
        bg-white shadow-sm
      "
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-soft)]">
        <FallbackImage src={offer.coverImageUrl} alt={offer.title} fill sizes="(max-width: 767px) 100vw, 40vw" className="object-cover" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`
              inline-flex items-center rounded-full border
              px-2.5 py-1 text-[10.5px] font-bold
              ${OFFER_STATUS_BADGE[offer.status]}
            `}
          >
            {OFFER_STATUS_LABELS[offer.status]}
          </span>
        </div>

        <div className="absolute right-3 top-3 flex flex-wrap items-center gap-1.5">
          {discountPct > 0 && (
            <span
              className="
                inline-flex items-center gap-1 rounded-full
                bg-[var(--danger)] px-2.5 py-1 text-[10.5px] font-black text-white
              "
            >
              <BadgePercent size={11} />
              {discountPct}%
            </span>
          )}
          {offer.isFeatured && (
            <span
              className="
                inline-flex items-center rounded-full
                bg-amber-400/95 px-2 py-0.5 text-[10px] font-black text-amber-900
              "
            >
              <Star size={10} fill="currentColor" /> ⭐
            </span>
          )}
        </div>

        {daysLeft != null && daysLeft > 0 && (
          <div className="absolute bottom-2 right-2">
            <span
              className="
                inline-flex items-center gap-1 rounded-lg
                bg-black/55 px-2 py-1 text-[10.5px] font-bold text-white backdrop-blur
              "
            >
              <Flame size={11} />
              {daysLeft} يوم
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-bold line-clamp-1 text-[var(--text-main)]">
          {offer.title}
        </h3>
        {offer.subtitle && (
          <p className="mt-0.5 text-[11.5px] line-clamp-1 text-[var(--muted)]">
            {offer.subtitle}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span
            className="
              inline-flex items-center gap-1 rounded-full
              bg-[var(--primary-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--primary)]
            "
          >
            <Coins size={11} />
            {OFFER_TYPE_LABELS[offer.offerType]}
          </span>
        </div>

        <div className="mt-3.5 space-y-1.5">
          {offer.originalPrice > offer.offerPrice && offer.originalPrice > 0 && (
            <div className="text-[13px] font-semibold line-through decoration-2 decoration-rose-500/80 text-slate-400">
              {offerFormatSar(offer.originalPrice)} ر.س
            </div>
          )}
          <div className="flex items-end gap-1.5">
            <span className="text-[27px] font-black tracking-[-0.02em] text-[#0b1e3a]">
              {offerFormatSar(offer.offerPrice)}
            </span>
            <span className="pb-1 text-[13px] font-bold text-[var(--primary)]">ر.س</span>
          </div>
          {saved > 0 && (
            <span
              className="
                mt-1 inline-flex items-center gap-1 rounded-full
                border border-emerald-200 bg-white
                px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700
              "
            >
              <CheckCircle2 size={10} />
              توفـير {offerFormatSar(saved)}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {offer.monthlyInstallment != null && offer.monthlyInstallment > 0 && (
            <span
              className="
                inline-flex items-center gap-1 rounded-[var(--radius-sm)]
                border border-[var(--border)] bg-[var(--surface-soft)]/50
                px-2.5 py-1.5 text-[11px]
              "
            >
              <DollarSign size={11} />
              {offerFormatSar(offer.monthlyInstallment)} / شهر
            </span>
          )}
          {offer.downPaymentPercent != null && (
            <span
              className="
                inline-flex items-center gap-1 rounded-[var(--radius-sm)]
                border border-[var(--border)] bg-[var(--surface-soft)]/50
                px-2.5 py-1.5 text-[11px]
              "
            >
              <Banknote size={11} />
              دفعة أولى {offer.downPaymentPercent}%
            </span>
          )}
          {offer.installmentMonths != null && offer.installmentMonths > 0 && (
            <span
              className="
                inline-flex items-center gap-1 rounded-[var(--radius-sm)]
                border border-[var(--border)] bg-[var(--surface-soft)]/50
                px-2.5 py-1.5 text-[11px]
              "
            >
              <CalendarDays size={11} />
              {offer.installmentMonths} شهر
            </span>
          )}
          {offer.cashbackAmount != null && offer.cashbackAmount > 0 && (
            <span
              className="
                inline-flex items-center gap-1 rounded-[var(--radius-sm)]
                border border-[var(--border)] bg-[var(--surface-soft)]/50
                px-2.5 py-1.5 text-[11px]
              "
            >
              <Sparkles size={11} />
              كاش باك {offerFormatSar(offer.cashbackAmount)}
            </span>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border)] pt-3 text-[11px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1">
            <Eye size={11} />
            {offer.viewsCount} 👁️‍🗨️
          </span>
          <span className="inline-flex items-center gap-1">
            <CheckCircle2 size={11} />
            {offer.claimsCount}
            {offer.maxClaims ? `/${offer.maxClaims}` : ""} حجوزات
          </span>
          {offer.maxClaims != null && offer.maxClaims > 0 && (
            <div className="h-1.5 flex-1 min-w-[60px] overflow-hidden rounded-full bg-[var(--surface-soft)]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (offer.claimsCount / offer.maxClaims) * 100,
                  )}%`,
                }}
              />
            </div>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3.5">
          <Button
            color="navy"
            variant="secondary"
            size="sm"
            onClick={() => onEdit(offer)}
            leftIcon={<Pencil size={12} />}
          >
            ✏️ تعديل
          </Button>
          <button
            type="button"
            onClick={() => onDelete(offer)}
            className="
              inline-flex items-center gap-1.5 rounded-[var(--radius-md)]
              border border-[var(--danger)]/30 bg-[var(--danger)]/5
              px-3 py-1.5 text-[11px] font-bold text-[var(--danger)]
              hover:bg-[var(--danger)]/10
            "
          >
            <Trash2 size={12} />
            🗑️ حذف
          </button>
          {offer.status === "draft" ? (
            <button
              type="button"
              onClick={() => onQuickToggle(offer)}
              className="
                inline-flex items-center rounded-[var(--radius-md)]
                border border-[var(--success)]/30 bg-[var(--success)]/10
                px-3 py-1.5 text-[11px] font-bold text-[var(--success)]
                hover:bg-[var(--success)]/20
              "
            >
              ⚡ تنشيط
            </button>
          ) : offer.status === "active" ? (
            <button
              type="button"
              onClick={() => onQuickToggle(offer)}
              className="
                inline-flex items-center rounded-[var(--radius-md)]
                border border-slate-300 bg-slate-100
                px-3 py-1.5 text-[11px] font-bold text-slate-700
                hover:bg-slate-200
              "
            >
              ⏸️ تعطيل لمسودة
            </button>
          ) : (
            <span
              className={`
                inline-flex items-center rounded-[var(--radius-md)]
                border px-3 py-1.5 text-[11px] font-bold
                ${OFFER_STATUS_BADGE[offer.status]} opacity-70
              `}
            >
              {OFFER_STATUS_LABELS[offer.status]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// ===== Offers: Modal =====
function OfferModal({
  initial,
  projectId,
  busy,
  onCancel,
  onSubmit,
}: {
  initial: PromotionalOfferRecord | null;
  projectId: string;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (values: PromotionalOfferRecord) => void;
}) {
  const defaultOffer: PromotionalOfferRecord = {
    id: "",
    projectId,
    title: "",
    slug: undefined,
    subtitle: undefined,
    shortDescription: undefined,
    description: undefined,
    originalPrice: 0,
    offerPrice: 0,
    discountPercent: undefined,
    cashbackAmount: undefined,
    monthlyInstallment: undefined,
    installmentMonths: undefined,
    downPaymentPercent: undefined,
    financingBank: undefined,
    coverImageUrl: undefined,
    coverStoragePath: undefined,
    brochureUrl: undefined,
    offerType: "price_discount",
    tags: undefined,
    isFeatured: false,
    validFrom: undefined,
    validUntil: undefined,
    status: "draft",
    redirectUnitId: undefined,
    redirectProjectId: undefined,
    externalUrl: undefined,
    unitTemplateId: undefined,
    projectUnitId: undefined,
    viewsCount: 0,
    claimsCount: 0,
    maxClaims: undefined,
    sortOrder: 0,
  };

  const [values, setValues] = useState<PromotionalOfferRecord>(
    initial ?? defaultOffer,
  );
  const set = <K extends keyof PromotionalOfferRecord>(
    k: K,
    v: PromotionalOfferRecord[K],
  ) => setValues((prev) => ({ ...prev, [k]: v }));

  // ===== تحميل الوحدات والنماذج للاختيار من القائمة المنسدلة =====
  const [units, setUnits] = useState<ProjectUnitRecord[]>([]);
  const [templates, setTemplates] = useState<UnitTemplateRecord[]>([]);
  const [unitsLoading, setUnitsLoading] = useState(true);
  const [filterTemplateId, setFilterTemplateId] = useState<string>("all");

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setUnitsLoading(true);
        const [uRes, tRes] = await Promise.all([
          fetch(`/api/units?projectId=${projectId}`, { cache: "no-store" }),
          fetch(`/api/unit-templates?projectId=${projectId}`, {
            cache: "no-store",
          }),
        ]);
        const uData = (await uRes.json()) as
          | { ok: true; data: ProjectUnitRecord[] }
          | { ok: false };
        const tData = (await tRes.json()) as
          | { ok: true; data: UnitTemplateRecord[] }
          | { ok: false };
        if (mounted) {
          if (uData.ok) setUnits(uData.data);
          if (tData.ok) setTemplates(tData.data);
        }
      } finally {
        if (mounted) setUnitsLoading(false);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [projectId]);

  const filteredUnits = useMemo(() => {
    if (filterTemplateId === "all") return units;
    return units.filter((u) => String(u.templateId) === filterTemplateId);
  }, [units, filterTemplateId]);

  // اسماء وحالات الوحدات للعرض داخل الـ Select
  const templateLabel = (tpl: UnitTemplateRecord) =>
    `${tpl.code ?? "TPL"} — ${tpl.title}`;

  const unitLabel = (u: ProjectUnitRecord) => {
    const tpl = templates.find((t) => String(t.id) === String(u.templateId));
    const tplName = tpl ? tpl.code : "نموذج";
    const statusName = UNIT_STATUS_LABELS[u.status as ProjectUnitStatus] ?? u.status;
    return `${u.code ?? `#${u.id}`} — ${tplName} — ${u.unitNumber ?? ""} (${statusName})`;
  };

  // اختيار الشقة يربط تلقائياً projectUnitId + redirectUnitId + unitTemplateId معاً على طول
  const onSelectUnit = (unitIdValue: string) => {
    const uid = unitIdValue || undefined;
    set("projectUnitId", uid);
    set("redirectUnitId", uid);

    if (uid) {
      const u = units.find((x) => String(x.id) === uid);
      if (u?.templateId) {
        const tplId = String(u.templateId);
        // ✅ ربط نموذج الوحدة بالعرض
        set("unitTemplateId", tplId);
        setFilterTemplateId(tplId);

        // ✅ ✅ السعر السابق (originalPrice) دائماً من الوحدة المختارة — على طول
        // الأولوية: listingPrice → finalPrice → basePrice من النموذج
        const tpl = templates.find((t) => String(t.id) === tplId);
        const derivedPrice =
          Number(u.listingPrice ?? 0) > 0
            ? Number(u.listingPrice)
            : Number(u.finalPrice ?? 0) > 0
              ? Number(u.finalPrice)
              : tpl?.basePrice
                ? Number(tpl.basePrice)
                : undefined;

        if (derivedPrice && derivedPrice > 0) {
          set("originalPrice", derivedPrice);
          // إن كان سعر العرض الحالي فارغاً أو صفراً → افتراضيه نفس السعر القديم
          // (ليرى الأدمن كم قبل التعديل وبعدين ينزل بنفسه نسبة الخصم)
          if (!values.offerPrice || values.offerPrice <= 0) {
            set("offerPrice", derivedPrice);
          }
        }
      }
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !values.title ||
      values.originalPrice <= 0 ||
      values.offerPrice <= 0
    ) {
      alert("العنوان والسعر الأصلي والعرض حقول إلزامية");
      return;
    }
    if (values.offerPrice > values.originalPrice) {
      alert("سعر العرض لا يمكن أن يكون أكبر من السعر الأصلي!");
      return;
    }
    onSubmit({ ...values, projectId });
  };

  const savings = Math.max(
    0,
    Number(values.originalPrice || 0) - Number(values.offerPrice || 0),
  );
  const computedDiscount =
    values.originalPrice > 0 && values.offerPrice < values.originalPrice
      ? Math.round((1 - values.offerPrice / values.originalPrice) * 100)
      : 0;
  const afterCashback = Math.max(
    0,
    Number(values.offerPrice || 0) - Number(values.cashbackAmount || 0),
  );

  return (
    <ModalShell
      maxW="max-w-5xl"
      title={initial?.id ? "تعديل عرض ترويجي" : "إضافة عرض ترويجي جديد"}
      busy={busy}
      onCancel={onCancel}
      footer={
        <>
          <Button
            color="navy"
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={busy}
          >
            إلغاء
          </Button>
          <Button
            color="navy"
            variant="primary"
            size="sm"
            leftIcon={<Save size={13} />}
            onClick={() => submit({ preventDefault: () => {} } as FormEvent)}
            disabled={busy}
          >
            {busy ? "جاري الحفظ..." : "حفظ العرض"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        {/* SECTION 1: البيانات الأساسية */}
        <div>
          <div
            className="
              mb-3 rounded-[var(--radius-lg)] border border-[var(--border)]
              bg-[var(--surface-soft)]/40 px-4 py-2.5
            "
          >
            <h3 className="text-[13px] font-bold text-[var(--text-main)]">
              📋 بيانات أساسية
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <UploadImage
              label="غلاف العرض الترويجي (اختياري)"
              valueUrl={values.coverImageUrl}
              projectId={projectId}
              prevCoverPath={values.coverStoragePath}
              onUploaded={({ imageUrl, coverPath }) => {
                set("coverImageUrl", imageUrl);
                set("coverStoragePath", coverPath);
              }}
              onRemoved={() => {
                set("coverImageUrl", undefined);
                set("coverStoragePath", undefined);
              }}
              hint="أفضل أبعاد 1200×750 بكسل — الصورة تظهر فـي صفحة العروض الرئيسية مباشرة."
            />
            <div className="grid gap-4 sm:col-span-1 sm:grid-cols-2">
              <AdminInput
                label="عنوان العرض (*)"
                required
                value={values.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="مثال: عرض رأس السنة 25% خصم فوري"
              />
              <AdminInput
                label="العنوان الفرعي"
                value={values.subtitle ?? ""}
                onChange={(e) => set("subtitle", e.target.value)}
                placeholder="سطر يظهر أسفل العنوان مباشرة"
              />
              <AdminInput
                label="الرابط المختصر Slug"
                value={values.slug ?? ""}
                onChange={(e) => set("slug", e.target.value)}
                placeholder="اختياري: url-friendly"
              />
              <AdminSelect
                label="نوع العرض (*)"
                required
                value={values.offerType}
                onChange={(e) => set("offerType", e.target.value as OfferType)}
              >
                {(
                  Object.keys(OFFER_TYPE_LABELS) as Array<
                    keyof typeof OFFER_TYPE_LABELS
                  >
                ).map((k) => (
                  <option key={k} value={k}>
                    {OFFER_TYPE_LABELS[k]}
                  </option>
                ))}
              </AdminSelect>
              <AdminInput
                label="وصف قصير للبطاقة"
                value={values.shortDescription ?? ""}
                onChange={(e) => set("shortDescription", e.target.value)}
                maxLength={200}
                placeholder="1-2 أسطر تظهر فـي البطاقات الصغيرة"
              />
              <AdminInput
                label="السعر الأصلي"
                type="number"
                min={0}
                value={String(values.originalPrice)}
                onChange={(e) =>
                  set("originalPrice", Number(e.target.value) || 0)
                }
                placeholder="مثل: 1200000"
              />
            </div>
            <div className="sm:col-span-2">
              <AdminTextarea
                rows={3}
                label="وصف تفصيلي طويل"
                value={values.description ?? ""}
                onChange={(e) => set("description", e.target.value)}
                placeholder="الوصف الكامل الذي يظهر فـي صفحة تفاصيل العرض"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: الأسعار والخصم + الكاش باك */}
        <div>
          <div
            className="
              mb-3 rounded-[var(--radius-lg)] border border-[var(--border)]
              bg-[var(--surface-soft)]/40 px-4 py-2.5
            "
          >
            <h3 className="text-[13px] font-bold text-[var(--text-main)]">
              💰 الأسعار والخصم والكاش باك
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <AdminInput
              type="number"
              label="السعر الأصلي (ر.س)"
              min={0}
              value={String(values.originalPrice)}
              onChange={(e) =>
                set("originalPrice", Number(e.target.value) || 0)
              }
            />
            <AdminInput
              type="number"
              label="سعر العرض الحالي (ر.س) *"
              required
              min={0}
              value={String(values.offerPrice)}
              onChange={(e) => set("offerPrice", Number(e.target.value) || 0)}
              hint="يجب أن يكون ≤ السعر الأصلي"
            />
            <AdminInput
              type="number"
              label="نسبة الخصم %"
              min={0}
              max={100}
              value={
                values.discountPercent == null
                  ? ""
                  : String(values.discountPercent)
              }
              onChange={(e) =>
                set(
                  "discountPercent",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
              hint="اختياري: تُحسب تلقائياً من السعرين إن ترك فارغاً"
            />
            <AdminInput
              type="number"
              label="مبلغ الكاش باك (ر.س)"
              min={0}
              value={
                values.cashbackAmount == null
                  ? ""
                  : String(values.cashbackAmount)
              }
              onChange={(e) =>
                set(
                  "cashbackAmount",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
            />
            <div
              className="
                sm:col-span-4 rounded-[var(--radius-lg)]
                border border-[var(--primary)]/20
                bg-[var(--primary-soft)]/40 p-3 text-[11.5px]
                text-[var(--navy)]
              "
            >
              💡 معلومات سريعة محسوبة:
              <ul className="mt-1.5 space-y-1">
                <li>• مبلغ التوفـير الفعلي: {offerFormatSar(savings)} ر.س</li>
                <li>
                  • نسبة الخصم المحسوبة:{" "}
                  {computedDiscount > 0 ? `${computedDiscount}%` : "—"}
                </li>
                <li>
                  • السعر بعد الكاش باك (إن وجد):{" "}
                  {offerFormatSar(afterCashback)} ر.س
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SECTION 3: خطة التمويل */}
        <div>
          <div
            className="
              mb-3 rounded-[var(--radius-lg)] border border-[var(--border)]
              bg-[var(--surface-soft)]/40 px-4 py-2.5
            "
          >
            <h3 className="text-[13px] font-bold text-[var(--text-main)]">
              🏦 خطة التمويل الكاملة
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <AdminInput
              type="number"
              label="القسط الشهري (ر.س)"
              min={0}
              value={
                values.monthlyInstallment == null
                  ? ""
                  : String(values.monthlyInstallment)
              }
              onChange={(e) =>
                set(
                  "monthlyInstallment",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
            />
            <AdminInput
              type="number"
              label="عدد الأشهر"
              min={1}
              max={600}
              value={
                values.installmentMonths == null
                  ? ""
                  : String(values.installmentMonths)
              }
              onChange={(e) =>
                set(
                  "installmentMonths",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
            />
            <AdminInput
              type="number"
              label="نسبة الدفعة الأولى %"
              min={0}
              max={100}
              value={
                values.downPaymentPercent == null
                  ? ""
                  : String(values.downPaymentPercent)
              }
              onChange={(e) =>
                set(
                  "downPaymentPercent",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
            />
            <AdminInput
              label="الجهة الممولة"
              value={values.financingBank ?? ""}
              onChange={(e) => set("financingBank", e.target.value)}
              placeholder="مثل: بنك التنمية الاجتماعية"
            />
          </div>
        </div>

        {/* SECTION NEW: ربط الشقة (اختيار سريع للوحدة) */}
        <div>
          <div
            className="
              mb-3 rounded-[var(--radius-lg)] border border-[var(--primary)]/20
              bg-[var(--primary-soft)]/50 px-4 py-2.5
            "
          >
            <h3 className="text-[13px] font-bold text-[var(--navy)]">
              🏘️ ربط الشقة بالعرض (اختيار مباشر من الوحدات)
            </h3>
            <p className="mt-0.5 text-[11px] text-[var(--navy)]/75">
              اختر الشقة من القائمة — سيتم ربطها تلقائياً مع العرض (مع إعادة توجيه زر الشراء إلى تفاصيل الشقة تلقائياً)
              + سعر الوحدة الأساسي يُحضر لك كقـيمة افتراضية للسعر الأصلي.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {/* أولاً: فلتر حسب نموذج الوحدة (اختياري) */}
            <AdminSelect
              label="فلتر حسب نموذج الوحدة (اختياري)"
              value={filterTemplateId}
              onChange={(e) => setFilterTemplateId(e.target.value)}
            >
              <option value="all">— عرض كل النماذج ({templates.length}) —</option>
              {templates.map((tpl) => (
                <option key={tpl.id} value={String(tpl.id)}>
                  {templateLabel(tpl)}
                </option>
              ))}
            </AdminSelect>

            {/* ثانياً: اختيار الشقة الفعلي (الرئيسي) */}
            <AdminSelect
              label="🏢 اختر الشقة (إلزامي للعروض المخصصة لشقة معينة)"
              disabled={unitsLoading || filteredUnits.length === 0}
              value={values.projectUnitId ? String(values.projectUnitId) : ""}
              onChange={(e) => onSelectUnit(e.target.value)}
            >
              <option value="">
                {unitsLoading
                  ? "جاري تحميل قائمة الشقق..."
                  : filteredUnits.length === 0
                    ? "لا توجد شقق فـي هذا النموذج"
                    : "— اختر الشقة من القائمة —"}
              </option>
              {filteredUnits.map((u) => (
                <option key={u.id} value={String(u.id)}>
                  {unitLabel(u)}
                </option>
              ))}
            </AdminSelect>

            {/* ثالثاً: ملخص الشقة مختصر + زر فتح صفحة التفاصيل */}
            <div className="flex flex-col justify-end">
              {(() => {
                const selUnit = values.projectUnitId
                  ? units.find((u) => String(u.id) === String(values.projectUnitId))
                  : undefined;
                if (!selUnit) {
                  return (
                    <div
                      className="
                        rounded-[var(--radius-md)] border border-dashed
                        border-[var(--border)] bg-[var(--surface-soft)]/40
                        px-3 py-4 text-center text-[11.5px] text-[var(--muted)]
                      "
                    >
                      لم يتم اختيار شقة بعد — اختر من القائمة اليسرى.
                    </div>
                  );
                }
                const selTpl = templates.find(
                  (t) => String(t.id) === String(selUnit.templateId),
                );
                const badgeClass =
                  UNIT_STATUS_BADGE_COLORS[selUnit.status as ProjectUnitStatus] ??
                  UNIT_STATUS_BADGE_COLORS.available;
                return (
                  <div
                    className="
                      rounded-[var(--radius-md)] border border-[var(--border)]
                      bg-white p-3 shadow-[var(--shadow-sm)]
                    "
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="text-[13px] font-bold text-[var(--text-main)] truncate">
                        {selUnit.code ?? `#${selUnit.id}`}
                      </div>
                      <span
                        className={`
                          inline-flex items-center rounded-full px-2 py-0.5
                          text-[10px] font-bold ${badgeClass} border border-current
                        `}
                      >
                        {UNIT_STATUS_LABELS[selUnit.status as ProjectUnitStatus]}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
                      <div className="text-[var(--muted)]">
                        النموذج:
                      </div>
                      <div className="font-semibold text-[var(--text-main)] truncate">
                        {selTpl ? selTpl.code : "—"}
                      </div>
                      <div className="text-[var(--muted)]">
                        رقم الوحدة:
                      </div>
                      <div className="font-semibold text-[var(--text-main)]">
                        {selUnit.unitNumber ?? "—"}
                      </div>
                      <div className="text-[var(--muted)]">
                        الدور:
                      </div>
                      <div className="font-semibold text-[var(--text-main)]">
                        {typeof selUnit.floorNumber === "number"
                          ? formatFloorLabel(selUnit.floorNumber)
                          : "—"}
                      </div>
                      <div className="text-[var(--muted)]">
                        السعر المدرج:
                      </div>
                      <div className="font-semibold text-[var(--primary)]">
                        {(() => {
                          const listedPrice =
                            Number(selUnit.listingPrice ?? 0) > 0
                              ? Number(selUnit.listingPrice)
                              : Number(selUnit.finalPrice ?? 0) > 0
                                ? Number(selUnit.finalPrice)
                                : selTpl?.basePrice
                                  ? Number(selTpl.basePrice)
                                  : undefined;
                          return listedPrice
                            ? offerFormatSar(listedPrice) + " ر.س"
                            : "—";
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* SECTION 4: الوسوم والروابط والفترة والتحكم */}
        <div>
          <div
            className="
              mb-3 rounded-[var(--radius-lg)] border border-[var(--border)]
              bg-[var(--surface-soft)]/40 px-4 py-2.5
            "
          >
            <h3 className="text-[13px] font-bold text-[var(--text-main)]">
              🏷️ الوسوم والروابط والفترة والتحكم
            </h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminInput
              label="وسوم العرض (CSV)"
              value={(values.tags ?? []).join("، ")}
              onChange={(e) => {
                const arr = e.target.value
                  .split(/[,،]/)
                  .map((x) => x.trim())
                  .filter(Boolean);
                const unique = [...new Set(arr)];
                set("tags", unique);
              }}
              placeholder="خصم, تمويل, جدة, محدود"
            />
            <AdminInput
              label="رابط البروشور (PDF/URL)"
              value={values.brochureUrl ?? ""}
              onChange={(e) => set("brochureUrl", e.target.value)}
              placeholder="https://..."
            />
            <AdminInput
              label="رابط خارجي للإعلان"
              value={values.externalUrl ?? ""}
              onChange={(e) => set("externalUrl", e.target.value)}
              placeholder="https://..."
            />
            <AdminInput
              type="date"
              label="تاريخ بدء الصلاحية"
              value={values.validFrom ?? ""}
              onChange={(e) => set("validFrom", e.target.value)}
            />
            <AdminInput
              type="date"
              label="تاريخ انتهاء الصلاحية"
              value={values.validUntil ?? ""}
              onChange={(e) => set("validUntil", e.target.value)}
            />
            <AdminSelect
              label="الحالة"
              value={values.status}
              onChange={(e) => set("status", e.target.value as OfferStatus)}
            >
              {(
                Object.keys(OFFER_STATUS_LABELS) as Array<
                  keyof typeof OFFER_STATUS_LABELS
                >
              ).map((k) => (
                <option key={k} value={k}>
                  {OFFER_STATUS_LABELS[k]}
                </option>
              ))}
            </AdminSelect>
            <AdminInput
              label="إعادة التوجيه: معرف المشروع"
              value={values.redirectProjectId ?? ""}
              onChange={(e) => set("redirectProjectId", e.target.value)}
              placeholder="اختياري: ID مشروع هدف (ملء تلقائي)"
              hint="يُملأ تلقائياً عند اختيار الشقة"
            />
            <AdminInput
              label="إعادة التوجيه: معرف الوحدة"
              value={values.redirectUnitId ?? ""}
              onChange={(e) => set("redirectUnitId", e.target.value)}
              placeholder="اختياري: ID وحدة هدف (ملء تلقائي)"
              hint="يُملأ تلقائياً عند اختيار الشقة أعلاه"
            />
            <AdminInput
              type="number"
              label="الحد الأقصى للحجوزات"
              min={0}
              value={
                values.maxClaims == null ? "" : String(values.maxClaims)
              }
              onChange={(e) =>
                set(
                  "maxClaims",
                  e.target.value === ""
                    ? (undefined as unknown as number)
                    : Number(e.target.value),
                )
              }
              hint="إن وضع 0 أو فارغ → غير محدود"
            />
            <AdminInput
              type="number"
              label="ترتيب الفرز (صفر = أول)"
              value={String(values.sortOrder)}
              onChange={(e) =>
                set("sortOrder", Number(e.target.value) || 0)
              }
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
            <AdminSwitch
              label="عرض مميز ⭐️"
              checked={values.isFeatured}
              onChange={(v: boolean) => set("isFeatured", v)}
              description="يظهر فـي قسم العروض المميزة أعلى صفحة العروض"
            />
            <div
              className="
                max-w-[60ch] rounded-lg border border-[var(--border)]
                bg-[var(--surface-soft)] p-2 text-[10.5px] text-[var(--muted)]
              "
            >
              ℹ️ ملاحظة: العروض ذات الحالة «نشط» فقط تظهر للزوار فـي صفحة
              /offers. يتم إيقاف العرض تلقائياً تجاوز تاريخ الانتهاء أو الوصول
              للحد الأقصى للحجوزات.
            </div>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}
