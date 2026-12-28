// Sampled surface paths with per-landmark radii in model units.
// Posterior patellar sections from this mesh. Each row gives height,
// lateral articular edge, ridge and medial articular edge in model units.
const facetSections = [
  [58, 19, 32, 40], [78,-70,39,68], [105,-124,47,96],
  [140,-159,52,128], [170,-173,55,150], [215,-181,48,162],
  [245,-177,48,158], [275,-160,43,138], [298,-116,43,105],
  [316,-50,36,72], [325,16,29,42]
];
function zone(x, y, z, nz, vertex) {
  if (config.name === "patella" && nz < -45 && y >= 58 && y <= 325) {
    const j = facetSections.findIndex((row,i) => i && row[0] >= y);
    const a = facetSections[j-1], b = facetSections[j];
    const mix = k => a[k] + (b[k]-a[k]) * (y-a[0]) / (b[0]-a[0]);
    if (x >= mix(1) && x <= mix(3)) {
      const d = x - mix(2);
      return Math.abs(d) < 11 ? 7 : d > 0 ? 5 : 6;
    }
  }
  const nx = N[vertex * 3];
  let best = 1, result = -1;
  const count = config.name === "patella" ? 5 : config.regions.length;
  for (let i = 0; i < count; i++) {
    // Keep opposite surfaces distinct where the iliac wing and socket are thin.
    if ((i === 10 || i === 11 || i === 12) && nx <= 0) continue;
    if ((i === 9 || i === 16) && nx >= 0) continue;
    const path = config.regions[i], radius = path[0];
    if (config.name === "patella" && i === 2 && nz < 0) continue;
    for (let j = 1; j < path.length; j++) {
      const point = path[j], prev = j > 1 ? path[j - 1] : point;
      // Project onto the closest point along each traced segment.
      const dy = y - point[1];
      if (y < Math.min(point[1], prev[1]) - radius ||
          y > Math.max(point[1], prev[1]) + radius) continue;
      const dx = x - point[0], dz = z - point[2];
      const a = prev[0] - point[0], b = prev[1] - point[1], c = prev[2] - point[2];
      const t = Math.max(0, Math.min(1, (dx*a + dy*b + dz*c) / (a*a + b*b + c*c || 1)));
      const d = ((dx-t*a)**2 + (dy-t*b)**2 + (dz-t*c)**2) / (radius*radius);
      if (d < best) { best = d; result = i; }
    }
  }
  return result;
}
function setupViews() {}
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
  view(side[i]);
  selected = last = i;
  preview(-1);
  draw();
  list();
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max(12 * ratio * ratio, scale * scale * 40))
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
