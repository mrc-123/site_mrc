export type ProjectStatus = "متاح الآن" | "تحت الإنشاء" | "قريباً";

export type ProjectConstructionStatus =
  | "completed"
  | "delivered"
  | "under_construction"
  | "pre_construction";

export type ProjectCommercialStatus =
  | "for_sale"
  | "not_for_sale"
  | "sold_out"
  | "coming_soon";

export const PROJECT_CONSTRUCTION_LABELS: Record<ProjectConstructionStatus, string> = {
  completed: "مكتمل الإنشاء",
  delivered: "تم التسليم",
  under_construction: "تحت الإنشاء",
  pre_construction: "قـيد التطوير",
};

export const PROJECT_CONSTRUCTION_SHORT_LABELS: Record<ProjectConstructionStatus, string> = {
  completed: "مكتمل",
  delivered: "سلم",
  under_construction: "تحت الإنشاء",
  pre_construction: "قـيد التطوير",
};

export const PROJECT_COMMERCIAL_LABELS: Record<ProjectCommercialStatus, string> = {
  for_sale: "مطروح للبيع",
  not_for_sale: "غير مطروح للبيع حاليًا",
  sold_out: "مباع بالكامل",
  coming_soon: "قريب الطرح",
};

export const PROJECT_COMMERCIAL_BADGE_STYLES: Record<ProjectCommercialStatus, string> = {
  for_sale: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  not_for_sale: "bg-slate-50 text-slate-700 border border-slate-200",
  sold_out: "bg-rose-50 text-rose-800 border border-rose-200",
  coming_soon: "bg-amber-50 text-amber-800 border border-amber-200",
};

export const PROJECT_CONSTRUCTION_BADGE_STYLES: Record<ProjectConstructionStatus, string> = {
  completed: "bg-sky-50 text-sky-800 border border-sky-200",
  delivered: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  under_construction: "bg-amber-50 text-amber-800 border border-amber-200",
  pre_construction: "bg-violet-50 text-violet-800 border border-violet-200",
};

export function getConstructionStatus(p: ProjectRecord): ProjectConstructionStatus {
  if (p.explicitConstructionStatus) return p.explicitConstructionStatus;
  switch (p.status) {
    case "متاح الآن":
      return "completed";
    case "تحت الإنشاء":
      return "under_construction";
    case "قريباً":
      return "pre_construction";
    default:
      return "pre_construction";
  }
}

/**
 * وفقًا لقواعد الهيئة العامة للعقار فـي ملف الامتثال (e.local):
 * — المشروع تحت الإنشاء يُفترض افتراضًا أنه غير مطروح للبيع
 * — ما لم يُذكر صراحة بترخيص صالح للبيع على الخارطة
 * — "متاح الآن" = مكتمل ومسموح بالبيع ضمنيًا
 * — "قريباً" = قريب الطرح وليس للبيع بعد
 */
export function getCommercialStatus(p: ProjectRecord): ProjectCommercialStatus {
  if (p.explicitCommercialStatus) return p.explicitCommercialStatus;
  switch (p.status) {
    case "متاح الآن":
      return "for_sale";
    case "تحت الإنشاء":
      return "not_for_sale";
    case "قريباً":
      return "coming_soon";
    default:
      return "not_for_sale";
  }
}

export function isProjectListedForSale(p: ProjectRecord): boolean {
  return getCommercialStatus(p) === "for_sale";
}

/**
 * الصيغة المفضلة فـي ملف الامتثال لعرض الحالة المزدوجة:
 *   "قـيد التطوير — غير مطروح للبيع حاليًا"
 */
export function getProjectCombinedStatusText(p: ProjectRecord): string {
  const c = getConstructionStatus(p);
  const s = getCommercialStatus(p);

  if (s === "for_sale") {
    if (c === "delivered" || c === "completed") {
      return `${PROJECT_CONSTRUCTION_SHORT_LABELS[c]} — مطروح للبيع`;
    }
    return `${PROJECT_CONSTRUCTION_SHORT_LABELS[c]} — مطروح للبيع`;
  }
  if (s === "sold_out") {
    return `${PROJECT_CONSTRUCTION_SHORT_LABELS[c]} — مباع بالكامل`;
  }
  if (s === "coming_soon") {
    return `قـيد التطوير — قريب الطرح`;
  }
  // not_for_sale — الصيغة الأساسية المفضلة فـي ملف الامتثال
  if (c === "under_construction" || c === "pre_construction") {
    return `قـيد التطوير — غير مطروح للبيع حاليًا`;
  }
  return `${PROJECT_CONSTRUCTION_SHORT_LABELS[c]} — غير مطروح للبيع`;
}


export type ProjectOrientation =
  | "شمالي"
  | "جنوبي"
  | "شرقـي"
  | "غربي"
  | "شمال شرقـي"
  | "شمال غربي"
  | "جنوب شرقـي"
  | "جنوب غربي";

export type ProjectAssetType =
  | "cover"
  | "gallery"
  | "construction"
  | "brochure"
  | "floor_plan"
  | "site_plan"
  | "project_3d_tour"
  | "unit"
  | "misc"
  | "unit_template_cover"
  | "unit_template_gallery"
  | "unit_template_floor_plan"
  | "unit_template_brochure"
  | "unit_template_3d_tour"
  | "unit_photo"
  | "unit_contract";

export interface ProjectAsset {
  id: string;
  projectId?: string;
  unitTemplateId?: string;
  projectUnitId?: string;
  assetType: ProjectAssetType;
  title?: string;
  description?: string;
  storagePath: string;
  publicUrl: string;
  mimeType?: string;
  fileSizeBytes?: number;
  sortOrder: number;
  isPrimary: boolean;
  uploadedBy?: string;
  createdAt?: number;
  updatedAt?: number;
}

export const ASSET_TYPE_OPTIONS: ProjectAssetType[] = [
  "cover",
  "gallery",
  "construction",
  "brochure",
  "floor_plan",
  "site_plan",
  "project_3d_tour",
  "unit",
  "misc",
  "unit_template_cover",
  "unit_template_gallery",
  "unit_template_floor_plan",
  "unit_template_brochure",
  "unit_template_3d_tour",
  "unit_photo",
  "unit_contract",
];

export function isDisplayableAsset(asset: ProjectAsset) {
  return ASSET_TYPE_OPTIONS.includes(asset.assetType) && !asset.mimeType?.toLowerCase().startsWith("video/");
}

export const ASSET_TYPE_LABELS: Record<ProjectAssetType, string> = {
  cover: "صورة الغلاف",
  gallery: "معرض الصور",
  construction: "صور الإنشاء",
  brochure: "بروشور المشروع (PDF)",
  floor_plan: "مخطط الأدوار",
  site_plan: "مخططات الموقع",
  project_3d_tour: "جولة 3D",
  unit: "صور الوحدة",
  misc: "ملفات متنوعة",
  unit_template_cover: "غلاف النموذج",
  unit_template_gallery: "صور النموذج",
  unit_template_floor_plan: "مخطط النموذج",
  unit_template_brochure: "بروشور النموذج",
  unit_template_3d_tour: "جولة 3D للنموذج",
  unit_photo: "صور الوحدة الفعلية",
  unit_contract: "عقود الوحدة",
};

// ============================================================
// نماذج الوحدات (Unit Templates)
// ============================================================

export type UnitType =
  | "apartment"
  | "duplex"
  | "triplex"
  | "villa"
  | "townhouse"
  | "penthouse"
  | "studio"
  | "office"
  | "shop"
  | "warehouse"
  | "chalet"
  | "land";

export type UnitTemplateStatus = "active" | "inactive" | "archived";

export type TemplateOrientation =
  | "north"
  | "south"
  | "east"
  | "west"
  | "north_east"
  | "north_west"
  | "south_east"
  | "south_west"
  | "360";

export interface UnitTemplateRecord {
  id: string;
  projectId: string;
  title: string;
  code: string;
  unitType: UnitType;
  status: UnitTemplateStatus;
  bedroomsCount: number;
  bathroomsCount: number;
  builtUpAreaSqm?: number;
  netAreaSqm?: number;
  floorCountTemplate: number;
  hasParking: boolean;
  hasBalcony: boolean;
  hasGarden: boolean;
  hasMaidRoom: boolean;
  hasStorage: boolean;
  hasSwimmingPool: boolean;
  hasRoofTerrace: boolean;
  hasElevatorAccess: boolean;
  hasFurniture: boolean;
  orientation?: TemplateOrientation;
  basePrice: number;
  currency: string;
  shortDescription?: string;
  description?: string;
  sortOrder: number;
  coverImageUrl?: string;
  coverStoragePath?: string;
  createdAt?: number;
  updatedAt?: number;
}

export const UNIT_TYPE_OPTIONS: UnitType[] = [
  "apartment",
  "duplex",
  "triplex",
  "villa",
  "townhouse",
  "penthouse",
  "studio",
  "office",
  "shop",
  "warehouse",
  "chalet",
  "land",
];

export const UNIT_TYPE_LABELS: Record<UnitType, string> = {
  apartment: "شقة عادية",
  duplex: "دوبلكس",
  triplex: "تريبلكس",
  villa: "فـيلا",
  townhouse: "تاون هاوس",
  penthouse: "بنتهاوس",
  studio: "ستوديو",
  office: "مكتب",
  shop: "محل",
  warehouse: "مستودع",
  chalet: "شاليه",
  land: "أرض",
};

export const TEMPLATE_STATUS_OPTIONS: UnitTemplateStatus[] = [
  "active",
  "inactive",
  "archived",
];

export const TEMPLATE_STATUS_LABELS: Record<UnitTemplateStatus, string> = {
  active: "نشط",
  inactive: "متوقف",
  archived: "مؤرشف",
};

export const TEMPLATE_ORIENTATION_OPTIONS: TemplateOrientation[] = [
  "north",
  "south",
  "east",
  "west",
  "north_east",
  "north_west",
  "south_east",
  "south_west",
  "360",
];

export const TEMPLATE_ORIENTATION_LABELS: Record<TemplateOrientation, string> = {
  north: "شمال",
  south: "جنوب",
  east: "شرق",
  west: "غرب",
  north_east: "شمال شرقـي",
  north_west: "شمال غربي",
  south_east: "جنوب شرقـي",
  south_west: "جنوب غربي",
  "360": "360 درجة",
};

// ======= ترقـيم الأدوار (اتفاق المشروع: floorNumber 0 = الدور الأول) =======
export const FLOOR_ORDINALS: string[] = [
  "الأول",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
  "العاشر",
  "الحادي عشر",
  "الثاني عشر",
  "الثالث عشر",
  "الرابع عشر",
  "الخامس عشر",
];

export function formatFloorLabel(floorNumber?: number | string | null): string {
  if (floorNumber === undefined || floorNumber === null || floorNumber === "") {
    return "غير محدد";
  }
  const n = Math.max(0, Math.floor(Number(floorNumber)));
  if (!Number.isFinite(n)) return "غير محدد";
  if (n < FLOOR_ORDINALS.length) {
    return FLOOR_ORDINALS[n];
  }
  return String(n + 1);
}

export const emptyUnitTemplate = (projectId: string): UnitTemplateRecord => ({
  id: "",
  projectId,
  title: "",
  code: "",
  unitType: "apartment",
  status: "active",
  bedroomsCount: 0,
  bathroomsCount: 0,
  builtUpAreaSqm: undefined,
  netAreaSqm: undefined,
  floorCountTemplate: 1,
  hasParking: false,
  hasBalcony: false,
  hasGarden: false,
  hasMaidRoom: false,
  hasStorage: false,
  hasSwimmingPool: false,
  hasRoofTerrace: false,
  hasElevatorAccess: false,
  hasFurniture: false,
  orientation: undefined,
  basePrice: 0,
  currency: "SAR",
  shortDescription: "",
  description: "",
  sortOrder: 0,
  coverImageUrl: undefined,
  coverStoragePath: undefined,
});

// ============================================================
// الوحدات الفعلية (Project Units) + الإحصائيات
// ============================================================

export type ProjectUnitStatus =
  | "available"
  | "reserved"
  | "sold"
  | "under_construction"
  | "delivered"
  | "rented"
  | "off_market"
  | "cancelled";

export interface ProjectUnitRecord {
  code?: string;
  unitPrice?: number;
  id: string;
  projectId: string;
  templateId: string;
  unitNumber: string;
  buildingName?: string;
  floorNumber: number;
  unitSequenceInFloor?: number;
  status: ProjectUnitStatus;
  listingPrice?: number;
  currency: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  reservationDate?: string;
  saleDate?: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  notes?: string;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: number;
  updatedAt?: number;
  // مشتق من الـ JOIN مع النموذج (عرض فقط):
  templateTitle?: string;
  templateCode?: string;
  unitType?: UnitType;
  bedroomsCount?: number;
  bathroomsCount?: number;
  builtUpAreaSqm?: number;
  netAreaSqm?: number;
  finalPrice?: number;
  pricePerSqm?: number;
  templateStatus?: UnitTemplateStatus;
}

export const UNIT_STATUS_OPTIONS: ProjectUnitStatus[] = [
  "available",
  "reserved",
  "sold",
  "under_construction",
  "delivered",
  "rented",
  "off_market",
  "cancelled",
];

export const UNIT_STATUS_LABELS: Record<ProjectUnitStatus, string> = {
  available: "متاحة",
  reserved: "محجوزة",
  sold: "مباعة",
  under_construction: "تحت الإنشاء",
  delivered: "تم التسليم",
  rented: "مؤجرة",
  off_market: "ليست مطروحة للبيع",
  cancelled: "ملغاة",
};

export const UNIT_STATUS_COLORS: Record<ProjectUnitStatus, string> = {
  available: "bg-emerald-500 text-white",
  reserved: "bg-amber-500 text-white",
  sold: "bg-rose-600 text-white",
  under_construction: "bg-slate-400 text-white",
  delivered: "bg-sky-600 text-white",
  rented: "bg-violet-600 text-white",
  off_market: "bg-slate-700 text-white",
  cancelled: "bg-zinc-800 text-white",
};

export const UNIT_STATUS_BADGE_COLORS: Record<ProjectUnitStatus, string> = {
  available: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  reserved: "bg-amber-50 text-amber-700 border border-amber-200",
  sold: "bg-rose-50 text-rose-700 border border-rose-200",
  under_construction: "bg-slate-50 text-slate-700 border border-slate-200",
  delivered: "bg-sky-50 text-sky-700 border border-sky-200",
  rented: "bg-violet-50 text-violet-700 border border-violet-200",
  off_market: "bg-slate-100 text-slate-800 border border-slate-300",
  cancelled: "bg-zinc-100 text-zinc-800 border border-zinc-300",
};

export const emptyProjectUnit = (
  projectId: string,
  templateId: string
): ProjectUnitRecord => ({
  id: "",
  projectId,
  templateId,
  unitNumber: "",
  buildingName: "",
  floorNumber: 0,
  unitSequenceInFloor: undefined,
  status: "available",
  listingPrice: undefined,
  currency: "SAR",
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  reservationDate: undefined,
  saleDate: undefined,
  expectedDeliveryDate: undefined,
  actualDeliveryDate: undefined,
  notes: "",
  isFeatured: false,
  sortOrder: 0,
  code: undefined,
  unitPrice: undefined,
});

// إحصائيات المشروع (من View v_project_unit_stats)
export interface ProjectUnitStats {
  projectId: string;
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  soldUnits: number;
  underConstructionUnits: number;
  deliveredUnits: number;
  rentedUnits: number;
  offMarketUnits: number;
  cancelledUnits: number;
  totalInventoryValue?: number;
  averageUnitPrice?: number;
  minimumUnitPrice?: number;
  maximumUnitPrice?: number;
}

// إحصائيات النموذج (من View v_unit_template_stats)
export interface UnitTemplateStats {
  templateId: string;
  projectId: string;
  title: string;
  code: string;
  unitType: UnitType;
  totalUnits: number;
  availableUnits: number;
  reservedUnits: number;
  soldUnits: number;
  deliveredUnits: number;
  rentedUnits: number;
}

// ============================================================
// العروض الترويجية (صفحة العروض)
// ============================================================

export type OfferType =
  | "price_discount"
  | "financing"
  | "cashback"
  | "bundle"
  | "free_service";

export type OfferStatus = "draft" | "active" | "expired" | "claimed";

export interface PromotionalOfferRecord {
  id: string;
  projectId?: string;
  unitTemplateId?: string;
  projectUnitId?: string;

  title: string;
  slug?: string;
  subtitle?: string;
  shortDescription?: string;
  description?: string;

  originalPrice: number;
  offerPrice: number;
  discountPercent?: number;
  cashbackAmount?: number;

  monthlyInstallment?: number;
  installmentMonths?: number;
  downPaymentPercent?: number;
  financingBank?: string;

  coverImageUrl?: string;
  coverStoragePath?: string;
  brochureUrl?: string;

  offerType: OfferType;
  tags?: string[];
  isFeatured: boolean;

  validFrom?: string;
  validUntil?: string;

  status: OfferStatus;
  redirectUnitId?: string;
  redirectProjectId?: string;
  externalUrl?: string;

  viewsCount: number;
  claimsCount: number;
  maxClaims?: number;

  sortOrder: number;
  createdAt?: number;
  updatedAt?: number;
}

export const OFFER_TYPE_LABELS: Record<OfferType, string> = {
  price_discount: "خصم مباشر",
  financing: "تمويل مميز",
  cashback: "كاش باك",
  bundle: "باقة مميزة",
  free_service: "خدمات مجانية",
};


export interface ProjectRecord {
  buildingModel?: import("./building-model").BuildingModelConfig | null;
  city: string;
  id: string;
  projectNumber: string;
  title: string;
  locationText: string;
  locationUrl?: string;
  latitude?: number;
  longitude?: number;
  orientation?: ProjectOrientation;
  floorsCount: number;
  unitsPerFloor: number;
  hasRoofFloor: boolean;
  roofUnits: number;
  totalUnits: number;
  status: ProjectStatus;
  explicitConstructionStatus?: ProjectConstructionStatus;
  explicitCommercialStatus?: ProjectCommercialStatus;
  /** صورة الغلاف الرئيسية (يتم استنتاجها تلقائياً من جدول project_assets) */
  coverImageUrl?: string;
  /** مسار الغلاف فـي الـ Storage (مشتق أيضاً من project_assets للتوافق مع الرفع) */
  coverStoragePath?: string;
  createdAt?: number;
  updatedAt?: number;
}

export const STATUS_OPTIONS: ProjectStatus[] = [
  "متاح الآن",
  "تحت الإنشاء",
  "قريباً",
];

export const ORIENTATION_OPTIONS: ProjectOrientation[] = [
  "شمالي",
  "جنوبي",
  "شرقـي",
  "غربي",
  "شمال شرقـي",
  "شمال غربي",
  "جنوب شرقـي",
  "جنوب غربي",
];

export const emptyProject = (): ProjectRecord => ({
    id: "",
    projectNumber: "",
    title: "",
    locationText: "",
    locationUrl: "",
    latitude: undefined,
    longitude: undefined,
    orientation: "شمالي",
    floorsCount: 0,
    unitsPerFloor: 0,
    hasRoofFloor: false,
    roofUnits: 0,
    totalUnits: 0,
    status: "قريباً",
    coverStoragePath: undefined,
    city: ""
});

export const calcTotalUnits = (
  floorsCount: number,
  unitsPerFloor: number,
  hasRoofFloor: boolean,
  roofUnits: number
): number => {
  const fromFloors = (Number(floorsCount) || 0) * (Number(unitsPerFloor) || 0);
  const fromRoof = hasRoofFloor ? (Number(roofUnits) || 0) : 0;
  return fromFloors + fromRoof;
};
