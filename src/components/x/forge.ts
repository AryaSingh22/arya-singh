import type { Strip } from "./clouds";
import type { Model } from "./sculpt";

export type Forged = { model: Promise<Model>; strips: Promise<Strip[]> };
let forged: Forged | undefined;

/** Builds the dragon and paints the clouds once, off the main thread. */
export function forge(): Forged {
  if (forged) return forged;
  let giveModel: (m: Model) => void, giveStrips: (s: Strip[]) => void;
  forged = {
    model: new Promise((resolve) => { giveModel = resolve; }),
    strips: new Promise((resolve) => { giveStrips = resolve; }),
  };
  const here = async () => {
    const [{ sculpt }, { paintClouds }] = await Promise.all([import("./sculpt"), import("./clouds")]);
    giveModel(sculpt());
    giveStrips(paintClouds());
  };
  // Older browsers can't paint in a worker.
  if (typeof OffscreenCanvas === "undefined") {
    void here();
    return forged;
  }
  try {
    const worker = new Worker(new URL("./forge.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      if (data.model) giveModel(data.model);
      if (data.strips) {
        giveStrips(data.strips);
        worker.terminate();
      }
    };
    worker.onerror = () => { void here(); };
  } catch {
    void here();
  }
  return forged;
}
