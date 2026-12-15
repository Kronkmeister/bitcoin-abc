// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useSequencedRun } from "./useSequencedRun";
import { BLUE, FLASH_KEYFRAMES, scrollMargin } from "./electronUtils";

type ElectronProps = {
  // Direction of travel
  axis?: "x" | "y";
  // Start and end of the run, as percentages of the parent's size
  from?: number;
  to?: number;
  // Position on the other axis, e.g. { left: "50%" } for a vertical run
  style?: CSSProperties;
  duration?: number;
  // When set, replaces the scroll trigger. Changing the key restarts the run.
  play?: boolean;
  // Holds the scroll trigger until true (e.g. until a fade-in has finished)
  ready?: boolean;
  // Bottom viewport margin of the scroll trigger; more negative = later
  margin?: string;
  onComplete?: () => void;
  // Reports whether the run is currently active (started, not yet reset)
  onActiveChange?: (active: boolean) => void;
};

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
  duration = 0.28,
  play,
  ready = true,
  margin = "-60%",
  onComplete,
  onActiveChange,
}: ElectronProps) {
  const markerRef = useRef<HTMLDivElement>(null);
  // The marker sits at the start of the line, so the run begins once the
  // line's start is comfortably on screen rather than when its parent first
  // peeks in.
  const scrolledIn = useInView(markerRef, { margin: scrollMargin(margin) });
  const reduceMotion = useReducedMotion();
  const wanted = (play ?? (scrolledIn && ready)) && !reduceMotion;
  const inView = useSequencedRun(wanted, duration, markerRef);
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
      {inView && (
        <motion.div
          className="absolute h-[3px] w-[3px] rounded-full"
          style={style}
          initial={{
            [prop]: `${from}%`,
            opacity: 0,
            backgroundColor: BLUE,
          }}
          animate={{
            [prop]: `${to}%`,
            opacity: [0, 1, 1, 1, 0],
            ...FLASH_KEYFRAMES,
          }}
          onAnimationComplete={onComplete}
          transition={{
            duration,
            ease: "linear",
            times: [0, 0.15, 0.5, 0.85, 1],
            [prop]: { duration, ease: "easeInOut" },
          }}
        />
      )}
    </div>
  );
}
