import { streetDirections, type StreetDirection } from "./street-direction";

export const buildingModelOptions = [
  { id: "four", label: "شقتان أماميتان وشقتان خلفيتان", units: 4 },
  { id: "three-front", label: "3 شقق أمامية وشقتان خلفيتان", units: 5 },
  { id: "three-back", label: "شقتان أماميتان و3 شقق خلفية", units: 5 },
  { id: "three", label: "شقتان أماميتان وشقة خلفية", units: 3 },
] as const;

export type BuildingModelConfig = {
  layout: (typeof buildingModelOptions)[number]["id"];
  streetDirection: StreetDirection;
  sideStreet?: "left" | "right";
};

export function isBuildingModelConfig(value: unknown): value is BuildingModelConfig {
  if (!value || typeof value !== "object") return false;
  const config = value as Partial<BuildingModelConfig>;
  return buildingModelOptions.some(({ id }) => id === config.layout)
    && streetDirections.some((direction) => direction === config.streetDirection)
    && (config.sideStreet === undefined || config.sideStreet === "left" || config.sideStreet === "right");
}

export function hasValidModelDimensions(config: BuildingModelConfig, floors: number, units: number, roof: number) {
  return buildingModelOptions.find(({ id }) => id === config.layout)?.units === units
    && Number.isInteger(floors) && floors >= 1 && floors <= 12
    && [0, 1, 2].includes(roof);
}
