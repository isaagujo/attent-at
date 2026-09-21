"use client";

import React, { useEffect } from "react";
import {
  motion,
  useTime,
  useTransform,
  useMotionValue,
  useSpring,
  type MotionValue,
} from "framer-motion";
// If your project uses the newer package name instead of "framer-motion",
// swap the import above for the same names from "motion/react".

interface DriftTextProps {
  text: string;
  /**
   * Target max drift distance in px (and roughly degrees/6 for rotation).
   * Plain number — used directly when you're controlling hover yourself
   * from outside. Ignored if hoverIntensity is set (see below).
   */
  intensity?: number;
  /**
   * If set, the component manages its own hover state internally —
   * no need to track isHovering in the parent. Drift sits at
   * restIntensity, and eases to hoverIntensity while the mouse is over
   * the text (or it's keyboard-focused, for accessibility parity).
   */
  hoverIntensity?: number;
  /** Intensity when not hovered, only used alongside hoverIntensity. Default 0. */
  restIntensity?: number;
  /** Multiplier on the underlying sine frequencies — higher = faster drift. Default 1. */
  speed?: number;
  /** Optional spring tuning for the intensity transition. */
  smoothing?: { stiffness?: number; damping?: number };
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Each letter's x, y, and rotation are each driven by TWO summed sine waves
 * at different, non-integer-ratio frequencies, with a phase offset unique
 * to that letter's index. Because the frequencies don't share a short
 * common period, the combined motion never visibly repeats and no two
 * letters stay in sync — that's what makes it read as "drifting" rather
 * than "waving."
 */
function DriftLetter({
  char,
  index,
  time,
  intensity,
  speed,
}: {
  char: string;
  index: number;
  time: MotionValue<number>;
  intensity: MotionValue<number>; // always a MotionValue now — smoothing lives one level up
  speed: number;
}) {
  // Per-letter phase offsets so motion is never synchronized across letters.
  const phaseX = index * 1.7;
  const phaseY = index * 2.3;
  const phaseR = index * 0.9;

  // useTransform can take an array of MotionValues and combine them —
  // this is how we mix the shared clock with the (possibly springing) intensity.
  const x = useTransform([time, intensity], ([t, amt]: number[]) => {
    const s = (t / 1000) * speed;
    return (
      amt *
      (0.6 * Math.sin(s * 0.9 + phaseX) + 0.4 * Math.sin(s * 1.7 + phaseX * 1.3))
    );
  });

  const y = useTransform([time, intensity], ([t, amt]: number[]) => {
    const s = (t / 1000) * speed;
    return (
      amt *
      (0.6 * Math.sin(s * 1.1 + phaseY) + 0.4 * Math.sin(s * 2.1 + phaseY * 1.3))
    );
  });

  const rotate = useTransform([time, intensity], ([t, amt]: number[]) => {
    const s = (t / 1000) * speed;
    return (
      (amt / 6) *
      (0.6 * Math.sin(s * 0.7 + phaseR) + 0.4 * Math.sin(s * 1.5 + phaseR * 1.3))
    );
  });

  return (
    <motion.span
      style={{ display: "inline-block", x, y, rotate, willChange: "transform" }}
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  );
}

export function DriftText({
  text,
  intensity = 4,
  hoverIntensity,
  restIntensity = 0,
  speed = 1,
  smoothing,
  className,
  style,
}: DriftTextProps) {
  const time = useTime();

  // Self-contained hover mode: only tracked when hoverIntensity is set,
  // so this stays a no-op (and no re-renders) for controlled usage.
  const [isHovering, setIsHovering] = React.useState(false);
  const hoverModeEnabled = hoverIntensity !== undefined;
  const resolvedIntensity = hoverModeEnabled
    ? isHovering
      ? hoverIntensity
      : restIntensity
    : intensity;

  // Public API stays a plain number; internally we keep a motion value as
  // the spring's target and let the spring itself feed the letters.
  const targetIntensity = useMotionValue(resolvedIntensity);
  const smoothedIntensity = useSpring(targetIntensity, {
    stiffness: smoothing?.stiffness ?? 120,
    damping: smoothing?.damping ?? 14,
  });

  useEffect(() => {
    targetIntensity.set(resolvedIntensity);
  }, [resolvedIntensity, targetIntensity]);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion) {
    return (
      <span className={className} style={style}>
        {text}
      </span>
    );
  }

  return (
    <span
      className={className}
      style={{ display: "inline-flex", ...style }}
      {...(hoverModeEnabled
        ? {
            onMouseEnter: () => setIsHovering(true),
            onMouseLeave: () => setIsHovering(false),
            onFocus: () => setIsHovering(true),
            onBlur: () => setIsHovering(false),
            tabIndex: 0,
          }
        : {})}
    >
      {text.split("").map((char, i) => (
        <DriftLetter
          key={i}
          char={char}
          index={i}
          time={time}
          intensity={smoothedIntensity}
          speed={speed}
        />
      ))}
    </span>
  );
}

export default DriftText;

/**
 * Usage — two modes:
 *
 * 1. Self-contained hover (component tracks isHovering itself):
 *
 * <DriftText
 *   text="shadcn/ui"
 *   restIntensity={1}
 *   hoverIntensity={0}
 *   speed={1}
 *   style={{ fontSize: "4rem", fontWeight: 900 }}
 * />
 *
 * 2. Controlled from outside (you own isHovering, e.g. driven by a
 *    sibling element or some other state):
 *
 * <DriftText text="shadcn/ui" intensity={isHovering ? 8 : 0} speed={1} />
 */
