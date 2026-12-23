function zone(x, y, z) {
  if (z < -5 && ((x+25)/5)**2 + ((y-427)/14)**2 < 1) return 23;
  if (y>49 && y<106 && z>6 && Math.abs(x-1-(y-49)*.19)<3.4) return 24;
  if (y>47 && y<90 && z>5 && Math.abs(x+13-(y-47)*.25)<3) return 25;
  if (y < 92) {
    let h = -0.68 * x - 0.62 * (y - 32) - 0.4 * (z + 6);
    if (h > 9) return 0;
    if (h > 4 && y < 64) return 1;
    if (z > 11 && y > 25 && y < 67 && Math.abs(x + 11 - 0.18 * (y - 37)) < 3.4)
      return 5;
    if (y < 58 && y > 24 && z > 10 && x < -12) return 4;
    if (y < 56 && x > -8 && z > -27) return 3;
    if (y >= 60 && y < 84) return 2;
    return -1;
  }
  if (y > 352) {
    if (x < -26 && y >= 414 && y < 444) return 16;
    if (x > 30 && y >= 416 && y < 439) return 17;
    if (y >= 426 && x > 5 && z > 1) return 19;
    if (y >= 426 && x >= -28 && x <= 6 && (z > 2 || y > 433)) return 18;
    if (
      z < -0.25 - Math.max(0, 424 - y) * 0.32 &&
      ((x + 4) / 16) ** 2 + ((y - 421) / 13) ** 2 < 1
    )
      return 22;
    if (z >= -2 && ((x + 8) / 10) ** 2 + ((y - 416) / 10) ** 2 < 1) return 14;
    if (z > -6 && ((x - 16) / 8) ** 2 + ((y - 417) / 8) ** 2 < 1) return 15;
    if (y < 418 && Math.abs(x) > 6 + Math.max(0, y - 377) * 0.31)
      return x < 0 ? 12 : 13;
    return -1;
  }
  let cx = 9 - Math.abs(y - 206) * 0.042,
    cz = Math.max(-15, 10 - y * 0.09),
    u = x - cx,
    v = z - cz;
  if ((x + 2) ** 2 + (y - 260) ** 2 + (z + 7) ** 2 < 25) return 11;
  if (y > 169 && y < 239 && u > 7 + Math.abs(y - 185) * 0.075 && v > -5)
    return 10;
  if (v < -2 && Math.abs(y - 199 - 2.8 * u) < 12) return 21;
  if (u < -8 && Math.abs(v) < 4) return 8;
  if (v < -3) return 20;
  if (Math.abs(u - 1) < 2.5 && v > 5) return 9;
  return u < 1 ? 6 : 7;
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
  yaw = turns[side[i]];
  pitch = 0;
  zoom = i >= 12 || i < 6 || i === 11 ? 3.6 : 2.35;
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
