const first = config.name === "ulna" ? 12 : 0,
  end = first + config.labels.length;
function zone(x, y, z) {
  let j = identify(x, y, z);
  if (j >= 9) j += 3; // Reserve slots 9–11 for the radial joint surfaces.
  if (x>0) {
    const radius = Math.hypot(x-37,z);
    if (y<61 && radius<12) j=10;
    else if (y<68 && y>56 && radius>13 && (z<0 || x<26)) j=9;
    // Oblique distal joint surface facing the proximal carpal row.
    if (y>432+.44*(x-18) && ((x-29)/17)**2+(z/15)**2<1) j=11;
  } else {
    if (x>-28 && ((y-88)/17)**2+((z+0.03*(y-89))/5.5)**2<1) j=23;
    if (x>-31 && ((y-434)/10)**2+(z/17)**2<1) j=24;
  }
  return j < first || j >= end ? -1 : j - first;
}
function identify(x, y, z) {
  if (x > 0) {
    if (y < 71 + 0.07 * (x - 35)) return 0;
    if (y < 90) return 1;
    if (
      y < 127 &&
      ((x - 18) / 11) ** 2 + ((y - 104) / 19) ** 2 + (z / 13) ** 2 < 1.1
    )
      return 2;
    if (y > 398) {
      if (x < 12 && y > 417 && y < 438 && z > -6) return 5;
      if (x > 44 && y > 436 + 0.2 * (50 - x)) return 6;
      if (((x - 36) / 6) ** 2 + ((y - 421) / 14) ** 2 < 1 && z < -11) return 7;
      return -1;
    }
    if (y < 124) return -1;
    let left = 35 - (y < 270 ? 0.086 : 0.001 * (y - 270)) * Math.abs(y - 270);
    if (x < left + 3.6 && y < 382) return 4;
    if (z < -5 && Math.abs(x - left - 19) < 3.4 && y > 144 && y < 348) return 8;
    return 3;
  }
  if (y < 21 || (y < 52 && z < -10)) return 9;
  if (y < 50 && z > 0) return 10;
  if (y >= 51 && y < 73 && x > -20 && z < 21 && z > -6) return 12;
  if (y < 69 && z > 14) return 11;
  if (y < 112 && ((x + 39) / 12) ** 2 + ((y - 82) / 20) ** 2 < 1 && z > 4)
    return 13;
  if (y > 72 && y < 122 && x > -26 && Math.abs(z + 5 + 0.21 * (y - 72)) < 4.8)
    return 19;
  if (y > 423 && z < -3 && x > -41 && x < -26) return 17;
  if (y > 419) return 16;
  if (y < 98 || y > 398) return -1;
  let right = -25 + 0.026 * Math.max(0, y - 140),
    back = -33 + 0.046 * Math.max(0, y - 138) + 0.05 * Math.max(0, y - 247);
  if (y > 121 && x > right - 3.6) return 15;
  if (z < back + 3.6) return 18;
  return 14;
}

function tilt(v) { return v===4 ? -Math.PI/2 : v===5 ? Math.PI/2 : 0; }
function updateAngle() {
  let face = turns.findIndex(
    (t,i) => Math.cos(yaw - t) > 0.998 && Math.cos(pitch-tilt(i)) > 0.998,
  );
  buttons.forEach((b, i) => b.classList.toggle("on", face === i));
  $("angle").textContent =
    (face < 0 ? "Free rotation" : buttons[face].textContent) +
    (split ? " · separated" : "");
}
function view(v = 0) {
  split = pair && v >= 2;
  yaw = turns[v];
  pitch = tilt(v); dx = dy = 0;
  zoom = v>=4 ? Math.min(2.3,W/((pair?190:114)*Math.min(H/493,W/176))) : 1;
  selected = -1;
  preview(-1);
  draw();
}
function show(i) {
  selected = last = i;
  split = pair && side[i] >= 2;
  yaw = turns[side[i]];
  pitch = tilt(side[i]);
  zoom = anchor[i][1] < 130 || anchor[i][1] > 395 ? 3.6 : 2.35;
  let k = Math.min(H / 493, W / 176) * zoom;
  dx =
    (-(
      world(P[pins[i]] / 64) * 64 * Math.cos(yaw) +
      64 * spreadX(P[pins[i]] / 64) +
      P[pins[i] + 2] * Math.sin(yaw)
    ) /
      64) *
    k;
  dy = -((P[pins[i]+1]/64-229)*Math.cos(pitch) - P[pins[i]+2]/64*Math.sin(pitch))*k;
  preview(-1);
  draw();
  list();
}
function detail(y) {
  zoom = pair ? Math.min(3.2, W / (158 * Math.min(H / 493, W / 176))) : 3.2;
  dx = 0;
  dy = (229 - y) * Math.min(H / 493, W / 176) * zoom;
  pitch = 0;
  preview(-1);
}
function setupViews() {
  $("hip").onclick = () => detail(72);
  $("knee").onclick = () => detail(388);
}
