// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import Electron from "./Electron";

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
}: {
  offset?: number;
  length?: number;
  // Horizontal position (any CSS length) within the 1200px content container
  left?: string;
  // Scroll trigger margin, see Electron
  margin?: string;
}) {
  return (
    <div
      aria-hidden
      className="relative z-10 m-auto hidden h-0 w-full max-w-[1200px] lg:block"
    >
      <div
        className="absolute w-px bg-gradient-to-b from-transparent via-white/15 to-transparent"
        style={{ left, top: offset - length / 2, height: length }}
      >
        <Electron style={{ left: -1 }} duration={0.25} margin={margin} />
      </div>
    </div>
  );
}
