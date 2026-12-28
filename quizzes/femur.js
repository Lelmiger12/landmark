function zone(x, y, z) {
  if (y < 162) {
    if (x > 31 && ((y - 26) / 5) ** 2 + ((z - 14) / 5) ** 2 < 1) return 15;
    if (x > 6 && Math.hypot(x - 21, y - 26, z - 13) < 23.5 && y - 0.79 * x < 32)
      return 0;
    if (
      y < 53 &&
      x < -12 &&
      x > -24 &&
      z < -3 &&
      z > -23 &&
      ((x + 18) / 6.5) ** 2 + ((y - 39) / 9) ** 2 < 1
    )
      return 16;
    // Posterior neck groove, quadrate tubercle and crest, in that priority.
    if (z < 0 && z > -16 && ((x+1)/14)**2 +
        ((y-45+.28*x-.009*x*x)/3.7)**2 < 1) return 17;
    if (z < -19 && ((x+17-.33*(y-56))/5)**2 + ((y-56)/6)**2 < 1) return 18;
    const crest = -14 + .54*(y-58) + .005*(y-58)**2;
    if (z < -10 - .27*(y-40) && ((x-crest)/4)**2 + ((y-59)/22)**4 < 1) return 5;
    if (
      y > 69 &&
      y < 96 &&
      x > -9 &&
      z < -6 &&
      ((x - 2) / 12) ** 2 + ((y - 82) / 13) ** 2 < 1.15
    )
      return 3;
    if (
      y > 32 &&
      y < 77 &&
      z > 6 &&
      ((x + 11 - .47*(y-54) - .004*(y-54)**2) / 4.2) ** 2 + ((y - 54) / 23) ** 4 < 1
    )
      return 4;
    if (y < 68 && x < -17) return 2;
    if (x >= -17 && y < 64 && y + 0.74 * x < 63 && y > 22) return 1;
    if (
      y > 81 &&
      y < 156 &&
      z < -5 &&
      ((x + 21 - 0.022 * (y - 110)) / 4.8) ** 2 + ((y - 118) / 37) ** 4 < 1
    )
      return 6;
    if (
      y > 89 &&
      y < 153 &&
      z < -3 &&
      ((x + 11 + .115*(y-116) - .0016*(y-116)**2) / 3.3) ** 2 + ((y - 119) / 32) ** 4 < 1
    )
      return 19;
    if (
      y > 73 &&
      y < 155 &&
      ((x + 3 + .0017*(y-91)**2)/3.2)**2 + ((y-114)/41)**4 < 1 &&
      Math.abs(z - 7 + 0.214 * (y - 73)) < 5.2
    )
      return 20;
  }
  if (
    y > 146 &&
    y < 332 &&
    z < 5 &&
    Math.abs(x + 14 + Math.max(0, 185 - y) * 0.08) < 4.1
  )
    return 7;
  if (y >= 327 && y <= 418) {
    let m = -11 + 0.25 * (y - 327) + 0.0032 * Math.max(0, y - 365) ** 2,
      l = -14 - 0.101 * (y - 327) - 0.0021 * Math.max(0, y - 375) ** 2;
    if (z < 12 && ((x-m)/3.6)**2 + ((y-372)/46)**6 < 1) return 21;
    if (z < 9 && ((x-l)/3.6)**2 + ((y-372)/46)**6 < 1) return 22;
    if (z < 10 && x > l && x < m && y < 415) return 8;
  }
  if (y > 399) {
    if (Math.abs(x) > 27 && ((y - 424) / 14) ** 2 + ((z - 3) / 18) ** 2 < 1)
      return x < 0 ? 9 : 10;
    if (z > 12 && ((x + 3) / 18) ** 2 + ((y - 431) / 16) ** 2 < 1) return 11;
    if (
      y > 413 &&
      y < 447 &&
      Math.abs(x) < 10 + 0.08 * (y - 431) - 0.035 * Math.max(0, 427 - y) ** 2 &&
      z < 3 &&
      z > -24
    )
      return 12;
    if (y >= 414 && (z < -10 || y > 439)) return x < 0 ? 13 : 14;
  }
  return -1;
}

function updateAngle() {
  let face = turns.findIndex(
    (t) => Math.cos(yaw - t) > 0.998 && Math.cos(pitch) > 0.998,
  );
  buttons.forEach((b, i) => b.classList.toggle("on", face === i));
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
  selected = last = i;
  yaw = i === 16 ? Math.PI * 1.24 : i === 20 ? Math.PI * 1.32 : turns[side[i]];
  pitch = 0;
  zoom = i >= 15 || i === 5 ? 3.6 : 2.35;
  let k = Math.min(H / 493, W / 176) * zoom;
  dx =
    (-(P[pins[i]] * Math.cos(yaw) + P[pins[i] + 2] * Math.sin(yaw)) / 64) * k;
  dy = -(P[pins[i] + 1] / 64 - 229) * k * 0.91;
  preview(-1);
  draw();
  list();
}
function detail(y) {
  zoom = 3.2;
  dx = 0;
  dy = (229 - y) * Math.min(H / 493, W / 176) * zoom;
  pitch = 0;
  preview(-1);
}
function setupViews() {
  $("hip").onclick = () => detail(72);
  $("knee").onclick = () => detail(388);
}
