"use client";

import { useEffect, useRef, type MouseEvent } from "react";

interface AttentatGooLogoProps {
  width?: number;
  height?: number;
  className?: string;
  /** Distance (viewBox units) from the cursor within which a shape starts growing. */
  radius?: number;
  /** How fast a shape swells while the cursor is within radius — higher = faster rise. */
  growUpRate?: number;
  /** How fast a shape deflates once the cursor moves away — kept much lower than growUpRate for a slow, syrupy settle. */
  decayRate?: number;
  /** stdDeviation at full growth (1.0) for a shape. */
  maxBlur?: number;
  /** feColorMatrix alpha bias at rest (fairly eroded/thin) — grows TOWARD 0 as a shape swells, which is what dilates it outward. Keep this fairly negative. */
  baseBias?: number;
  /** How far bias moves toward 0 at full growth — larger = more outward swelling. */
  maxBiasGrowth?: number;
  color?: string;
  /** Extra margin (viewBox units) added around the artwork so swelling/dilation has room before hitting the SVG's edge. */
  padding?: number;
}

const VIEWBOX_W = 511.28;
const VIEWBOX_H = 412.72;

// The 8 letterform shapes, shared between the base layer and the goo layer
// so the (fairly long) path data only has to live in the file once.
const SHAPES: Array<{ type: "path" | "polygon"; data: string }> = [
  {
    type: "path",
    data: "M62.22,148.68l-2.96-1.15-2.88-2.52-3.1-2.52-5.12-2.81-6.27-2.96-6.85-2.45-5.55-3.17-4.98-2.88.5-2.09,2.31-4.04,3.39-4.98,2.45-3.24-.87-2.96-.79-5.26.79-2.24,1.44-6.27-.65-.65v-2.09l5.7-.5h6.85l15.14-23.36,16.22-25.31,5.19-7.64-3.32-6.27-2.45-5.26-1.15-5.05,6.92-3.24,2.96-.5,1.37-.36,4.61-3.46,10.82-8.94,6.56-3.89,3.17-.58,8.22,17.88,4.61,9.16,4.47,2.88,2.09.14,1.8-1.8,1.95-.79,2.6.22,1.37.94-7.5,12.55,13.31,27.28,2.4,5.51,5.51,12.06,6.17.05,10.74,2.12,1.04.66.19.94-3.82,4.71.24,1.27.09,5.94,1.7,5.13,2.03,6.83,1.04,6.69.47,3.39-.61,6.03,4.15,10.13,7.02,17.81,7.63,19.88,3.82,11.4,2.45,6.41-1.46.85-1.46,1.55-.61,1.55.09,1.7.52,1.65-.57.99-2.64,1.7-1.74.71-2.12-.24-5.32,2.59-1.13-.28-6.64,2.83-1.7,1.41-3.91,1.37-5.51,2.17-1.13-1.04-2.17-4.38-2.87-7.35-4.71-10.03-6.78-17.01-5.37-14.7-2.12-3.96-3.67-10.46-3.72-8.86-2.64-6.03-.66-.75-30.95,1.93-16.01,1.12-8.68.72-8.2,13.22-.74.31ZM104.6,82.45l-4.55,7.42,8.14-.48-3.59-6.94Z",
  },
  {
    type: "polygon",
    data: "263.87 170.75 256.98 171.05 249.21 172.46 246.85 172.7 235.73 175.88 234.02 176.06 232.25 176.06 227.08 174.87 223.89 175.22 218.4 175.3 218.05 168.5 218.27 160.57 218.51 153.29 218.84 138.7 218.9 127.82 219.01 116.33 218.88 90.88 218.75 71.96 218.45 53.1 202.79 53.18 186.03 53.08 177.66 53.62 171.56 54.23 171.27 53.18 171.61 51.4 171.92 45.41 172.21 42.3 172.97 34.42 173.1 26.59 173.24 23.59 173.85 20.57 174.79 17.59 175.55 15.06 175.46 12.54 175.53 9.42 176.62 9.04 183.09 9.14 190.82 9.56 199.55 9.97 208.97 10.3 218.79 10.46 231.54 10.19 247.21 9.96 262.96 9.32 276.12 8.32 287.7 8.03 292.67 7.98 292.98 15.53 292.85 21.61 292.76 27.56 293.2 29.11 294.04 36.08 294.49 43.4 294.04 46.16 293.56 49.88 294.27 51.88 294.09 53.57 286.32 52.01 280.28 51.22 265.36 51.73 262.7 51.78 261.94 52.28 262.26 75.31 262.26 91.39 262.34 109.68 262.43 125.88 262.47 141.25 262.55 153.89 262.8 160.92 263.47 166.83 263.87 170.75",
  },
  {
    type: "polygon",
    data: "274.63 39.22 273.35 35 273.74 30.26 273.35 26.16 273.53 23.26 272.43 20.76 272.92 15.31 273.04 12.49 274.27 9.13 274.68 5.77 274.8 1.47 274.72 .7 275.54 0 280.86 0 284.46 .61 290.4 1.02 297.16 1.68 309.56 2.13 327.29 2.74 343.67 2.78 360.5 2.7 378.96 2.7 386.95 2.46 392.84 2.29 399.11 2.46 403.36 2.78 406.93 3.36 408.97 4.42 409.75 5.16 410.28 6.55 411.23 7.74 412.95 10.11 415.51 14.46 416.72 17.93 417.53 22.06 417.91 28.04 417.17 33.42 416.97 36.22 417.46 37.87 417.91 38.57 406.27 39.62 394.23 38.62 381.42 39.01 372.75 39.23 362.03 39.07 361.53 47.68 361.48 57.74 361.48 65.36 361.53 77.95 361.59 92.81 361.87 108.22 362.14 120.31 362.64 130.26 363.25 136.22 364.08 140.2 362.8 140.86 361.04 140.69 360.32 140.86 356.29 140.92 349.94 141.69 345.74 142.3 338.83 143.46 336.85 143.57 330.44 142.79 327.73 142.63 326.63 143.13 325.63 143.13 325.14 136.88 324.97 132.3 325.08 122.58 324.97 116.28 324.8 105.68 324.36 95.35 324.31 82.42 323.92 71.78 323.98 60.94 323.81 53.54 323.7 45.47 323.98 40.89 323.53 39.73 316.08 39.78 305.31 39.62 297.35 39.73 289.35 39.45 282.88 39.51 277.8 39.56 274.63 39.22",
  },
  {
    type: "polygon",
    data: "380.07 59.65 378.53 57.6 377.7 51.13 377.7 47.74 376.88 44.36 374.42 39.53 372.37 32.65 371.96 27.83 371.24 23.52 371.85 21.36 373.6 19.92 384.38 19.92 394.95 19.31 405.52 18.79 412.2 19.41 419.28 18.79 424 19.41 436.13 18.63 447.89 18.29 455.25 18.14 462.27 17.75 467.05 17.51 470.56 17.21 481.48 16.14 490.36 15.07 496.31 14.48 500.6 14.43 505.18 15.07 508.21 15.7 510.3 16.29 511.08 16.97 510.5 18.29 509.08 19.7 507.62 21.8 507.86 23.45 508.74 25.75 509.91 29.75 511.23 33.26 511.28 39.16 510.69 44.76 510.74 49.15 510.99 52.03 483.43 53.88 460.61 54.66 442.08 55.39 430.92 55.98 431.21 77.49 432.49 77.99 435.71 77.93 444.88 78.1 450.65 77.99 459.21 77.93 467.71 77.77 475.76 78.6 484.54 80.21 485.65 81.88 486.93 84.15 486.76 87.32 486.93 90.38 487.32 94.04 487.37 96.32 488.09 99.26 490.48 99.26 491.43 100.99 492.87 106.43 493.26 109.76 493.21 114.32 478.93 115.32 465.26 115.48 445.65 115.37 432.43 115.26 432.77 126.71 433.04 132.04 433.32 136.87 433.49 139.04 433.99 139.48 441.93 139.48 455.93 139.2 465.71 139.04 474.54 138.48 481.93 137.93 491.32 136.82 510.48 134.09 510.45 142.64 509.78 148.62 509.14 153.37 508.34 160.82 508.22 165.8 508.22 170.11 508.14 172.82 500.66 173.38 488.83 174.08 476.17 174.57 464.07 174.99 447.07 175.48 436.47 175.63 419.13 175.63 413.37 175.7 410.93 176.26 405.86 176.55 404.82 176.33 398.61 177.11 397.28 177.11 396.69 174.78 396.17 171.63 395.1 168.79 394.58 166.57 394.73 165.02 393.36 159.99 391.48 155.77 390.48 149.71 390.15 148.97 390.07 145.9 390.81 144.39 390.89 142.72 391.74 141.94 391.66 140.5 393.95 139.5 396.65 139.17 396.32 136.4 395.88 127.78 395.62 125.94 395.62 120.17 395.32 116.8 393.4 116.99 391.77 117.32 391 117.25 390.77 115.44 390.74 110.37 391 108.71 390.55 107.01 390.63 103.05 390.33 99.39 389.74 94.69 389.33 90 388.89 88.33 389.3 83.71 389.04 81.57 388.93 79.65 388.96 78.2 390.96 77.54 393.4 77.35 393.95 77.39 394.4 76.91 394.18 71.11 393.81 65.12 393.66 59.94 393.55 57.87 389.48 58.2 385.56 58.65 382.68 59.16 380.07 59.65",
  },
  {
    type: "polygon",
    data: "3.97 357.82 7.91 356.6 11.55 356.6 12.81 355.81 19.13 355.81 22.25 354.65 24.97 354.16 26.24 354.55 28.67 353.38 34.7 351.92 38.59 351.05 36.55 340.93 34.8 326.62 33.63 313.68 32.76 300.74 31.88 290.14 31.69 282.55 42.58 295.97 49.88 305.12 56.98 314.17 64.86 324.87 72.84 334.89 79.85 342.29 83.35 345.6 85.2 345.31 87.05 352.21 90.16 359.8 95.71 357.57 101.16 356.4 102.52 355.33 109.82 353.48 119.35 352.21 124.51 351.44 128.5 350.46 125.68 337.33 123.54 322.15 122.27 303.86 121.3 273.4 120.71 252.87 120.71 239.25 121.1 223.88 121.2 211.81 122.08 203.64 120.23 203.54 118.09 202.37 115.17 202.08 107.19 202.96 94.83 205.19 91.72 204.61 89.87 204.71 88.31 203.54 88.22 205.78 86.95 206.17 85.78 206.07 85.24 207.26 83.84 207.11 81.54 207.05 80.33 206.99 79.78 208.78 79.42 216.62 79.51 222.92 80.16 235.66 80.33 243 80.57 251 80.57 260.22 80.49 269.28 80.41 278.83 71.84 268.47 63.68 258.35 54.21 245.86 46.45 235.57 40.33 226.51 34.86 219 33.48 216.64 30.78 211.66 30.01 211.61 27.18 213.13 26.16 214.07 25.11 214.51 22.69 215.54 21.44 216.47 18.65 218.42 18.59 218.97 17.78 219.15 15.03 220.77 11.38 223.18 9.32 222.86 6.32 222.47 4.03 222.55 2.96 222.02 0 223.17 .11 227.1 .7 235.37 1.44 247.62 1.73 249.35 2.15 273.67 1.82 283.41 1.49 303.55 1.57 322.84 2.02 336.64 2.02 342.98 2.34 348.78 3 355.12 2.89 356.97 3.97 357.82",
  },
  {
    type: "polygon",
    data: "181.96 412.23 186.77 412.72 189.13 411.58 189.13 409.71 193.54 409.14 196.63 409.79 197.86 409.14 205.11 408.24 214.32 408.24 219.95 408.65 221.17 409.22 224.02 408.24 222.72 399.76 221.58 384.44 220.6 363 220.27 340.09 219.87 309.44 219.46 282.37 219.7 267.46 220.03 260.61 245.22 260.12 263.89 259.71 273.83 260.12 274.32 258.98 273.83 252.62 273.91 247.08 273.99 241.61 273.02 236.15 272.94 233.46 274.4 228.08 274.81 223.27 273.83 222.38 274.81 220.42 274.57 217.89 271.06 216.51 266.58 215.95 260.14 216.59 249.78 217.57 231.85 218.46 214.08 219.28 193.13 219.6 173.32 219.69 157.02 219.85 147.8 220.34 140.06 220.75 136.07 221.07 133.86 221.48 132.8 222.29 132.8 223.84 133.7 224.25 133.62 226.13 133.78 233.14 134.6 234.77 135.25 238.19 136.64 245.93 137.53 249.77 138.35 255.31 138.76 259.71 139.73 261.83 140.06 262.81 141.28 262.81 146.74 261.83 156.44 261.02 171.04 260.28 177.64 260.28 177.8 284.09 177.97 314.9 178.54 345.63 179.03 373.51 179.6 398.62 179.92 406.85 180.9 408.08 181.96 412.23",
  },
  {
    type: "path",
    data: "M295.7,332.79h-3.84l-9.18-3.29-2.9-1.25-2.82-.47-3.61-1.02-3.69-3.22-1.65-.39-1.73-1.96h-1.96l-2.51-1.65-1.41-.47,2.98-8.86,6.35-19.22,3.92-10.43,6.59-16.55,7.92-18.67,9.41-20.16,7.06-15.14,4.39-8.39,3.53-6.75-.86-3.84,2.04-1.1h1.33l3.37-4.16,3.29,1.33,1.73,2.51,1.96.24,4.31-1.25,7.14-3.45,5.8-2.2h1.65l1.73-.39h1.1l2.35,11.92,7.84,32.47,9.41,32.63,10.04,30.43,6.82,21.49,3.22,10.9,2.2,8.71,2.04,8.31,1.8,7.69,2.43,10.12-1.41.47-1.91-.23-3.01,1.28-2.66.79-.84-.3-1.18.84h-1.48l-2.37.89-5.72,1.09-6.61,1.38-2.32-.25-1.09-.69-2.22-.3-1.28.3-1.28.39-.59-.1-1.33-3.6-1.04-5.53-2.22-10.46-1.78-8.39-2.71-9.77-2.57-8.68-3.11-9.18-1.13-2.96-.74-2.22-11.5.44-16.38.64-5.23.2-4.93.25-2.76,7.55-2.12,5.82-1.83,5.48-.94,3.45-.35,2.12-.96,4.79ZM323.64,266.2l6.63-.26.46-.29-1.31-4.34-3.56-10.84-.88,2.09-2.42,5.42-3.89,8.46,4.96-.23Z",
  },
  {
    type: "polygon",
    data: "465.76 354.93 461.64 356.6 455.73 355.77 449.43 354.16 447.45 353.46 444.94 352.88 444.71 352.26 443.17 351.83 441.7 352.1 440.85 351.83 436.76 351.56 435.83 352.3 433.01 352.88 431.51 350.29 430.58 348.05 430.04 345.31 428.84 342.61 428.84 337.94 429.89 327.71 430.93 314.2 432.16 301.19 433.4 287.45 434.33 273.66 434.83 259.61 434.6 246.26 434.4 236.34 433.94 235.83 422.05 235.83 410.89 235.56 398.7 235.8 389.39 235.87 383.68 235.95 377.35 236.84 376.31 236.84 376.23 235.72 376.9 234.18 376.92 232.2 376.58 231.29 376.3 228.32 376.19 225.64 376.04 224.46 375.17 222.21 374.29 220.2 373.31 218.76 373.31 217.15 372.73 216.79 373.15 213.72 373.6 213.33 373.68 210.9 374.18 210.2 374.46 207.12 375.04 206.64 373.76 206.22 373.35 204.21 373.31 200.32 373.86 200.32 377.46 199.56 384.01 199.32 395.33 199.64 405.06 199.74 414.19 200.06 429.45 200.23 451.86 200.51 469.25 200.41 488.4 200.37 499.78 200.16 510.1 199.88 509.05 205.38 508.04 210.45 507.72 222.01 507.9 230.16 508 235.73 508.32 236.78 507.37 237.13 499.77 236.74 485.78 236.37 474.55 236.37 471.4 236.59 471.18 237.39 471.22 244.24 471.06 257.99 470.88 267.71 470.42 276.92 469.79 289.09 468.79 301.43 467.65 312.87 466.52 324.08 465.66 333.48 465.34 340.92 465.39 346.42 465.75 351.82 466.25 354.54 465.76 354.93",
  },
];

function renderShapes(refCallback?: (el: SVGPathElement | SVGPolygonElement | null, index: number) => void) {
  return SHAPES.map((shape, i) =>
    shape.type === "path" ? (
      <path key={i} d={shape.data} ref={refCallback ? (el) => refCallback(el, i) : undefined} />
    ) : (
      <polygon key={i} points={shape.data} ref={refCallback ? (el) => refCallback(el, i) : undefined} />
    )
  );
}

export default function AttentatGooLogo({
  width,
  height,
  className,
  radius = 80,
  growUpRate = 2,
  decayRate = 0.45,
  maxBlur = 3.5,
  baseBias = -2,
  maxBiasGrowth = 2,
  color = "#000",
  padding = 60,

}: AttentatGooLogoProps) {
  const paddedW = VIEWBOX_W + padding * 2;
  const paddedH = VIEWBOX_H + padding * 2;
  if (width != undefined) {const resolvedHeight = height ?? width * (paddedH / paddedW);
}
  const svgRef = useRef<SVGSVGElement>(null);
  const rafId = useRef<number | null>(null);
  const lastTime = useRef<number | null>(null);

  // One growth value per shape — each letterform's own independent swell
  // state, still driven by proximity to the cursor.
  const growth = useRef<number[]>(new Array(SHAPES.length).fill(0));
  const targets = useRef<number[]>(new Array(SHAPES.length).fill(0));

  const centers = useRef<{ x: number; y: number }[]>(new Array(SHAPES.length).fill({ x: 0, y: 0 }));
  const baseShapeRefs = useRef<(SVGGraphicsElement | null)[]>([]);
  // Each shape in the goo layer gets its OWN opacity set every frame —
  // that's what feeds the shared filter's blur unevenly per letter, so
  // only currently-growing shapes actually contribute to (and can blend
  // into) the goo effect.
  const gooShapeRefs = useRef<(SVGGraphicsElement | null)[]>([]);

  // A SINGLE shared filter now, not one per shape — this is what lets
  // blur spread across adjacent letters and actually merge them when
  // both are growing at once, instead of each being isolated in its own
  // filter region.
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const matrixRef = useRef<SVGFEColorMatrixElement>(null);
  const filterId = useRef(`attentat-goo-${Math.random().toString(36).slice(2, 9)}`).current;

  useEffect(() => {
    centers.current = baseShapeRefs.current.map((el) => {
      if (!el) return { x: 0, y: 0 };
      const box = el.getBBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
  }, []);

  useEffect(() => {
    const tick = (now: number) => {
      const dt = lastTime.current ? Math.min((now - lastTime.current) / 1000, 0.05) : 1 / 60;
      lastTime.current = now;

      let maxGrowth = 0;
      growth.current.forEach((g, i) => {
        const target = targets.current[i];
        const rate = target > g ? growUpRate : decayRate;
        const next = g + (target - g) * (1 - Math.exp(-rate * dt));
        growth.current[i] = next;
        if (next > maxGrowth) maxGrowth = next;

        gooShapeRefs.current[i]?.setAttribute("opacity", String(next));
      });

      // The shared filter's strength tracks whichever shape is currently
      // growing the most — shapes with near-zero opacity contribute
      // negligible alpha regardless, so this doesn't make quiet letters
      // visibly blur; it just sets how "melted" the active ones can get.
      const stdDeviation = maxGrowth * maxBlur;
      const bias = baseBias + maxGrowth * maxBiasGrowth;
      blurRef.current?.setAttribute("stdDeviation", String(stdDeviation));
      matrixRef.current?.setAttribute(
        "values",
        `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${18 + maxGrowth * 4} ${bias}`
      );

      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [growUpRate, decayRate, maxBlur, baseBias, maxBiasGrowth]);

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    centers.current.forEach((c, i) => {
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      targets.current[i] = d < radius ? 1 : 0;
    });
  };

  const handleMouseLeave = () => {
    targets.current = targets.current.map(() => 0);
  };

  return (
    <svg
      ref={svgRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      viewBox={`${-padding} ${-padding} ${paddedW} ${paddedH}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur ref={blurRef} in="SourceGraphic" stdDeviation={0} result="blur" />
          <feColorMatrix
            ref={matrixRef}
            in="blur"
            type="matrix"
            values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 ${baseBias}`}
            result="goo"
          />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </defs>

      {/* Base layer — always crisp, also used to measure each shape's
          bounding-box center via getBBox() */}
      <g fill={color}>
        {renderShapes((el, i) => {
          baseShapeRefs.current[i] = el;
        })}
      </g>

      {/* Goo layer — ONE shared filter for the whole group. Each shape's
          own opacity (driven by its growth) controls how much it feeds
          into that shared blur, which is what lets two nearby growing
          letters actually blend into each other. */}
      <g fill={color} filter={`url(#${filterId})`}>
        {SHAPES.map((shape, i) =>
          shape.type === "path" ? (
            <path
              key={i}
              d={shape.data}
              opacity={0}
              ref={(el) => {
                gooShapeRefs.current[i] = el;
              }}
            />
          ) : (
            <polygon
              key={i}
              points={shape.data}
              opacity={0}
              ref={(el) => {
                gooShapeRefs.current[i] = el;
              }}
            />
          )
        )}
      </g>
    </svg>
  );
}

/**
 * Usage:
 *
 * <AttentatGooLogo
 *   width={260}
 *   radius={90}
 *   growUpRate={2.2}
 *   decayRate={0.22}   // lower = even slower return to rest
 *   maxBlur={6}
 *   maxBiasGrowth={6}
 * />
 */
