// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useState, type RefObject } from "react";

// Electron runs are shown one group at a time, top of the page first: a run
// that is triggered while another is playing waits for it to finish, and of
// several waiting runs the highest on the page goes next. Runs at (almost) the
// same height, e.g. both rails of a fork, start together.
type Request = { start: () => void; holdMs: number; top: number };

// Triggers arriving within this window are ordered together, so a zoomed-out
// screen that triggers several at once still starts the topmost first
const SETTLE_MS = 150;
// Runs whose anchors are this close (px) count as the same group
const SAME_ROW_PX = 40;

const pending = new Set<Request>();
let busyUntil = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
  timer = undefined;
  if (!pending.size) return;
  const wait = busyUntil - performance.now();
  if (wait > 0) {
    timer = setTimeout(flush, wait);
    return;
  }
  const first = Math.min(...Array.from(pending, (r) => r.top));
  let holdMs = 0;
  pending.forEach((r) => {
    if (r.top > first + SAME_ROW_PX) return;
    r.start();
    holdMs = Math.max(holdMs, r.holdMs);
    pending.delete(r);
  });
  busyUntil = performance.now() + holdMs;
  if (pending.size) timer = setTimeout(flush, holdMs);
}

function request(r: Request) {
  pending.add(r);
  timer ??= setTimeout(flush, SETTLE_MS);
  return () => {
    pending.delete(r);
  };
}

/**
 * Returns true once a run that is wanted (e.g. scrolled into view) may start,
 * and stays true until it is no longer wanted. `anchor` is the element that
 * marks the run's position on the page; `duration` (seconds) is how long the
 * run keeps later runs waiting.
 */
export function useSequencedRun(
  wanted: boolean,
  duration: number,
  anchor: RefObject<HTMLElement | null>,
) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!wanted) {
      setGo(false);
      return;
    }
    const top =
      (anchor.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
    return request({ start: () => setGo(true), holdMs: duration * 1000, top });
  }, [wanted, duration, anchor]);
  return go;
}
