// The hand uses the same geometry as Carpals. One layer is active at a time
// so the head, the knuckle and the whole metacarpal can share a surface.
let layer = 0;
const section = (i) => (i < 19 ? 0 : i < 33 ? 1 : 2);
function zone(x, y, z, nz, vertex) {
  return vertex < config.boneStarts[0]
    ? -2
    : config.boneStarts.findLastIndex((start) => vertex >= start);
}
function setupViews() {
  if (config.name === "hand") {
    for (let i = 0; i < P.length; i += 3) {
      P[i] -= 110 * 64;
      P[i + 1] += 530 * 64;
      P[i + 2] -= 230 * 64;
    }
  }
  // Interpolate axial position across each triangle for smooth study regions.
  const along = new Float32Array(tag.length);
  const proximal = new Int8Array(19).fill(-2),
    distal = new Int8Array(19).fill(-2);
  config.joints.forEach(([a, b], i) => {
    distal[a] = proximal[b] = 19 + i;
  });
  for (let i = config.boneStarts[0]; i < tag.length; i++) {
    const axis = config.axes[tag[i]];
    along[i] =
      axis[3] +
      (axis[0] * P[i * 3] + axis[1] * P[i * 3 + 1] + axis[2] * P[i * 3 + 2]) /
        64;
  }
  config.surface = (a, b, d, h, f, g) => {
    const id = tag[a];
    if (id < 0 || layer === 0) return id;
    const t = h * along[a] + f * along[b] + g * along[d];
    if (layer === 1)
      return t < 0.17 ? proximal[id] : t > 0.83 ? distal[id] : -2;
    if (id !== 1 && id !== 6) return -2;
    return (id === 1 ? 33 : 36) + (t < 0.22 ? 0 : t > 0.78 ? 2 : 1);
  };
  // Fill tiny gaps only when the same joint flanks both sides of the cursor.
  config.hitRegion = (x, y) => {
    const left = Math.floor(x),
      top = Math.floor(y);
    const id = map[top * W + left] ?? -1;
    if (id >= 0 || layer !== 1) return Math.max(id, -1);
    for (let r = 1; r <= Math.max(4 * ratio, scale * (config.name === "foot" ? 6 : 16)); r++) {
      for (let step of [W, 1, W + 1, W - 1]) {
        const a = map[top * W + left - r * step];
        if (a >= 19 && map[top * W + left + r * step] === a) return a;
      }
    }
    return -1;
  };
  activate(0);
  $("set").onchange = () => {
    config.initial = practicePool()[0];
    $("study").click();
  };
}
function practicePool() {
  const v = $("set").value;
  return v === "all" ? all : all.filter((i) => section(i) === Number(v));
}
function activate(i) {
  const next = section(i);
  if (layer === next && config.surface) return;
  layer = next;
  savedPose = "";
  hover = -1;
  selected = -1;
}
function handStatus() {
  const foot = config.name === "foot";
  $("set").disabled = state === "quiz";
  if (state === "quiz") {
    activate(queue[0]);
    $("tag").textContent = [
      "Find the bone",
      "Find the joint",
      "Find the landmark",
    ][layer];
    $("hint").textContent = [
      "Select the whole bone. Rotate or zoom for a closer look.",
      "Select either bone end at the joint. Zoom to separate nearby dots.",
      foot ? "Choose the base, shaft or head along the second ray." : "Choose the base, shaft or head on the index finger or its metacarpal.",
    ][layer];
  } else if (state === "study") {
    activate(config.initial);
    selected = config.initial;
    $("hint").textContent = [
      "Tap a bone or choose a practice set. Blue-gray bones are guides.",
      foot ? "The highlighted bone ends approximate each joint. Select a joint for a close-up." : "The highlighted bone ends approximate each joint. Select a joint for a close-up.",
      foot ? "Explore the second metatarsal and the proximal phalanx of the second toe." : "Explore the base, shaft and head of metacarpal II and the index proximal phalanx.",
    ][layer];
  }
  redraw();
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
  activate(i);
  view(side[i]);
  selected = last = i;
  preview(-1);
  draw();
  if (layer === 1) closeup(i, config.name === "foot" ? 2.8 : 2);
  list();
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max(10 * ratio * ratio, scale * scale * (config.name === "foot" ? 6 : 60)))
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
