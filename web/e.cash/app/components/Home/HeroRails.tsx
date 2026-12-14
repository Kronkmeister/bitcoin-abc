// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ElectronPath from "../Atoms/ElectronPath";
import FadeLine from "../Atoms/FadeLine";
import { type Point } from "../Atoms/electronUtils";
import { offsetWithin, useOverlayMeasure } from "../Atoms/useOverlayMeasure";

/**
 * Overlay for the page's first screens. An electron circles the hero box (top
 * edge left to right, right edge down, bottom edge right to left). A separate
 * rail then fades in lower down the left side and leads to the "What we do"
 * title, carrying its own electron that triggers on scroll.
 * Must be rendered inside a relatively positioned wrapper of those sections.
 */
export default function HeroRails() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{
    box: Point[];
    rail: Point[];
    railTop: number;
    railBottom: number;
  } | null>(null);
  const [ready, setReady] = useState(false);
  const measure = useCallback(() => {
    const root = overlayRef.current?.parentElement;
    const boxEl = document.getElementById("hero-box");
    const title = document.getElementById("what-we-do-title");
    if (!root || !boxEl || !title || window.innerWidth < 1024) {
      setGeo(null);
      return;
    }
    const b = offsetWithin(boxEl, root);
    const t = offsetWithin(title, root);
    const cs = getComputedStyle(title);
    const lineHeight =
      parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;

    const left = t.x;
    const right = b.x + boxEl.offsetWidth;
    const top = b.y - 1;
    const bottom = b.y + boxEl.offsetHeight;
    const railX = Math.max(8, left - 40);
    const titleY = t.y + lineHeight / 2;
    const end = left - 12;

    // The rail is a separate line that fades in a little below the box
    const railTop = bottom + 70;
    const box: Point[] = [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
    ];
    const rail: Point[] = [
      [railX, railTop],
      [railX, titleY],
      [end, titleY],
    ];
    setGeo({ box, rail, railTop, railBottom: railTop + 140 });
  }, []);

  useOverlayMeasure(overlayRef, measure);

  // Give the page time to load and settle before the hero box run
  useEffect(() => {
    const timer = setTimeout(() => {
      measure();
      setReady(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [measure]);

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
              points={geo.rail}
              gradient={[0, geo.railTop, 0, geo.railBottom]}
              stops={[
                [0, 0],
                [1, 0.15],
              ]}
            />
          </svg>
          <ElectronPath points={geo.box} duration={0.9} ready={ready} />
          {/* Triggers on its own once the title section is scrolled to */}
          <ElectronPath
            points={geo.rail}
            trigger={geo.rail[1]}
            margin="-40%"
            duration={0.45}
          />
        </>
      )}
    </div>
  );
}
