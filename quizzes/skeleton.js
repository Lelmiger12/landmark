// Each bone occupies contiguous vertex and triangle ranges in the adult model.
const section = i => config.groups[i];
const tilts = [0,0,0,0,-Math.PI/2,Math.PI/2];
let rest, layer = -2;
// The front view superimposes the hyoid on the vertebral bodies.
const neck = config.groupNames.indexOf("Neck");
const defaultView = () => layer === neck ? 2 : 0;
function zone() { return -1; }
function practicePool() {
  const set = $("set").value;
  if (set === "all") return all;
  if (set === "axial") return all.slice(0,80);
  if (set === "limbs") return all.slice(80);
  return all.filter(i=>section(i) === Number(set));
}
function setupViews() {
  rest = P.slice();
  config.surface = a => tag[a];
  for (const i of all) tag.fill(i,config.starts[i],config.starts[i+1]);
  $("set").onchange = () => {
    config.initial = practicePool()[0];
    $("study").click();
  };
  $("overview").onclick = () => {
    frameRegion(-1);
    view();
    selected = last = -1;
    explain(-1);
    list();
  };
  frameRegion(-1);
}
function frameRegion(next) {
  if (layer === next) return;
  layer = next;
  const [first,end] = layer < 0 ? [0,labels.length] : config.ranges[layer];
  // Region extents are measured in the immutable full-body coordinates.
  // Restoring from that buffer prevents cumulative drift across rounds.
  config.vertexStart = config.starts[first];
  config.vertexEnd = config.starts[end];
  config.faceStart = config.stops[first];
  config.faceLimit = config.stops[end];
  const low = [Infinity,Infinity,Infinity], high = low.map(x=>-x);
  for (let k=config.vertexStart*3;k<config.vertexEnd*3;k++){
    const axis=k%3;
    low[axis]=Math.min(low[axis],rest[k]);
    high[axis]=Math.max(high[axis],rest[k]);
  }
  const factor=390*64/Math.max(...high.map((x,j)=>x-low[j]));
  for (let k=config.vertexStart*3;k<config.vertexEnd*3;k++){
    const axis=k%3;
    P[k]=(rest[k]-(high[axis]+low[axis])/2)*factor+(axis===1?229*64:0);
  }
  $("part").textContent = layer<0 ? "Adult skeleton" : config.groupNames[layer];
  $("overview").hidden = state!=="study" || layer<0;
  savedPose="";
  selected=hover=-1;
  yaw=turns[defaultView()];
  dx=dy=0;
  pitch=layer>=11 ? tilts[4] : 0;
  zoom=1;
}
function handStatus(){
  $("set").disabled=state!=="study";
  if (state==="quiz") {
    frameRegion(section(queue[0]));
    $("tag").textContent="Find the bone · "+config.groupNames[layer];
  } else if(state==="study") {
    const set=$("set").value;
    frameRegion(Number.isInteger(Number(set)) ? Number(set) : -1);
    selected=last=layer<0 ? -1 : config.initial;
    explain(last);
  }
  $("overview").hidden=state!=="study" || layer<0;
  redraw();
}
function show(i) {
  frameRegion(section(i));
  view(side[i]);
  selected=last=i;
  preview(-1);
  draw();
  if (i === 8 || i === 9) closeup(i, 2.3);
  list();
}
function updateAngle() {
  const face = turns.findIndex((t,i) => tilts[i] !== 0
    ? Math.cos(pitch-tilts[i])>0.998 && Math.cos(yaw)>0.998
    : Math.cos(yaw-t)>0.998 && Math.cos(pitch)>0.998);
  buttons.forEach((b,i)=>b.classList.toggle("on",i===face));
  $("angle").textContent = face<0 ? "Free rotation" : buttons[face].textContent;
}
function view(v=defaultView()) {
  yaw=turns[v]; pitch=tilts[v]; dx=dy=0; zoom=1;
  selected=-1;
  preview(-1);
  draw();
}
function placeVisiblePins(regions) {
  regions.forEach((pixels, i) => {
    const v = P.length + 3 * i;
    pins[i] = v;
    V[v] = -1;
    if (layer < 0 || pixels.length < Math.max(3, 3 * ratio * ratio))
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
