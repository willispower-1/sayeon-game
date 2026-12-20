const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const noop=()=>{},mem=new Map();
const app={classList:{add:noop,remove:noop,toggle:noop},dataset:{},addEventListener:noop,insertAdjacentHTML:noop};
const pen=new Proxy({}, {get:()=>noop});
const node={...app,style:{setProperty:noop},getContext:()=>pen,previousElementSibling:app,nextElementSibling:app};
const ctx=vm.createContext({
 document:{body:app,getElementById:()=>app,querySelector:()=>node,querySelectorAll:()=>[]},
 window:{Sayeon:new Proxy({},{get:()=>noop}),addEventListener:noop},
 localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},
 AbortController,performance,Path2D:class{lineTo(){}},matchMedia:()=>({matches:true}),
 setTimeout:f=>f(),cancelAnimationFrame:noop,requestAnimationFrame:noop
});
const run=s=>vm.runInContext(s,ctx);
run(['story','game'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n'));
run('animate=(ms,paint,done)=>{paint(1);done()}');
const press=(action,i=0)=>run("act('"+action+"',"+i+")");
const check=(expr,val)=>assert.equal(run(expr),val,expr);
check('STORY.filter(b=>b.clue!==undefined).length',6);
check('STORY.every(b=>b.choices.some(c=>c[0].includes("침묵")))',true);
function open(){
 press('start');check('state.screen','arrival');press('skip');press('flip');
 check('state.screen','tea');assert.match(app.innerHTML,/\?\?세/);
 press('drink',1);check('state.drink','루이보스차');
 for(let i=0;i<3;i++){press('talkChoice');press('talkNext')}
 check('state.screen','report');assert.match(app.innerHTML,/49세/);
 press('box');press('board');check('state.phase','search');
}
function clean(){
 check('state.screen','clean');
 for(let i=0;i<5;i++)press('dust',i);
 check('state.dustCleared.length',5);
 press('floorScrap',1);press('floorScrap',3);
 check('state.floorScraps.length',2);
 assert.match(app.innerHTML,/scrap-contents/);
 press('finishClean');check('state.screen','lock');
}
open();
for(const i of [0,1,3]){press('clue',i);check('state.phase','gray');press('cut')}
check('state.screen','failure');check('state.income',0);check('state.score',60);
press('bye');clean();press('flip');press('skip');press('tomorrow');check('state.previous','failed');check('state.day',2);
for(let p=0;p<5;p++){
 open();press('plan',p);
 for(let i=0;i<6;i++){
  press('clue',run('STORY[state.step].clue'));
  if(i===0){press('answer',2);check('state.phase','knot');press('cut');check('state.scraps',1)}
  press('answer',run("STORY[state.step].choices.findIndex(c=>c[2]==='good')"));press('more')
 }
 check('state.screen','book');check('sum()',28);press('work');press('auto');check('state.stitches.length===pattern().slots',true);
 press('undo');press('stitch');check('state.stitches.length+sum()',28);press('gift');check('state.screen','thanks');
 press('bye');clean();press('flip');check('state.screen','return');press('skip');check('state.screen','night');check('state.score',75);check('state.scraps',3)
}
console.log('Han Eutteum: failure, next day, five gifts and night record passed');
