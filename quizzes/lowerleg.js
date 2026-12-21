// Both meshes retain their original alignment. Convert back to specimen
// coordinates for region tests, with y increasing down the leg.
function zone(x, y, z, nz, vertex) {
  y -= 42;
  z += 5;
  if (vertex >= config.fibulaStart) {
    let j = fibularRegion(x, y, z);
    return j < 0 ? -1 : j + config.fibulaOffset;
  }
  if (y < 14 && x > -19 && x < 1 && z > -12 && z < 18) return 4;
  if (y < 10 && z < 24 && z > -17) return x < -10 ? 2 : 3;
  if (y < 35 && y > 18 && x > 10 && x < 25 && z < -6) return 6;
  if (
    z > 28 &&
    ((x + 2) / 11) ** 2 + ((y - 42) / 19) ** 2 + ((z - 37) / 10) ** 2 < 1
  )
    return 5;
  if (y < 35) return x < -10 ? 0 : 1;
  if (y > 315 && x > 5 && z < 0 && z > -23) return 11;
  if (y > 326 && x < -23) return 12;
  if (y > 334 && x >= -23 && x <= 10 && z > -21 && z < 12) return 13;
  if (y > 44 && y < 103 && z < 2 && Math.abs(y - 55 + 2.35 * x) < 9) return 10;
  if (y < 62 || y > 305) return -1;
  if (
    y < 278 &&
    z > 35 - 0.1 * (y - 80) &&
    Math.abs(x + Math.max(0, y - 170) * 0.06) < 6
  )
    return 7;
  if (y > 83 && y < 289 && x > 5.5 - 0.018 * (y - 90) && z < 16) return 8;
  return 9;
}
function fibularRegion(x, y, z) {
  if (y < 26 && x > 26 && z < -6) return 1;
  if (y < 36 && x < 22 && z < -4) return 2;
  if (y < 46) return 0;
  if (y < 70) return 3;
  if (y > 336 && y < 361 && x < 13 && z > -20 && z < -3) return 7;
  if (y > 326) return 6;
  if (
    y > 84 &&
    y < 305 &&
    x < 22.4 - Math.min(7, Math.max(0, y - 130) * 0.062) &&
    z > -17
  )
    return 5;
  return 4;
}
function updateAngle() {
  const face =
    Math.abs(Math.sin(pitch)) > 0.998
      ? pitch < 0
        ? 4
        : 5
      : turns.findIndex(
          (t) => Math.cos(yaw - t) > 0.998 && Math.cos(pitch) > 0.998,
        );
  buttons.forEach((b, i) => b.classList.toggle("on", i === face));
  $("angle").textContent =
    (face < 0 ? "Free rotation" : buttons[face].textContent) +
    (split ? " · separated" : "");
  if (pair) {
    $("split").textContent = split ? "Together" : "Separate";
    $("split").setAttribute("aria-pressed", String(split));
  }
}
function orient(v) {
  yaw = turns[v] ?? 0;
  pitch = v === 4 ? -Math.PI / 2 : v === 5 ? Math.PI / 2 : 0;
  dx = dy = 0;
  zoom =
    v >= 4
      ? Math.min(2.6, W / (185 * Math.min(H / config.height, W / config.width)))
      : 1;
}
function view(v = 0) {
  split = pair && v >= 2;
  orient(v);
  selected = -1;
  preview(-1);
  draw();
}
function show(i) {
  selected = last = i;
  split = pair && side[i] >= 2;
  orient(side[i]);
  preview(-1);
  draw();
  const a = pins[i],
    factor = (anchor[i][1] < 150 || anchor[i][1] > 335 ? 3.7 : 2) / zoom;
  dx = (W / 2 - V[a]) * factor;
  dy = (H / 2 - V[a + 1]) * factor;
  zoom *= factor;
  draw();
  list();
}
function detail(y) {
  if (Math.abs(Math.sin(pitch)) > 0.5) pitch = 0;
  const k = Math.min(H / config.height, W / config.width);
  // Keep separated knees clear of the view controls on narrow screens.
  const usableWidth = Math.max(W * 0.52, W - 146 * ratio);
  zoom = Math.max(
    1,
    Math.min(3.2, usableWidth / ((split ? 184 : pair ? 110 : 90) * k)),
  );
  dx = 0;
  dy = (229 - y) * k * zoom;
  preview(-1);
  draw();
}
function setupViews() {
  $("knee").onclick = () => detail(87);
  $("ankle").onclick = () => detail(369);
  if (pair)
    $("split").onclick = () => {
      split = !split;
      dx = dy = 0;
      zoom = 1;
      preview(-1);
      draw();
    };
}

// Keep the two proximal facet dots on their own painted regions. Work in
// screen pixels so they separate by a similar amount at different zooms.
function placeVisiblePins(regions) {
  if (!pair || split) return;
  const tibia = 6,
    fibula = config.fibulaOffset + 2;
  if (!regions[tibia].length || !regions[fibula].length) return;
  const a = pins[tibia],
    b = pins[fibula];
  const gap = Math.hypot(V[b] - V[a], V[b + 1] - V[a + 1]);
  const shift = (21 * ratio - gap) / 2;
  if (shift <= 0) return;
  for (const id of [tibia, fibula]) {
    const pin = pins[id],
      sign = id === tibia ? 1 : -1;
    const targetX = V[pin] + sign * shift * 0.48;
    const targetY = V[pin + 1] - sign * shift * 0.9;
    let closest = Infinity;
    for (const byte of regions[id]) {
      const k = byte / 4,
        x = k % W,
        y = Math.floor(k / W);
      const distance = (x - targetX) ** 2 + (y - targetY) ** 2;
      if (distance < closest) {
        closest = distance;
        V[pin] = x;
        V[pin + 1] = y;
        V[pin + 2] = depth[k];
      }
    }
  }
}
