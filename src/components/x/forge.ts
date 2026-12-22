import type { Model } from "./sculpt";

type Forged = { model: Promise<Model>; noise: Promise<Uint8Array> };
let forged: Forged | undefined;

/** Builds the dragon and the cloud noise once, off the main thread, for both scenes. */
export function forge(): Forged {
  if (forged) return forged;
  let giveModel: (m: Model) => void, giveNoise: (n: Uint8Array) => void;
  forged = {
    model: new Promise((resolve) => { giveModel = resolve; }),
    noise: new Promise((resolve) => { giveNoise = resolve; }),
  };
  const here = async () => {
    const [{ sculpt }, { vapour }] = await Promise.all([import("./sculpt"), import("./vapour")]);
    giveModel(sculpt());
    giveNoise(vapour());
  };
  try {
    const worker = new Worker(new URL("./forge.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      if (data.model) giveModel(data.model);
      if (data.noise) {
        giveNoise(data.noise);
        worker.terminate();
      }
    };
    worker.onerror = () => { void here(); };
  } catch {
    void here();
  }
  return forged;
}
