// Model data uses fixed point coordinates (64 units per model unit).
const { labels, facts, anchor, side, turns } = config;
const pair = config.name === "both" || config.name === "leg",
  forearm =
    config.name === "both" ||
    config.name === "radius" ||
    config.name === "ulna";
let split = false;
function offset(x) {
  return x > 0 ? 32 : -32;
}
function world(x) {
  if (config.name === "tibia") return x + 10;
  if (config.name === "fibula") return x - 23;
  return !forearm || (pair && !split) ? x : x - offset(x);
}
function spreadX(x, vertex) {
  if (config.name === "leg")
    return split ? (vertex >= config.fibulaStart ? 54 : -39) : 0;
  return pair && split ? offset(x) * 1.35 : 0;
}
if (
  config.name === "leg" ||
  config.name === "tibia" ||
  config.name === "fibula"
) {
  config.fibulaStart =
    config.name === "fibula" ? 0 : atob(meshes[0].positions).length / 6;
  config.fibulaOffset ??= 0;
}
function unpack(key, Type) {
  let arrays = meshes.map(
    (mesh) =>
      new Type(Uint8Array.from(atob(mesh[key]), (c) => c.charCodeAt(0)).buffer),
  );
  if (key === "positions" && config.positionFactor)
    return Float32Array.from(arrays[0], (v) => v * config.positionFactor);
  if (!pair) return arrays[0];
  const [one, two] = arrays;
  // Triangles in the second mesh index vertices after the first mesh.
  if (key === "faces") {
    const start = atob(meshes[0].positions).length / 6;
    for (let i = 0; i < two.length; i++) two[i] += start;
  }
  const joined = new Type(one.length + two.length);
  joined.set(one);
  joined.set(two, one.length);
  return joined;
}
const P = unpack("positions", Int16Array),
  N = unpack("normals", Int8Array),
  F = unpack("faces", config.wide ? Uint32Array : Uint16Array);
meshes = null;
const V = new Float32Array(P.length + 3 * labels.length),
  lum = new Float32Array(P.length / 3),
  tag = new (config.wide ? Int16Array : Int8Array)(P.length / 3),
  pins = labels.map(() => -1),
  dist = labels.map(() => Infinity);
for (let i = 0; i < P.length; i += 3) {
  let x = P[i] / 64,
    y = P[i + 1] / 64,
    z = P[i + 2] / 64,
    j = zone(x, y, z, N[i + 2], i / 3);
  tag[i / 3] = j;
  if (j < 0) continue;
  let a = anchor[j],
    d = Math.hypot(x - a[0], y - a[1], z - a[2]);
  if (d < dist[j]) {
    pins[j] = i;
    dist[j] = d;
  }
}
let W,
  H,
  depth,
  map,
  pixels,
  frame,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  dx = 0,
  dy = 0,
  focusID = -1,
  ratio = 1,
  scale;
function resizeBuffers(w, h, img) {
  W = w;
  H = h;
  depth = new Float32Array(W * H);
  map = new Int16Array(W * H);
  frame = img;
  pixels = img.data;
}
let savedPose = "",
  base,
  mask,
  oldFocus = -1,
  oldFrame;
function render() {
  const pose = [yaw, pitch, zoom, dx, dy, W, H, split, config.faceLimit].join(
    "/",
  );
  if (oldFrame !== frame || savedPose !== pose) {
    let target = focusID;
    focusID = -1;
    paintBone();
    focusID = target;
    oldFrame = frame;
    savedPose = pose;
    oldFocus = -1;
    base = pixels.slice();
    mask = labels.map(() => []);
    for (let k = 0; k < map.length; k++)
      if (map[k] >= 0) mask[map[k]].push(k * 4);
    if (typeof placeVisiblePins === "function") placeVisiblePins(mask);
  }
  if (oldFocus === focusID) return;
  if (oldFocus >= 0)
    for (let k of mask[oldFocus]) {
      pixels[k] = base[k];
      pixels[k + 1] = base[k + 1];
      pixels[k + 2] = base[k + 2];
    }
  if (focusID >= 0)
    for (let k of mask[focusID]) {
      let v = config.tint ? Math.max(base[k],base[k+1]) : base[k + 1];
      pixels[k] = v * 0.29;
      pixels[k + 1] = v * 1.06;
      pixels[k + 2] = v * 0.94;
    }
  oldFocus = focusID;
}
function paintBone() {
  let c = Math.cos(yaw),
    s = Math.sin(yaw),
    p = Math.cos(pitch),
    q = Math.sin(pitch);
  scale = Math.min(H / config.height, W / config.width) * zoom;
  depth.fill(-999);
  pixels.fill(0);
  map.fill(-1);
  const stopVertex = config.vertexEnd == null ? P.length : config.vertexEnd * 3;
  for (let i = (config.vertexStart ?? 0) * 3; i < stopVertex; i += 3) {
    let raw = P[i] / 64,
      x = world(raw),
      y = P[i + 1] / 64 - 229,
      z = P[i + 2] / 64,
      t = z * c - x * s;
    V[i] = W * 0.5 + dx + (x * c + z * s + spreadX(raw, i / 3)) * scale;
    V[i + 1] = H * 0.5 + dy + (p * y - q * t) * scale;
    V[i + 2] = q * y + p * t;
    x = N[i] / 125;
    y = N[i + 1] / 125;
    z = N[i + 2] / 125;
    t = z * c - x * s;
    let nx = x * c + z * s,
      ny = p * y - q * t,
      nz = q * y + p * t;
    let light = Math.max(0, -0.54 * nx - 0.48 * ny + 0.69 * nz);
    lum[i / 3] = Math.min(
      246,
      79 + 138 * light + 22 * Math.max(0, nz) + 49 * Math.max(0, nx - 0.55),
    );
  }
  for (let i = config.faceStart ?? 0; i < (config.faceLimit ?? F.length); i += 3) {
    let a = F[i],
      b = F[i + 1],
      d = F[i + 2],
      A = a * 3,
      B = b * 3,
      C = d * 3;
    if (tag[a] === -3) continue;
    const tint = config.tint?.[a];
    let x = V[A],
      y = V[A + 1],
      u = V[B] - x,
      v = V[B + 1] - y,
      r = V[C] - x,
      t = V[C + 1] - y,
      det = u * t - v * r;
    if (det <= 0.00001) continue;
    let left = Math.max(0, Math.ceil(x + Math.min(0, u, r))),
      right = Math.min(W - 1, Math.floor(x + Math.max(0, u, r))),
      top = Math.max(0, Math.ceil(y + Math.min(0, v, t))),
      bottom = Math.min(H - 1, Math.floor(y + Math.max(0, v, t)));
    for (let j = top; j <= bottom; j++)
      for (let k = left; k <= right; k++) {
        let f = ((k - x) * t - (j - y) * r) / det,
          g = ((j - y) * u - (k - x) * v) / det,
          h = 1 - f - g;
        if (f < -0.00001 || g < -0.00001 || h < -0.00001) continue;
        let Z = h * V[A + 2] + f * V[B + 2] + g * V[C + 2],
          l = j * W + k;
        if (depth[l] >= Z) continue;
        depth[l] = Z;
        let id = (map[l] = config.surface
            ? config.surface(a, b, d, h, f, g)
            : config.smoothTags && tag[a] === tag[b] && tag[b] === tag[d]
              ? tag[a]
              : zone(
                  (h * P[A] + f * P[B] + g * P[C]) / 64,
                  (h * P[A + 1] + f * P[B + 1] + g * P[C + 1]) / 64,
                  (h * P[A + 2] + f * P[B + 2] + g * P[C + 2]) / 64,
                  h * N[A + 2] + f * N[B + 2] + g * N[C + 2],
                  a,
                )),
          lit = id >= 0 && id === focusID;
        let m =
          lum[a] * h +
          lum[b] * f +
          lum[d] * g +
          (((l * 13) % 89) / 89 - 0.5) * 6;
        l *= 4;
        if (tint) {
          pixels[l] = m * tint[0];
          pixels[l + 1] = m * tint[1];
          pixels[l + 2] = m * tint[2];
          pixels[l + 3] = 255;
          continue;
        }
        if (id === -2) {
          // Hand context is visible but never a quiz target.
          pixels[l] = m * 0.49;
          pixels[l + 1] = m * 0.64;
          pixels[l + 2] = m * 0.73;
          pixels[l + 3] = 255;
          continue;
        }
        pixels[l] = lit ? m * 0.29 : m * 1.04;
        pixels[l + 1] = lit ? m * 1.06 : m;
        pixels[l + 2] = lit ? m * 0.94 : m * 0.932;
        pixels[l + 3] = 255;
      }
  }
}
function visible(i) {
  let a = pins[i],
    x = Math.round(V[a]),
    y = Math.round(V[a + 1]);
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  let best = Infinity;
  for (let u = -1; u <= 1; u++)
    for (let v = -1; v <= 1; v++) {
      let k = (y + v) * W + x + u;
      if (map[k] === i) best = Math.min(best, Math.abs(depth[k] - V[a + 2]));
    }
  return best < config.tolerance;
}
