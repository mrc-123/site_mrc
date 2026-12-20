"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { DEFAULT_IMAGE, getSpecificPhoto } from "@/lib/images";

type Props = Omit<ImageProps, "src" | "onError"> & { src?: string | null };

export default function FallbackImage({ src, alt, unoptimized, ...props }: Props) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const photo = getSpecificPhoto(src);
  const image = photo && failedSrc !== photo ? photo : DEFAULT_IMAGE;

  return (
    <Image
      {...props}
      src={image}
      alt={image === DEFAULT_IMAGE && alt ? "صورة توضيحية لنماذج معمارية" : alt}
      unoptimized={unoptimized ?? /^https?:\/\//i.test(image)}
      onError={photo && image === photo ? () => setFailedSrc(photo) : undefined}
    />
  );
}
