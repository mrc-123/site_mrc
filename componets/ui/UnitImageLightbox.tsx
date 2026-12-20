"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import FallbackImage from "./FallbackImage";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";

type Props = {
  images: string[];
  startIndex: number;
  alt: string;
  priority?: boolean;
};

export default function UnitImageLightbox({
  images,
  startIndex,
  alt,
  priority = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    if (!open) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }

      if (event.key === "ArrowLeft") {
        setIndex((current) =>
          current === images.length - 1
            ? 0
            : current + 1
        );
      }

      if (event.key === "ArrowRight") {
        setIndex((current) =>
          current === 0
            ? images.length - 1
            : current - 1
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, images.length]);

  const previous = () => {
    setIndex((current) =>
      current === 0
        ? images.length - 1
        : current - 1
    );
  };

  const next = () => {
    setIndex((current) =>
      current === images.length - 1
        ? 0
        : current + 1
    );
  };

  const modal =
    open
      ? createPortal(
          <div
            className="
              fixed
              inset-0
              z-[99999]
              flex
              items-center
              justify-center
              bg-black/90
              backdrop-blur-md
            "
            onClick={() => setOpen(false)}
          >
            {/* زر الإغلاق */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="
                fixed
                left-5
                top-5
                z-[100001]
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                border
                border-white/15
                bg-white/10
                text-white
                backdrop-blur-md
                transition
                hover:bg-white/20
              "
              aria-label="إغلاق معرض الصور"
            >
              <X size={22} />
            </button>

            {/* عداد الصور */}
            <div
              className="
                fixed
                left-1/2
                top-5
                z-[100001]
                -translate-x-1/2
                rounded-full
                border
                border-white/10
                bg-black/30
                px-4
                py-2
                text-xs
                font-semibold
                text-white/90
                backdrop-blur-md
              "
            >
              {index + 1} / {images.length}
            </div>

            {/* الصورة */}
            <div
              className="
                relative
                h-[88vh]
                w-[92vw]
                max-w-[1500px]
              "
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              <FallbackImage
                src={images[index]}
                alt={`${alt} — صورة ${index + 1}`}
                fill
                unoptimized={/^https?:\/\//i.test(
                  images[index]
                )}
                sizes="92vw"
                className="object-contain"
              />
            </div>

            {/* السابق */}
            {images.length > 1 ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  previous();
                }}
                className="
                  fixed
                  right-4
                  top-1/2
                  z-[100001]
                  flex
                  h-12
                  w-12
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-white/15
                  bg-black/30
                  text-white
                  backdrop-blur-md
                  transition
                  hover:bg-white/20
                  md:right-8
                "
                aria-label="الصورة السابقة"
              >
                <ChevronRight size={25} />
              </button>
            ) : null}

            {/* التالي */}
            {images.length > 1 ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  next();
                }}
                className="
                  fixed
                  left-4
                  top-1/2
                  z-[100001]
                  flex
                  h-12
                  w-12
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-white/15
                  bg-black/30
                  text-white
                  backdrop-blur-md
                  transition
                  hover:bg-white/20
                  md:left-8
                "
                aria-label="الصورة التالية"
              >
                <ChevronLeft size={25} />
              </button>
            ) : null}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIndex(startIndex);
          setOpen(true);
        }}
        className="
          group/image
          absolute
          inset-0
          cursor-zoom-in
        "
        aria-label="فتح الصورة"
      >
        <FallbackImage
          src={images[startIndex]}
          alt={alt}
          fill
          priority={priority}
          unoptimized={/^https?:\/\//i.test(
            images[startIndex]
          )}
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="
            object-cover
            transition-transform
            duration-500
            group-hover/image:scale-[1.02]
          "
        />

        <span
          className="
            absolute
            right-4
            top-4
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-full
            bg-black/35
            text-white
            opacity-0
            backdrop-blur-md
            transition-opacity
            group-hover/image:opacity-100
          "
        >
          <Maximize2 size={17} />
        </span>
      </button>

      {modal}
    </>
  );
}