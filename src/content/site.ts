// Everything on the page comes from here, so updating the site is a one-file job.
// Facts are taken from Arya's GitHub profile README, resume and repos.

export const profile = {
  name: "Arya Singh",
  role: "Protocol & smart-contract engineer",
  chains: ["Cosmos SDK", "Solana", "EVM"],
  line: "I work below the dApp layer: ante handlers, precompiles, token access control, MEV pipelines.",
  location: "India",
  timeZone: "Asia/Kolkata",
  email: "singharya2209@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/AryaSingh22", handle: "AryaSingh22" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/arya-singh-322757257/", handle: "in/arya-singh" },
    { label: "X", href: "https://x.com/ARYA_SINGH_BAIS", handle: "@ARYA_SINGH_BAIS" },
  ],
};

export const about = [
  "Most of my time goes into Cosmos SDK and cosmos-evm chain code, Solana programs in Rust, and Solidity where it still makes sense.",
  "I like tests that fail first, small diffs, and writing down why a decision was made. Lately that has meant upstream fixes to core infrastructure, cryptography libraries, and a zero-knowledge login system of my own.",
];

export const now = [
  "fixing gas accounting & ante wiring in cosmos/evm",
  "building Unsaid, password login without the password",
  "shipping ThawGate (KYC gates for Solana's Token ACL)",
  "tuning ArbEngine Pro, my Solana arbitrage engine",
];

export type Job = {
  period: string;
  role: string;
  org: string;
  context: string;
  points: string[];
  tags: string[];
};

export const work: Job[] = [
  {
    period: "Feb 2026 — Now",
    role: "Blockchain Engineer Intern",
    org: "BlockX",
    context: "Cosmos SDK / Ethermint EVM",
    points: [
      "Builds Cosmos SDK modules in Go, including x/resource and an x402 payment-protocol module that lets AI agents pay for services on-chain.",
      "Tests agent-driven transaction flows end to end on a Cosmos SDK / EVM hybrid chain: message paths, failure modes, edge cases.",
      "Helped move validator infrastructure from GCP to OpenMetal; extracted holder balances from chain state for an airdrop.",
    ],
    tags: ["Go", "Cosmos SDK", "Ethermint", "x402"],
  },
  {
    period: "Sep 2025 — Feb 2026",
    role: "Blockchain Intern",
    org: "KrizPay",
    context: "Crypto-to-INR payments",
    points: [
      "Worked through transaction flows, failure scenarios and contract behaviour for a crypto-to-INR off-ramp, mapping fund-management and integration risk across on-chain and off-chain parts.",
    ],
    tags: ["Solidity", "Payments", "Risk analysis"],
  },
  {
    period: "Jul — Sep 2025",
    role: "Blockchain Developer",
    org: "Celestial Edge",
    context: "DeFi security research",
    points: [
      "Studied DEX liquidity mechanics, flash-loan attack vectors and protocol vulnerabilities through adversarial analysis.",
    ],
    tags: ["DeFi", "AMMs", "Security"],
  },
];

export type Upstream = { repo: string; prs: number[]; what: string; draft?: boolean };

export const upstream: Upstream[] = [
  {
    repo: "cosmos/evm",
    prs: [1316],
    what: "Sets the fee-recipient module when building the ante handler, fixing a panic on restarted nodes.",
  },
  {
    repo: "cosmos/evm",
    prs: [1317],
    what: "Precompiles now charge the gas a native action consumed, even when that action errors.",
  },
  {
    repo: "cosmos/evm",
    prs: [1320],
    what: "ERC-20 precompile accepts wrapper bank keepers instead of rejecting them.",
  },
  {
    repo: "cosmos/evm",
    prs: [1321],
    what: "Pins down the FlushToCacheCtx error contract, with a regression test.",
  },
  {
    repo: "cosmos/evm",
    prs: [1348],
    what: "Guards ICS-02 updateClient against a nil client message panic.",
  },
  {
    repo: "anza-xyz/agave",
    prs: [15977],
    what: "Replaces a floating-point freeze-threshold check in the validator client with exact integer math.",
    draft: true,
  },
  {
    repo: "RustCrypto/signatures",
    prs: [1538],
    what: "SLH-DSA key validation.",
  },
  {
    repo: "zkcrypto/bls12_381",
    prs: [176],
    what: "Constant-time hardening.",
  },
  {
    repo: "vivarium-collective/process-bigraph",
    prs: [231],
    what: "Opt-in debug check that validates process and step update outputs, with 27 tests.",
  },
];

// Opened more recently; listed by repo only.
export const upstreamMore: { repo: string; pr: number }[] = [
  { repo: "RustCrypto/SSH", pr: 685 },
  { repo: "zkcrypto/jubjub", pr: 78 },
  { repo: "foundry-rs/foundry", pr: 19197 },
  { repo: "aptos-labs/aptos-core", pr: 21238 },
  { repo: "near/nearcore", pr: 17139 },
];

export type Media =
  | { kind: "image"; src: string; alt: string; caption: string; light?: boolean }
  | { kind: "video"; src: string; webm: string; poster: string; alt: string; caption: string }
  | { kind: "diagram"; diagram: "arb" | "aa" | "ibc"; caption: string };

export type Project = {
  name: string;
  year: string;
  kind: string;
  summary: string;
  stack: string[];
  href?: string;
  status?: string;
  media?: Media;
  shots?: { src: string; alt: string }[];
};

export const projects: Project[] = [
  {
    name: "Unsaid",
    year: "2026",
    kind: "Zero-knowledge auth",
    summary:
      "Password login where the password never leaves the browser. Schnorr proofs and OPAQUE, a Rust core compiled to WebAssembly, an attack lab, and a migration path from existing bcrypt hashes.",
    stack: ["Rust", "WASM", "Schnorr", "OPAQUE"],
    href: "https://github.com/AryaSingh22/Unsaid",
    status: "v0.1 · not yet audited",
    media: {
      kind: "image",
      src: "/work/unsaid-lab.webp",
      alt: "Unsaid's attack lab: the legacy login request carries the password in plain text, the Unsaid request carries only a Schnorr commitment and response.",
      caption: "From the attack lab: what each login actually sends.",
      light: true,
    },
  },
  {
    name: "ThawGate",
    year: "2026",
    kind: "Solana compliance",
    summary:
      "KYC and sanctions gates for Solana's Token ACL (sRFC 37). Holders unlock a regulated token with a valid credential and lose access when it's revoked, with no transfer hook, so the token still works in DeFi.",
    stack: ["Rust", "Anchor", "Token-2022", "TypeScript"],
    href: "https://github.com/AryaSingh22/thawgate",
    status: "SDK + CLI on npm · devnet console",
    media: {
      kind: "video",
      src: "/work/thawgate-demo.mp4",
      webm: "/work/thawgate-demo.webm",
      poster: "/work/thawgate-poster.webp",
      alt: "ThawGate devnet console: a wallet without a credential is denied, a credentialed holder unlocks their own account, and the keeper freezes it again after the credential is revoked.",
      caption: "Devnet console: denied, unlocked, then frozen again after a revoke.",
    },
    shots: [
      { src: "/work/thawgate-decisions.webp", alt: "ThawGate Decisions tab listing each wallet's decision, reason code, credential and last thaw or freeze." },
      { src: "/work/thawgate-issuer.webp", alt: "ThawGate Issuer tab with the form for setting up a gated stablecoin." },
    ],
  },
  {
    name: "ArbEngine Pro",
    year: "2026",
    kind: "MEV",
    summary:
      "Event-driven Solana arbitrage engine. Streams pool state, prices CPMM and CLMM pools locally, finds multi-hop cycles with a graph pathfinder and lands trades through Jito bundles. Circuit breakers and Prometheus metrics throughout.",
    stack: ["Rust", "Jito", "Jupiter", "Prometheus"],
    href: "https://github.com/AryaSingh22/ArbEngine-Pro",
    media: { kind: "diagram", diagram: "arb", caption: "The pipeline, from the README." },
  },
  {
    name: "ERC-4337 Smart Wallet",
    year: "2026",
    kind: "Account abstraction",
    summary:
      "Wallet on EntryPoint v0.7 with counterfactual CREATE2 deployment, social recovery, session keys, gasless transactions and UUPS upgrades. Built and tested with Foundry, Slither in CI.",
    stack: ["Solidity", "Foundry", "ERC-4337"],
    href: "https://github.com/AryaSingh22/ERC-4337-Smart-Wallet",
    media: { kind: "diagram", diagram: "aa", caption: "How a transaction flows, from the README." },
  },
  {
    name: "Cross-Chain ArbEngine",
    year: "2026",
    kind: "Cosmos / IBC",
    summary: "Arbitrage monitor and IBC relay dashboard built natively for the Cosmos ecosystem.",
    stack: ["TypeScript", "IBC", "Cosmos"],
    href: "https://github.com/AryaSingh22/Cross-Chain-ArbEngine",
    media: { kind: "diagram", diagram: "ibc", caption: "Architecture, from the README." },
  },
  {
    name: "Conclave",
    year: "2026",
    kind: "Layer-1",
    summary:
      "A Cosmos SDK chain for a consensus-native sealed-bid exchange between autonomous agents. Determinism gate, spend commitments, BLS threshold cryptography, every architecture decision logged.",
    stack: ["Go", "Cosmos SDK v0.50", "BLS threshold"],
    status: "in development",
  },
];

export const alsoBuilt = [
  { name: "Medical Patients Record System", href: "https://github.com/AryaSingh22/Medical-Patients-Record-System", note: "encrypted IPFS, RBAC, audit log" },
  { name: "The Flash Loan", href: "https://github.com/AryaSingh22/The-Flash-Loan", note: "flash-loan strategy framework" },
  { name: "SubZero Protocol", href: "https://github.com/AryaSingh22/SubZero-Protocol", note: "ERC-4337 gasless subscriptions" },
  { name: "ResearchDAO", href: "https://github.com/AryaSingh22/ResearchDAO-Governance-DApp", note: "quadratic voting, NFT membership" },
  { name: "TenderChain", href: "https://github.com/AryaSingh22/TenderChain", note: "procurement transparency" },
  { name: "Decentralized Escrow", href: "https://github.com/AryaSingh22/Decentralized-Escrow-Smart-Contract", note: "dispute resolution, no external libs" },
];

export const stack = [
  { chain: "Cosmos", tools: ["Go", "Cosmos SDK v0.50", "CometBFT", "cosmos-evm / Ethermint", "IBC"] },
  { chain: "Solana", tools: ["Rust", "Anchor", "Token-2022 & Token ACL", "Jito bundles", "Jupiter"] },
  { chain: "EVM", tools: ["Solidity", "Foundry", "Hardhat", "ERC-4337", "ethers.js"] },
  { chain: "Crypto", tools: ["Schnorr", "OPAQUE", "BLS threshold", "SLH-DSA", "WebAssembly"] },
  { chain: "Around it", tools: ["TypeScript", "React / Next.js", "Python", "Docker", "Prometheus"] },
];

export const education = {
  school: "IIIT Bhubaneswar",
  degree: "B.Tech, Computer Science & Engineering",
  period: "2022 — 2026",
};

export const sections = [
  { id: "about", label: "About" },
  { id: "now", label: "Now" },
  { id: "work", label: "Work" },
  { id: "upstream", label: "Upstream" },
  { id: "built", label: "Built" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;
