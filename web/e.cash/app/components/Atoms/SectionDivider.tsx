// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import Electron from "./Electron";

// A thin vertical rail between page sections with an electron running down it
export default function SectionDivider() {
  // Zero-height wrapper: the line overlaps the neighbouring sections so the
  // page layout and spacing stay unchanged
  return (
    <div aria-hidden className="relative z-10 h-0 w-full">
      <div className="absolute -top-10 left-1/2 h-20 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent lg:-top-14 lg:h-28">
        <Electron style={{ left: -1 }} />
      </div>
    </div>
  );
}
