// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useState } from "react";

// Electron runs are shown one group at a time: a run that is triggered while
// another is still playing waits for it to finish. Runs triggered together
// (e.g. both rails of a fork, or several triggers in view on a zoomed-out
// screen) start together.
type Request = { start: () => void; holdMs: number };

const pending = new Set<Request>();
let busyUntil = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
  timer = undefined;
  const wait = busyUntil - performance.now();
  if (wait > 0) {
    timer = setTimeout(flush, wait);
    return;
  }
  let holdMs = 0;
  pending.forEach((r) => {
    r.start();
    holdMs = Math.max(holdMs, r.holdMs);
  });
  if (pending.size) busyUntil = performance.now() + holdMs;
  pending.clear();
}

function request(start: () => void, holdMs: number) {
  const r = { start, holdMs };
  pending.add(r);
  timer ??= setTimeout(flush, 0);
  return () => {
    pending.delete(r);
  };
}

/**
 * Returns true once a run that is wanted (e.g. scrolled into view) may start,
 * and stays true until it is no longer wanted. `duration` (seconds) is how
 * long the run keeps later runs waiting.
 */
export function useSequencedRun(wanted: boolean, duration: number) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!wanted) {
      setGo(false);
      return;
    }
    return request(() => setGo(true), duration * 1000);
  }, [wanted, duration]);
  return go;
}
