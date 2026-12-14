// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import Electron from "./Electron";

// A thin horizontal rail between page sections with an electron running left
// to right, hinting at content that continues to the right. Takes no space;
// `offset` is the distance in px from its position in the page flow (negative
// = up).
export default function HorizontalDivider({
  offset = 0,
  margin,
}: {
  offset?: number;
  margin?: string;
}) {
  return (
    <div
      aria-hidden
      className="relative z-10 m-auto hidden h-0 w-full max-w-[1400px] px-4 lg:block"
    >
      <div
        className="absolute right-4 left-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        style={{ top: offset }}
      >
        <Electron
          axis="x"
          duration={0.5}
          style={{ top: -1, marginLeft: -1.5 }}
          margin={margin}
        />
      </div>
    </div>
  );
}
