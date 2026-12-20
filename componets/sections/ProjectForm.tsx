"use client";

import { useEffect, useMemo, useState } from "react";
import { buildingModelOptions } from "@/lib/types/building-model";
import { directionLabels, getSiteDirections, streetDirections } from "@/lib/types/street-direction";
import {
  AdminInput,
  AdminSelect,
  AdminSwitch,
} from "@/componets/ui/AdminFields";
import UploadImage from "@/componets/ui/UploadImage";
import Button from "@/componets/ui/Button";
import { X, Building2, Hash, MapPin, Compass, Layers, LayoutGrid, CheckCheck } from "lucide-react";
import {
  STATUS_OPTIONS,
  ORIENTATION_OPTIONS,
  calcTotalUnits,
  emptyProject,
  type ProjectRecord,
} from "@/lib/types/project";

type ProjectFormProps = {
  initial?: ProjectRecord | null;
  onCancel: () => void;
  onSubmit: (project: ProjectRecord) => void;
};

export default function ProjectForm({
  initial = null,
  onCancel,
  onSubmit,
}: ProjectFormProps) {
  const [values, setValues] = useState<ProjectRecord>(
    () => initial ?? emptyProject()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const config = values.buildingModel;
  const model = buildingModelOptions.find(({ id }) => id === config?.layout);
  const directions = config && getSiteDirections(config.streetDirection);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setValues(initial ?? emptyProject());
      setErrors({});
    }, 0);
    return () => window.clearTimeout(id);
  }, [initial]);

  const totalUnits = useMemo(
    () =>
      calcTotalUnits(
        values.floorsCount,
        values.unitsPerFloor,
        values.hasRoofFloor,
        values.roofUnits
      ),
    [values.floorsCount, values.unitsPerFloor, values.hasRoofFloor, values.roofUnits]
  );

  const set = <K extends keyof ProjectRecord>(
    key: K,
    value: ProjectRecord[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!values.projectNumber.trim())
      next.projectNumber = "رقم المشروع مطلوب";
    if (!values.title.trim()) next.title = "اسم المشروع مطلوب";
    if (!values.locationText.trim())
      next.locationText = "الموقع الجغرافـي (وصفـي) مطلوب";
    if (values.floorsCount < 0) next.floorsCount = "لا يمكن أن يكون سالباً";
    if (values.unitsPerFloor < 0)
      next.unitsPerFloor = "لا يمكن أن يكون سالباً";
    if (values.hasRoofFloor && values.roofUnits < 0)
      next.roofUnits = "لا يمكن أن يكون سالباً";
    if (model && (!Number.isInteger(values.floorsCount) || values.floorsCount < 1 || values.floorsCount > 12))
      next.floorsCount = "المجسّم يدعم من 1 إلى 12 دورًا متكررًا";
    if (model && values.hasRoofFloor && ![1, 2].includes(values.roofUnits))
      next.roofUnits = "اختر وحدة أو وحدتين للملحق في المجسّم";
    if (
      values.locationUrl &&
      !/^https?:\/\//i.test(values.locationUrl)
    ) {
      next.locationUrl = "الرابط يجب أن يبدأ بـ http:// أو https://";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...values,
      totalUnits,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="
        rounded-[var(--radius-xl)] border border-[var(--border)]
        bg-[var(--surface)] shadow-[var(--shadow-md)]
        overflow-hidden
      "
    >
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-soft)]/70 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <Building2 size={20} />
          </div>
          <div>
            <h2 className="text-[18px] font-medium text-[var(--text-main)]">
              {initial ? "تعديل بيانات المشروع" : "إضافة مشروع جديد"}
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              قم بإدخال البيانات التالية. الاسم والرقم والموقع إلزامية.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="
            flex h-10 w-10 items-center justify-center rounded-xl
            border border-[var(--border)] bg-white text-[var(--muted)]
            transition-colors
            hover:border-[var(--border-strong)] hover:text-[var(--text-main)]
          "
          aria-label="إغلاق"
        >
          <X size={18} />
        </button>
      </div>

      <div className="grid gap-5 p-6 md:grid-cols-2">
        <AdminInput
          label="اسم المشروع"
          required
          name="title"
          placeholder="مثال: مشروع مساكن الألياف"
          value={values.title}
          onChange={(e) => set("title", e.target.value)}
          error={errors.title}
          rightSlot={<Building2 size={16} />}
        />
        <AdminInput
          label="رقم المشروع"
          required
          name="projectNumber"
          placeholder="مثال: MSK-001"
          value={values.projectNumber}
          onChange={(e) => set("projectNumber", e.target.value)}
          error={errors.projectNumber}
          rightSlot={<Hash size={16} />}
        />

        <AdminInput
          label="الموقع الجغرافـي (وصفـي)"
          required
          name="locationText"
          placeholder="مثال: جدة، حي النزهة"
          value={values.locationText}
          onChange={(e) => set("locationText", e.target.value)}
          error={errors.locationText}
          rightSlot={<MapPin size={16} />}
          className="md:col-span-1"
        />
        <AdminInput
          label="رابط الموقع (Google Maps)"
          name="locationUrl"
          type="url"
          placeholder="https://maps.google.com/..."
          value={values.locationUrl ?? ""}
          onChange={(e) => set("locationUrl", e.target.value)}
          error={errors.locationUrl}
          hint="يمكنك لصق رابط جوجل ماب مباشرة. سنضيف إختيار الإحداثيات لاحقاً."
        />

        <div className="grid grid-cols-2 gap-4 md:col-span-2">
          <AdminInput
            label="خط العرض (latitude)"
            type="number"
            step="0.0000001"
            placeholder="مثال: 21.4858"
            value={values.latitude ?? ""}
            onChange={(e) =>
              set(
                "latitude",
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
          />
          <AdminInput
            label="خط الطول (longitude)"
            type="number"
            step="0.0000001"
            placeholder="مثال: 39.1925"
            value={values.longitude ?? ""}
            onChange={(e) =>
              set(
                "longitude",
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
          />
        </div>

        <AdminSelect
          label="اتجاه المشروع"
          name="orientation"
          value={values.orientation ?? ""}
          onChange={(e) =>
            set(
              "orientation",
              (e.target.value as ProjectRecord["orientation"]) ?? "شمالي"
            )
          }
          rightSlot={<Compass size={16} />}
        >
          {ORIENTATION_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </AdminSelect>

        <AdminSelect
          label="حالة المشروع"
          name="status"
          value={values.status}
          onChange={(e) =>
            set("status", e.target.value as ProjectRecord["status"])
          }
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </AdminSelect>

        <div
          className="
            rounded-[var(--radius-lg)] border border-[var(--primary)]/20
            bg-[var(--primary-soft)]/40 p-5 md:col-span-2
          "
        >
          <div className="mb-4 flex items-center gap-2 text-[13px] font-medium text-[var(--primary)]">
            <Layers size={16} />
            بيانات الأدوار والوحدات (يُحتسب الكلي تلقائياً)
          </div>

          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <AdminSelect label="نموذج المجسّم" value={model?.id ?? ""} onChange={(event) => {
              const option = buildingModelOptions.find(({ id }) => id === event.target.value);
              setValues((previous) => ({
                ...previous,
                buildingModel: option ? {
                  ...previous.buildingModel,
                  layout: option.id,
                  streetDirection: previous.buildingModel?.streetDirection ?? "north",
                } : previous.buildingModel ? null : previous.buildingModel,
                unitsPerFloor: option?.units ?? previous.unitsPerFloor,
              }));
            }}>
              <option value="">بدون مجسّم</option>
              {buildingModelOptions.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </AdminSelect>
            {config && directions && (
              <>
                <AdminSelect label="اتجاه الشارع الأمامي" value={config.streetDirection} onChange={(event) => {
                  const streetDirection = streetDirections.find((item) => item === event.target.value);
                  if (streetDirection) set("buildingModel", { ...config, streetDirection });
                }}>
                  {streetDirections.map((direction) => <option key={direction} value={direction}>{directionLabels[direction]}</option>)}
                </AdminSelect>
                <AdminSelect label="شوارع المجسّم" value={config.sideStreet ?? ""} onChange={(event) => {
                  const sideStreet = (["left", "right"] as const).find((side) => side === event.target.value);
                  set("buildingModel", { ...config, sideStreet });
                }}>
                  <option value="">شارع واحد</option>
                  <option value="left">شارعان · الجانبي جهة {directionLabels[directions.left]}</option>
                  <option value="right">شارعان · الجانبي جهة {directionLabels[directions.right]}</option>
                </AdminSelect>
              </>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminInput
              label="عدد الأدوار"
              type="number"
              min={0}
              name="floorsCount"
              value={values.floorsCount}
              onChange={(e) =>
                set("floorsCount", Number(e.target.value) || 0)
              }
              error={errors.floorsCount}
              rightSlot={<Layers size={16} />}
            />
            <AdminInput
              label="عدد الوحدات فـي الدور"
              type="number"
              min={0}
              name="unitsPerFloor"
              readOnly={Boolean(model)}
              value={values.unitsPerFloor}
              onChange={(e) =>
                set("unitsPerFloor", Number(e.target.value) || 0)
              }
              error={errors.unitsPerFloor}
              rightSlot={<LayoutGrid size={16} />}
            />
            <div className="flex items-end">
              <div
                className="
                  flex w-full items-center justify-between gap-2
                  rounded-[var(--radius-md)] border border-[var(--primary)]/30
                  bg-white px-4 py-3
                "
              >
                <span className="text-[12px] text-[var(--muted)]">
                  العدد الكلي للوحدات
                </span>
                <span className="flex items-center gap-1.5 text-[20px] font-semibold text-[var(--primary)]">
                  <CheckCheck size={18} />
                  {totalUnits}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <AdminSwitch
              label="هل يوجد دور روف؟"
              description="فعّل الخيار إذا كان المشروع يحتوي على وحدات فـي السطح (روف)"
              checked={values.hasRoofFloor}
              onChange={(next) => {
                set("hasRoofFloor", next);
                if (!next) set("roofUnits", 0);
              }}
            />
            {values.hasRoofFloor ? (
              <AdminInput
                label="عدد وحدات الروف"
                type="number"
                min={0}
                name="roofUnits"
                value={values.roofUnits}
                onChange={(e) =>
                  set("roofUnits", Number(e.target.value) || 0)
                }
                error={errors.roofUnits}
              />
            ) : (
              <div className="flex items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-white/60 text-[12px] text-[var(--muted)]">
                عدد وحدات الروف — معطّل
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2">
          <UploadImage
            label="صورة الغلاف للمشروع"
            valueUrl={values.coverImageUrl}
            projectId={initial?.id}
            prevCoverPath={values.coverStoragePath}
            hint="الصورة ترفع مباشرة إلى حاوية (masakendata) فـي Supabase Storage. نوع الصور: JPG / PNG / WEBP حتى 5MB."
            onUploaded={({ imageUrl, coverPath }) => {
              set("coverImageUrl", imageUrl);
              set("coverStoragePath", coverPath);
            }}
            onRemoved={() => {
              set("coverImageUrl", undefined);
              set("coverStoragePath", undefined);
            }}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-soft)]/60 px-6 py-4 sm:flex-row sm:items-center">
        <p className="text-[11px] text-[var(--muted)]">
          * الحقول المطَلوبة. سيتم تخزين البيانات محلياً إلى حين ربط قاعدة البيانات.
        </p>
        <div className="flex flex-row-reverse items-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="
              inline-flex items-center justify-center
              rounded-[var(--radius-md)] border border-[var(--border)] bg-white
              px-5 py-2.5 text-[13px] font-semibold text-[var(--text-soft)]
              transition-all
              hover:bg-[var(--surface-soft)]
            "
          >
            إلغاء
          </button>
          <Button color="navy" type="submit">
            {initial ? "حفظ التعديلات" : "إضافة المشروع"}
          </Button>
        </div>
      </div>
    </form>
  );
}
