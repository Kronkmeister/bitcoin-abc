// Copyright (c) 2026 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useRef, useState } from "react";
import Electron from "./Electron";

// Reverse fork: two electrons race along faint rails to the join and continue
// as one, flaring bright. `top` (px) is where the horizontal rails sit,
// relative to the positioned parent. Lines and electrons are centred on the
// 1px rails.
export function MergeFork({
  top,
  margin = "-15%",
}: {
  top: number;
  margin?: string;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-[-16px] hidden lg:block"
      style={{ top }}
    >
      {/* Mirrored rails: the left one runs rightwards, the right one leftwards */}
      {[
        { side: "left-0 bg-gradient-to-l", from: 30, to: 100 },
        { side: "right-0 bg-gradient-to-r", from: 70, to: 0 },
      ].map(({ side, from, to }) => (
        <div
          key={side}
          className={`absolute h-px w-1/2 from-white/15 to-transparent to-80% ${side}`}
        >
          <Electron
            axis="x"
            from={from}
            to={to}
            duration={0.45}
            margin={margin}
            style={{ top: -1, marginLeft: -1 }}
          />
        </div>
      ))}
      <div className="absolute top-px left-1/2 h-[39px] w-px bg-gradient-to-b from-white/15 via-white/15 via-40% to-transparent">
        <Electron
          from={0}
          to={100}
          duration={0.2}
          delay={0.45}
          flare
          margin={margin}
          style={{ left: -1, marginTop: -1 }}
        />
      </div>
    </div>
  );
}

// Faint rail fading in from above and turning into the title. Its state lives
// here so that updating it doesn't re-render (and remount) the cards.
export function CornerRail() {
  // The electron turns the corner once the vertical run has finished
  const [railOn, setRailOn] = useState(false);
  const active = useRef(false);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-[-140px] -left-10 hidden h-[270px] w-px bg-gradient-to-b from-transparent to-white/15 lg:block"
    >
      <div className="absolute -bottom-px left-0 h-px w-7 bg-white/15">
        <Electron
          play={railOn}
          axis="x"
          duration={0.15}
          style={{ top: -1, marginLeft: -1.5 }}
        />
      </div>
      <Electron
        duration={0.45}
        margin="-40%"
        style={{ left: -1 }}
        // A run that scrolled away still completes, so ignore it then
        onComplete={() => active.current && setRailOn(true)}
        onActiveChange={(isActive) => {
          active.current = isActive;
          if (!isActive) setRailOn(false);
        }}
      />
    </div>
  );
}

// A thin vertical rail between page sections with an electron running down it.
// It takes no space, so the original section spacing is untouched. `offset` is
// the distance in px from the divider's position in the page flow to the
// centre of the rail (negative = up, into the previous section's spacing), and
// `length` is the rail height. Both are tuned per gap so the rail sits
// centred in the empty space between the two sections.
export default function SectionDivider({
  offset = 0,
  length = 60,
  left = "50%",
  margin,
  fork,
}: {
  offset?: number;
  length?: number;
  // Horizontal position (any CSS length) within the 1200px content container
  left?: string;
  // Scroll trigger margin, see Electron
  margin?: string;
  // Draw a MergeFork whose horizontal rails sit at `offset` instead of a rail
  fork?: boolean;
}) {
  return (
    <div
      aria-hidden
      className="relative z-10 m-auto hidden h-0 w-full max-w-[1200px] lg:block"
    >
      {fork ? (
        <MergeFork top={offset} margin={margin} />
      ) : (
        <div
          className="absolute w-px bg-gradient-to-b from-transparent via-white/15 to-transparent"
          style={{ left, top: offset - length / 2, height: length }}
        >
          <Electron style={{ left: -1 }} duration={0.25} margin={margin} />
        </div>
      )}
    </div>
  );
}
