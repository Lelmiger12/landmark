"use strict";
const Option=class{};
const matchMedia=()=>({matches:false})
const fs=require('fs'),assert=require('node:assert/strict')

const html=fs.readFileSync('index.html','utf8'),offline={},json=JSON.stringify
const {buildQuiz,files}=eval(html.slice(html.indexOf('const shared ='),html.indexOf('let loadingQuiz;'))+';({buildQuiz,files})')
// Run the actual quiz renderer in memory with a minimal canvas and DOM.
const cards = [...html.matchAll(/<button[^>]+id="play3(\w+)"/g)]
  .map(m => m[1].toLowerCase())
  .filter(k => !/^(shoulder|forearm|wristhand)/.test(k) || k.endsWith("bones"));
assert(cards.includes("skeleton"));
let count = 0;
;(async()=>{for(let key of cards){
for(const p of files(key)) offline[p]=fs.readFileSync(p,'utf8')
const page=await buildQuiz(key)
assert.ok(page.includes('id="model"'))
let code=page.split('<script>')[1].split('</script>')[0]
let noop=()=>{},ctxMock=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,p)=>o[p]||noop})
let stub=()=>({add:noop,getAnimations:()=>[],dataset:{},value:'all',getContext:()=>ctxMock,children:[],classList:{toggle:noop},clientWidth:395,clientHeight:360,append:noop,blur:noop,focus:noop,animate:noop,replaceChildren:noop,setAttribute:noop,addEventListener:noop,click(){this.onclick()}})
const registry={views:{children:Array.from({length:6},stub)}},document={body:stub(),createElement:stub,querySelector:stub,getElementById:k=>registry[k]??=stub()},parent={postMessage:noop},window={},ResizeObserver=class{observe(){}},setInterval=noop,requestAnimationFrame=noop
eval(code+`
if (key === "skeleton") {
  assert.equal(side[1],2);
  assert.equal(side[2],3);
}
for (const [width,height] of [[375,320],[395,360]]) {
  resizeBuffers(width,height,ctxMock.createImageData(width,height));
  for (let i=0;i<labels.length;i++) {
    show(i);
    draw();
    const a=pins[i], message=[key,labels[i],width,height].join(" ");
    assert.ok(visible(i),message);
    assert.equal(hit(V[a],V[a+1]),i,message);
    if (key === "skeleton" && [1,2].includes(i)) assert.ok(mask[i].length>1000,message);
    count++;
  }
}
`)
}
console.log(cards.length, "skeletal quizzes,", count, "marker checks passed");
})().catch(error=>{console.error(error);process.exitCode=1});
