// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useCallback, useRef, useState } from "react";
import ElectronPath from "../Atoms/ElectronPath";
import FadeLine from "../Atoms/FadeLine";
import { type Point } from "../Atoms/electronUtils";
import { useOverlayMeasure } from "../Atoms/useOverlayMeasure";

const IN_DURATION = 0.45;
const OUT_DURATION = 0.2;
// Trigger margin shared by the three electrons
const MARGIN = "-35%";
// Side lines are fully faded out 80% of the way to each rail; the electrons
// set off from where they become faintly visible
const SIDE_STOPS: [number, number][] = [
  [0, 0.15],
  [0.8, 0],
];
const SIDE_START = 0.7;
const MAX_JOIN_GAP = 40;

/**
 * Reverse fork below the "For developers" frame: two lines fade in from the
 * sides and join in the middle, then a single line leads down
 * to the "Shape the future" box, fading out before it. Two electrons race to
 * the join, clash in a small flash and continue as one.
 * Must be rendered inside a relatively positioned wrapper that contains the
 * rails (#dev-rail-left / #dev-rail-right) and the box (#shape-box).
 */
export default function MergeFork() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{
    xl: number;
    xr: number;
    cx: number;
    joinY: number;
    boxTop: number;
    left: Point[];
    right: Point[];
    down: Point[];
  } | null>(null);

  const measure = useCallback(() => {
    const overlay = overlayRef.current;
    const l = document.getElementById("dev-rail-left");
    const r = document.getElementById("dev-rail-right");
    const box = document.getElementById("shape-box");
    if (!overlay || !l || !r || !box || window.innerWidth < 1024) {
      setGeo(null);
      return;
    }
    const o = overlay.getBoundingClientRect();
    const lr = l.getBoundingClientRect();
    const rr = r.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const xl = lr.left - o.left + 0.5;
    const xr = rr.right - o.left - 0.5;
    const cx = (xl + xr) / 2;
    const railBottom = lr.bottom - o.top;
    const boxTop = br.top - o.top;
    const joinY =
      railBottom + Math.min(MAX_JOIN_GAP, (boxTop - railBottom) / 2);
    const sl = cx - (cx - xl) * SIDE_START;
    const sr = cx + (xr - cx) * SIDE_START;
    setGeo({
      xl,
      xr,
      cx,
      joinY,
      boxTop,
      left: [
        [sl, joinY],
        [cx, joinY],
      ],
      right: [
        [sr, joinY],
        [cx, joinY],
      ],
      down: [
        [cx, joinY],
        [cx, boxTop],
      ],
    });
  }, []);

  useOverlayMeasure(overlayRef, measure);

  return (
    <div
      ref={overlayRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
    >
      {geo && (
        <>
          <svg className="absolute inset-0 h-full w-full overflow-visible">
            <FadeLine
              points={[
                [geo.cx, geo.joinY],
                [geo.xl, geo.joinY],
              ]}
              gradient={[geo.cx, 0, geo.xl, 0]}
              stops={SIDE_STOPS}
            />
            <FadeLine
              points={[
                [geo.cx, geo.joinY],
                [geo.xr, geo.joinY],
              ]}
              gradient={[geo.cx, 0, geo.xr, 0]}
              stops={SIDE_STOPS}
            />
            <FadeLine
              points={geo.down}
              gradient={[0, geo.joinY, 0, geo.boxTop]}
              stops={[
                [0, 0.15],
                [0.4, 0.15],
                [1, 0],
              ]}
            />
          </svg>
          <ElectronPath
            points={geo.left}
            mode="in"
            margin={MARGIN}
            duration={IN_DURATION}
            burst
          />
          <ElectronPath
            points={geo.right}
            mode="in"
            margin={MARGIN}
            duration={IN_DURATION}
          />
          <ElectronPath
            points={geo.down}
            trigger={geo.left[0]}
            mode="out"
            margin={MARGIN}
            delay={IN_DURATION}
            duration={OUT_DURATION}
          />
        </>
      )}
    </div>
  );
}
