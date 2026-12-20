// Copyright (c) 2026 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useSequencedRun } from "./useSequencedRun";

const BLUE = "#3b82f6";
const FLASH_BLUE = "#8cc4ff";
const subtle = "0 0 6px 1px rgba(59,130,246,0.6)";
const flash = "0 0 14px 5px rgba(110,175,255,0.95)";

// Colour, glow and size over the five `times` of a run: flashing mid-run, or
// (flare) bright at the start and settling into the subtle glow
const FLASH_KEYFRAMES = {
  backgroundColor: [BLUE, BLUE, FLASH_BLUE, BLUE, BLUE],
  boxShadow: [subtle, subtle, flash, subtle, subtle],
  scale: [1, 1, 1.8, 1, 1],
};
const FLARE_KEYFRAMES = {
  backgroundColor: [FLASH_BLUE, FLASH_BLUE, BLUE, BLUE, BLUE],
  boxShadow: [flash, flash, subtle, subtle, subtle],
  scale: [1.8, 1.8, 1, 1, 1],
};

type ElectronProps = {
  // Direction of travel
  axis?: "x" | "y";
  // CSS offset-path (e.g. "inset(0)" for the parent's outline) to follow
  // instead of a straight line; from/to are then percentages of its length
  path?: string;
  // Start and end of the run, as percentages of the parent's size
  from?: number;
  to?: number;
  // Position on the other axis, e.g. { left: "50%" } for a vertical run
  style?: CSSProperties;
  duration?: number;
  // Seconds to wait after the run starts before the electron moves
  delay?: number;
  // When set, replaces the scroll trigger. Changing the key restarts the run.
  play?: boolean;
  // Holds the scroll trigger until true (e.g. until a fade-in has finished)
  ready?: boolean;
  // Bottom viewport margin of the scroll trigger; more negative = later
  margin?: string;
  // Starts bright and settles into the subtle glow instead of flashing mid-run
  flare?: boolean;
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
  path,
  from = 0,
  to = 100,
  style,
  duration = 0.28,
  delay = 0,
  play,
  ready = true,
  margin = "-60%",
  flare,
  onComplete,
  onActiveChange,
}: ElectronProps) {
  const markerRef = useRef<HTMLDivElement>(null);
  // The marker sits at the start of the line, so the run begins once the
  // line's start is comfortably on screen rather than when its parent first
  // peeks in.
  const scrolledIn = useInView(markerRef, {
    margin: `0px 0px ${margin} 0px` as `${number}px`,
  });
  const reduceMotion = useReducedMotion();
  const wanted = (play ?? (scrolledIn && ready)) && !reduceMotion;
  // Chained runs (driven by `play`) start right away so that an electron
  // rounds a corner without pausing; only scroll-triggered runs are sequenced
  const wait = useSequencedRun(wanted && play === undefined, delay + duration);
  const inView = play === undefined ? wait !== null : wanted;
  const startAfter = delay + (wait ?? 0);
  useEffect(() => {
    onActiveChange?.(inView);
  }, [inView, onActiveChange]);
  // A started run always plays to its end, even if it scrolls out of view
  // meanwhile; it is only hidden (reset) once finished and out of view
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (inView) setPlaying(true);
  }, [inView]);
  const prop = path ? "offsetDistance" : axis === "y" ? "top" : "left";

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        ref={markerRef}
        className="absolute h-px w-px"
        style={{ ...style, [prop]: `${from}%` }}
      />
      {(inView || playing) && (
        <motion.div
          className="absolute h-[3px] w-[3px] rounded-full"
          style={
            path ? { ...style, offsetPath: path, offsetRotate: "0deg" } : style
          }
          initial={{
            [prop]: `${from}%`,
            opacity: 0,
            backgroundColor: flare ? FLASH_BLUE : BLUE,
          }}
          animate={{
            [prop]: `${to}%`,
            opacity: [0, 1, 1, 1, 0],
            ...(flare ? FLARE_KEYFRAMES : FLASH_KEYFRAMES),
          }}
          onAnimationComplete={() => {
            setPlaying(false);
            onComplete?.();
          }}
          transition={{
            duration,
            delay: startAfter,
            ease: "linear",
            times: [0, 0.15, 0.5, 0.85, 1],
            [prop]: { duration, delay: startAfter, ease: "easeInOut" },
          }}
        />
      )}
    </div>
  );
}
