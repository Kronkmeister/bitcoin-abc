// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

export type Point = [number, number];

export const BLUE = "#3b82f6";
export const FLASH_BLUE = "#8cc4ff";
export const subtle = "0 0 6px 1px rgba(59,130,246,0.6)";
export const flash = "0 0 14px 5px rgba(110,175,255,0.95)";

// Keyframes for the mid-run flash, to be used with five evenly shaped `times`
export const FLASH_KEYFRAMES = {
  backgroundColor: [BLUE, BLUE, FLASH_BLUE, BLUE, BLUE],
  boxShadow: [subtle, subtle, flash, subtle, subtle],
  scale: [1, 1, 1.8, 1, 1],
};

// Scroll trigger margin: the bottom viewport inset, e.g. "-60%" fires once the
// trigger point is in the top 40% of the screen (more negative = later)
export const scrollMargin = (bottom: string) =>
  `0px 0px ${bottom} 0px` as `${number}px`;

// SVG path data for a polyline
export const polyline = (points: Point[]) =>
  points.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
