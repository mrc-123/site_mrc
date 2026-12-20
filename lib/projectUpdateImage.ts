import { formatFloorLabel, UNIT_STATUS_LABELS, type ProjectUnitStatus } from "@/lib/types/project";
import { directionLabels, getSiteDirections, type StreetDirection } from "@/lib/types/street-direction";

export type ExportSlot = {
  x: number;
  z: number;
  width?: number;
  unit?: {
    number: string;
    status: ProjectUnitStatus;
    area?: number;
    orientation?: string;
    price?: number;
    currency?: string;
  };
};

export type UpdateImageOptions = {
  availableOnly: boolean;
  showPrices: boolean;
  showFloors: boolean;
};

const number = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Riyadh",
});

export function drawProjectUpdate(canvas: HTMLCanvasElement, {
  title, street, floors, roof, capturedAt, options, omitted,
}: {
  title: string;
  street: StreetDirection;
  floors: ExportSlot[][];
  roof: boolean;
  capturedAt: Date;
  options: UpdateImageOptions;
  omitted: number;
}) {
  canvas.width = 1080;
  canvas.height = 1920;
  const drawingContext = canvas.getContext("2d");
  if (!drawingContext) throw new Error("Canvas unavailable");
  const context: CanvasRenderingContext2D = drawingContext;

  const paper = "#eae7de";
  const ink = "#172c3e";
  const muted = "#526471";
  const gold = "#b48952";
  const directions = getSiteDirections(street);

  function rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function gradient(top: number, bottom: number, first: string, last: string) {
    const paint = context.createLinearGradient(0, top, 0, bottom);
    paint.addColorStop(0, first);
    paint.addColorStop(1, last);
    return paint;
  }

  function panel(x: number, y: number, w: number, h: number, radius: number, color: string | CanvasGradient) {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, w, h, radius);
    context.fill();
  }

  function polygon(points: [number, number][], color: string) {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fill();
  }

  function text(value: string, x: number, y: number, size: number, color: string, {
    align = "center", width, bold = false, direction = "rtl",
  }: { align?: CanvasTextAlign; width?: number; bold?: boolean; direction?: CanvasDirection } = {}) {
    context.direction = direction;
    context.textAlign = align;
    context.textBaseline = "middle";
    context.font = `${bold ? 700 : 500} ${size}px Arial, sans-serif`;
    context.fillStyle = color;
    if (width) context.fillText(value, x, y, width);
    else context.fillText(value, x, y);
  }

  function elevation(rear: boolean, top: number) {
    const facing = rear ? directions.rear : directions.front;
    const label = rear ? "الواجهة الخلفية" : "الواجهة الأمامية";
    const facadeLeft = 156;
    const facadeWidth = options.showFloors ? 692 : 815;
    const unitWidth = facadeWidth / 42;
    const row = Math.min(127, 602 / floors.length);
    const rowTop = top + 112 + (602 - row * floors.length) / 2;
    const facadeBottom = rowTop + row * floors.length;
    const facadeRight = facadeLeft + facadeWidth;
    const depth = 43;
    const rise = 23;

    context.save();
    context.shadowColor = "#192f4024";
    context.shadowBlur = 26;
    context.shadowOffsetY = 6;
    panel(35, top, 1010, 784, 25, "#fffcf5");
    context.restore();
    panel(52, top + 78, 976, 689, 14, gradient(top + 78, top + 767, "#e9edf0", "#f7f4eb"));
    rect(988, top + 24, 4, 33, gold);
    text(label, 973, top + 42, 33, ink, { align: "right", bold: true });
    panel(63, top + 22, 122, 38, 19, "#efebe1");
    text(directionLabels[facing], 124, top + 42, 22, muted, { bold: true, width: 104 });

    // Draw the plot and neighboring mass behind the main facade.
    polygon([
      [61, facadeBottom + 13], [1003, facadeBottom + 13],
      [960, facadeBottom - 30], [104, facadeBottom - 30],
    ], "#d8d6c9");
    polygon([
      [facadeLeft - 43, facadeBottom - 24], [facadeRight - 33, facadeBottom - 24],
      [facadeRight + 50, facadeBottom + 10], [facadeLeft + 5, facadeBottom + 10],
    ], "#b8b5a6");
    const neighborTop = facadeBottom - Math.min(112, row * 1.4);
    polygon([[68, neighborTop], [103, neighborTop], [92, neighborTop - 10], [57, neighborTop - 10]], "#e9e6dc");
    polygon([[57, neighborTop - 10], [68, neighborTop], [68, facadeBottom - 13], [57, facadeBottom - 23]], "#a6adae");
    rect(68, neighborTop, 35, facadeBottom - 13 - neighborTop, "#c7cdcb");
    text("جار", 85, neighborTop + 20, 16, ink, { width: 30 });

    const roadTop = facadeBottom + 16;
    panel(64, roadTop, 938, 35, 6, rear ? "#eae6da" : "#394d5a");
    if (!rear) {
      for (let marker = 89; marker < 980; marker += 53) rect(marker, roadTop + 17, 24, 2, "#c7c4ae");
      panel(416, roadTop + 3, 249, 29, 10, "#293e4d");
      text(`الشارع · ${directionLabels[directions.front]}`, 540, roadTop + 17, 21, "#fffdf8", { width: 235 });
    } else {
      text(`الخلف · ${directionLabels[directions.rear]}`, 540, roadTop + 17, 20, muted);
    }

    polygon([
      [facadeLeft - depth, facadeBottom - rise + 1], [facadeLeft - 7, facadeBottom - 4],
      [facadeLeft - 7, facadeBottom + 10], [facadeLeft - depth, facadeBottom - rise + 15],
    ], "#6f7d7f");
    rect(facadeLeft - 7, facadeBottom - 4, facadeWidth + 14, 14, "#8f9891");
    polygon([
      [facadeLeft, rowTop], [facadeRight, rowTop],
      [facadeRight - depth, rowTop - rise], [facadeLeft - depth, rowTop - rise],
    ], "#e0d8c4");

    floors.forEach((slots, level) => {
      const y = rowTop + (floors.length - level - 1) * row;
      const isRoof = roof && level === floors.length - 1;
      const floorLabel = isRoof ? "الملحق" : formatFloorLabel(level);
      polygon([
        [facadeLeft - depth, y - rise], [facadeLeft, y],
        [facadeLeft, y + row - 5], [facadeLeft - depth, y + row - rise - 5],
      ], level % 2 === 0 ? "#a0adae" : "#a9b4b3");
      polygon([
        [facadeLeft - depth + 8, y - rise + row * .24], [facadeLeft - 8, y - 5 + row * .24],
        [facadeLeft - 8, y - 5 + row * .60], [facadeLeft - depth + 8, y - rise + row * .60],
      ], "#667e88");
      rect(facadeLeft, y, facadeWidth, row - 4, "#a19f91");
      if (rear && isRoof) {
        rect(facadeLeft + 1, y + 2, facadeWidth - 2, row - 7,
          gradient(y + 2, y + row - 5, "#f4f0e5", "#ded9cc"));
        text("خلف الملحق", facadeLeft + facadeWidth / 2, y + (row - 4) / 2,
          Math.min(27, row * .45), muted, { bold: true });
        return;
      }
      slots.filter(({ z }) => z === 0 || (rear ? z < 0 : z > 0)).forEach((slot) => {
        const xPosition = rear ? -slot.x : slot.x;
        const bayWidth = (slot.width ?? 21) * unitWidth;
        const x = facadeLeft + (21 + xPosition) * unitWidth - bayWidth / 2;
        const unit = slot.unit;
        const available = unit?.status === "available";
        const show = unit && (available || !options.availableOnly);
        const fill = available
          ? gradient(y + 2, y + row - 5, "#e9f5ea", "#d0e5d6")
          : gradient(y + 2, y + row - 5, "#f4f0e5", "#ded9cc");
        rect(x + 1, y + 2, bayWidth - 2, row - 7, fill);
        rect(x + 1, y + 2, bayWidth - 2, 3, available ? "#508e70" : "#c3bdad");

        if (!show) {
          const windowX = x + bayWidth * .28;
          const windowY = y + row * .26;
          const windowWidth = bayWidth * .44;
          const windowHeight = row * .40;
          rect(windowX - 3, windowY - 3, windowWidth + 6, windowHeight + 6, "#e5e1d7");
          rect(windowX, windowY, windowWidth, windowHeight, gradient(windowY, windowY + windowHeight, "#9faeb4", "#bfcbcd"));
          rect(x + bayWidth / 2 - 1, windowY, 2, windowHeight, "#eae6da");
          return;
        }

        const wing = slot.x === 0 ? "" : directionLabels[slot.x < 0 ? directions.left : directions.right];
        const direction = unit.orientation || (wing ? `${directionLabels[facing]} ${wing}` : directionLabels[facing]);
        const area = unit.area && unit.area > 0 ? `${number.format(unit.area)} م²` : "";
        const price = unit.price && unit.price > 0
          ? `${number.format(unit.price)} ${!unit.currency || unit.currency === "SAR" ? "ر.س" : unit.currency}`
          : "السعر عند الاستفسار";
        const details = [area, direction].filter(Boolean).join("  ·  ");
        const lines = options.showPrices ? 3 : 2;
        const line = Math.min(29, (row - 9) / (lines + .45));
        const cy = y + (row - 4) / 2 - (lines - 1) * line / 2;
        const width = bayWidth - 21;
        const center = x + bayWidth / 2;
        const headline = `وحدة ${unit.number}${available ? "" : ` · ${UNIT_STATUS_LABELS[unit.status] || ""}`}`;
        text(headline, center, cy, Math.min(28, line), ink, { width, bold: true });
        text(details, center, cy + line, Math.min(23, line * .88), muted, { width });
        if (options.showPrices) text(price, center, cy + line * 2, Math.min(24, line * .92), ink, { width, bold: true });
      });

      if (options.showFloors) {
        const center = y + (row - 4) / 2;
        context.strokeStyle = "#9a805b";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(887, center);
        context.lineTo(859, center);
        context.lineTo(866, center - 4);
        context.moveTo(859, center);
        context.lineTo(866, center + 4);
        context.stroke();
        text(floorLabel, 1004, center, Math.min(22, row * .37), muted, { align: "right", width: 110 });
      }
    });
  }

  rect(0, 0, 1080, 1920, paper);
  rect(0, 0, 1080, 174, gradient(0, 174, "#112436", "#243d50"));
  rect(36, 34, 1008, 1, "#d5b787");
  text("مساكن الرفاهية", 1010, 59, 25, "#e5c99b", { align: "right", bold: true });
  text(title, 1010, 108, 53, "#fffdf8", { align: "right", width: 948, bold: true });
  text("تحديث الوحدات", 1010, 151, 22, "#dbe7eb", { align: "right" });
  text(dateFormat.format(capturedAt), 63, 151, 20, "#dbe7eb", { align: "left", width: 500 });
  rect(0, 174, 1080, 3, gold);
  elevation(false, 200);
  elevation(true, 1003);
  panel(48, 1812, 144, 38, 19, "#d5e7d9");
  panel(61, 1825, 12, 12, 6, "#367657");
  text("وحدة متاحة", 85, 1831, 19, ink, { align: "left" });
  if (omitted > 0) text(`${number.format(omitted)} وحدة غير مرتبطة بالمجسم`, 1029, 1831, 22, muted, { align: "right" });
  rect(0, 1862, 1080, 58, ink);
  rect(48, 1862, 984, 1, "#b48952");
  text("masaken-rc.com.sa", 540, 1893, 23, "#fff8eb", { direction: "ltr", bold: true });
}
