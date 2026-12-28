// A group is either the full column segment or an isolated bone.
// All groups share the original mesh. Re-frame from the original coordinates.
let layer = -1, rest;
const section = i => config.groups[i];
const tilts = [0, 0, 0, 0, -Math.PI / 2, Math.PI / 2];
function zone() { return -1; }
function practicePool() {
  const set = $("set")?.value ?? "all";
  return set === "all" ? all : all.filter(i => section(i) === Number(set));
}
function setupViews() {
  rest = P.slice();
  if ($("set")) $("set").onchange = () => {
    config.initial = practicePool()[0];
    $("study").click();
  };
  config.surface = (a,b,c,h,f,g) => {
    if (tag[a] === tag[b] && tag[a] === tag[c]) return tag[a];
    return tag[h >= f && h >= g ? a : f >= g ? b : c];
  };
  activate(config.initial);
}
function activate(i) {
  if (layer === section(i)) return;
  layer = section(i);
  const [start,end,first,stop,cx,cy,cz,factor] = config.frames[layer];
  config.faceStart = first;
  config.faceLimit = stop;
  const stack = config.stack && layer === 0;
  const paths = config.regions.filter(([id]) => section(id) === layer);
  // Separate vertex maps let the same mesh support bone and landmark rounds.
  const mapped = config.maps ? atob(config.maps[layer]) : null;
  let bone = 0;
  for (let v=start; v<end; v++) {
    const k = 3*v;
    const x = (rest[k]/64-cx)*factor;
    const y = (rest[k+1]/64-cy)*factor+229;
    const z = (rest[k+2]/64-cz)*factor;
    P[k] = Math.round(64*x);
    P[k+1] = Math.round(64*y);
    P[k+2] = Math.round(64*z);
    if (mapped) {
      tag[v] = mapped.charCodeAt(v-start); // Int8Array converts 255 to -1
      continue;
    }
    if (stack) {
      if (v >= config.bounds[bone+1][0]) bone++;
      tag[v] = bone;
      continue;
    }
    // Trace structures along surface samples, with narrower paths for rims.
    tag[v] = -1;
    let best = 1;
    for (const [id,r,path] of paths) {
      for (let j=0; j<path.length; j++) {
        const p=path[j], q=path[j+1] || p;
        const u=x-p[0], w=y-p[1], l=z-p[2];
        const a=q[0]-p[0], b=q[1]-p[1], c=q[2]-p[2];
        const t=Math.max(0,Math.min(1,(u*a+w*b+l*c)/(a*a+b*b+c*c||1)));
        const d=((u-t*a)**2+(w-t*b)**2+(l-t*c)**2)/(r*r);
        if (d < best) { best=d; tag[v]=id; }
      }
    }
  }
  $("part").textContent = stack ? config.name + " levels" : config.groupNames[layer];
  savedPose = "";
  selected = hover = -1;
  yaw = pitch = dx = dy = 0;
  zoom = 1;
}
function handStatus() {
  if ($("set")) $("set").disabled = state === "quiz";
  if (state === "quiz") {
    activate(queue[0]);
    $("tag").textContent = config.stack && !layer ? "Find the vertebra" : (config.maps ? "Find the structure · " : "Find the landmark · ")+config.groupNames[layer];
    if (config.stack && !layer) $("hint").textContent = "Select a vertebra. Count down from the top or rotate to compare levels.";
  } else if (state === "study") {
    activate(config.initial);
    selected = config.initial;
  }
  redraw();
}
function updateAngle() {
  const face = turns.findIndex((t,i) => tilts[i] !== 0
    ? Math.cos(pitch-tilts[i])>0.998 && Math.cos(yaw)>0.998
    : Math.cos(yaw-t)>0.998 && Math.cos(pitch)>0.998);
  buttons.forEach((b,i)=>b.classList.toggle("on",i===face));
  $("angle").textContent = face<0 ? "Free rotation" : buttons[face].textContent;
}
function view(v=0) {
  yaw=turns[v]; pitch=tilts[v]; dx=dy=0; zoom=1;
  selected=-1;
  preview(-1);
  draw();
}
function show(i) {
  activate(i);
  view(side[i]);
  selected = last = i;
  preview(-1);
  draw();
  if (config.name === "mandible" && i === 5) closeup(i, 2);
  list();
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max(10 * ratio * ratio, scale * scale * (config.maps ? 6 : 28)))
      return;
    // Aim the pin toward the middle of one rib rather than the gap between
    // the two. Both surfaces still carry the same selectable question ID.
    if (config.name === "ribs" && layer === 0 && Math.abs(Math.cos(yaw)) > .7) {
      const half = pixels.filter(p => (p / 4) % W < W / 2 + dx);
      if (half.length >= pixels.length * .35) pixels = half;
    }
    let x = 0,
      y = 0;
    for (const p of pixels) {
      x += (p / 4) % W;
      y += Math.floor(p / 4 / W);
    }
    x /= pixels.length;
    y /= pixels.length;
    let best = Infinity;
    for (const p of pixels) {
      const l = p / 4,
        a = l % W,
        b = Math.floor(l / W),
        d = (a - x) ** 2 + (b - y) ** 2;
      if (d < best) {
        best = d;
        V[v] = a;
        V[v + 1] = b;
        V[v + 2] = depth[l];
      }
    }
  });
}
