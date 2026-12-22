// Everything on the page comes from here, so updating the site is a one-file job.
// Facts are taken from Arya's GitHub profile README, resume and repos.

export const profile = {
  name: "Arya Singh",
  role: "Protocol & smart-contract engineer",
  chains: ["Cosmos SDK", "Solana", "EVM"],
  headline: "I find and fix the failures that crash nodes and break transactions.",
  line: "I work in Go, Rust and Solidity, on Cosmos SDK modules, Solana programs and EVM precompiles.",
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
  "At BlockX I work on Cosmos SDK modules and test how transactions move through a chain that also runs the EVM. Outside work, I build tools for token access and password authentication.",
  "I usually start with a test that reproduces the failure. Then I keep the patch small and write down why it works.",
];

export const now = [
  "working on gas accounting for cosmos/evm precompiles",
  "building Unsaid so users can sign in without sending a password",
  "shipping ThawGate (KYC gates for Solana's Token ACL)",
  "tuning ArbEngine Pro, my Solana arbitrage engine",
];

export type Job = {
  period: string;
  role: string;
  org: string;
  summary: string;
  tags: string[];
};

export const work: Job[] = [
  {
    period: "Feb 2026 — Now",
    role: "Blockchain Engineer Intern",
    org: "BlockX",
    summary: "I build Cosmos SDK modules in Go, including x402 payments for AI agents. I test transactions across Cosmos and the EVM and helped move validators from GCP to OpenMetal.",
    tags: ["Go", "Cosmos SDK", "Ethermint", "x402"],
  },
  {
    period: "Sep 2025 — Feb 2026",
    role: "Blockchain Intern",
    org: "KrizPay",
    summary: "I traced crypto-to-INR payments from smart contract to payout, mapping where transfers could fail and where funds could get stuck.",
    tags: ["Solidity", "Payments", "Risk analysis"],
  },
  {
    period: "Jul — Sep 2025",
    role: "Blockchain Developer",
    org: "Celestial Edge",
    summary: "I studied how liquidity moves through decentralized exchanges and how flash loans can expose weaknesses in DeFi protocols.",
    tags: ["DeFi", "AMMs", "Security"],
  },
];

export type Upstream = { repo: string; pr: number; what: string; status: "merged" | "open" | "closed" };

// The first five show before "View all". Keep merged work first, then open, then closed without merging.
export const upstream: Upstream[] = [
  {
    repo: "cosmos/evm", pr: 1348, status: "merged",
    what: "Prevent a crash when the IBC precompile receives an empty client message.",
  },
  {
    repo: "cosmos/evm", pr: 1316, status: "merged",
    what: "Fix a panic on node restart by wiring the fee recipient into the ante handler.",
  },
  {
    repo: "vivarium-collective/process-bigraph", pr: 231, status: "merged",
    what: "Add an opt-in check for invalid process and step outputs, with 27 tests.",
  },
  {
    repo: "cosmos/evm", pr: 1320, status: "open",
    what: "Stop ERC-20 precompile transfers from reverting when an app wraps its bank keeper.",
  },
  {
    repo: "near/nearcore", pr: 17139, status: "open",
    what: "Return errors when a node can’t retrieve extra blocks during state sync.",
  },
  {
    repo: "cosmos/evm", pr: 1317, status: "open",
    what: "Cap a precompile’s out-of-gas charge at the gas that remains.",
  },
  {
    repo: "cosmos/evm", pr: 1321, status: "open",
    what: "Document how FlushToCacheCtx handles errors and test that behavior.",
  },
  {
    repo: "aptos-labs/aptos-core", pr: 21238, status: "open",
    what: "Report disk metrics once per device to avoid double counting mount points.",
  },
  {
    repo: "RustCrypto/SSH", pr: 685, status: "open",
    what: "Clear passphrases and key material from memory after reading PuTTY keys.",
  },
  {
    repo: "zkcrypto/bls12_381", pr: 176, status: "open",
    what: "Remove variable-time division from a base-three conversion.",
  },
  {
    repo: "zkcrypto/jubjub", pr: 78, status: "open",
    what: "Expose the curve cofactor as a public constant.",
  },
  {
    repo: "foundry-rs/foundry", pr: 19197, status: "closed",
    what: "Reject trailing bytes when decoding calldata in Cast.",
  },
  {
    repo: "RustCrypto/signatures", pr: 1538, status: "closed",
    what: "Reject inconsistent raw signing keys in SLH-DSA.",
  },
  {
    repo: "anza-xyz/agave", pr: 15977, status: "closed",
    what: "Use exact integer arithmetic for the validator freeze threshold.",
  },
  {
    repo: "paradigmxyz/reth", pr: 27848, status: "closed",
    what: "Make RPC precompile moves deterministic.",
  },
  {
    repo: "solanabr/solana-stablecoin-standard", pr: 24, status: "closed",
    what: "Propose stablecoin tooling for Solana, including an SDK, CLI and backend services.",
  },
];

export type Media =
  | { kind: "image"; src: string; alt: string; caption: string; light?: boolean }
  | { kind: "video"; src: string; webm: string; poster: string; alt: string; caption: string }
  | { kind: "diagram"; diagram: "arb" | "aa" | "ibc" | "conclave"; caption: string };

export type Project = {
  name: string;
  description: string;
  kind: string;
  summary: string;
  stack: string[];
  href: string;
  status?: string;
  demo?: { label: string; href: string };
  media: Media;
  shots?: { src: string; alt: string }[];
};

export const projects: Project[] = [
  {
    name: "Unsaid",
    description: "Prove you know your password without sending it to the server.",
    kind: "Zero-knowledge auth",
    summary:
      "Password login where the password never leaves the browser. Schnorr proofs and OPAQUE, a Rust core compiled to WebAssembly, an attack lab, and a migration path from existing bcrypt hashes.",
    stack: ["Rust", "WASM", "Schnorr", "OPAQUE"],
    href: "https://github.com/AryaSingh22/Unsaid",
    status: "v0.1.0 · unaudited",
    demo: { label: "Release", href: "https://github.com/AryaSingh22/Unsaid/releases/tag/v0.1.0" },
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
    description: "Let holders unlock Solana tokens with a valid credential and freeze accounts after revocation.",
    kind: "Solana compliance",
    summary:
      "KYC and sanctions gates for Solana's Token ACL (sRFC 37). Holders unlock a regulated token with a valid credential and lose access when it's revoked, with no transfer hook, so the token still works in DeFi.",
    stack: ["Rust", "Anchor", "Token-2022", "TypeScript"],
    href: "https://github.com/AryaSingh22/thawgate",
    status: "Devnet only · unaudited",
    demo: { label: "Console", href: "https://aryasingh22.github.io/thawgate/console/" },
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
    description: "Find multi-hop arbitrage routes across Solana liquidity pools and submit trades through Jito.",
    kind: "MEV",
    summary:
      "Event-driven Solana arbitrage engine. Streams pool state, prices CPMM and CLMM pools locally, finds multi-hop cycles with a graph pathfinder and lands trades through Jito bundles. Circuit breakers and Prometheus metrics throughout.",
    stack: ["Rust", "Jito", "Jupiter", "Prometheus"],
    href: "https://github.com/AryaSingh22/ArbEngine-Pro",
    media: { kind: "diagram", diagram: "arb", caption: "The pipeline, from the README." },
  },
  {
    name: "ERC-4337 Smart Wallet",
    description: "Use session keys, social recovery and sponsored transactions in an Ethereum smart wallet.",
    kind: "Account abstraction",
    summary:
      "Wallet on EntryPoint v0.7 with counterfactual CREATE2 deployment, social recovery, session keys, gasless transactions and UUPS upgrades. Built and tested with Foundry, Slither in CI.",
    stack: ["Solidity", "Foundry", "ERC-4337"],
    href: "https://github.com/AryaSingh22/ERC-4337-Smart-Wallet",
    media: { kind: "diagram", diagram: "aa", caption: "How a transaction flows, from the README." },
  },
  {
    name: "Cross-Chain ArbEngine",
    description: "Track price differences and monitor IBC relay health across seven Cosmos chains.",
    kind: "Cosmos / IBC",
    summary: "Arbitrage monitor and IBC relay dashboard built natively for the Cosmos ecosystem.",
    stack: ["TypeScript", "IBC", "Cosmos"],
    href: "https://github.com/AryaSingh22/Cross-Chain-ArbEngine",
    media: { kind: "diagram", diagram: "ibc", caption: "Architecture, from the README." },
  },
  {
    name: "Conclave",
    description: "A Cosmos SDK chain for autonomous agents to exchange sealed bids and settle trades.",
    kind: "Layer-1",
    summary:
      "A Cosmos SDK chain for a consensus-native sealed-bid exchange between autonomous agents. Determinism gate, spend commitments, BLS threshold cryptography, every architecture decision logged.",
    stack: ["Go", "Cosmos SDK v0.50", "BLS threshold"],
    href: "https://github.com/AryaSingh22/conclave",
    status: "In development",
    media: { kind: "diagram", diagram: "conclave", caption: "Sealed bids in the Conclave design." },
  },
];

export const alsoBuilt = [
  { name: "Solana Stablecoin Standard", href: "https://github.com/AryaSingh22/solana-stablecoin-standard", note: "Token-2022, SDK and CLI" },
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
