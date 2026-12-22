export type Outcome = { word: string; line: string; why: string };
export type Case = {
  id: string;
  name: string;
  repo: string;
  href: string;
  /** What triggers it, and the patch, trimmed from the pull request. */
  input: string;
  patch: string;
  crashed: Outcome;
  fixed: Outcome;
};

// Each case replays one merged pull request. Keep the code true to the diff.
export const cases: Case[] = [
  {
    id: "empty-message",
    name: "Empty IBC message",
    repo: "cosmos/evm #1348",
    href: "https://github.com/cosmos/evm/pull/1348",
    input: `updateClient(
  "07-tendermint-0",
  []  // empty client message
)`,
    patch: `if clientMsg == nil {
  return nil, errorsmod.Wrap(
    clienttypes.ErrInvalidClientType,
    "client message cannot be empty")
}`,
    crashed: {
      word: "Panic",
      line: "nil pointer dereference",
      why: "The message decodes to nothing, the precompile uses it anyway, and the caller gets a panic it can’t catch.",
    },
    fixed: {
      word: "Rejected",
      line: "client message cannot be empty",
      why: "The call returns an error before it reaches the client keeper.",
    },
  },
  {
    id: "restart",
    name: "First transaction after a restart",
    repo: "cosmos/evm #1316",
    href: "https://github.com/cosmos/evm/pull/1316",
    input: `// The node has just restarted.
// No Cosmos transaction has run yet.
send(evmTransaction)`,
    patch: `if ante.FeeRecipientModule == "" {
  ante.FeeRecipientModule =
    authtypes.FeeCollectorName
}`,
    crashed: {
      word: "Panic",
      line: "module account  does not exist",
      why: "Only a Cosmos transaction sets the fee recipient, so after a restart the name is still blank.",
    },
    fixed: {
      word: "Paid",
      line: "fee recipient: fee_collector",
      why: "The recipient is set as soon as the handler is built. Custom recipients are left alone.",
    },
  },
  {
    id: "bad-output",
    name: "Bad simulation output",
    repo: "process-bigraph #231",
    href: "https://github.com/vivarium-collective/process-bigraph/pull/231",
    input: `# One process returns a broken number.
update = {"x": float("nan")}`,
    patch: `Composite(
  {"state": doc,
   "check_updates": "raise"},
  core=core)`,
    crashed: {
      word: "Spreads",
      line: "no error raised",
      why: "The bad value moves through the whole model and nothing says where it came from.",
    },
    fixed: {
      word: "Caught",
      line: "check_updates: raise",
      why: "The error shows where the bad value is, before the update is applied.",
    },
  },
];

/** What the reader has picked. */
export type Trial = {
  id: string;
  fixed: boolean;
  /** Goes up with every press, so crashing it twice makes him roar twice. */
  run: number;
};
export const firstTrial: Trial = { id: cases[0].id, fixed: false, run: 0 };
