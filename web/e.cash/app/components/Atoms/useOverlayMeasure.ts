// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useEffect, type RefObject } from "react";

// Position of el relative to root, ignoring transforms (so it is stable while
// elements are still animating in)
export const offsetWithin = (el: HTMLElement, root: HTMLElement) => {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
};

// Runs `measure` on mount and whenever the overlay's parent or the window is
// resized, so overlays stay aligned with the sections they decorate
export function useOverlayMeasure(
  overlayRef: RefObject<HTMLElement | null>,
  measure: () => void,
) {
  useEffect(() => {
    const root = overlayRef.current?.parentElement;
    measure();
    const observer = new ResizeObserver(measure);
    if (root) observer.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [overlayRef, measure]);
}
