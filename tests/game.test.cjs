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
 press('start');press('sound');check('sound',false);press('sound');check('sound',true);check('state.screen','arrival');press('skip');press('flip');
 check('state.screen','tea');assert.match(app.innerHTML,/첫 번째 손님/);
 press('drink',1);assert.match(app.innerHTML,/첫 번째 손님/);check('state.drink','루이보스차');
 for(let i=0;i<3;i++){press('talkChoice');press('talkNext')}
 check('state.screen','report');assert.match(app.innerHTML,/49세/);
 assert.doesNotMatch(app.innerHTML,/음료|루이보스차|노란 목도리/);press('box');press('yarn',4);check('state.phase','search');
}
open();press("plan");press("clue",0);check("state.phase","gray");press("cut");press("clue",2);for(let i=0;i<4;i++){press("answer",2);press("cut")}
check('state.screen','failure');assert.doesNotMatch(app.innerHTML,/수입/);check('state.score',60);
press('bye');for(let j=0;j<6;j++)press('dust',j);press('gather',1);press('gather',3);press('sweep');press('sweep');press('flip');press('skip');press('tomorrow');check('state.previous','failed');check('state.day',2);
for(let p=0;p<7;p++){
 open();press('plan',p);
 for(let i=0;i<6;i++){
  press('clue',run('STORY[state.step].clue'));
  if(i===0){press('answer',2);check('state.phase','knot');press('cut');check('state.scraps',1)}
  press('answer',run("STORY[state.step].choices.findIndex(c=>c[2]==='good')"));check('state.phase','reply');check('state.stitches.length===target()',true);assert.doesNotMatch(app.innerHTML,/data-action="(stitch|row)"/);press('more')
 }
 check('state.screen','book');check('sum()+state.stitches.length',29);press('work');check('state.stitches.length===pattern().slots',true);
 press('gift');check('state.screen','thanks');
 press('bye');for(let j=0;j<6;j++)press('dust',j);press('gather',1);press('gather',3);press('sweep');press('sweep');press('flip');check('state.screen','return');press('skip');check('state.screen','night');assert.match(app.innerHTML,/으뜸 씨에게/);assert.doesNotMatch(app.innerHTML,/수입/);check('state.score',75);check('state.scraps',3)
}
console.log('Han Eutteum: failure, next day, seven gifts and night record passed');
