export type Milestone = {
  date: string;
  kind: "Offer" | "Hackathon" | "Release" | "Open source";
  title: string;
  detail: string;
  href?: string;
};

// Oldest first. Offer months follow the dates in the Work section.
export const milestones: Milestone[] = [
  {
    date: "2025-05",
    kind: "Hackathon",
    title: "HackIndia 2025",
    detail: "Participated in HackIndia’s Web3 and AI hackathon series.",
  },
  {
    date: "2025-07",
    kind: "Offer",
    title: "Celestial Edge offer",
    detail: "Received a blockchain developer offer to research DeFi security and exchange liquidity.",
  },
  {
    date: "2025-09",
    kind: "Offer",
    title: "KrizPay offer",
    detail: "Received a blockchain internship offer to work on crypto-to-INR payments.",
  },
  {
    date: "2025-09",
    kind: "Hackathon",
    title: "ETHGlobal New Delhi",
    detail: "Participated in the September hackathon in New Delhi.",
    href: "https://ethglobal.com/events/newdelhi/",
  },
  {
    date: "2025-12",
    kind: "Hackathon",
    title: "ETHGlobal Mumbai / Bengaluru",
    detail: "Participated in the December hackathon.",
  },
  {
    date: "2026-02",
    kind: "Offer",
    title: "BlockX offer",
    detail: "Received a blockchain engineering internship offer to build Cosmos SDK modules in Go.",
  },
  {
    date: "2026-09",
    kind: "Hackathon",
    title: "HackIndia AI & Web3 Builders",
    detail: "Participated in the two-day AI and Web3 hackathon on September 12–13.",
  },
  {
    date: "2026-09",
    kind: "Hackathon",
    title: "ETHGlobal New Delhi",
    detail: "Returned to New Delhi for my second year of building with ETHGlobal.",
  },
  {
    date: "2026-10",
    kind: "Release",
    title: "ThawGate v0.1.0",
    detail: "Published the SDK and CLI on npm and launched the Solana devnet console.",
    href: "https://github.com/AryaSingh22/thawgate/releases/tag/v0.1.0",
  },
  {
    date: "2026-10",
    kind: "Open source",
    title: "First Cosmos EVM merge",
    detail: "Fixed a crash caused by empty IBC client messages.",
    href: "https://github.com/cosmos/evm/pull/1348",
  },
  {
    date: "2026-11",
    kind: "Open source",
    title: "Cosmos EVM restart fix",
    detail: "My second merged fix prevented a node panic on restart.",
    href: "https://github.com/cosmos/evm/pull/1316",
  },
  {
    date: "2026-12",
    kind: "Open source",
    title: "Process-bigraph contribution",
    detail: "Added optional output validation and 27 tests to a scientific simulation framework.",
    href: "https://github.com/vivarium-collective/process-bigraph/pull/231",
  },
  {
    date: "2026-12",
    kind: "Release",
    title: "Unsaid v0.1.0",
    detail: "Released a Rust and WebAssembly toolkit for signing in without sending a password.",
    href: "https://github.com/AryaSingh22/Unsaid/releases/tag/v0.1.0",
  },
];

export function formatDate(date: string) {
  return new Date(date + "-01T00:00:00Z").toLocaleString("en-US", {
    month: "short", year: "numeric", timeZone: "UTC",
  });
}
