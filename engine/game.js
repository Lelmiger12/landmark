const $ = (id) => document.getElementById(id),
  canvas = $("model"),
  ctx = canvas.getContext("2d"),
  buttons = [...$("views").children],
  colors = ["#f8fcff", "#51e69a", "#ffce50", "#ff737f"],
  all = labels.map((_, i) => i);
let state = "study",
  dots = true,
  pan = false,
  last = config.initial,
  hover = -1,
  selected = config.initial,
  queue = [],
  finished = [],
  scores = [],
  tries = 0,
  started = 0,
  total = labels.length,
  wrong = new Set(),
  pending = false;
function draw() {
  pending = false;
  focusID = hover >= 0 ? hover : selected;
  render();
  ctx.putImageData(frame, 0, 0);
  for (let i of all) {
    let hint = state === "quiz" && tries >= 3 && i === queue[0];
    if (!visible(i) || (!dots && !hint && i !== focusID && !scores[i]))
      continue;
    let a = pins[i],
      x = V[a],
      y = V[a + 1],
      r = ratio * (i === focusID ? 5.4 : zoom > 1.5 ? 4.8 : 3.6);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = wrong.has(i) ? "#798b9c" : colors[scores[i] || 0];
    ctx.fill();
    ctx.lineWidth = ratio * 1.7;
    ctx.strokeStyle = "#173447";
    ctx.stroke();
    if (i === focusID || hint) {
      ctx.beginPath();
      ctx.arc(x, y, r + 4 * ratio, 0, 7);
      ctx.strokeStyle = hint ? "#ff916d" : "#38e6c4";
      ctx.lineWidth = 2.3 * ratio;
      ctx.stroke();
    }
  }
  updateAngle();
  $("fit").textContent = Math.round(100 * zoom) + "%";
}
function redraw() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(draw);
  }
}
function size() {
  if (!canvas.clientWidth || !canvas.clientHeight) return;
  ratio = Math.min(2, window.devicePixelRatio || 1);
  let w = (canvas.width = Math.round(canvas.clientWidth * ratio)),
    h = (canvas.height = Math.round(canvas.clientHeight * ratio));
  resizeBuffers(w, h, ctx.createImageData(w, h));
  dx = dy = 0;
  zoom = 1;
  draw();
}
function explain(i) {
  $("term").textContent = i < 0 ? "Landmark notes" : labels[i];
  $("note").textContent =
    i < 0
      ? "Hover over a region to preview its function. Move away to return to your last correct answer."
      : facts[i];
  $("caption").textContent =
    i < 0
      ? "Study tip"
      : state === "quiz" && hover < 0
        ? "Last correct answer"
        : state === "quiz" && !scores[i]
          ? "Anatomy clue"
          : "Landmark notes";
  if (state === "quiz" && i >= 0 && !scores[i])
    $("term").textContent = "What does it do?";
}
function preview(i) {
  if (hover === i && i >= 0) return;
  hover = i;
  explain(i >= 0 ? i : last);
  redraw();
}
setupViews();
function studyItems() {
  return typeof practicePool === "function" ? practicePool() : all;
}
function list() {
  $("list").replaceChildren();
  $("listTitle").textContent =
    state === "study"
      ? "Explore all " +
        studyItems().length +
        (config.surface ? " targets" : config.starts ? " bones" : " landmarks")
      : state === "quiz"
        ? "Found · " + finished.length + " / " + total
        : "Review your answers";
  if (state === "quiz" && !finished.length)
    $("list").textContent = "Your correct answers will appear here.";
  const entries = state === "study" ? studyItems() : [...finished].reverse();
  for (let [position, i] of entries.entries()) {
    let b = document.createElement("button");
    b.className = "line" + (i === selected ? " on" : "");
    b.innerHTML =
      '<span style="color:' +
      (scores[i] ? colors[scores[i]] : "#a3b6c9") +
      '">' +
      (scores[i] ? "●" : String(position + 1).padStart(2, "0")) +
      "</span>" +
      labels[i] +
      "<i>↗</i>";
    b.onclick = () => show(i);
    if (config.surface && state === "quiz") b.disabled = true;
    $("list").append(b);
  }
}
function tick() {
  let t = Math.floor((performance.now() - started) / 1000);
  $("time").textContent = [Math.floor(t / 60), t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function status() {
  parent.postMessage({ landmarkRound: state === "quiz" }, "*");
  $("stats").hidden = state === "study";
  $("count").textContent = finished.length + " / " + total + " found";
  $("acc").textContent =
    (finished.length
      ? Math.round(
          (100 * finished.filter((i) => scores[i] === 1).length) /
            finished.length,
        ) + "%"
      : "—") + " first try";
  $("again").hidden = state !== "done" || !finished.some((i) => scores[i] > 1);
  $("start").hidden = state === "quiz";
  $("tag").textContent =
    state === "study"
      ? "Interactive anatomy　/　3D"
      : state === "quiz"
        ? config.starts
          ? "Find the bone"
          : "Find the landmark"
        : "Round complete";
  $("title").textContent =
    state === "study"
      ? config.title
      : state === "quiz"
        ? labels[queue[0]]
        : finished.filter((i) => scores[i] === 1).length +
          " of " +
          total +
          " on the first try";
  $("hint").textContent =
    state === "study"
      ? config.studyHint ||
        "Drag the bone to rotate it. Tap a region or choose a landmark below to examine it."
      : state === "quiz"
        ? config.hint
        : "Select any answer below to review its location.";
  $("start").textContent =
    state === "study"
      ? "Start quiz　→"
      : $("again").hidden
        ? "Play again　→"
        : "Practice missed (" +
          finished.filter((i) => scores[i] > 1).length +
          ")　→";
  if (typeof handStatus === "function") handStatus();
  list();
}
function begin(pool = studyItems()) {
  queue = [...pool];
  for (let i = queue.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  total = queue.length;
  state = "quiz";
  last = -1;
  finished = [];
  scores = [];
  wrong.clear();
  tries = 0;
  started = performance.now();
  tick();
  view();
  status();
}
function guess(i) {
  if (i < 0) return;
  if (state !== "quiz") {
    selected = last = i;
    preview(-1);
    list();
    return;
  }
  if (scores[i] || wrong.has(i)) return;
  if (i !== queue[0]) {
    wrong.add(i);
    tries++;
    $("hint").textContent =
      "Try again. You selected the " + labels[i].toLowerCase() + ".";
    if (tries >= 3) {
      let saved = last;
      show(queue[0]);
      selected = -1;
      last = saved;
      preview(-1);
      $("hint").textContent = "Follow the orange ring to locate the landmark.";
    }
    redraw();
    return;
  }
  scores[i] = Math.min(3, tries + 1);
  tries = 0;
  wrong.clear();
  finished.push(queue.shift());
  selected = -1;
  last = i;
  if (!queue.length) {
    tick();
    state = "done";
  }
  preview(-1);
  status();
}
function hit(x, y) {
  if (config.starts)
    return Math.max(-1, map[Math.floor(y) * W + Math.floor(x)] ?? -1);
  if (config.hitRegion) return config.hitRegion(x, y);
  let id = -1,
    near = ratio * 12;
  if (dots || tries >= 3)
    for (let i of all) {
      if (!visible(i) || (!dots && i !== queue[0])) continue;
      let a = pins[i],
        d = Math.hypot(V[a] - x, V[a + 1] - y);
      if (d < near) {
        near = d;
        id = i;
      }
    }
  return id >= 0 ? id : (map[Math.floor(y) * W + Math.floor(x)] ?? -1);
}
function point(e) {
  let b = canvas.getBoundingClientRect();
  return [(e.clientX - b.left) * ratio, (e.clientY - b.top) * ratio];
}
function magnify(f, x = W / 2, y = H / 2) {
  let z = Math.min(5, Math.max(1, zoom * f));
  dx = ((dx + W / 2 - x) * z) / zoom + x - W / 2;
  dy = ((dy + H / 2 - y) * z) / zoom + y - H / 2;
  zoom = z;
  if (z === 1) dx = dy = 0;
  redraw();
}
let fingers = new Map(),
  moved = false,
  startXY,
  sliding = false;
function gap() {
  let [a, b] = fingers.values();
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  let pt = point(e);
  fingers.set(e.pointerId, pt);
  startXY = pt;
  moved = fingers.size > 1;
  sliding = pan || e.button === 2 || e.shiftKey;
  preview(-1);
};
canvas.onpointermove = (e) => {
  let [x, y] = point(e),
    prev = fingers.get(e.pointerId);
  if (!prev) {
    if (!fingers.size && e.pointerType !== "touch") {
      let i = hit(x, y);
      canvas.style.cursor = i >= 0 ? "pointer" : pan ? "move" : "grab";
      if (i !== hover) preview(i);
    }
    return;
  }
  if (!moved && Math.hypot(x - startXY[0], y - startXY[1]) < ratio * 4) return;
  moved = true;
  let before = fingers.size === 2 ? gap() : 0;
  fingers.set(e.pointerId, [x, y]);
  if (before) {
    let [a, b] = fingers.values();
    magnify(gap() / before, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    return;
  }
  let u = x - prev[0],
    v = y - prev[1];
  if (sliding) {
    dx += u;
    dy += v;
  } else {
    yaw += (u * 0.012) / ratio;
    pitch -= (v * 0.009) / ratio;
  }
  redraw();
};
canvas.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  if (!moved && !sliding && e.button === 0) guess(hit(...point(e)));
};
canvas.onpointercancel = (e) => {
  fingers.delete(e.pointerId);
  moved = true;
};
canvas.onpointerleave = () => preview(-1);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    preview(-1);
    magnify(Math.exp(-e.deltaY * 0.0015), ...point(e));
  },
  { passive: false },
);
canvas.ondblclick = () => view();
buttons.forEach((b, i) => (b.onclick = () => view(i)));
$("plus").onclick = () => magnify(1.3);
$("minus").onclick = () => magnify(1 / 1.3);
$("fit").onclick = () => view();
$("pan").onclick = () => {
  pan = !pan;
  $("pan").classList.toggle("on", pan);
};
$("mode").onclick = () => {
  dots = !dots;
  $("mode").textContent = dots ? "Hide dots" : "Show dots";
  redraw();
};
$("study").onclick = () => {
  state = "study";
  scores = [];
  finished = [];
  wrong.clear();
  tries = 0;
  last = config.initial;
  view();
  selected = config.initial;
  status();
  redraw();
};
$("start").onclick = () =>
  begin(
    $("again").hidden ? studyItems() : finished.filter((i) => scores[i] > 1),
  );
$("again").onclick = () => begin();
setInterval(() => {
  if (state === "quiz") tick();
}, 400);
size();
new ResizeObserver(size).observe(canvas);
status();
explain(config.initial);
