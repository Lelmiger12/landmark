// Sampled surface paths with per-landmark radii in model units.
function zone(x, y, z, nz, vertex) {
  if (config.name === "patella" && nz < -35 && y > 68 && y < 325 && x > -155 && x < 142) {
    const ridge = 49 - Math.max(0, y - 165) * 0.16;
    return Math.abs(x - ridge) < 14 ? 7 : x > ridge ? 5 : 6;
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
