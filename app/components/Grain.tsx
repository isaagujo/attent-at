"use client";

import { useEffect, useRef } from "react";

type GrainProps = {
  size?: number; // storlek på brus-tilen i px (mindre = lättare)
};

export default function Grain({ size = 128 }: GrainProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Skapa en liten brus-tile, en enda gång
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    if (ref.current) {
      ref.current.style.backgroundImage = `url(${canvas.toDataURL("image/png")})`;
      ref.current.style.backgroundSize = `${size}px ${size}px`;
    }
  }, [size]);

  return <div ref={ref} className="grain" aria-hidden="true" />;
}