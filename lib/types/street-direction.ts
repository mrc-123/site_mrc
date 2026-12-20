export const streetDirections = ["north", "east", "south", "west"] as const;

export type StreetDirection = (typeof streetDirections)[number];

export const directionLabels = {
  north: "شمال",
  east: "شرق",
  south: "جنوب",
  west: "غرب",
} satisfies Record<StreetDirection, string>;

export function getSiteDirections(street: StreetDirection) {
  const front = streetDirections.indexOf(street);

  return {
    front: street,
    right: streetDirections[(front + 3) % 4],
    rear: streetDirections[(front + 2) % 4],
    left: streetDirections[(front + 1) % 4],
  };
}
