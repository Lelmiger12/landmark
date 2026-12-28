// Exercise the production quiz code with an in-memory canvas and DOM.
"use strict";
const Option=class{};
const matchMedia=()=>({matches:false})
const fs=require('fs'),assert=require('node:assert/strict')

const html=fs.readFileSync('index.html','utf8'),offline={},json=JSON.stringify
const {buildQuiz,files}=eval(html.slice(html.indexOf('const shared ='),html.indexOf('let loadingQuiz;'))+';({buildQuiz,files})')
;(async()=>{for(const key of [...html.matchAll(/id="play3((?:Shoulder|Forearm|Wristhand)\w*)"/g)].map(m=>m[1].toLowerCase())){
for(const p of files(key)) offline[p]=fs.readFileSync(p,'utf8')
const page=await buildQuiz(key)
assert.ok(page.includes('id="model"'))
let code=page.split('<script>')[1].split('</script>')[0]
let noop=()=>{},ctxMock=new Proxy({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,p)=>o[p]||noop})
let stub=()=>({add:noop,getAnimations:()=>[],dataset:{},value:'all',getContext:()=>ctxMock,children:[],classList:{toggle:noop},clientWidth:395,clientHeight:360,append:noop,blur:noop,focus:noop,animate:noop,replaceChildren:noop,setAttribute:noop,addEventListener:noop,click(){this.onclick()}})
const registry={views:{children:Array.from({length:6},stub)}},document={body:stub(),createElement:stub,querySelector:stub,getElementById:k=>registry[k]??=stub()},parent={postMessage:noop},window={},ResizeObserver=class{observe(){}},setInterval=noop,requestAnimationFrame=noop
eval(code+`
for(let i=0;i<labels.length;i++){
 assert.ok(answers[i].has(normalizeName(labels[i])))
 if(/rib [0-9]/i.test(labels[i]))assert(!/[0-9]/.test(spelling(i)))
 if(config.profiles){
  for(let j=0;j<i;j++)assert.ok(!answers[i].has(normalizeName(labels[j])),labels[i])
 }
}
if (combined) {
  for (const [factor,expected] of [[1,0],[1.35,1],[1.8,2],[2.3,4],[3,5],[1,0]]) {
    zoom=factor;
    config.onZoom();
    draw();
    assert.equal(layer,expected);
  }
}
for (const g of groups) {
  if (groups.length===1) break;
  $('set').value=String(g);
  $('set').onchange();
  assert.ok(practicePool().length>0);
  assert.ok(practicePool().every(i=>section(i)===g));
}
$('set').value='all';
$('set').onchange();
for(let mode of ['regular','hard']){
 $('study').click(); if(mode==='hard')$('hard').click()
 $('start').click();assert.equal(total,labels.length)
 let send=value=>{answer.value=value;answer.onkeydown({key:'Enter',preventDefault:noop})}
 for(let j=0;j<labels.length;j++){
  let i=queue[0];const current=layer; zoom=2.4; config.onZoom(); assert.equal(layer,current)
  if(hard)$('locate').click();else show(i)
  draw();let a=pins[i];const pick=hit(V[a],V[a+1]);assert.equal(pick,i,labels[i])
  if(!hard&&j===0){guess(queue[1]);assert.equal(tries,1)}
  guess(pick)
  if(hard){
   assert.equal(target,i)
   if(j<3)for(let r=1;r<=j+1;r++){send('wrong');if(r<3)assert.ok($('hint').textContent.includes('Hint '+r))}
   if(j!==2)send(labels[i])
  }
  assert.equal(scores[i],hard?([2,3,4][j]||1):j===0?2:1)
 }
 assert.equal(state,'done');console.log(key,mode,finished.length);$('start').click();assert.equal(total,hard?3:1)
}
`)
}
})()
