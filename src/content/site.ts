// Everything on the page comes from here, so updating the site is a one-file job.
// Facts are taken from Arya's GitHub profile README, resume and repos.

export const profile = {
  name: "Arya Singh",
  role: "Protocol & smart-contract engineer",
  headline: "I find and fix the failures that crash nodes and break transactions.",
  email: "singharya2209@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/AryaSingh22" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/arya-singh-322757257/" },
    { label: "X", href: "https://x.com/ARYA_SINGH_BAIS" },
  ],
};

export const approach = "I usually start with a test that reproduces the failure. Then I keep the patch small and write down why it works.";

export const education = "B.Tech, Computer Science & Engineering, IIIT Bhubaneswar, 2022 to 2026";

export const now = [
  "Working on gas accounting for cosmos/evm precompiles",
  "Building Unsaid so users can sign in without sending a password",
  "Shipping ThawGate, KYC gates for Solana’s Token ACL",
  "Tuning ArbEngine Pro, my Solana arbitrage engine",
];

export type Job = {
  period: string;
  role: string;
  org: string;
  summary: string;
};

export const work: Job[] = [
  {
    period: "Feb 2026 to now",
    role: "Blockchain Engineer Intern",
    org: "BlockX",
    summary: "I build Cosmos SDK modules in Go, including x402 payments for AI agents. I test transactions across Cosmos and the EVM and helped move validators from GCP to OpenMetal.",
  },
  {
    period: "Sep 2025 to Feb 2026",
    role: "Blockchain Intern",
    org: "KrizPay",
    summary: "I traced crypto-to-INR payments from smart contract to payout, mapping where transfers could fail and where funds could get stuck.",
  },
  {
    period: "Jul to Sep 2025",
    role: "Blockchain Developer",
    org: "Celestial Edge",
    summary: "I studied how liquidity moves through decentralized exchanges and how flash loans can expose weaknesses in DeFi protocols.",
  },
];

export type Upstream = { repo: string; pr: number; what: string; status: "merged" | "open" | "closed" };

// The table shows the first six. Keep merged work first, then open, then closed without merging.
export const upstream: Upstream[] = [
  {
    repo: "near/nearcore", pr: 17139, status: "merged",
    what: "Return errors when a node can’t retrieve extra blocks during state sync.",
  },
  {
    repo: "cosmos/evm", pr: 1348, status: "merged",
    what: "Prevent a crash when the IBC precompile receives an empty client message.",
  },
  {
    repo: "cosmos/evm", pr: 1316, status: "merged",
    what: "Fix a panic on node restart by wiring the fee recipient into the ante handler.",
  },
  {
    repo: "RustCrypto/SSH", pr: 685, status: "merged",
    what: "Clear passphrases and key material from memory after reading PuTTY keys.",
  },
  {
    repo: "near/near-sdk-rs", pr: 1727, status: "merged",
    what: "Stop an exhausted TreeMap cursor from returning an entry outside its range.",
  },
  {
    repo: "vivarium-collective/process-bigraph", pr: 231, status: "merged",
    what: "Add an opt-in check for invalid process and step outputs, with 27 tests.",
  },
  {
    repo: "RustCrypto/SSH", pr: 687, status: "merged",
    what: "Restrict file permissions when a private key is overwritten.",
  },
  {
    repo: "RustCrypto/SSH", pr: 686, status: "merged",
    what: "Run the OpenSSH file tests in temporary directories.",
  },
  {
    repo: "pixijs/pixijs", pr: 12542, status: "merged",
    what: "Clarify how passive overlays affect hit testing.",
  },
  {
    repo: "cometbft/cometbft", pr: 6243, status: "open",
    what: "Keep block results when an app returns an empty app hash.",
  },
  {
    repo: "starkware-libs/cairo", pr: 10563, status: "open",
    what: "Report infinitely expanding types instead of overflowing the compiler’s stack.",
  },
  {
    repo: "cosmos/evm", pr: 1320, status: "open",
    what: "Stop ERC-20 precompile transfers from reverting when an app wraps its bank keeper.",
  },
  {
    repo: "cosmos/evm", pr: 1439, status: "open",
    what: "Accept transactions after a restart, before the first new block.",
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
    repo: "near/nearcore", pr: 17246, status: "open",
    what: "Raise the priority of a pending contract compilation when a more urgent caller needs it.",
  },
  {
    repo: "ethereum/go-ethereum", pr: 36512, status: "open",
    what: "Reject node records with non-canonical RLP values.",
  },
  {
    repo: "aptos-labs/aptos-core", pr: 21238, status: "open",
    what: "Report disk metrics once per device to avoid double counting mount points.",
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
  | { kind: "image"; src: string; alt: string; caption: string; }
  | { kind: "video"; src: string; webm: string; poster: string; alt: string; caption: string }
  | { kind: "diagram"; diagram: "arb" | "aa" | "ibc" | "conclave"; caption: string };

export type Project = {
  name: string;
  description: string;
  summary: string;
  stack: string[];
  href: string;
  status?: string;
  demo?: { label: string; href: string };
  media: Media;
  /** Show the media on the card as well as in the details. */
  picture?: boolean;
  shots?: { src: string; alt: string }[];
};

export const projects: Project[] = [
  {
    name: "Unsaid",
    description: "Prove you know your password without sending it to the server. A Rust core compiled to WebAssembly, with an attack lab and a way to move over from bcrypt.",
    summary:
      "Password login where the password never leaves the browser. Schnorr proofs and OPAQUE, a Rust core compiled to WebAssembly, an attack lab, and a migration path from existing bcrypt hashes.",
    stack: ["Rust", "WASM", "Schnorr", "OPAQUE"],
    href: "https://github.com/AryaSingh22/Unsaid",
    status: "Unaudited",
    demo: { label: "v0.1.0 release", href: "https://github.com/AryaSingh22/Unsaid/releases/tag/v0.1.0" },
    picture: true,
    media: {
      kind: "image",
      src: "/work/unsaid-lab.webp",
      alt: "Unsaid's attack lab: the legacy login request carries the password in plain text, the Unsaid request carries only a Schnorr commitment and response.",
      caption: "From the attack lab: what each login actually sends.",
    },
  },
  {
    name: "ThawGate",
    description: "Let holders unlock Solana tokens with a valid credential, and freeze accounts after it’s revoked.",
    summary:
      "KYC and sanctions gates for Solana's Token ACL (sRFC 37). Holders unlock a regulated token with a valid credential and lose access when it's revoked, with no transfer hook, so the token still works in DeFi.",
    stack: ["Rust", "Anchor", "Token-2022", "TypeScript"],
    href: "https://github.com/AryaSingh22/thawgate",
    status: "Devnet only, unaudited",
    demo: { label: "Open the console", href: "https://aryasingh22.github.io/thawgate/console/" },
    picture: true,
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
    summary:
      "Event-driven Solana arbitrage engine. Streams pool state, prices CPMM and CLMM pools locally, finds multi-hop cycles with a graph pathfinder and lands trades through Jito bundles. Circuit breakers and Prometheus metrics throughout.",
    stack: ["Rust", "Jito", "Jupiter", "Prometheus"],
    href: "https://github.com/AryaSingh22/ArbEngine-Pro",
    media: { kind: "diagram", diagram: "arb", caption: "The pipeline, from the README." },
  },
  {
    name: "ERC-4337 Smart Wallet",
    description: "Session keys, social recovery and sponsored transactions in an Ethereum smart wallet.",
    summary:
      "Wallet on EntryPoint v0.7 with counterfactual CREATE2 deployment, social recovery, session keys, gasless transactions and UUPS upgrades. Built and tested with Foundry, Slither in CI.",
    stack: ["Solidity", "Foundry", "ERC-4337"],
    href: "https://github.com/AryaSingh22/ERC-4337-Smart-Wallet",
    media: { kind: "diagram", diagram: "aa", caption: "How a transaction flows, from the README." },
  },
  {
    name: "Cross-Chain ArbEngine",
    description: "Track price differences and monitor IBC relay health across seven Cosmos chains.",
    summary: "Arbitrage monitor and IBC relay dashboard built natively for the Cosmos ecosystem.",
    stack: ["TypeScript", "IBC", "Cosmos"],
    href: "https://github.com/AryaSingh22/Cross-Chain-ArbEngine",
    media: { kind: "diagram", diagram: "ibc", caption: "Architecture, from the README." },
  },
  {
    name: "Conclave",
    description: "A Cosmos SDK chain where autonomous agents exchange sealed bids and settle trades.",
    summary:
      "A Cosmos SDK chain for a consensus-native sealed-bid exchange between autonomous agents. Determinism gate, spend commitments, BLS threshold cryptography, every architecture decision logged.",
    stack: ["Go", "Cosmos SDK v0.50", "BLS threshold"],
    href: "https://github.com/AryaSingh22/conclave",
    status: "In development",
    media: { kind: "diagram", diagram: "conclave", caption: "Sealed bids in the Conclave design." },
  },
];

export const tools = [
  { name: "Cosmos", list: "Go, Cosmos SDK v0.50, CometBFT, cosmos-evm, IBC" },
  { name: "Solana", list: "Rust, Anchor, Token-2022 and Token ACL, Jito bundles, Jupiter" },
  { name: "EVM", list: "Solidity, Foundry, Hardhat, ERC-4337, ethers.js" },
  { name: "Crypto", list: "Schnorr, OPAQUE, BLS threshold, SLH-DSA, WebAssembly" },
  { name: "Also", list: "TypeScript, React and Next.js, Python, Docker, Prometheus" },
];
