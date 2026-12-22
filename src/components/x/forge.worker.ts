import { paintClouds } from "./clouds";
import { sculpt } from "./sculpt";

const model = sculpt();
self.postMessage({ model }, { transfer: Object.values(model).map((a) => a.buffer) });
const strips = paintClouds();
self.postMessage({ strips }, { transfer: strips.map((s) => s.pixels.buffer) });
