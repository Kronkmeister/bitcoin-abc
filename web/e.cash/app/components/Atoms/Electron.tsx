// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useRef, type CSSProperties } from "react";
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
};

const subtle = "0 0 6px 1px rgba(59,130,246,0.6)";
const flash = "0 0 14px 5px rgba(220,240,255,0.95)";

/**
 * A tiny electron that runs once along a line inside its (relatively
 * positioned) parent when the parent scrolls into view. It glows subtle blue,
 * flashes bright blue-white mid-run, then settles back to subtle blue.
 */
export default function Electron({
  axis = "y",
  from = 0,
  to = 100,
  style,
  delay = 0.4,
  duration = 0.9,
}: ElectronProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Fires once the parent is well within the viewport
  const inView = useInView(ref, { once: true, margin: "0px 0px -35% 0px" });
  const reduceMotion = useReducedMotion();
  const prop = axis === "y" ? "top" : "left";

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0"
    >
      {inView && !reduceMotion && (
        <motion.div
          className="absolute h-[3px] w-[3px] rounded-full"
          style={style}
          initial={{ [prop]: `${from}%`, opacity: 0, backgroundColor: "#3b82f6" }}
          animate={{
            [prop]: `${to}%`,
            opacity: [0, 1, 1, 1, 0.5],
            backgroundColor: [
              "#3b82f6",
              "#3b82f6",
              "#eaf6ff",
              "#3b82f6",
              "#3b82f6",
            ],
            boxShadow: [subtle, subtle, flash, subtle, subtle],
            scale: [1, 1, 1.8, 1, 1],
          }}
          transition={{
            duration,
            delay,
            ease: "easeIn",
            times: [0, 0.1, 0.5, 0.8, 1],
            [prop]: { duration, delay, ease: "easeIn" },
          }}
        />
      )}
    </div>
  );
}
