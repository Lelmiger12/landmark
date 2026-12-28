function zone(x, y, z, nz) {
  if (((x+112)/12)**2 + ((y-86)/10)**2 + ((z-23)/16)**2 < 1) return 18;
  if (((x+92+.1*(y-135))/12)**2+((y-135)/40)**2<1 && z>22) return 19;
  if (y < 130) {
    if (
      ((x + 139) / 18) ** 2 + ((y - 16) / 14) ** 2 + ((z + 6) / 13) ** 2 < 1 &&
      x > -158
    )
      return 1;
    if (x < -107 && z < Math.min(7, -35 + (70 - y)) && y < 112) return 0;
    if (((x + 27) / 15) ** 2 + ((y - 87) / 15) ** 2 + ((z - 30) / 25) ** 2 < 1)
      return 5;
    if (x < -32 && z > 43 && y < 93) return 2;
    if (x < -55 && z > 14 && y < 80) return 2;
  }
  if (
    y > 162 &&
    y < 208 &&
    ((x + 120) / 20) ** 2 + ((y - 187) / 13) ** 2 + ((z - 14) / 21) ** 2 < 1
  )
    return 4;
  if (
    y > 77 &&
    y < 181 &&
    x < -102 - 0.22 * Math.max(0, y - 125) &&
    ((z - 14 - 0.13 * (140 - y)) / (y < 110 ? 34 : 39)) ** 2 +
      ((y - 133) / 56) ** 2 <
      1
  )
    return 3;
  if (
    x < -34 &&
    ((x + 64) / 15) ** 2 + ((y - 118) / 16) ** 2 + ((z + 20) / 37) ** 2 < 1
  )
    return 17;
  if (
    x < -46 &&
    y > 75 &&
    y < 203 &&
    z > -26 &&
    ((x + 104) / 51) ** 2 + ((y - 137) / 71) ** 2 < 1.08
  )
    return 16;
  if (((x - 98) / 33) ** 2 + ((y - 23) / 25) ** 2 < 1 && z > 13) return 8;
  if (y < 96 && x >= -20 && x < 91 && z > 10 && y < 84 - 0.57 * x) return 7;
  if (y > 394 && y > 409 + 0.002 * (x - 130) ** 2) return 12;
  let left =
    y < 200
      ? -130 + 1.72 * (y - 180)
      : y < 240
        ? -95 + 1.25 * (y - 200)
        : y < 320
          ? -45 + 0.98 * (y - 240)
          : y < 400
            ? 34 + 0.41 * (y - 320)
            : 67 + 0.7 * (y - 400);
  if (y >= 185 && x < left + 22) return 6;
  let right =
    y < 40
      ? 116 + 1.85 * (y - 20)
      : y < 120
        ? 157 + 0.56 * (y - 40)
        : y < 310
          ? 204
          : 204 - 0.2 * (y - 310);
  if (y > 28 && x > right - 17) return 11;
  if (
    y < 177 &&
    (nz < 0 || z < -32 || x < -15) &&
    z < -23 &&
    y < 98 + 0.31 * x + Math.max(0, -x) * 0.56 &&
    x < 193
  )
    return 14;
  if (
    y < 175 &&
    nz < 0 &&
    z < -13 &&
    x > 115 &&
    y < 144 + 0.45 * (x - 150) &&
    y > 100 + 0.26 * (x - 144)
  )
    return 14;
  if (y < 116 && z > -23 && nz < 0 && x > -40 && y < 84 + 0.25 * x) return 13;
  if (y < 100 && x < -18 && z < -20) return 14;
  if (y < 90 && x < -24 && z > 23) return 2;
  if (nz > 0) {
    if (
      x > 27 &&
      x < 183 &&
      ((y - (210 + .54*x + .0009*(x-105)**2)) / 7.5) ** 2 + ((x - 105) / 79) ** 6 < 1
    )
      return 10;
    return 9;
  }
  return 15;
}

function updateAngle() {
  let face = turns.findIndex(
    (t, i) =>
      Math.cos(yaw - t) > 0.998 &&
      Math.cos(pitch + (i === 4 ? Math.PI / 2 : 0)) > 0.998,
  );
  buttons.forEach((b, i) => b.classList.toggle("on", face === i));
  $("angle").textContent =
    face < 0 ? "Free rotation" : buttons[face].textContent;
}
function view(v = 0) {
  yaw = turns[v];
  pitch = v === 4 ? -Math.PI / 2 : 0;
  dx = dy = 0;
  zoom = 1;
  selected = -1;
  preview(-1);
  draw();
}
function center(x, y, z, k) {
  let c = Math.cos(yaw),
    s = Math.sin(yaw);
  zoom = k;
  let u = Math.min(H / 570, W / 510) * k;
  dx = -(x * c + z * s) * u;
  dy = -((y - 229) * Math.cos(pitch) - (z * c - x * s) * Math.sin(pitch)) * u;
  preview(-1);
  draw();
}
function show(i) {
  selected = last = i;
  yaw = turns[side[i]];
  pitch = 0;
  if (i === 1) {
    yaw = -0.55;
    pitch = -0.5;
  }
  if (i === 5) {
    yaw = -0.16;
    pitch = -0.42;
  }
  if (i === 17) {
    yaw = 2.92;
    pitch = 0.18;
  }
  let a = pins[i];
  center(
    P[a] / 64,
    P[a + 1] / 64,
    P[a + 2] / 64,
    [
      1.8, 3.7, 2.1, 2.5, 3.5, 3.6, 1.45, 2.1, 2.4, 1.3, 2, 1.3, 2.2, 1.95,
      1.44, 1.32, 2.8, 3.3, 3.8, 2.8,
    ][i],
  );
  list();
}
function setupViews() {
  $("hip").onclick = () => {
    yaw = Math.PI / 2;
    pitch = 0;
    center(-112, 119, 0, 1.93);
  };
  $("knee").onclick = () => {
    yaw = Math.cos(yaw) < 0 ? Math.PI : 0;
    pitch = 0;
    center(49, 233, 0, 1.29);
  };
}
