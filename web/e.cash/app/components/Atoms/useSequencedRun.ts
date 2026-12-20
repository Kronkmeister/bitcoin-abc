// Copyright (c) 2026 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, useState } from "react";

// Triggers arriving within this window (e.g. both rails of a fork) start together
const SAME_GROUP_MS = 100;

let freeAt = 0;
let groupAt = -Infinity;
let groupStart = 0;

// Reserves the next free slot for a run of `ms` and returns how many seconds
// from now it should start
function claim(ms: number) {
  const now = performance.now();
  if (now - groupAt > SAME_GROUP_MS) {
    groupAt = now;
    groupStart = Math.max(now, freeAt);
  }
  freeAt = Math.max(freeAt, groupStart + ms);
  return Math.max(0, groupStart - now) / 1000;
}

/**
 * Electron runs are shown one after another: a run that is triggered while
 * another is still playing waits for it. Returns null while the run is not
 * wanted (e.g. not scrolled into view), otherwise the seconds to wait before
 * starting. `duration` (seconds) is how long the run keeps later runs waiting.
 */
export function useSequencedRun(wanted: boolean, duration: number) {
  const [wait, setWait] = useState<number | null>(null);
  useEffect(() => {
    setWait(wanted ? claim(duration * 1000) : null);
  }, [wanted, duration]);
  return wait;
}
