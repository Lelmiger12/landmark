// BodyParts3D meshes are contiguous, in proximal then distal row order.
let layer = 0, switchSet;
const section = i => i < 8 ? 0 : 1;
function practicePool() {
  const set = $("set")?.value ?? "all";
  return set === "all" ? all : all.filter(i => section(i) === Number(set));
}
function handStatus() {
  if (config.name !== "carpals") return;
  $("set").disabled = state !== "study";
  if (state === "quiz") {
    switchSet(section(queue[0]));
    $("tag").textContent = layer ? "Find the wrist landmark" : "Find the carpal";
  } else if (state === "study") {
    switchSet(section(config.initial));
    selected = last = config.initial;
    explain(last);
  }
}
function zone(x, y, z, nz, vertex) {
  if (vertex >= config.contextStart) return -2;
  return config.starts.findLastIndex((start) => vertex >= start);
}
function updateAngle() {
  const face = turns.findIndex(
    (t) => Math.cos(yaw - t) > 0.998 && Math.cos(pitch) > 0.998,
  );
  buttons.forEach((b, i) => b.classList.toggle("on", i === face));
  $("angle").textContent =
    face < 0 ? "Free rotation" : buttons[face].textContent;
}
function view(v = 0) {
  yaw = turns[v];
  pitch = dx = dy = 0;
  zoom = 1;
  selected = -1;
  preview(-1);
  draw();
}
function show(i) {
  if (switchSet) switchSet(section(i));
  view(side[i]);
  selected = last = i;
  preview(-1);
  draw();
  list();
}
function setupViews() {
  const rest = P.slice(),
    button = $("spread");
  // Additional separation keeps the pisiform clear of the triquetrum.
  const foot = config.name === "tarsals";
  const shifts = foot ? [
    [-43, 23, 16], [62, 29, -15], [-36, -12, 5], [73, 5, 0],
    [-45, -46, 0], [-5, -52, 0], [27, -46, 0],
  ] : [
    [32, 35, 3],
    [-6, 46, 2],
    [-52, 17, -12],
    [-72, 104, 38],
    [82, -12, 4],
    [29, -52, -5],
    [-12, -72, -6],
    [-56, -51, 0],
  ];
  const original = tag.slice();
  const hand = $("hand");
  const cutoff = F.findIndex((vertex) => vertex >= config.contextStart);
  let full = true;
  function frameHand() {
    button.textContent = split ? "Bring together" : "Spread bones";
    button.setAttribute("aria-pressed", String(split));
    hand.textContent = foot ? (full ? "Tarsals only" : "Full foot") : full ? "Wrist only" : "Full hand";
    config.faceLimit = full ? F.length : cutoff;
    const center = foot ? [0, 0, 0] : [110, -530, 230];
    for (let i = 0; i < P.length; i++) {
      const id = original[Math.floor(i / 3)];
      const shift = full
        ? -center[i % 3]
        : split && id >= 0
          ? shifts[id][i % 3]
          : 0;
      P[i] = rest[i] + 64 * (shift + (foot && !full ? [42, split ? -81 : -71, 0][i % 3] : 0));
    }
    config.width = foot ? (split ? 350 : 255) : full ? 1190 : split ? 640 : 490;
    config.height = foot ? (full ? 510 : split ? 370 : 290) : full ? 1750 : split ? 640 : 495;
    zoom = 1;
    dx = dy = 0;
    preview(-1);
  }
  let beforeSpread = true;
  button.onclick = () => {
    if (!split) beforeSpread = full;
    split = !split;
    full = split ? false : beforeSpread;
    frameHand();
  };
  hand.onclick = () => {
    full = !full;
    split = false;
    frameHand();
  };
  if (!foot) {
    const marks = new Int8Array(original.length).fill(-2);
    for (let j=0; j<config.contextStart; j++) {
      const x=rest[j*3]/64, y=rest[j*3+1]/64, z=rest[j*3+2]/64;
      const id=original[j];
      if (id===0 && ((x-102)/34)**2+((y-295)/35)**2+((z-16)/28)**2<1) marks[j]=8;
      else if (id===0 && Math.abs(x-47+.24*(y-293))<17) marks[j]=9;
      else if (id===7 && z>22) marks[j]=10;
      else if (id===4 && ((x-115)/32)**2+((y-237)/40)**2+((z-86)/38)**2<1) marks[j]=11;
    }
    config.surface = (a,b,c,h,f,g)=>tag[h>=f && h>=g ? a : f>=g ? b : c];
    switchSet = next => {
      if (layer===next) return;
      layer=next;
      tag.set(layer ? marks : original);
      full=!layer;
      split=Boolean(layer);
      beforeSpread=full;
      yaw=pitch=dx=dy=0;
      savedPose="";
      selected=hover=-1;
      frameHand();
    };
    $("set").onchange=()=>{
      config.initial=practicePool()[0];
      $("study").click();
    };
  }
  frameHand();
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max(24 * ratio * ratio, scale * scale * (config.name === "tarsals" ? 35 : layer ? 20 : 300)))
      return;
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
