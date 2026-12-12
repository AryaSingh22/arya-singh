// Coordinates in the head's local frame. Positive z points toward the viewer.
type Point = [number, number, number];
type Context = CanvasRenderingContext2D;
const jade = "#70d8b3";
const deep = "#276962";
const shadow = "#102b2b";
const gold = "#ecc079";
const light = "#b5fce1";
const tau = Math.PI * 2;

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// Rotate the antlers, whiskers and both sides of the face around the neck.
// Draw the far cheek first so the muzzle occludes it in profile.
function head(ctx: Context, yaw: number, time: number) {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  function shape(points: Point[], color: string, stroke = 0) {
    ctx.beginPath();
    for (const [x,y,z] of points) {
      const scale = 330 / (330 - z * cos + x * sin);
      ctx.lineTo((x * cos + z * sin) * scale, (y + z * 0.1) * scale);
    }
    if (stroke) {
      ctx.lineWidth = stroke;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  for (const side of [1, -1]) {
    const s = side;
    shape([[12*s,-12,0],[24*s,-38,-22],[42*s,-50,-37],[55*s,-79,-53],
      [37*s,-55,-39],[26*s,-49,-28],[31*s,-72,-37],[20*s,-43,-24],[8*s,-25,0]],gold);
    shape([[20*s,-40,-20],[52*s,-53,-50],[75*s,-73,-72],[51*s,-48,-47],[26*s,-35,-22]],gold);
    for (let i = 0; i < 5; i++) {
      const y = i * 10 - 25;
      shape([[s*16,y,-5],[s*(50-i*3),y-18+i*6,-46],[s*22,y+16,-8]],i%2 ? jade : deep);
      shape([[s*16,y,-5],[s*(50-i*3),y-18+i*6,-46],[s*26,y+5,-11]],i%2 ? light : jade);
    }
  }
  shape([[-30,5,0],[-20,-27,0],[0,-35,2],[20,-27,0],[30,5,0],
    [16,27,24],[0,46,15],[-16,27,24]],deep);
  shape([[-15,20,22],[0,50,15],[15,20,22],[0,33,47]],jade);
  const blink = 1 - Math.pow(Math.max(0, Math.cos((time - 13.4) * 1.56)), 360);
  for (const s of [1, -1]) {
    if (s * sin > 0.68) continue;
    shape([[0,-20,29],[23*s,-19,20],[30*s,2,13],[14*s,21,31],[0,12,38]],shadow);
    ctx.shadowColor = "#ffce71";
    ctx.shadowBlur = 7;
    shape([[4*s,1,31],[23*s,-5,20],[16*s,2+6*blink,26]],"#ffdd88");
    ctx.shadowBlur = 0;
    shape([[12*s,0,28],[16*s,-1,27],[14*s,7*blink,27]],shadow);
    shape([[1*s,0,34],[13*s,-18,25],[42*s,-30,-7],[24*s,-8,23]],light);
    shape([[12*s,13,34],[34*s,0,8],[23*s,20,14],[0,30,42]],jade);
    shape([[7*s,24,43],[15*s,19,43],[11*s,33,44]],light);
  }
  shape([[0,-32,8],[10,-10,20],[0,4,33],[-10,-10,20]],gold);
  shape([[0,-7,33],[15,13,52],[10,22,55],[-10,22,55],[-15,13,52]],jade);
  shape([[-15,13,52],[0,8,58],[15,13,52],[0,18,58]],light);
  for (const s of [1, -1]) {
    shape([[5*s,15,59],[11*s,12,56],[9*s,17,56]],shadow);
    const whisker: Point[] = [];
    for (let i=0; i<=32; i++) {
      const u = i/32;
      whisker.push([s*(9 + 87*u), 17 + Math.sin(u*6 + time*1.4)*u*16 + 9*u,
        49 + 33*Math.sin(4*u) - 70*u]);
    }
    shape(whisker,gold,1.55);
  }
}

// A slow approach and hover, followed by a distant return flight. Each body
// joint trails the head and bends in a delayed wave through the same air.
export function drawFlight(ctx: Context, w: number, h: number, elapsed: number) {
  const time = elapsed % 36;
  const returning = time >= 21;
  const t = returning ? time - 21 : time;
  const near = returning ? 0 : ease((t-5)/7) - ease((t-15)/5);
  const look = returning ? 0 : ease((t-9)/3) - ease((t-15)/2.8);
  const phone = w < 768;
  const size = Math.min(w/1000, h/720, 1.14);
  const scale = (returning ? .48 : .64 + near*1.35) * (phone ? Math.min(.58, w/760) : Math.max(.65, size));
  const edge = phone ? .22 : Math.min(.18, Math.max(.085, 118 / w));
  const x = returning ? -0.08 + t*.106 :
    1.04 - (1.04-edge)*(1-Math.pow(1-Math.min(t/12,1),1.45)) - (edge + Math.min(.89, 625/w))*ease((t-15)/6);
  const y = returning ? .7 - .21*Math.sin(t*.45) :
    .31 + .16*Math.sin(t*.51) + near*.09 - .24*ease((t-15)/7);
  const lift = Math.sin(elapsed*1.5);
  // Keep the approach in the open strip below the introduction.
  const approach = returning ? 0 : ease((t-6)/4) - ease((t-15)/5);
  const hoverY = phone ? Math.min(.4, 122/h) : Math.min(.81, Math.max(.56, 607 / h));
  const headY = h*(y*(1-approach)+hoverY*approach) + lift*4;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  // Composite the silhouette as a whole, keeping overlapping scales opaque.
  const fade = ease(t/.85) * (1-ease((t-(returning ? 14 : 20))/.95));
  ctx.canvas.style.opacity = String((.46 + .19*near)*fade);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (phone) { ctx.translate(w,0); ctx.scale(-1,1); }
  ctx.translate(x*w,headY);
  ctx.scale(returning ? -scale : scale,scale);
  // The spine recedes away from the eye when the dragon looks forward.
  const joints = Array.from({length: 66}, (_,i) => {
    const u = i/65;
    const depth = 1/(1+near*1.8*u);
    const wave = Math.sin(12*u - elapsed*1.65);
    const rise = 1-Math.exp(-u*9);
    return {
      x: u*815*depth + near*rise*20*wave*depth,
      y: rise*(wave*66 - 32*Math.cos(6*u-elapsed*.74))*depth + near*(u*142-62*rise),
      r: (21+7*Math.sin(Math.PI*u))*(1-Math.pow(u,1.65))*depth,
    };
  });
  for (let i=joints.length-2; i>=0; i--) {
    const a=joints[i], b=joints[i+1];
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    ctx.save();
    ctx.translate(a.x,a.y);
    ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
    const r = a.r;
    ctx.fillStyle=deep;
    ctx.beginPath();
    ctx.ellipse(length*.5,0,length*.74+r*.58,r,0,0,tau);
    ctx.fill();
    ctx.strokeStyle=jade;
    ctx.lineWidth=Math.max(.45, r*.065);
    ctx.beginPath();
    ctx.moveTo(0,-r);
    ctx.quadraticCurveTo(length,-r*.3,length*1.2,0);
    ctx.lineTo(length*.36,r*.62);
    ctx.stroke();
    if (i%2===0) {
      ctx.fillStyle = i%6===0 ? gold : jade;
      ctx.beginPath();
      ctx.moveTo(-r*.25,-r*.78);
      ctx.lineTo(r*1.3,-r*1.64);
      ctx.lineTo(r*.62,-r*.64);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.rotate(.13*Math.sin(t*.92)*(1-look)+.045*lift);
  head(ctx,-1.32*(1-look),elapsed);
  ctx.restore();
}

export function animateFlight(canvas: HTMLCanvasElement, elapsed: { current: number }, paused: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  let width = 0, height = 0, frame = 0, previous = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio,1.5);
    canvas.width = Math.round(width*dpr);
    canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    drawFlight(ctx,width,height,elapsed.current);
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now-previous < 1000/40) return;
    if (previous) elapsed.current += Math.min(.08,(now-previous)/1000);
    previous = now;
    drawFlight(ctx,width,height,elapsed.current);
  }
  resize();
  window.addEventListener("resize",resize);
  if (!paused) frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize",resize);
  };
}
