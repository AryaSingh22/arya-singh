import { sculpt } from "./sculpt";
import { vapour } from "./vapour";

const model = sculpt();
self.postMessage({ model }, { transfer: Object.values(model).map((a) => a.buffer) });
const noise = vapour();
self.postMessage({ noise }, { transfer: [noise.buffer] });
