// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import { useId } from "react";
import { polyline, type Point } from "./electronUtils";

// An SVG line whose opacity follows a gradient between two points, so it can
// fade in or out along its length. `stops` are [offset 0-1, opacity] pairs.
// Must be rendered inside an <svg>.
export default function FadeLine({
  points,
  gradient: [x1, y1, x2, y2],
  stops,
}: {
  points: Point[];
  gradient: [number, number, number, number];
  stops: [number, number][];
}) {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
        >
          {stops.map(([offset, opacity]) => (
            <stop
              key={offset}
              offset={offset}
              stopColor="white"
              stopOpacity={opacity}
            />
          ))}
        </linearGradient>
      </defs>
      <path d={polyline(points)} fill="none" stroke={`url(#${id})`} />
    </>
  );
}
