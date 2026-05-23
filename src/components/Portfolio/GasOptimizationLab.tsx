import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const labPatterns = [
  {
    id: 'unchecked',
    name: "Unchecked Increment",
    icon: "⚡",
    standardCode: `// Gas Wasteful (Solidity 0.8+)
function sumArray(uint256[] calldata array) public pure returns (uint256) {
    uint256 sum = 0;
    for (uint256 i = 0; i < array.length; i++) {
        // Math checks are performed on every i++
        sum += array[i];
    }
    return sum;
}`,
    optimizedCode: `// Forge Optimized
function sumArray(uint256[] calldata array) public pure returns (uint256) {
    uint256 sum = 0;
    uint256 len = array.length;
    for (uint256 i = 0; i < len; ) {
        sum += array[i];
        unchecked { i++; } // Bypasses overflow checks (safe here)
    }
    return sum;
}`,
    standardGas: 89340,
    optimizedGas: 64120,
    explanation: "Since Solidity 0.8.0, arithmetic operations have built-in compiler overflow checks. In loop increments, it is mathematically impossible to overflow before reaching the bound. Wrapping the increment in unchecked { i++; } bypasses EVM math checks, saving substantial gas.",
    auditTip: "Only use unchecked blocks for bounds-restricted index variables. Never wrap general user balance transfers or arithmetic without manual bounds enforcement."
  },
  {
    id: 'sload',
    name: "Storage vs Memory Caching",
    icon: "💾",
    standardCode: `// Gas Wasteful
struct User { uint256 balance; uint256 level; }
User public user;

function updateBalance() public {
    // SLOAD (expensive storage read) on every balance call
    if (user.balance > 100) {
        user.balance = user.balance - 50; // SSTORE
    }
}`,
    optimizedCode: `// Forge Optimized
struct User { uint256 balance; uint256 level; }
User public user;

function updateBalance() public {
    // Caching state variable in a local memory stack variable
    uint256 currentBalance = user.balance; // 1 SLOAD read
    if (currentBalance > 100) {
        user.balance = currentBalance - 50; // 1 SSTORE write
    }
}`,
    standardGas: 43200,
    optimizedGas: 21800,
    explanation: "SLOAD reads state values directly from storage (costing 100-2100 gas). Re-reading storage variables multiplies this cost. Caching storage in local stack memory variables maps subsequent reads to MLOAD instructions which cost only 3 gas.",
    auditTip: "Always cache storage variables in local memory if you read them more than once in a single transaction. This is the cornerstone of gas optimization."
  },
  {
    id: 'errors',
    name: "Custom Errors vs Revert Strings",
    icon: "⚠️",
    standardCode: `// Gas Wasteful
contract Escrow {
    address public owner;

    function withdraw() public {
        // ASCII string revert takes up storage and gas
        require(msg.sender == owner, "Only owner can call withdraw!");
        // ...
    }
}`,
    optimizedCode: `// Forge Optimized
contract Escrow {
    address public owner;
    
    // Custom error hash is much cheaper than string allocation
    error NotOwner();

    function withdraw() public {
        if (msg.sender != owner) revert NotOwner();
        // ...
    }
}`,
    standardGas: 23620,
    optimizedGas: 21150,
    explanation: "Require revert strings are stored as metadata. Reverting with a custom error is much cheaper than reverting with a string, because custom errors use a small 4-byte selector hash instead of long ASCII character arrays.",
    auditTip: "Custom errors (introduced in 0.8.4) save gas during deployment and transaction execution, plus they allow you to pass custom parameters directly into the error selector."
  },
  {
    id: 'length',
    name: "Array Length Caching",
    icon: "📊",
    standardCode: `// Gas Wasteful
uint256[] public data;

function process() public {
    // Reads array length on every single iteration
    for (uint256 i = 0; i < data.length; i++) {
        // processing
    }
}`,
    optimizedCode: `// Forge Optimized
uint256[] public data;

function process() public {
    // Reads length once, storing it in local stack
    uint256 len = data.length;
    for (uint256 i = 0; i < len; i++) {
        // processing
    }
}`,
    standardGas: 104500,
    optimizedGas: 74200,
    explanation: "Evaluating data.length inside the loop conditional triggers an SLOAD read on every check, which is extremely gas-heavy for storage arrays. Caching the array size limits storage queries to exactly one call.",
    auditTip: "Avoid length caching only when the loop mutates the array size (adds/removes items) to avoid out-of-bounds execution errors."
  }
];

export default function GasOptimizationLab() {
  const [selectedId, setSelectedId] = useState(labPatterns[0].id);
  const [showOptimized, setShowOptimized] = useState(false);

  const activePattern = labPatterns.find(p => p.id === selectedId)!;

  const gasDifference = activePattern.standardGas - activePattern.optimizedGas;
  const gasSavingsPct = Math.round((gasDifference / activePattern.standardGas) * 100);

  return (
    <section id="gas-lab" className="py-24 bg-neutral-950 border-t border-border relative">
      {/* Blueprint grid overlay in background */}
      <div className="absolute inset-0 bg-neutral-950 opacity-40 mix-blend-overlay"
        style={{
          backgroundImage: 'radial-gradient(hsl(38 95% 50% / 0.05) 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              SOLIDITY <span className="text-forge">GAS & SECURITY LAB</span>
            </h2>
            <div className="w-24 h-[2px] bg-amber-500 mx-auto rounded-full mb-6"></div>
            <p className="text-slate-300 text-lg max-w-2xl mx-auto">
              Interactive laboratory showing raw EVM-level optimization. Toggle patterns to see gas performance speedometers and safe compilation guides.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Left selector panel */}
            <div className="lg:col-span-4 flex flex-col gap-3">
              <h3 className="text-xs font-mono tracking-widest text-muted-foreground uppercase mb-2 pl-2">
                SELECT OPTIMIZATION PATTERN
              </h3>
              {labPatterns.map((pattern) => {
                const isActive = pattern.id === selectedId;
                return (
                  <button
                    key={pattern.id}
                    onClick={() => {
                      setSelectedId(pattern.id);
                      setShowOptimized(false);
                    }}
                    className={`text-left p-4 rounded-md border flex items-center gap-4 transition-all duration-300 ${
                      isActive
                        ? 'border-amber-500 bg-amber-500/5 text-white shadow-glow-amber'
                        : 'border-border bg-neutral-900/40 text-slate-400 hover:border-amber-500/30'
                    }`}
                  >
                    <span className="text-2xl">{pattern.icon}</span>
                    <div className="flex-1">
                      <span className="font-semibold text-sm block">{pattern.name}</span>
                      <span className="text-[10px] font-mono text-amber-500/80">GAS SAVINGS: ~{Math.round(((pattern.standardGas - pattern.optimizedGas)/pattern.standardGas)*100)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Interactive terminal code block */}
            <div className="lg:col-span-8 flex flex-col justify-between bg-neutral-950 border border-border rounded-lg shadow-2xl overflow-hidden">
              {/* Terminal Title Bar */}
              <div className="bg-neutral-900/60 px-4 py-3 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-1.5 select-none">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/60 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60 inline-block" />
                  <span className="ml-2 text-xs font-mono text-muted-foreground">{activePattern.name}.sol</span>
                </div>
                
                {/* Code Toggle Tabs */}
                <div className="flex bg-neutral-950 border border-border p-0.5 rounded-md">
                  <button
                    onClick={() => setShowOptimized(false)}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all duration-200 ${
                      !showOptimized
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Gas Wasteful
                  </button>
                  <button
                    onClick={() => setShowOptimized(true)}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-all duration-200 ${
                      showOptimized
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Optimized
                  </button>
                </div>
              </div>

              {/* Code Editor Body */}
              <div className="p-6 font-mono text-xs md:text-sm bg-neutral-950/40 text-slate-300 leading-relaxed overflow-x-auto min-h-[220px] text-left">
                <AnimatePresence mode="wait">
                  <motion.pre
                    key={showOptimized ? 'opt' : 'std'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <code>
                      {showOptimized ? activePattern.optimizedCode : activePattern.standardCode}
                    </code>
                  </motion.pre>
                </AnimatePresence>
              </div>

              {/* Gas Speedometer Metrics Bar */}
              <div className="bg-neutral-900/40 border-t border-border p-6 grid md:grid-cols-12 gap-6 items-center">
                
                {/* Simulated Gas Speedometer Gauge */}
                <div className="md:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative w-36 h-20 flex items-center justify-center overflow-hidden">
                    {/* SVG Speedometer Arch */}
                    <svg className="absolute top-0 w-36 h-36">
                      {/* Grey Base Arch */}
                      <circle
                        cx="72"
                        cy="72"
                        r="60"
                        stroke="#262626"
                        strokeWidth="8"
                        strokeDasharray="188 376"
                        strokeLinecap="round"
                        fill="none"
                        transform="rotate(-180 72 72)"
                      />
                      {/* Colored Active Arch (Amber to Green) */}
                      <motion.circle
                        cx="72"
                        cy="72"
                        r="60"
                        stroke={showOptimized ? '#10b981' : '#f59e0b'}
                        strokeWidth="8"
                        strokeDasharray="188 376"
                        strokeDashoffset={showOptimized ? 188 - (188 * 0.95) : 188 - (188 * 0.55)}
                        strokeLinecap="round"
                        fill="none"
                        transform="rotate(-180 72 72)"
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </svg>
                    
                    {/* Value details inside gauge */}
                    <div className="absolute bottom-1 text-center">
                      <span className="text-xl font-black text-white block">
                        {showOptimized ? activePattern.optimizedGas.toLocaleString() : activePattern.standardGas.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">
                        GAS UNITS
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 text-center">
                    <span className={`inline-block px-3.5 py-1 text-xs font-mono font-bold rounded-full ${
                      showOptimized
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {showOptimized ? `🔥 REDUCED BY ${gasSavingsPct}%` : '⚠️ UNOPTIMIZED CODE'}
                    </span>
                  </div>
                </div>

                {/* Audit Explanation & Tips */}
                <div className="md:col-span-7 space-y-3 text-left">
                  <h4 className="text-xs font-mono tracking-wider text-amber-500 uppercase font-bold">
                    EVM COMPILER EXPLANATION
                  </h4>
                  <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
                    {activePattern.explanation}
                  </p>
                  
                  {/* Security Tip Box */}
                  <div className="p-3.5 bg-neutral-950 border border-border rounded flex items-start gap-2.5">
                    <span className="text-base leading-none">🛡️</span>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 block mb-0.5 uppercase">AUDITOR DIRECTIVE</span>
                      <span className="text-slate-400 text-xs leading-relaxed block">
                        {activePattern.auditTip}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
