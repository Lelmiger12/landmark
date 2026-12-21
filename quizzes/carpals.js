// BodyParts3D meshes are contiguous, in proximal then distal row order.
function zone(x, y, z, nz, vertex) {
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
  const shifts = [
    [32, 35, 3],
    [-6, 46, 2],
    [-52, 17, -12],
    [-72, 104, 38],
    [82, -12, 4],
    [29, -52, -5],
    [-12, -72, -6],
    [-56, -51, 0],
  ];
  button.onclick = () => {
    split = !split;
    button.textContent = split ? "Bring together" : "Spread bones";
    button.setAttribute("aria-pressed", String(split));
    for (let i = 0; i < P.length; i++)
      P[i] = rest[i] + (split ? 64 * shifts[tag[Math.floor(i / 3)]][i % 3] : 0);
    config.width = split ? 640 : 490;
    config.height = split ? 640 : 495;
    zoom = 1;
    dx = dy = 0;
    preview(-1);
    draw();
  };
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max(90 * ratio * ratio, scale * scale * 300))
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
