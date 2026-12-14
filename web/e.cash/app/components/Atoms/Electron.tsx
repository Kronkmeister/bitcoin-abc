// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

type ElectronProps = {
  // Direction of travel
  axis?: "x" | "y";
  // Start and end of the run, as percentages of the parent's size
  from?: number;
  to?: number;
  // Position on the other axis, e.g. { left: "50%" } for a vertical run
  style?: CSSProperties;
  delay?: number;
  duration?: number;
  // When set, replaces the scroll trigger. Changing the key restarts the run.
  play?: boolean;
  onComplete?: () => void;
  // Reports whether the run is currently active (in view / playing)
  onActiveChange?: (active: boolean) => void;
};

const subtle = "0 0 6px 1px rgba(59,130,246,0.6)";
const flash = "0 0 14px 5px rgba(110,175,255,0.95)";

/**
 * A tiny electron that runs along a line inside its (relatively positioned)
 * parent. It plays each time the start of the line scrolls into the viewport
 * and resets when it scrolls out. It glows subtle blue, flashes bright
 * blue-white mid-run, then fades out. Speed eases in and out.
 */
export default function Electron({
  axis = "y",
  from = 0,
  to = 100,
  style,
  delay = 0,
  duration = 0.55,
  play,
  onComplete,
  onActiveChange,
}: ElectronProps) {
  const markerRef = useRef<HTMLDivElement>(null);
  // The marker sits at the start of the line, so the run begins once the
  // line's start is comfortably on screen rather than when its parent first
  // peeks in.
  const scrolledIn = useInView(markerRef, { margin: "0px 0px -40% 0px" });
  const inView = play ?? scrolledIn;
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    onActiveChange?.(inView);
  }, [inView, onActiveChange]);
  const prop = axis === "y" ? "top" : "left";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        ref={markerRef}
        className="absolute h-px w-px"
        style={{ ...style, [prop]: `${from}%` }}
      />
      {inView && !reduceMotion && (
        <motion.div
          className="absolute h-[3px] w-[3px] rounded-full"
          style={style}
          initial={{
            [prop]: `${from}%`,
            opacity: 0,
            backgroundColor: "#3b82f6",
          }}
          animate={{
            [prop]: `${to}%`,
            opacity: [0, 1, 1, 1, 0],
            backgroundColor: [
              "#3b82f6",
              "#3b82f6",
              "#8cc4ff",
              "#3b82f6",
              "#3b82f6",
            ],
            boxShadow: [subtle, subtle, flash, subtle, subtle],
            scale: [1, 1, 1.8, 1, 1],
          }}
          onAnimationComplete={onComplete}
          transition={{
            duration,
            delay,
            ease: "linear",
            times: [0, 0.15, 0.5, 0.85, 1],
            [prop]: { duration, delay, ease: "easeInOut" },
          }}
        />
      )}
    </div>
  );
}
