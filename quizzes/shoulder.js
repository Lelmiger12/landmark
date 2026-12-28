// Each system uses the same coordinate frame. Only the question pool changes.
const groups = config.profiles[config.profile];
const combined = groups.length === 6;
const pool = config.parts.filter(p => groups.includes(p.group));
config.labels = pool.map(p => p.name);
config.facts = pool.map(p => p.fact);
config.side = pool.map(p => p.side);
config.anchor = [];
const section = i => pool[i].group;
const tilts = [0,0,0,0,-Math.PI/2,Math.PI/2];
let layer = -1, autoDepth = combined, overlay = false;
function zone() { return -1; }

function practicePool() {
  const set = $("set").value;
  return set === "all" ? all : all.filter(i => section(i) === Number(set));
}
function setupViews() {
  const set = $("set");
  set.add(new Option("All " + pool.length + " targets", "all"));
  for (const g of groups) set.add(new Option(config.groupNames[g],g));
  set.hidden = groups.length === 1;
  $("auto").hidden = !combined;
  set.onchange = () => {
    autoDepth = combined && set.value === "all";
    config.initial = practicePool()[0];
    $("study").click();
  };
  $("auto").onclick = () => {
    autoDepth = !autoDepth;
    if (autoDepth) {
      set.value = "all";
      config.initial = 0;
      list();
      depthAtZoom();
    }
    syncControls();
    redraw();
  };
  config.surface = (a,b,c,h,f,g) => tag[h>=f && h>=g ? a : f>=g ? b : c];
  config.tint = new Array(tag.length);
  config.onZoom = () => {
    if (state === "study" && autoDepth) depthAtZoom();
  };
  setLayer(section(0),autoDepth);
}
function syncControls() {
  $("auto").setAttribute("aria-pressed",String(autoDepth));
  $("auto").textContent = autoDepth ? "Auto depth · on" : "Auto depth · off";
  $("part").textContent = config.groupNames[layer];
  const neuro = layer===2 || layer===3;
  $("band").textContent = (overlay && neuro ? "Nerves + arteries" : config.groupNames[layer]) +
    (neuro ? " · Simplified paths" : "");
}
function depthAtZoom() {
  const next = zoom < 1.25 ? 0 : zoom < 1.6 ? 1 : zoom < 2.1 ? 2 : zoom < 2.75 ? 4 : 5;
  if (layer === next && overlay) return;
  setLayer(next,true);
  last = selected = -1;
  preview(-1);
  list();
}
function setLayer(next,mixed=false) {
  if (next === layer && overlay === mixed) return;
  layer = next;
  overlay = mixed;
  savedPose = "";
  selected = hover = -1;
  const landmarks = pool.filter(p=>p.group===5);
  const pieces = config.parts.filter(p=>p.start!==undefined);
  pieces.forEach((p,index)=>{
    const end = pieces[index+1]?.start ?? tag.length;
    const bone = p.group===4 || p.group===-1;
    const shown = bone || p.group===layer ||
      (mixed && (layer===0 || layer===1 && p.group>0 || layer===2 && p.group===3));
    const active = p.group>=0 && p.group===layer || (mixed && layer===2 && p.group===3);
    const id = shown ? (active ? pool.indexOf(p) : -1) : -3;
    tag.fill(id,p.start,end);
    const shade = bone && (layer<4 || p.group===-1) ? [0.61,0.73,0.79] : p.color;
    config.tint.fill(shade,p.start,end);
    if (!bone || layer!==5) return;
    for (const mark of landmarks.filter(m=>m.bone===index)) {
      const [x,y,z] = mark.center;
      const targetIndex = pool.indexOf(mark);
      for (let j=p.start; j<end; j++) {
        const k=3*j;
        if ((P[k]/64-x)**2+(P[k+1]/64-y)**2+(P[k+2]/64-z)**2 < mark.radius**2)
          tag[j]=targetIndex;
      }
    }
  });
  syncControls();
}
function handStatus() {
  const studying = state==="study";
  $("set").disabled = !studying;
  $("auto").hidden = !combined || !studying;
  const next = studying ? section(config.initial) : state==="quiz" ? section(queue[0]) : layer;
  if (layer!==next || overlay !== (studying && autoDepth)) {
    yaw=pitch=dx=dy=0; zoom=1;
    setLayer(next,studying && autoDepth);
  }
  if (studying) {
    selected=last=config.initial;
    explain(last);
    $("hint").textContent = combined ? "Zoom through layers with Auto depth, or pick a practice set. Quiz rounds hold each layer steady." : config.studyHint;
  } else if (state==="quiz") {
    $("tag").textContent = "Find the structure · "+config.groupNames[layer];
  }
  redraw();
}
function view(v=0) {
  yaw=turns[v]; pitch=tilts[v]; dx=dy=0;
  if (!autoDepth || state!=="study") zoom=1;
  selected=-1;
  preview(-1);
  draw();
}
function show(i) {
  if (state==="study") autoDepth=false;
  setLayer(section(i));
  syncControls();
  view(side[i]);
  selected=last=i;
  preview(-1);
  draw();
  if (section(i) === 5) closeup(i, 2);
  list();
}
function updateAngle() {
  const face = turns.findIndex((t,i) => tilts[i] !== 0
    ? Math.cos(pitch-tilts[i])>0.998 && Math.cos(yaw)>0.998
    : Math.cos(yaw-t)>0.998 && Math.cos(pitch)>0.998);
  buttons.forEach((b,i)=>b.classList.toggle("on",i===face));
  $("angle").textContent = face<0 ? "Free rotation" : buttons[face].textContent;
}
// Keep dots inside the visible silhouette, even on overlapping bones.
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (pixels.length < Math.max((config.region ? 4 : 10) * ratio * ratio, scale * scale * 8))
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
