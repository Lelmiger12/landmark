const edges = [
  [-21, 46],
  [-26, 45],
  [-30, 33],
  [-35, 18],
  [-42, 3],
  [-44, -6],
  [-40, -3],
  [-33, 6],
  [-23, 16],
  [-12, 24],
  [-2, 30],
  [5, 35],
  [8, 38],
  [10, 40],
  [9, 39],
  [2, 38],
  [-7, 33],
  [-11, 29],
  [-18, 25],
  [-26, 22],
  [-38, 22],
];
function zone(x, y, z) {
  y -= 229;
  if (x < -216 + 0.18 * Math.abs(y - 16) && y > -6 && y < 36) return 0;
  if (x > 213 - 0.14 * Math.abs(y) && z < 30) return 2;
  if (x <= -200 || x >= 200) return -1;
  let t = (x + 200) / 20,
    j = Math.floor(t),
    a = edges[j],
    b = edges[j + 1],
    lo = a[0] + (b[0] - a[0]) * (t - j),
    hi = a[1] + (b[1] - a[1]) * (t - j),
    p = (y - lo) / (hi - lo);
  if (z < 0) {
    if (((x + 108) / 18) ** 2 + ((y + 35) / 11) ** 2 < 1 && z < -10) return 6;
    if (
      ((x + 151) / 35) ** 2 + ((y + 31 + (x + 118) * .55 - .002*(x+151)**2) / 7) ** 2 < 1 &&
      z < -6
    )
      return 5;
    if (
      ((x - 142) / 42) ** 2 + ((y - 3 + 0.21 * (x - 142)) / 13) ** 2 < 1 &&
      z < -11
    )
      return 8;
    if (((x - 5) / 90) ** 4 + ((p - .49 + .000009*(x-5)**2) / .15) ** 2 < 1 && z < -6) return 7;
  }
  if (x > -185 && x < 178) {
    if (p < 0.15) return 3;
    if (p > 0.85) return 4;
  }
  return x > -135 && x < 130 ? 1 : -1;
}

function updateAngle() {
  let face =
    Math.cos(yaw) > 0.998
      ? turns.findIndex((t) => Math.cos(pitch - t) > 0.998)
      : -1;
  if (Math.cos(pitch) > 0.998 && Math.abs(Math.sin(yaw)) > 0.998)
    face = Math.sin(yaw) > 0 ? 4 : 5;
  buttons.forEach((b, i) => b.classList.toggle("on", face === i));
  $("angle").textContent =
    face < 0 ? "Free rotation" : buttons[face].textContent;
}
function orient(i) {
  yaw = i === 4 ? Math.PI / 2 : i === 5 ? -Math.PI / 2 : 0;
  pitch = i < 4 ? turns[i] : 0;
}
function view(v = 0) {
  orient(v);
  dx = dy = 0;
  zoom = 1;
  selected = -1;
  preview(-1);
  draw();
}
function show(i) {
  selected = last = i;
  orient(side[i]);
  zoom = i === 1 ? 1.45 : 3;
  let k = Math.min(H / 245, W / 525) * zoom,
    a = pins[i],
    x = P[a] / 64,
    y = P[a + 1] / 64 - 229,
    z = P[a + 2] / 64;
  dx = -(x * Math.cos(yaw) + z * Math.sin(yaw)) * k;
  dy = -(y * Math.cos(pitch) - z * Math.sin(pitch)) * k;
  preview(-1);
  draw();
  list();
}
function detail(x) {
  zoom = 2.6;
  dx = -x * Math.min(H / 245, W / 525) * zoom * Math.cos(yaw);
  dy = 0;
  preview(-1);
}
function setupViews() {
  $("hip").onclick = () => detail(-150);
  $("knee").onclick = () => detail(150);
}
