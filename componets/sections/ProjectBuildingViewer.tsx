"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import FallbackImage from "@/componets/ui/FallbackImage";
import { getSpecificPhoto } from "@/lib/images";
import { Activity, Box, ChevronDown, RefreshCw, SlidersHorizontal } from "lucide-react";
import styles from "./ProjectBuildingViewer.module.css";
import { formatFloorLabel, UNIT_STATUS_LABELS, type ProjectUnitStatus } from "@/lib/types/project";
import { hasValidModelDimensions, type BuildingModelConfig } from "@/lib/types/building-model";
import ArchitectureModel, { createProjectModelFloors } from "./ArchitectureModel";
import ProjectUpdateExport from "./ProjectUpdateExport";

const mobileQuery = "(max-width: 760px)";
const mobileViewModes = [
  { value: "updates", label: "تحديثات الشقق" },
  { value: "available", label: "المتاحة فقط" },
  { value: "building", label: "عرض المبنى" },
] as const;

function subscribeToMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function isMobileScreen() {
  return window.matchMedia(mobileQuery).matches;
}

function MobilePicker({ group, label, current, placeholder, disabled, options, onSelect }: {
  group: string;
  label: string;
  current: number | null;
  placeholder: string;
  disabled?: boolean;
  options: { value: number; label: string; status?: string }[];
  onSelect: (value: number) => void;
}) {
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      const element = picker.current;
      if (element?.open && event.target instanceof Node && !element.contains(event.target)) element.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  return (
    <div className={styles.pickerField}>
      <span>{label}</span>
      {disabled ? (
        <span className={styles.pickerTrigger} aria-disabled="true">{placeholder}</span>
      ) : (
        <details ref={picker} name={group} className={styles.picker} onKeyDown={(event) => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.currentTarget.open = false;
          trigger.current?.focus();
        }}>
          <summary ref={trigger} className={styles.pickerTrigger} aria-label={`${label}: ${options.find((option) => option.value === current)?.label ?? placeholder}`}>
            <span>{options.find((option) => option.value === current)?.label ?? placeholder}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <ul className={styles.pickerOptions} aria-label={label}>
            {options.map((option) => (
              <li key={option.value}>
                <button type="button" aria-pressed={current === option.value} onClick={() => {
                  if (picker.current) picker.current.open = false;
                  trigger.current?.focus();
                  onSelect(option.value);
                }}>
                  <span>{option.label}</span>
                  {option.status && <small>{option.status}</small>}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}


function UnitImagePreview({ src, label, unitNumber }: { src?: string; label: string; unitNumber: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const previewPressed = useRef(false);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const titleId = useId();
  const title = `${label} ${unitNumber}`;

  return (
    <figure className={styles.preview}>
      <button type="button" className={styles.plan} aria-haspopup="dialog" aria-label={`تكبير ${title}`}
        onPointerDown={() => { previewPressed.current = true; }}
        onPointerCancel={() => { previewPressed.current = false; }}
        onClick={(event) => {
          // A tap that opens the unit sheet can finish over the image.
          if (event.detail !== 0 && !previewPressed.current) return;
          previewPressed.current = false;
          dialog.current?.showModal();
          const area = canvas.current;
          if (area) area.scrollTo((area.scrollWidth - area.clientWidth) / 2, (area.scrollHeight - area.clientHeight) / 2);
        }}>
        <FallbackImage src={src} alt={title} fill unoptimized sizes="(max-width: 760px) 90vw, (max-width: 1200px) 36vw, 440px" />
      </button>
      <figcaption>{label} · اضغط للتكبير</figcaption>
      <dialog ref={dialog} className={styles.zoomDialog} aria-labelledby={titleId}
        onCancel={(event) => event.stopPropagation()}>
        <header className={styles.zoomHeader}>
          <div>
            <h4 id={titleId}>{title}</h4>
            <p>اسحب لتحريك الصورة</p>
          </div>
          <button type="button" aria-label="إغلاق الصورة المكبرة" onClick={() => dialog.current?.close()}>×</button>
        </header>
        <div ref={canvas} className={styles.zoomCanvas} dir="ltr" tabIndex={0}
          aria-label="الصورة المكبرة، مرّر لاستكشافها"
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            const area = event.currentTarget;
            area.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, left: area.scrollLeft, top: area.scrollTop };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
            event.currentTarget.scrollTo(start.left + start.x - event.clientX, start.top + start.y - event.clientY);
          }}
          onLostPointerCapture={() => { drag.current = null; }}>
          <div className={styles.zoomImage}>
            <FallbackImage src={src} alt={title} fill unoptimized sizes="200vw" draggable={false} />
          </div>
        </div>
      </dialog>
    </figure>
  );
}

export type BuildingUnit = {
  id: string;
  number: string;
  floor: number;
  sequence?: number;
  status: ProjectUnitStatus;
  area?: number;
  orientation?: string;
  bedrooms?: number;
  price?: number;
  previousPrice?: number;
  currency?: string;
  floorPlanUrl?: string;
  templateCoverUrl?: string;
};

export default function ProjectBuildingViewer({ projectTitle, config, floorsCount, unitsPerFloor, roofUnits, units, listedForSale }: {
  projectTitle: string;
  config: BuildingModelConfig;
  floorsCount: number;
  unitsPerFloor: number;
  roofUnits: number;
  units: BuildingUnit[];
  listedForSale: boolean;
}) {
  const router = useRouter();
  const mobile = useSyncExternalStore(subscribeToMobile, isMobileScreen, () => false);
  const sheet = useRef<HTMLDialogElement>(null);
  const backdropPressed = useRef(false);
  const detailTitle = useId();
  const [showUpdates, setShowUpdates] = useState(true);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [floorIndex, setFloorIndex] = useState<number | undefined>(undefined);
  const [slot, setSlot] = useState<number | null>(null);
  const [exploded, setExploded] = useState(false);
  const [focusedFloor, setFocusedFloor] = useState<number>();
  const stage = useRef<HTMLDivElement>(null);
  const [pending, refresh] = useTransition();
  const valid = hasValidModelDimensions(config, floorsCount, unitsPerFloor, roofUnits);
  const floors = valid ? createProjectModelFloors(config.layout, floorsCount, roofUnits) : [];
  const activeFloor = exploded && focusedFloor !== undefined && floors[focusedFloor] ? focusedFloor : undefined;
  const linked: Record<number, BuildingUnit> = {};

  floors.forEach((floor, level) => floor.forEach(({ id }, index) => {
    const matches = units.filter((unit) => unit.floor === level && unit.sequence === index + 1);
    if (matches.length === 1) linked[id] = matches[0];
  }));
  const unit = slot === null ? undefined : linked[slot];
  const floorPlanUrl = getSpecificPhoto(unit?.floorPlanUrl);
  const previewUrl = floorPlanUrl ?? getSpecificPhoto(unit?.templateCoverUrl);
  const previewLabel = floorPlanUrl ? "مخطط الوحدة" : previewUrl ? "صورة نموذج الوحدة" : "صورة توضيحية للوحدة";

  useEffect(() => {
    if (!valid || !listedForSale || (!showUpdates && !availableOnly)) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [router, showUpdates, availableOnly, valid, listedForSale]);

  const openSheet = valid && mobile && slot !== null;
  useEffect(() => {
    const dialog = sheet.current;
    if (!openSheet || !dialog) return;
    backdropPressed.current = false;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, [openSheet]);

  useEffect(() => {
    if (activeFloor !== undefined) stage.current?.scrollIntoView({ block: "center" });
  }, [activeFloor]);

  if (!valid) return null;

  function pickFloor(level: number | undefined) {
    setFloorIndex(level);
    if (exploded) setFocusedFloor(level);
    setSlot(null);
  }

  function select(id: number, level: number) {
    setSlot((current) => !mobile && current === id ? null : id);
    setFloorIndex(level);
  }

  const linkedIds = new Set(Object.values(linked).map((item) => item.id));
  const unlinkedUnits = units.filter((item) => !linkedIds.has(item.id));
  const availableCount = units.filter((item) => item.status === "available").length;
  const activeView = availableOnly ? "available" : showUpdates ? "updates" : "building";

  const unitDetails = slot !== null && (
    <div className={styles.details} data-linked={listedForSale && Boolean(unit)}>
      <div className={styles.detailInfo}>
        <div className={styles.heading}>
          <h3 id={detailTitle} className={styles.title}>{unit ? <>وحدة <bdi>{unit.number}</bdi></> : "وحدة غير مرتبطة"}</h3>
          <button className={styles.close} type="button" aria-label="إغلاق تفاصيل الوحدة" onClick={() => setSlot(null)}>×</button>
        </div>
        {!listedForSale && <p className={styles.planUnavailable}>هذه الوحدة ليست متاحة للبيع بعد، بانتظار اكتمال الإنشاء.</p>}
        {listedForSale && unit && (
          <>
            <p className={styles.meta}>
              <strong className={styles.status} data-status={unit.status}>{UNIT_STATUS_LABELS[unit.status]}</strong>
              <span>{formatFloorLabel(unit.floor)}</span>
              {unit.orientation && <span className={styles.desktopOrientation}>{unit.orientation}</span>}
            </p>
            {(unit.area != null || unit.bedrooms != null) && (
              <dl className={styles.specs}>
                {unit.area != null && <div><dt>المساحة</dt><dd><bdi>{unit.area}</bdi> <small>م²</small></dd></div>}
                {unit.bedrooms != null && <div><dt>غرف النوم</dt><dd>{unit.bedrooms}</dd></div>}
              </dl>
            )}
            {unit.price != null && unit.price > 0 && (
              <p className={styles.price}>
                <span>السعر</span><strong><bdi dir="ltr">{unit.price.toLocaleString("en-US")} {unit.currency || "ر.س"}</bdi></strong>
              </p>
            )}
          </>
        )}
      </div>
      {listedForSale && unit && (
        <>
          <UnitImagePreview key={unit.id} src={previewUrl} label={previewLabel} unitNumber={unit.number} />
          <Link className={styles.link} href={`/units/${encodeURIComponent(unit.id)}`}>
            عرض تفاصيل الوحدة <span aria-hidden="true">↖</span>
          </Link>
        </>
      )}
    </div>
  );

  return (
    <section className={`difference-viewer ${styles.viewer}`} aria-label="المجسم وتحديثات الوحدات">
      <div className={styles.toolbar}>
        <h2><Box size={20} aria-hidden="true" /> المجسم التفاعلي</h2>
        {listedForSale && <>
          <div className={styles.mobileView} role="group" aria-label="طريقة عرض المجسم">
            {mobileViewModes.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={activeView === value} onClick={() => {
                if (value !== "building" && activeView === "building") refresh(() => router.refresh());
                setShowUpdates(value === "updates");
                setAvailableOnly(value === "available");
              }}>{label}</button>
            ))}
          </div>

          <div className={styles.actions} role="group" aria-label="خيارات عرض المجسم">
            <button type="button" aria-pressed={showUpdates} onClick={() => {
              if (!showUpdates) refresh(() => router.refresh());
              setShowUpdates(!showUpdates);
            }}><Activity size={15} /> تحديثات الشقق</button>
            <button type="button" aria-pressed={availableOnly} onClick={() => {
              if (!availableOnly && !showUpdates) refresh(() => router.refresh());
              setAvailableOnly((current) => !current);
            }}><SlidersHorizontal size={15} /> المتاحة فقط</button>
          </div>
        </>}
      </div>

      <div className={styles.mobileControls}>
        <MobilePicker group={detailTitle} label="الدور" current={floorIndex ?? -1} placeholder="كل الأدوار"
          options={[
            { value: -1, label: "كل الأدوار" },
            ...floors.map((_, level) => ({ value: level, label: formatFloorLabel(level) })),
          ]}
          onSelect={(value) => pickFloor(value === -1 ? undefined : value)} />
        <MobilePicker group={detailTitle} label="الوحدة" current={slot} disabled={floorIndex === undefined}
          placeholder={floorIndex === undefined ? "اختر الدور أولًا" : "اختر وحدة"}
          options={floorIndex === undefined ? [] : (floors[floorIndex] ?? []).map(({ id }, index) => ({
            value: id,
            label: linked[id] ? `وحدة ${linked[id].number}` : `كتلة ${index + 1}`,
            status: listedForSale && linked[id] ? UNIT_STATUS_LABELS[linked[id].status] : undefined,
          }))}
          onSelect={setSlot} />
      </div>


      <div className={styles.workspace}>
        <div className={styles.mainColumn}>
          <div ref={stage} className={`difference-stage ${styles.stage}`} data-exploded={exploded}
            data-floor-focus={activeFloor !== undefined}
            style={{ "--storey-count": floors.length } as CSSProperties}>
            <div className="difference-stage-grid" aria-hidden="true" />
            <ArchitectureModel view={0} floors={floors} selectedApartment={slot}
              streetDirection={config.streetDirection} sideStreet={config.sideStreet} onSelectApartment={select}
              liveUnits={linked} showUnitAvailability={listedForSale}
              availableOnly={listedForSale && availableOnly} showStatuses={listedForSale && showUpdates}
              updateFloor={listedForSale && showUpdates && !exploded ? floorIndex : undefined} exploded={exploded} hasRoof={roofUnits > 0}
              focusedFloor={activeFloor} onFocusFloor={pickFloor} />
            <button className={styles.explodeToggle} type="button" aria-pressed={exploded}
              onClick={() => { setExploded((current) => !current); setFocusedFloor(undefined); }}>
              {exploded ? "جمع الأدوار" : "تفصيل الأدوار"}
            </button>
            {activeFloor !== undefined ? (
              <button type="button" className={styles.clearFloorFocus} onClick={() => pickFloor(undefined)}>عرض كل الأدوار</button>
            ) : <span className={styles.stageFloor}>{floorIndex === undefined ? "كل الأدوار" : formatFloorLabel(floorIndex)}</span>}
            <span className="difference-drag-hint">
              {exploded && activeFloor === undefined ? "اضغط على الدور لتكبيره" : "اسحب للتدوير واضغط على وحدة لعرض تفاصيلها"}
            </span>
          </div>
          {!mobile && <div aria-live="polite">{unitDetails}</div>}
        </div>

        <aside className={styles.sidebar} data-sales={listedForSale}>
          {listedForSale && <>
            <div className={styles.updateHeader}>
              <h3><Activity size={17} aria-hidden="true" /> حالة الوحدات</h3>
              <button type="button" className={styles.refresh} disabled={pending}
                aria-label="تحديث بيانات الوحدات" title="تحديث بيانات الوحدات"
                onClick={() => refresh(() => router.refresh())}>
                <RefreshCw size={15} className={pending ? styles.spinning : undefined} />
              </button>
            </div>
            <div className="mt-3">
              <ProjectUpdateExport title={projectTitle} street={config.streetDirection}
                floors={floors.map((floor) => floor.map(({ id, x, z, width }) => ({ x, z, width, unit: linked[id] })))}
                roof={roofUnits > 0} listedForSale={listedForSale}
                omitted={{ all: unlinkedUnits.length, available: unlinkedUnits.filter((item) => item.status === "available").length }} />
            </div>
            <div className={styles.availability} role="status">
              <span>{pending ? "جارٍ تحديث البيانات…" : units.length > 0 ? "الوحدات المتاحة" : "لا توجد وحدات معروضة"}</span>
              {units.length > 0 && <strong>{availableCount}<small> / {units.length}</small></strong>}
            </div>
            {showUpdates && (
              <div className={`difference-legend ${styles.legend}`} aria-label="دليل ألوان الوحدات">
                <span data-status="available">متاحة</span>
                <span data-status="reserved">محجوزة</span>
                <span data-status="sold">مباعة</span>
                <span data-status="other">أخرى / غير مرتبطة</span>
              </div>
            )}

          </>}

          <div className={styles.controls}>
            <p className={styles.controlLabel}>اختر الدور</p>
            <div className={styles.controlGroup} role="group" aria-label="اختر الدور">
              <button type="button" aria-pressed={floorIndex === undefined}
                onClick={() => pickFloor(undefined)}>كل الأدوار</button>
              {floors.map((_, level) => (
                <button key={level} type="button" aria-pressed={floorIndex === level}
                  onClick={() => pickFloor(level)}>{formatFloorLabel(level)}</button>
              ))}
            </div>
            <div className={`difference-apartments ${styles.controlGroup}`} role="group" aria-label="وحدات الدور">
              {floorIndex !== undefined && floors[floorIndex]?.map(({ id }, index) => (
                <button key={id} type="button" aria-pressed={slot === id} data-status={listedForSale ? linked[id]?.status : undefined}
                  data-dimmed={listedForSale && availableOnly && linked[id]?.status !== "available"} onClick={() => select(id, floorIndex)}>
                  {linked[id] ? `وحدة ${linked[id].number}` : `كتلة ${index + 1}`}
                </button>
              ))}
            </div>
          </div>
          {listedForSale && unlinkedUnits.length > 0 && (
            <details className={styles.unlinked}>
              <summary>وحدات خارج المجسم ({unlinkedUnits.length})</summary>
              <ul>
                {unlinkedUnits.map((item) => (
                  <li key={item.id}>
                    <Link href={`/units/${encodeURIComponent(item.id)}`}>
                      <span>وحدة <bdi>{item.number}</bdi></span>
                      <span>{UNIT_STATUS_LABELS[item.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {listedForSale && !mobile && unit && (
            <div className={styles.sidebarSelection}>
              <h4 className={styles.sidebarPrompt}>شوف شقتك عن قرب</h4>
              <div className={styles.sidebarOffer}>
                <div className={styles.sidebarPrice} aria-live="polite">
                  <span>السعر</span>
                  {unit.price != null && unit.price > 0 ? (
                    <>
                      {unit.previousPrice != null && (
                        <div className={styles.previousPrice}>
                          <del><bdi dir="ltr">{unit.previousPrice.toLocaleString("en-US")} {unit.currency || "ر.س"}</bdi></del>
                          <span>خصم</span>
                        </div>
                      )}
                      <strong><bdi dir="ltr">{unit.price.toLocaleString("en-US")} {unit.currency || "ر.س"}</bdi></strong>
                    </>
                  ) : <span>غير معلن</span>}
                </div>
                <Link className={styles.sidebarDetailsLink} href={`/units/${encodeURIComponent(unit.id)}`}>
                  عرض تفاصيل الشقة <span aria-hidden="true">↖</span>
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
      {openSheet && (
        <dialog ref={sheet} className={styles.sheet} aria-labelledby={detailTitle}
          onCancel={(event) => {
            event.preventDefault();
            setSlot(null);
          }}
          onPointerDown={(event) => {
            backdropPressed.current = event.target === event.currentTarget;
          }}
          onPointerCancel={() => { backdropPressed.current = false; }}
          onClick={(event) => {
            // The model can open the sheet on pointerup, before the same tap's click.
            if (backdropPressed.current && event.target === event.currentTarget) setSlot(null);
            backdropPressed.current = false;
          }}>
          <div className={styles.sheetContent}>
            {unitDetails}
            <div className={styles.sheetFooter}>
              <bdi dir="ltr">masaken-rc.com.sa</bdi>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
