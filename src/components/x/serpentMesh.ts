import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from "three";
import { height, radius, spine, width } from "./dragon";

type Point = [number, number, number];
const ink = "#102932";
const shadow = "#164548";
const jade = "#28887d";
const sea = "#55bd9f";
const ice = "#acf5cc";
const brass = "#d4ab65";

// A single faceted mesh. Each cross-section has a spine coordinate so adjacent
// pieces move together, including the plates, dorsal fins and antlers.
export function serpentMesh() {
  const vertices: number[] = [];
  const colors: number[] = [];
  const stations: number[] = [];
  let station = 0;

  function face(a: Point, b: Point, c: Point, color: string) {
    const rgb = new Color(color);
    for (const [x, y, z] of [a, b, c]) {
      vertices.push(x - width / 2, height / 2 - y, z);
      colors.push(rgb.r, rgb.g, rgb.b);
      stations.push(station);
    }
  }

  function ridge(a: Point, b: Point, c: Point, d: Point, p: Point, light: string, dark: string) {
    face(a, b, p, light);
    face(b, c, p, dark);
    face(c, d, p, ink);
    face(d, a, p, dark);
  }

  // Cross sections for tapered, branching details. The fourth component is radius.
  function sweep(path: [number, number, number, number][], color: string) {
    let last: Point[] = [];
    path.forEach(([x, y, z, r], i) => {
      const a = path[Math.max(i - 1, 0)];
      const b = path[Math.min(i + 1, path.length - 1)];
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const ring = Array.from({ length: 7 }, (_, j): Point => {
        const u = 2 * Math.PI * j / 7;
        return [x - Math.sin(angle) * r * Math.cos(u), y + Math.cos(angle) * r * Math.cos(u), z + r * Math.sin(u)];
      });
      last.forEach((v, j) => {
        const k = (j + 1) % ring.length;
        face(v, last[k], ring[j], color);
        face(last[k], ring[k], ring[j], color);
      });
      last = ring;
    });
  }

  // A dark core under overlapping, diamond-cut jade armour.
  const count = 66;
  for (let i = 0; i < count; i++) {
    station = i / count;
    const [x, y, z] = spine(station);
    const next = spine(station + 1 / count);
    const tangent = new Vector3(next[0] - x, next[1] - y, next[2] - z);
    const length = tangent.length();
    tangent.normalize();
    const normal = new Vector3(tangent.y, -tangent.x, 0).normalize();
    const front = normal.clone().cross(tangent);
    const r = radius(station);
    function at(s: number, angle: number, distance: number): Point {
      return new Vector3(x, y, z).addScaledVector(tangent, s * length)
        .addScaledVector(normal, distance * r * Math.cos(angle))
        .addScaledVector(front, distance * r * Math.sin(angle)).toArray();
    }

    const step = Math.PI / 6;
    for (let j = 0; j < 12; j++) {
      const a = j * step;
      const b = a + step;
      face(at(-0.3, a, 0.83), at(-0.3, b, 0.83), at(1.35, a, 0.83), shadow);
      face(at(1.35, a, 0.83), at(-0.3, b, 0.83), at(1.35, b, 0.83), shadow);
      const offset = j % 2 ? 0.4 : 0;
      const pale = j === 5 || j === 6;
      ridge(at(offset - 0.65, a, 0.91), at(offset, a - step, 0.98),
        at(offset + 1.02, a, 1.13), at(offset, a + step, 0.98),
        at(offset + 0.12, a, 1.15), pale ? "#d3d9ad" : j < 3 ? sea : jade,
        pale ? "#8ea384" : j < 3 ? jade : shadow);
    }
    if (i % 2 === 0) {
      const fin = i < 10 ? 2.12 - i * 0.05 : 1.55;
      ridge(at(-0.6, 0, 0.92), at(0, -0.25, 1), at(1.7, 0, fin), at(0, 0.25, 1),
        at(0.48, 0, 1.28), ice, i % 4 ? sea : brass);
    }
  }

  station = 0;
  // Skull, snout and articulated jaw, seen in three-quarter profile.
  sweep([[88,146,47,2],[91,140,49,12],[111,136,48,14],[145,119,43,27],[170,113,37,34],[198,109,26,20]], shadow);
  sweep([[94,159,49,1],[106,157,48,6],[142,147,45,8],[172,129,40,18]], jade);
  sweep([[98,153,52,0],[126,144,51,6],[157,132,44,13]], "#07191c");
  for (const x of [101, 110, 122, 134]) {
    const y = 149 - (x - 101) * 0.36;
    sweep([[x,y,58,3],[x+2,y+(x === 101 ? 9 : 6),59,0]], ice);
  }
  // Two swept antlers with forked tines.
  for (const s of [-1, 1]) {
    const dx = s * 18;
    const z = 36 + s * 18;
    sweep([[156+dx,101,z,10],[168+dx,77,z,7],[198+dx,54,z,4],[217+dx,23,z,0]], brass);
    sweep([[181+dx,67,z,4],[210+dx,57,z,2.5],[242+dx,39,z,0]], "#f1d694");
    sweep([[175+dx,73,z,4],[177+dx,49,z,2],[187+dx,32,z,0]], brass);
  }
  for (let i = 0; i < 6; i++) {
    const y = 87 + 11 * i;
    const x = 171 + 10 * Math.sin(i * 0.7);
    ridge([x-23,y+8,59], [x,y-9,61], [x+56-i*6,y-26+9*i,48],
      [x+8,y+13,62], [x+3,y-1,75], i % 2 ? sea : ice, jade);
  }
  ridge([94,133,55],[125,110,57],[164,87,63],[144,134,64],[130,117,74],sea,jade);
  ridge([130,129,64],[158,119,68],[193,126,68],[148,151,56],[158,132,77],jade,shadow);
  ridge([89,141,57],[93,128,52],[118,130,59],[108,144,65],[98,135,68],ice,sea);
  face([92,138,69],[99,134,69],[97,139,69],ink);
  // Brow arches over a luminous eye.
  ridge([121,122,74],[140,108,78],[170,108,80],[147,128,78],[140,116,81],ink,ink);
  face([126,118,88],[155,111,88],[139,124,88],"#f5ffe7");
  face([137,115,89],[142,115,89],[139,123,89],ink);
  ridge([119,118,81],[134,100,73],[182,83,75],[154,112,82],[142,109,86],ice,sea);
  sweep([[138,93,37,6],[129,81,39,4],[124,62,39,0]],brass);
  sweep([[117,154,48,5],[120,170,50,3],[142,183,54,0]],sea);
  sweep([[101,143,66,2.1],[76,136,68,1.6],[56,126,65,1.2],[33,128,64,0.8],[20,144,68,0]],brass);
  sweep([[109,143,68,2.5],[83,152,74,1.7],[60,172,75,1.3],[59,195,72,1],[79,209,71,0.7],[105,202,70,0]],ice);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return { geometry, vertices, stations };
}
