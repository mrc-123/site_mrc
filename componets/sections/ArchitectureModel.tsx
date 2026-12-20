import { useRef, type CSSProperties, type PointerEvent } from "react";
import { formatFloorLabel, UNIT_STATUS_LABELS, type ProjectUnitStatus } from "@/lib/types/project";
import { directionLabels, getSiteDirections, type StreetDirection } from "@/lib/types/street-direction";
import styles from "./ArchitectureModel.module.css";
import type { BuildingModelConfig } from "@/lib/types/building-model";

const faces = ["front", "back", "left", "right", "top", "bottom"];
const neighboringSites = [
  { side: "left", x: -54, z: 0 },
  { side: "right", x: 54, z: 0 },
  { side: "rear", x: 0, z: -43 },
] as const;
const standardLayout = [
  { x: 10.5, z: 8 },
  { x: -10.5, z: 8 },
  { x: 10.5, z: -8 },
  { x: -10.5, z: -8 },
];

const penthouseLayout = [{ x: 10.5, z: 0, width: 21 }, { x: -10.5, z: 0, width: 21 }];
const layout122 = [
  { x: 13.65, z: 8, width: 14.7 },
  { x: 0, z: 8, width: 12.6 },
  { x: -13.65, z: 8, width: 14.7 },
  ...standardLayout.slice(2),
];
const reversedLayout122 = [
  ...standardLayout.slice(0, 2),
  ...layout122.slice(0, 3).map((unit) => ({ ...unit, z: -unit.z })),
];
const threeApartmentLayout = [
  ...standardLayout.slice(0, 2),
  { x: 0, z: -8, width: 42 },
];

const previewStatuses = [
  { availability: "sold", label: "مباعة" },
  { availability: "available", label: "متاحة" },
  { availability: "reserved", label: "محجوزة" },
] as const;

export function getApartmentUpdate(id: number, x: number, z: number) {
  return {
    ...previewStatuses[(id - 1) % previewStatuses.length],
    area: 135 + ((id - 1) % 5) * 5,
    rooms: 4 + ((id - 1) % 3),
    orientation: z === 0 ? "جانبية" : x === 0 ? (z > 0 ? "أمامية" : "خلفية") : (z > 0 ? "أمامية جانبية" : "خلفية جانبية"),
  };
}
function createFloors(
  regularFloors: number,
  preview: boolean,
  layout: { x: number; z: number; width?: number }[] = standardLayout,
  roofUnits = 2,
) {
  const orderedLayout = [
    ...layout.filter(({ z }) => z > 0).sort((left, right) => left.x - right.x),
    ...layout.filter(({ z }) => z <= 0),
  ];

  const floorLayouts = [
    ...Array.from({ length: regularFloors }, () => orderedLayout),
    ...(roofUnits === 1 ? [[{ x: 0, z: 0, width: 42 }]] :
      roofUnits === 2 ? [[...penthouseLayout].sort((left, right) => left.x - right.x)] : []),
  ];

  return floorLayouts.map((floorLayout, level) =>
  floorLayout.map(({ x, z, width }, index) => {
    const id = level * layout.length + index + 1;
    return {
      id, x, z, width,
      floor: level + 1,
      number: String(id),
      status: preview && id === 1 ? "مباعة" : preview && id === 2 ? "متاحة" : "الحالة غير محددة",
      availability: preview && id === 1 ? "sold" : preview && id === 2 ? "available" : undefined,
    };
  }),
  );
}

export const apartmentFloors = createFloors(4, true);
export const building117Floors = createFloors(5, false);
export const building122Floors = createFloors(4, false, layout122);
export const reversed122Floors = createFloors(4, false, reversedLayout122);
export const threeApartmentFloors = createFloors(4, false, threeApartmentLayout, 0);

export function createProjectModelFloors(layout: BuildingModelConfig["layout"], floors: number, roofUnits: number) {
  const layouts = {
    four: standardLayout,
    "three-front": layout122,
    "three-back": reversedLayout122,
    three: threeApartmentLayout,
  };
  return createFloors(floors, false, layouts[layout], roofUnits);
}

type ModelUnit = {
  number: string;
  status: ProjectUnitStatus;
  area?: number;
  orientation?: string;
  price?: number;
  currency?: string;
};

const unitNumberFormat = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 1 });

export default function ArchitectureModel({ view, selectedApartment, floors = apartmentFloors, updateFloor, streetDirection, sideStreet, onSelectApartment, liveUnits, availableOnly = false, showStatuses = false, exploded = false, hasRoof = false, focusedFloor, onFocusFloor, showUnitLabels = true, showUnitAvailability = true }: {
  view: number;
  selectedApartment: number | null;
  floors?: typeof apartmentFloors;
  updateFloor?: number;
  streetDirection: StreetDirection;
  sideStreet?: BuildingModelConfig["sideStreet"];
  onSelectApartment?: (id: number, floorIndex: number) => void;
  liveUnits?: Record<number, ModelUnit>;
  availableOnly?: boolean;
  showStatuses?: boolean;
  exploded?: boolean;
  hasRoof?: boolean;
  focusedFloor?: number;
  onFocusFloor?: (level: number) => void;
  showUnitLabels?: boolean;
  showUnitAvailability?: boolean;
}) {
  const directions = getSiteDirections(streetDirection);
  const apartment = floors.flat().find(({ id }) => id === selectedApartment);
  const showUpdates = showStatuses || updateFloor !== undefined;
  const hasDetailedFacade = floors === building122Floors;
  const rotation = useRef({ pitch: 0, yaw: 0 });
  const drag = useRef<{
    id: number; x: number; y: number;
    pitch: number; yaw: number; moved: boolean;
    unit: HTMLElement | null;
    floorLabel: HTMLElement | null;
  } | null>(null);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current || event.button !== 0 || !event.isPrimary) return;
    const { currentTarget, pointerId, clientX, clientY } = event;
    currentTarget.setPointerCapture(pointerId);
    const unit = (event.target as Element).closest<HTMLElement>("[data-apartment]");
    const floorLabel = (event.target as Element).closest<HTMLElement>("[data-model-floor-label]");
    drag.current = { id: pointerId, x: clientX, y: clientY, ...rotation.current, moved: false, unit, floorLabel };
  }

  function rotate(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 5) return;
    start.moved = true;
    event.currentTarget.dataset.dragging = "true";
    const pitch = Math.max(-40, Math.min(25, start.pitch - dy * .25));
    const yaw = start.yaw + dx * .65;
    rotation.current = { pitch, yaw };
    event.currentTarget.style.setProperty("--drag-pitch", `${pitch}deg`);
    event.currentTarget.style.setProperty("--drag-yaw", `${yaw}deg`);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    if (event.type !== "pointerup" || start.moved) return;
    const level = Number((start.floorLabel ?? start.unit)?.dataset.floorIndex);
    if (!Number.isInteger(level)) return;
    if (exploded && (start.floorLabel || focusedFloor !== level)) {
      onFocusFloor?.(level);
      return;
    }
    if (start.unit && (!availableOnly || start.unit.dataset.availability === "available")) {
      onSelectApartment?.(Number(start.unit.dataset.apartment), level);
    }
  }

  return (
    <div
      className={styles.viewport}
      data-view={view}
      data-street-side={sideStreet}
      data-facade={hasDetailedFacade ? "stone" : undefined}
      data-tall={floors.length > apartmentFloors.length}
      data-updates={showUpdates}
      data-available-only={availableOnly}
      data-exploded={exploded}
      data-rotatable-only={!onSelectApartment && !onFocusFloor}
      data-floor-focus={exploded && focusedFloor !== undefined}
      style={{ "--storey-count": floors.length } as CSSProperties}
      onPointerDown={startDrag}
      onPointerMove={rotate}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      aria-hidden="true"
    >
      <div className={styles.assembly}>
        <div className={styles.building}>
          <div className={styles.site}>
            <span className={styles.street}>
              {sideStreet ? <bdi>شارع · {directionLabels[directions.front]}</bdi> : `شارع · ${directionLabels[directions.front]}`}
            </span>
            {sideStreet && (
              <span className={styles.street + " " + styles.sideStreet}>
                <bdi>شارع · {directionLabels[directions[sideStreet]]}</bdi>
              </span>
            )}
            {hasDetailedFacade && (
              <div className={styles.forecourt}>
                <i /><i /><i />
              </div>
            )}
          </div>
          <div className={styles.plinth}>
            {faces.map((face) => <span key={face} className={styles[face]} />)}
          </div>
          {floors.map((apartments, level) => (
            <div key={level} className={styles.storey} data-top={apartments.length <= 2}
              data-update-focus={updateFloor === undefined ? undefined : level === updateFloor}
              data-above-update={updateFloor !== undefined && level > updateFloor}
              data-focused={level === focusedFloor}
              style={{
                "--level": level,
                "--focus-offset": focusedFloor === undefined || level === focusedFloor ? 0
                  : Math.sign(focusedFloor - level) * (67 + 13 * (Math.abs(level - focusedFloor) - 1)),
              } as CSSProperties}>
              {exploded && (
                <bdi className={styles.storeyLabel} dir="rtl" data-model-floor-label data-floor-index={level}>
                  {hasRoof && level === floors.length - 1 ? "الملحق" : `الدور ${formatFloorLabel(level)}`}
                </bdi>
              )}
              {apartments.map(({ id, x, z, width, availability }) => (
                <div
                  key={id}
                  className={styles.floor}
                  data-apartment={id}
                  data-floor-index={level}
                  data-selected={selectedApartment === id}
                  data-availability={showUnitAvailability ? (liveUnits ? liveUnits[id]?.status : showUpdates ? getApartmentUpdate(id, x, z).availability : availability) : undefined}
                  style={{ "--apartment-x": x, "--apartment-z": z, "--apartment-width": width } as CSSProperties}
                >
                  {faces.map((face) => (
                    <span key={face} className={styles[face]}>
                      {hasDetailedFacade && !showUpdates && face === "front" && z >= 0 && (
                        <i className={styles.facade} data-central={x === 0} data-roof={z === 0}>
                          <i className={styles.facadeFin} />
                          <i className={styles.facadeGlass} />
                          <i className={styles.facadeScreen} />
                          <i className={styles.facadeRail} />
                        </i>
                      )}
                      {showUnitAvailability && exploded && face === "top" && liveUnits?.[id] ? (
                        <UnitTopLabel unit={liveUnits[id]} />
                      ) : showUnitLabels && face !== "bottom" && (!exploded || face === "top") && (
                        <bdi dir="ltr" className={styles.apartmentNumber}>{liveUnits ? liveUnits[id]?.number ?? "—" : id}</bdi>
                      )}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
          {neighboringSites.filter(({ side }) => side !== sideStreet).map(({ side, x, z }) => (
            <div key={side} className={styles.neighbor} data-side={side}
              data-transparent={exploded || showUpdates || Boolean(apartment && (
                (x !== 0 && Math.sign(x) === Math.sign(apartment.x)) ||
                (z < 0 && apartment.z < 0)
              ))}
              style={{ "--neighbor-x": x, "--neighbor-z": z } as CSSProperties}>
              {Array.from({ length: floors.length - 2 }, (_, level) => (
                <div key={level} className={`${styles.plinth} ${styles.neighborFloor}`}
                  style={{ "--neighbor-level": level } as CSSProperties}>
                  {faces.map((face) => (
                    <span key={face} className={styles[face]}>
                      {level === floors.length - 3 && face !== "top" && face !== "bottom" ? (
                        <i className={styles.neighborDirection}>جار<br />{directionLabels[directions[side]]}</i>
                      ) : null}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function UnitTopLabel({ unit }: { unit: ModelUnit }) {
  const area = unit.area && unit.area > 0 ? `${unitNumberFormat.format(unit.area)} م²` : "";
  const price = unit.price && unit.price > 0
    ? `${unitNumberFormat.format(unit.price)} ${!unit.currency || unit.currency === "SAR" ? "ر.س" : unit.currency}`
    : "";
  return (
    <div className={styles.unitTopLabel} dir="rtl">
      <strong><bdi>{unit.number}</bdi> · {UNIT_STATUS_LABELS[unit.status]}</strong>
      {(area || unit.orientation) && <small>{[area, unit.orientation].filter(Boolean).join(" · ")}</small>}
      {price && <small>{price}</small>}
    </div>
  );
}
