// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import Electron from "./Electron";

// A thin vertical rail between page sections with an electron running down it
export default function SectionDivider() {
  return (
    <div
      aria-hidden
      className="relative z-10 m-auto h-20 w-px bg-gradient-to-b from-transparent via-white/15 to-transparent lg:h-28"
    >
      <Electron style={{ left: -1 }} />
    </div>
  );
}
