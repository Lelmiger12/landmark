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
// Typed recall uses the same timer, review list, score colors and practice pool.
let hard = false,
  target = -1,
  savedDots = true;
const recalling = () => hard && state === "quiz";
const answer = $("answer");
const chooseMode = (value) => {
  hard = value;
  $("regular").setAttribute("aria-pressed", String(!hard));
  $("hard").setAttribute("aria-pressed", String(hard));
  status();
};
$("regular").onclick = () => chooseMode(false);
$("hard").onclick = () => chooseMode(true);

function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]s\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a) /, "")
    .replace(/\bmetatarsophalangeal\b/g, "mtp")
    .replace(/\b(big toe|hallux)\b/g, "great toe")
    .replace(/\bmetacarpophalangeal\b/g, "mcp")
    .replace(/\bproximal interphalangeal\b/g, "pip")
    .replace(/\bdistal interphalangeal\b/g, "dip")
    .replace(/\binterphalangeal\b/g, "ip")
    .replace(/\b(pinky|pinkie|small finger)\b/g, "little")
    .replace(/\b(index|middle|ring|little) finger\b/g, "$1")
    .replace(
      /\b(first|second|third|fourth|fifth|[1-5](?:st|nd|rd|th)?)\b/g,
      (x) =>
        ["i", "ii", "iii", "iv", "v"][parseInt(x) - 1] ||
        { first: "i", second: "ii", third: "iii", fourth: "iv", fifth: "v" }[x],
    )
    .replace(/\b(i{1,3}|iv|v) (metacarpal|metatarsal)\b/g, "$2 $1")
    .replace(/\b(mcp|mtp|pip|dip|ip) joint\b/g, "$1")
    .replace(/\bi toe\b/g, "great toe")
    .replace(/\bv toe\b/g, "little toe")
    .replace(/\bof (?:the )?/g, "")
    .trim();
}
const aliases = {
  "Glenoid cavity": ["glenoid fossa"],
  "Scapular notch": ["suprascapular notch"],
  "Spine of scapula": ["scapular spine", "spine"],
  "Intertubercular sulcus": ["bicipital groove", "intertubercular groove"],
  "Radial groove": ["spiral groove"],
  "Dorsal tubercle of radius (Lister’s)": [
    "Lister's tubercle",
    "dorsal tubercle of radius",
    "dorsal tubercle",
  ],
  Olecranon: ["olecranon process"],
  Triquetrum: ["triquetral"],
  "Tibial tuberosity": ["tibial tubercle"],
  "Inferior articular surface of tibia": ["tibial plafond"],
  "Anterior border of tibia": ["tibial crest", "anterior crest of tibia"],
  "Apex of fibular head": ["styloid process of fibula"],
  "Groove for subclavius muscle": [
    "subclavian groove",
    "groove for subclavius",
  ],
  "Impression for costoclavicular ligament": [
    "costoclavicular impression",
    "rhomboid fossa",
  ],
};
const adjectives = {
  radius: "radial",
  ulna: "ulnar",
  tibia: "tibial",
  fibula: "fibular",
  femur: "femoral",
  humerus: "humeral",
  scapula: "scapular",
  clavicle: "clavicular",
};
function acceptedNames(label) {
  const names = [label, ...(config.aliases?.[label] || aliases[label] || [])];
  const base = label.toLowerCase();
  if (base.includes("margin")) names.push(base.replace("margin", "border"));
  if (base.includes(" · "))
    names.push(base.split(" · ").reverse().join(" of "));
  const digit = base.match(/^(thumb|index|middle|ring|little) (.+)$/);
  if (digit) names.push(digit[2] + " of " + digit[1]);
  for (const [bone, adj] of Object.entries(adjectives)) {
    const suffix = " of " + bone;
    if (base.endsWith(suffix)) {
      const short = base.slice(0, -suffix.length);
      names.push(adj + " " + short);
      if (config.name === bone) names.push(short);
    }
    if (base.startsWith(adj + " ")) {
      const short = base.slice(adj.length + 1);
      names.push(short + suffix);
      if (config.name === bone) names.push(short);
    }
    if (config.name === bone && !base.includes(adj) && !base.includes(bone)) {
      names.push(adj + " " + base, base + suffix);
    }
  }
  return new Set(names.map(normalizeName));
}
const answers = labels.map(acceptedNames);
function clue(i) {
  if (config.wide && /^[CTL]\d+$/.test(labels[i])) {
    const mid = { C: 4, T: 6, L: 3 }[labels[i][0]];
    return "Count from the top. Look in the " +
      (Number(labels[i].slice(1)) <= mid ? "upper" : "lower") + " part of this spinal region.";
  }
  if (config.stack && section(i) === 0) {
    const count = config.bounds.length - 1;
    return "Count from the top of the " + config.name + " region. This level is " +
      (i < count / 3 ? "in the upper third." : i < count * 2 / 3 ? "in the middle third." : "in the lower third.");
  }
  const words = labels[i]
    .toLowerCase()
    .match(/[a-z]+/g)
    .filter((w) => w.length > 2 && !["the", "for"].includes(w));
  const sentence = facts[i].split(/(?<=\.)\s/)[0];
  return sentence.replace(
    new RegExp("\\b(?:" + words.join("|") + ")\\b", "gi"),
    "____",
  );
}
function spelling(i) {
  // Keep the tested number hidden, including in sided rib names.
  const rib = labels[i].match(/^(?:(Left|Right) )?rib (\d+)$/i);
  if (rib) {
    const level = Number(rib[2]);
    const band = level <= 4 ? "upper" : level <= 8 ? "middle" : "lower";
    return "Look in the " + band + " third of the rib cage. Count down from the top.";
  }
  if (config.wide && /^[CTL]\d+$/.test(labels[i]))
    return labels[i][0] + " followed by its level. Count from the top of this section.";
  if (config.stack && section(i) === 0) {
    return labels[i][0] + " followed by a number. " + facts[i].split(". ")[0] + ".";
  }
  return labels[i].replace(/[A-Za-z]+/g, (word) =>
    /^(of|for|the)$/i.test(word)
      ? word
      : word[0].toUpperCase() + "_".repeat(word.length - 1),
  );
}
function feedback(message, kind = "") {
  $("feedback").textContent = message;
  $("feedback").dataset.kind = kind;
}
function hardStatus() {
  const live = recalling();
  $("difficulty").hidden = state !== "study";
  $("recall").hidden = !live;
  $("mode").hidden = live;
  document.body.classList.toggle("recalling", live);
  if (!hard) return;
  if (state === "study") {
    $("hint").textContent =
      config.wide ? "Name each bone. Include left or right for paired bones. Press Enter to submit." : "Pick a dot, type its name and press Enter. You get three tries and a hint after each miss.";
    $("start").textContent = "Start hard mode　→";
    return;
  }
  const missed = finished.filter((i) => scores[i] === 4).length;
  $("count").textContent = finished.length + " / " + total + " completed";
  if (!live) {
    dots = savedDots;
    $("hint").textContent =
      total -
      missed +
      " of " +
      total +
      " named within three tries. " +
      missed +
      " revealed. Select an answer to review it.";
    if (last >= 0)
      $("caption").textContent =
        scores[last] === 4
          ? "Answer revealed"
          : "Correct · Try " + scores[last] + " of 3";
    return;
  }
  const group = config.surface ? (config.groupNames ?? ["Bones", "Joints", "Landmarks"])[layer] : "";
  $("tag").textContent = "Hard mode" + (group ? "　/　" + group : "");
  $("title").textContent = target < 0 ? "Choose a dot" : "Name this structure";
  $("hint").textContent =
    target < 0
      ? "Select a white dot on the model. Rotate to find more."
      : config.wide ? "Include the anatomical side for paired bones. Press Enter." : "Type your answer and press Enter.";
  answer.hidden = target < 0;
  $("locate").textContent =
    target < 0 ? "Find an unanswered dot" : "Show selected dot";
  $("caption").textContent =
    last < 0
      ? "Hard mode"
      : scores[last] === 4
        ? "Answer revealed"
        : "Last answer";
  if (last < 0) {
    $("term").textContent = "Three tries per dot";
    $("note").textContent =
      "A miss unlocks a hint. After three misses, the answer appears here for review.";
  }
}
function chooseDot(i) {
  if (target >= 0) {
    answer.focus();
    return;
  }
  if (!queue.includes(i)) return;
  target = i;
  hover = -1;
  tries = 0;
  answer.value = "";
  feedback("Try 1 of 3");
  hardStatus();
  redraw();
  answer.focus();
}
$("locate").onclick = () => {
  const previous = last;
  show(target < 0 ? queue[0] : target);
  last = previous;
  explain(previous);
  selected = -1;
  preview(-1);
  const hint = $("hint").textContent;
  hardStatus();
  if (tries) $("hint").textContent = hint;
  if (target >= 0) answer.focus();
};
function shake() {
  const panel = document.querySelector("main");
  panel.getAnimations().forEach((a) => a.cancel());
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    panel.animate(
      [0, -6, 6, -5, 5, -3, 3, 0].map((x) => ({
        transform: "translateX(" + x + "px)",
      })),
      { duration: 500 },
    );
}
answer.onkeydown = (e) => {
  if (e.key !== "Enter" || e.isComposing) return;
  e.preventDefault();
  if (e.repeat || !recalling() || target < 0 || !answer.value.trim()) return;
  const i = target,
    ok = answers[i].has(normalizeName(answer.value));
  tries++;
  answer.value = "";
  if (!ok) {
    shake();
    if (tries < 3) {
      feedback("Incorrect · Next try " + (tries + 1) + " of 3", "wrong");
      $("hint").textContent =
        tries === 1 ? "Hint 1 · " + clue(i) : "Hint 2 · " + spelling(i);
      return;
    }
  }
  scores[i] = ok ? tries : 4;
  finished.push(i);
  queue.splice(queue.indexOf(i), 1);
  last = i;
  target = -1;
  selected = -1;
  hover = -1;
  answer.blur();
  const result = ok
    ? "Correct · Try " + tries + " of 3"
    : "Incorrect · 3 of 3 used";
  feedback(result + " · " + labels[i], ok ? "correct" : "wrong");
  tries = 0;
  if (!queue.length) {
    tick();
    state = "done";
  }
  explain(last);
  preview(-1);
  status();
  if (state === "done") {
    $("caption").textContent = result + (ok ? "" : " · Answer revealed");
    $("hint").textContent =
      result + " · " + labels[i] + ". " + $("hint").textContent;
  }
};

function draw() {
  pending = false;
  focusID = recalling() ? target : hover >= 0 ? hover : selected;
  render();
  ctx.putImageData(frame, 0, 0);
  for (let i of all) {
    if (recalling() && !scores[i] && !queue.includes(i)) continue;
    let hint = state === "quiz" && tries >= 3 && i === queue[0];
    if (!visible(i) || (!dots && !hint && i !== focusID && !scores[i]))
      continue;
    let a = pins[i],
      x = V[a],
      y = V[a + 1],
      r = ratio * (i === focusID ? 5.4 : zoom > 1.5 ? 4.8 : 3.6);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = wrong.has(i)
      ? "#798b9c"
      : colors[Math.min(3, scores[i] || 0)];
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
  config.onZoom?.();
  draw();
}
// Use the projected marker after the profile has drawn its preset view.
function closeup(i, factor) {
  const a = pins[i];
  if (a < 0 || V[a] < 0) return;
  config.closeup = state === "quiz";
  zoom = factor;
  dx = (W / 2 - V[a]) * factor;
  dy = (H / 2 - V[a + 1]) * factor;
  draw();
}
function explain(i) {
  const level = i >= 0 && config.name === "cervical" && section(i) > 0
    ? config.groupNames[section(i)] + " · " : "";
  $("term").textContent = i < 0 ? "Landmark notes" : level + labels[i];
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
  if (recalling()) {
    hover = -1;
    redraw();
    return;
  }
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
        ? (hard ? "Completed · " : "Found · ") + finished.length + " / " + total
        : "Review your answers";
  if (state === "quiz" && !finished.length)
    $("list").textContent = "Your answers will appear here.";
  const entries = state === "study" ? studyItems() : [...finished].reverse();
  for (let [position, i] of entries.entries()) {
    let b = document.createElement("button");
    b.className = "line" + (i === selected ? " on" : "");
    b.innerHTML =
      '<span style="color:' +
      (scores[i] ? colors[Math.min(3, scores[i])] : "#a3b6c9") +
      '">' +
      (scores[i] ? "●" : String(position + 1).padStart(2, "0")) +
      "</span>" +
      (config.stack && section(i) > 0 ? config.groupNames[section(i)] + " · " : "") +
      labels[i] +
      "<i>↗</i>";
    if (scores[i] === 4) b.append(" · Revealed");
    b.onclick = () => show(i);
    if ((config.surface || hard) && state === "quiz") b.disabled = true;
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
  if (config.closeup) {
    config.closeup = false;
    if (state === "quiz") view();
  }
  if (typeof handStatus === "function") handStatus();
  hardStatus();
  list();
}
function begin(pool = studyItems()) {
  if (hard && state === "study") savedDots = dots;
  queue = [...pool];
  for (let i = queue.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  if ((hard || config.stack || config.grouped) && config.surface) queue.sort((a, b) => section(a) - section(b));
  if (hard) {
    dots = true;
    target = -1;
    feedback("");
    answer.value = "";
  }
  total = queue.length;
  state = "quiz";
  last = -1;
  finished = [];
  scores = [];
  wrong.clear();
  tries = 0;
  if (hard) explain(-1);
  started = performance.now();
  tick();
  view();
  status();
}
function guess(i) {
  if (i < 0) return;
  if (state !== "quiz") {
    if (config.wide && layer < 0) return show(i);
    selected = last = i;
    preview(-1);
    list();
    return;
  }
  if (recalling()) return chooseDot(i);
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
  if (recalling()) {
    let best = ratio * 12,
      id = -1;
    for (const i of queue) {
      if (!visible(i)) continue;
      const a = pins[i],
        d = Math.hypot(V[a] - x, V[a + 1] - y);
      if (d < best) {
        best = d;
        id = i;
      }
    }
    return id;
  }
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
  config.onZoom?.();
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
$("fit").onclick = () => {
  zoom = 1;
  config.onZoom?.();
  view();
};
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
  if (hard) {
    if (state !== "study") dots = savedDots;
    target = -1;
    answer.value = "";
  }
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
