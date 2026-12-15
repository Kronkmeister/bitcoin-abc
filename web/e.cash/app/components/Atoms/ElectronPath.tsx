// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useSequencedRun } from "./useSequencedRun";
import {
  BLUE,
  FLASH_KEYFRAMES,
  polyline,
  scrollMargin,
  subtle,
  type Point,
} from "./electronUtils";

/**
 * An electron that follows a multi-segment path (points in px, relative to
 * the parent) in one continuous run: fades in, flashes bright blue mid-way,
 * then fades out at the end. Plays each time the path start scrolls into view.
 */
export default function ElectronPath({
  points,
  duration = 1,
  ready = true,
  trigger,
  margin = "-60%",
  delay = 0,
  mode = "full",
  burst,
}: {
  points: Point[];
  duration?: number;
  ready?: boolean;
  // Point whose scroll position triggers the run (defaults to the start)
  trigger?: Point;
  // Bottom viewport margin of the scroll trigger; more negative = later
  margin?: string;
  delay?: number;
  // "in" and "out" are the halves of a merge: "in" vanishes into the clash at
  // the path end, "out" appears from it. "full" is a standalone run.
  mode?: "full" | "in" | "out";
  // Draws a brief bright flash at the path end when an "in" electron arrives
  burst?: boolean;
}) {
  const markerRef = useRef<HTMLDivElement>(null);
  const scrolledIn = useInView(markerRef, { margin: scrollMargin(margin) });
  const reduceMotion = useReducedMotion();
  const path = `path("${polyline(points)}")`;
  const [triggerX, triggerY] = trigger ?? points[0];
  const end = points[points.length - 1];
  const merging = mode !== "full";
  const active = useSequencedRun(
    scrolledIn && ready && !reduceMotion,
    delay + duration,
    markerRef,
  );
  const run = merging
    ? {
        opacity: [0, 1, 1, 0],
        times: [0, 0.08, 0.96, 1],
        ease: (mode === "in" ? "easeIn" : "easeOut") as "easeIn" | "easeOut",
      }
    : {
        opacity: [0, 1, 1, 1, 0],
        times: [0, 0.05, 0.5, 0.95, 1],
        ease: "easeInOut" as const,
      };

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        ref={markerRef}
        className="absolute h-px w-px"
        style={{
          left: triggerX,
          top: triggerY,
        }}
      />
      {active && (
        <motion.div
          className="absolute top-0 left-0 h-[3px] w-[3px] rounded-full"
          style={{
            offsetPath: path,
            offsetRotate: "0deg",
            ...(merging ? { backgroundColor: BLUE, boxShadow: subtle } : {}),
          }}
          initial={{
            offsetDistance: "0%",
            opacity: 0,
            backgroundColor: BLUE,
          }}
          animate={{
            offsetDistance: "100%",
            opacity: run.opacity,
            ...(merging ? {} : FLASH_KEYFRAMES),
          }}
          transition={{
            duration,
            delay,
            ease: "linear",
            times: run.times,
            offsetDistance: { duration, delay, ease: run.ease },
          }}
        />
      )}
      {burst && active && (
        <motion.div
          className="absolute h-[14px] w-[14px] rounded-full"
          style={{
            left: end[0] - 7,
            top: end[1] - 7,
            background:
              "radial-gradient(circle, rgba(140,196,255,0.95) 0%, rgba(59,130,246,0.45) 45%, rgba(59,130,246,0) 70%)",
          }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1.5, 2.2] }}
          transition={{
            duration: 0.3,
            delay: delay + duration * 0.97,
            ease: "easeOut",
            times: [0, 0.3, 1],
          }}
        />
      )}
    </div>
  );
}
