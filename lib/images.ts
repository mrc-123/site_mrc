export const DEFAULT_IMAGE = "/image/architectural-showcase.png";

export function getSpecificPhoto(source?: string | null) {
  const url = source?.trim();
  return url && url !== DEFAULT_IMAGE && !/^\/image\/5\.(?:jpe?g|png)$/i.test(url) ? url : undefined;
}
