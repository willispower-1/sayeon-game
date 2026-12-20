'use strict';
const app=document.getElementById('app'), $=q=>document.querySelector(q), lib=window.Sayeon;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,label,i='',cls='')=>'<button class="'+cls+'" data-action="'+a+'" data-i="'+i+'">'+label+'</button>';
const drinks=['캐모마일차','루이보스차','라벤더차','커피','녹차'];
const colors=['안개빛','등꽃빛','살구빛','남빛','장미빛','꿀빛'];
const notes=['좋아하던 영화와 뜨개질이 요즘은 즐겁지 않다고 했다.','밤에 열 시간을 자고도 낮에 두세 시간씩 더 잤다.','저녁을 먹고도 자꾸 빵이 먹고 싶었다.','팔다리가 몇 시간씩 무거워 빨래를 개기 어려웠다.','거절로 들린 말이 며칠씩 남아 모임을 피하기도 했다.','딸의 장학금 소식을 듣자 잠시 마음이 가벼워졌다.'];
const noteMarks=['흥미가 줄었나??','잠이 많아졌나??','식욕이 늘었나??','팔다리가 무겁나??','거절이 오래 마음에 남나??','좋은 소식에는 웃음이 돌아오네??'];
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function fresh(day=1,score=70,previous=''){
 return {screen:'title',day,score,previous,step:0,phase:'talk',reply:'',drink:'',identified:false,pattern:0,scars:0,scissors:2,wrong:[],stock:Array(6).fill(0),stitches:[],scraps:0,scrapColors:[],dustCleared:[],floorScraps:[],active:0,outcome:'',income:0,heard:0,auto:false}
}
let state=fresh(),sound=true,frame=0,epoch=0,roadAbort;
const sum=()=>state.stock.reduce((a,b)=>a+b,0),pattern=()=>PATTERNS[state.pattern];
const time=()=>({inside:'05:30',entry:'10:00',tea:'10:03',talk:'10:15',report:'10:40',box:'11:00',work:'16:45',book:'16:40',gift:'17:00',thanks:'17:10',leave:'17:15',clean:'18:40',lock:'19:00',night:'22:30'}[state.screen]||'11:'+String((state.step-3)*9+5).padStart(2,'0'));
function banner(){
 return '<header class="hud"><span>☂　'+time()+'</span><b>'+state.day+'일차　·　노란 목도리</b>'+btn('profile',state.identified?'한으뜸　49세':'손님　?? · ??세')+btn('sound',sound?'♫ 켜짐':'♫ 꺼짐')+'</header>'
}
function later(ms,fn){const ticket=epoch;setTimeout(()=>{if(epoch===ticket)fn()},reduced?Math.min(150,ms):ms)}
function go(screen){state.screen=screen;render()}
function guest(n=0,cls=''){return '<div aria-label="손님" class="guest pose'+n+' '+cls+'"></div>'}
function stage(scene){
 const host=$('#game');host.hidden=!scene;host.dataset.scene=scene||'off';host.dataset.screen=state.screen;
 host.classList.toggle('admitting',state.screen==='entry');
 lib.paintScene({scene:scene||'off'});
 lib.soundEnabled(sound,false);lib.music(['box','board','work','book'].includes(state.screen)?'work':['entry','tea','talk','report','gift','thanks'].includes(state.screen)?'room':'');
 lib.rainAtDoor(['arrival','return','entry','lock'].includes(state.screen))
}
function render(){
 epoch++;cancelAnimationFrame(frame);roadAbort?.abort();roadAbort=null;
 const s=state.screen;
 app.className='chapter part-'+s;document.body.dataset.part=s;
 stage(({title:'title',inside:'open',entry:'open',tea:'parlor',talk:'parlor',report:'sample',box:'desk',board:'knit',work:'knit',book:'sample',gift:'parlor',thanks:'parlor',leave:'parlor',clean:'parlor',lock:'open',night:'sample',failure:'parlor'})[s]);
 if(s==='title'){
  const resume=load('sayeon-next',null);
  app.innerHTML='<main class="start"><h1>사연 있음,</h1>'+btn('start','새 이야기')+(resume?btn('resume',resume.day+'일차 이어하기'):'')+btn('settings','설정 · 작품 수첩')+'</main>';return
 }
 if(s==='arrival'||s==='return'){road(s==='return');return}
 const head=banner();
 if(s==='inside'||s==='lock'){
  const close=s==='lock';
  app.innerHTML=head+'<div class="soliloquy">'+(close?'이제 문을 잠그고 집에 가자.':state.day===1?'5월의 첫 출근날.<br>슬슬 가게를 열어볼까.':'비가 또 내린다.<br>오늘은 조금 더 천천히 들어 봐야지.')+'</div>'+btn('flip','<span class="sign-face sign-front">'+(close?'영업 중':'준비 중')+'</span><span class="sign-face sign-back">'+(close?'준비 중':'영업 중')+'</span><small>'+(close?'팻말 뒤집고 문 잠그기':'영업 중으로 뒤집기')+'</small>','','wood');return
 }
 if(s==='entry'){
  app.innerHTML=head+'<div class="hesitate"></div>'+btn('seat','건너뛰기','','skip');
  later(1390,()=>{lib.cue('bell');app.classList.add('crossing');$('#game').classList.add('swing')});
  later(3360,()=>{$('#game').classList.remove('swing');go('tea')});return
 }
 if(s==='tea'){
  app.innerHTML=head+guest(0,'sit')+'<section class="rpg"><div><em>주인장</em><p>비 맞으셨죠. 잠시 앉아 계세요.<br>마실 걸 좀 내드릴게요.</p></div><nav class="drinks">'+drinks.map((d,i)=>btn('drink',d,i)).join('')+'</nav></section>';return
 }
 if(s==='talk'){talk(head);return}
 if(s==='report'||s==='book'||s==='night'){pages(s);return}
 if(s==='box'){
  app.innerHTML=head+'<div class="onlyBox">'+prop(0)+'</div><div class="box-copy">실 상자에서 뭉치를 꺼내 뜨개판을 준비한다.'+btn('board','실 꺼내기 → 뜨개판 펼치기')+'</div>';return
 }
 if(s==='board'||s==='work'){board(head);return}
 if(s==='gift'||s==='thanks'){
  const done=s==='thanks';
  app.innerHTML=head+'<div class="present">'+guest(done?5:3,'receiver')+'<div class="passing '+pattern().type+'"><canvas id="present" width="320" height="240"></canvas><div class="palms"></div></div></div>'+
   (done?'<section class="rpg endingline"><div><em>한으뜸</em><p>감사합니다.</p><small>으뜸 씨는 선물을 두 손으로 받아 한참 들여다보았다.</small></div>'+btn('bye','배웅하기')+'</section>':'');
  const c=$('#present');if(state.pattern===4)lib.paintScarf(c,state.stitches[0],'wave','gift',state.stitches);else drawPattern(c,pattern().type,state.stitches,false);
  if(!done){later(1180,()=>{$('.receiver').className='guest pose4 receiver'});later(2050,()=>go('thanks'))}return
 }
 if(s==='failure'){
  app.innerHTML=head+guest(0)+'<section class="rpg"><div><em>주인장</em><p>오늘은 더 이상 작업이 어려울 것 같아요. 죄송합니다. 내일 다시 와 주실래요?</p><small>오늘 수입 0원　·　평판 −10</small></div>'+btn('bye','배웅하기')+'</section>';return
 }
 if(s==='leave'){
  const carrying=state.outcome==='gift';
  app.innerHTML=head+(carrying?'<div class="rising-group">'+guest(5)+'<div class="passing '+pattern().type+'"><canvas id="carry" width="320" height="240"></canvas></div></div>':guest(0,'rising'))+'<div class="depart '+(carrying?'revealed':'')+'"></div>';
  if(carrying){const c=$('#carry');if(state.pattern===4)lib.paintScarf(c,state.stitches[0],'wave','gift',state.stitches);else drawPattern(c,pattern().type,state.stitches,false)}
  later(1500,()=>lib.cue('bell'));later(2900,()=>go('clean'));return
 }
 if(s==='clean'){
  app.innerHTML=head+'<section class="floor"><h2>가게 청소</h2><p>먼지를 쓸어 보자. 실 조각이 보이면 자투리 상자에 담는다.</p><div class="dust-field">'+[0,1,2,3,4].map(n=>state.dustCleared.includes(n)?(n===1||n===3)&&!state.floorScraps.includes(n)?btn('floorScrap','실 조각 줍기',n,'found-scrap scrap-'+n):'<span class="cleaned-patch"></span>':btn('dust','먼지 쓸기',n,'dust-patch dust-'+n)).join('')+'</div><div class="floor-bin">'+prop(1)+scrapContents()+'</div><span>자투리 실 '+state.scraps+'조각</span>'+(state.dustCleared.length===5&&state.floorScraps.length===2?btn('finishClean','청소 마치고 문 잠그기','','finish-clean'):'')+'</section>';return
 }
}
function talk(head){
 const b=STORY[state.step],speaking=!!state.reply;
 const lines=state.step===0?'…비가 좀 그칠 때까지만 있을게요.':b.lines.join(' ');
 app.innerHTML=head+guest(1,'listening')+'<section class="rpg"><div><em>'+(speaking?'주인장에게 · 한으뜸':state.identified?'한으뜸':'손님')+'　·　'+state.drink+'</em><p>'+(speaking?state.reply:lines)+'</p></div><nav>'+(speaking?btn('talkNext','계속 듣기'):b.choices.map((a,i)=>btn('talkChoice',esc(a[0]),i)).join(''))+'</nav></section>';
}
function profile(){
 return '<dl><dt>이름</dt><dd>'+(state.identified?'한으뜸':'손님')+'</dd><dt>나이</dt><dd>'+(state.identified?'49세':'아직 듣지 못함')+'</dd>'+(state.outcome==='gift'?'<dt>완성한 작품</dt><dd>'+pattern().name+'</dd>':'')+'</dl>'
}
function pages(s){
 const night=s==='night',report=s==='report';
 const text=report?'<h2>손님 기록</h2>'+profile():night?'<h2>한으뜸 · 49세</h2>'+(state.outcome==='gift'?'<p>완성한 작품　'+pattern().name+'</p>':'')+'<h3>잠들기 전</h3><p>가게 평판　<strong>'+state.score+'점</strong>　'+(state.outcome==='gift'?'＋5':'−10')+'</p><p>수입　'+state.income.toLocaleString('ko-KR')+'원</p><p>자투리 실 바구니　'+state.scraps+'조각</p>':'<h2>한으뜸 · 49세</h2><p>완성할 작품　'+pattern().name+'</p>';
 const lines=notes.slice(0,state.heard).map((n,i)=>night?'<div class="record-row"><p>'+n+'</p><span>'+noteMarks[i]+'</span></div>':'<p>'+esc(['뜨개질도, 그 좋아하던 영화도 영 재미가 없어요.','낮에 두세 시간씩 또 자요.','저녁 먹고 나면 꼭 또 뭘 먹고 싶더라고요.','팔다리가 어찌나 무거운지 몰라요.','누가 날 싫어하나 싶으면 며칠씩 일이 손에 안 잡혀요.','지금은 잠깐 마음이 가벼워졌어요.'][i])+'</p>').join('');
 const right=report?'<h2>노란 목도리</h2><p>딸아이가 입학식 날에도 풀지 않았다는 목도리. 으뜸 씨는 그 이야기를 할 때 한참 창가의 노란 실을 바라보았다.</p>':'<h2>'+(night?'오늘 들은 이야기':'으뜸 씨가 남긴 말')+'</h2>'+(night?'<small>주인장이 곁에 적어 둔 물음표. 진단이 아닌 기록이다.</small>':'')+lines;
 app.innerHTML='<div class="book"><article>'+guest(night&&state.outcome==='gift'?5:0)+text+'</article><article>'+right+'</article></div><nav class="page-actions">'+(night?btn('tomorrow','다음 날 출근')+btn('home','처음으로'):report?btn('box','실 상자 열기'):btn('work','뜨개판으로 돌아가기'))+'</nav>';
}
function prop(i){return '<i class="prop item'+i+'"></i>'}
function scrapContents(){return '<div class="scrap-contents" aria-label="상자에 담긴 실 조각">'+(state.scrapColors||[]).map((n,i)=>'<i style="--scrap-color:'+YARNS[n%YARNS.length].color+';--scrap-tilt:'+((i%5)-2)*18+'deg"></i>').join('')+'</div>'}
function slot(v){return ('◉'.repeat(Math.floor(v/5))+(v%5?' '+v%5+'코':''))||'0코'}
function board(head){
 const work=state.screen==='work',b=STORY[state.step],ready=work&&state.stitches.length===pattern().slots;
 const plans=PATTERNS.map((p,i)=>'<button class="plan '+(state.pattern===i?'chosen':'')+'" data-action="plan" data-i="'+i+'" '+(work&&p.slots>sum()+state.stitches.length?'disabled':'')+'><canvas width="96" height="72"></canvas><span>'+p.name+'<small>'+slot(p.slots)+'</small></span></button>').join('');
 let copy='';
 if(!work){
  const choices=b.choices.map((a,i)=>btn('answer',esc(a[0]),i)).join('');
  if(state.phase==='search')copy='<small>손님이 한 말에서 마음에 걸리는 구절을 눌러 주세요.</small><div class="speech-label">한으뜸의 말</div><div class="guest-lines">'+b.lines.map((l,i)=>state.wrong.includes(i)?'<s>'+esc(l)+'</s>':btn('clue',esc(l),i,'word')).join('')+'</div>';
  else if(state.phase==='answer')copy='<div class="speech-label">한으뜸</div><p>'+b.question+'</p><div class="speech-label owner-label">주인장의 말</div><nav>'+choices+'</nav>';
  else if(state.phase==='reply')copy='<div class="speech-label">한으뜸</div><p>'+state.reply+'</p>'+btn('more',state.step===8?'수첩 펼치기':'계속 듣기');
  else copy='<p>'+(state.phase==='gray'?'쓸 수 없는 회색 실이 나왔다.':state.reply)+'</p>'+btn('cut',state.scissors?'✂ '+(state.phase==='gray'?'회색 실 잘라 버리기':'엉킨 실 잘라내기'):'가위 사용 횟수 소진 · 작업 중단');
 }else{
  copy='<div class="work-visual"><div class="live-knit"><canvas id="piece" width="320" height="240"></canvas><small>바늘에 걸린 '+pattern().name+'　'+state.stitches.length+' / '+pattern().slots+'코</small></div><div class="live-chart"><b>'+pattern().name+' 도안</b><canvas id="chart" width="160" height="140"></canvas><span>■ 완성한 코　□ 남은 코</span></div></div>';
 }
 app.innerHTML=head+'<aside class="plans"><b>도안　·　◉ = 5코</b>'+plans+'</aside><section class="bench">'+
 '<div class="woolbox">'+prop(0)+'</div><div class="spare">'+prop(1)+scrapContents()+'<span>자투리 '+state.scraps+'</span></div>'+
 '<div class="readout"><span>모은 실　'+slot(sum())+'</span><span>이번 실 '+(5-state.scars)+'코　가위　'+[0,1].map(i=>i<state.scissors?'✂':'·').join(' ')+'</span></div>'+
 '<div class="saying">'+copy+'</div><div class="needles">'+prop(2)+prop(2)+'<i></i><i></i></div><canvas id="fiber"></canvas></section>'+
 (work?'<aside class="palette2"><b>실 고르기</b>'+state.stock.map((v,i)=>'<button data-action="color" data-i="'+i+'" '+(!v?'disabled':'')+' class="'+(state.active===i?'chosen':'')+'"><i style="background:'+YARNS[i].color+'"></i>'+colors[i]+'　'+v+'코</button>').join('')+'</aside><div class="finish">'+(ready?btn('gift','완성 · 선물하기'):btn('stitch','한 코 뜨기')+btn('auto',state.auto?'잠시 멈추기':'이어 뜨기'))+(state.stitches.length?btn('undo','한 코 풀기'):'')+'</div>':'<div class="listen-counter">'+(state.step-2)+' / 6</div>');
 document.querySelectorAll('.plan canvas').forEach((c,i)=>drawPattern(c,PATTERNS[i].type,Array.from({length:PATTERNS[i].slots},(_,j)=>j%6),true));
 if(work){lib.paintWorkpiece($('#piece'),pattern(),state.stitches);lib.paintPatternChart($('#chart'),pattern(),state.stitches)}
 else if(['gray','knot','answer'].includes(state.phase))thread(state.phase,1);
}

function settle(ok){
 state.outcome=ok?'gift':'failed';state.income=ok?state.stitches.length*1000:0;
 state.score+=ok?5:-10;
 if(ok)save('works',[pattern().name,...load('works',[])].slice(0,8));
 go(ok?'gift':'failure')
}
function resetThread(){state.phase='search';state.wrong=[];state.reply='';render()}
function restore(){while(state.stitches.length)state.stock[state.stitches.pop()]++}
function animate(ms,paint,done){
 state.busy=true;
 const start=performance.now();
 function tick(now){
  const t=reduced?1:Math.min(1,(now-start)/ms);
  paint(t*t*(3-2*t));
  if(t<1)frame=requestAnimationFrame(tick);else{state.busy=false;done()}
 }
 frame=requestAnimationFrame(tick)
}
function thread(kind,t,cut=0){
 const canvas=$('#fiber'),c=canvas.getContext('2d');
 if(canvas.width!==1200){canvas.width=1200;canvas.height=800}
 c.setTransform(12,0,0,8,0,0);c.clearRect(0,0,100,100);
 const gray=kind==='gray',knot=kind==='knot',y=YARNS[Math.max(0,state.step-3)],u=Math.min(1,t*1.3);
 const color=gray?'#aba8b0':y.color,dark=gray?'#77717b':y.dark;
 const mix=(a,b,p)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-p)+parseInt(b.slice(n,n+2),16)*p).toString(16).padStart(2,'0')).join('');
 c.lineJoin=c.lineCap='round';c.globalAlpha=1-cut;
 // The strand starts in the dark yarn ball and takes on its memory color as it leaves it.
 const point=p=>[12+58*p,24+37*p+Math.sin(p*6.3)*2*(1-p)+(knot?Math.sin(p*28)*2*p:0)+cut*16*p];
 for(let j=0;j<Math.ceil(u*95);j++){
  const p=j/95,q=Math.min(u,(j+1)/95),a=point(p),b=point(q),shade=mix('#2d2533',color,Math.min(1,p*3.3));
  c.strokeStyle='#271b2b88';c.lineWidth=1.1;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  c.strokeStyle=shade;c.lineWidth=.58;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  if(j%5===0){c.strokeStyle=mix('#4c3744',dark,Math.min(1,p*3))+'99';c.lineWidth=.08;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]+.8,a[1]-.65);c.stroke()}
 }
 // A matte ball rotates while shrinking; its loose end joins the drawn strand exactly.
 c.save();c.translate(12,24);c.rotate(t*1.2);const radius=5.6-2.2*Math.min(1,t);c.scale(radius/5.6,radius/5.6);
 c.fillStyle=mix('#24212d',color,Math.min(1,t*.8));c.beginPath();c.arc(0,0,5.6,0,Math.PI*2);c.fill();
 c.strokeStyle=mix('#433646',dark,Math.min(1,t));c.lineWidth=.45;
 for(let j=-4;j<=4;j+=1.4){c.beginPath();c.moveTo(-4.6,j);c.quadraticCurveTo(0,j-2,4.6,j+1);c.stroke()}
 c.restore();c.globalAlpha=1;
}
function unwind(kind,done){
 $('.saying').classList.add('vanish');
 animate(1900,t=>thread(kind,t),done)
}
function knit(){
 if(!state.stock[state.active])state.active=state.stock.findIndex(Boolean);
 if(state.active<0||state.stitches.length>=pattern().slots)return;
 $('.needles').classList.add('loop');
 const c=$('#fiber').getContext('2d');c.canvas.width=1000;c.canvas.height=700;
 animate(860,t=>{
  c.clearRect(0,0,1000,700);c.strokeStyle=YARNS[state.active].color;c.lineWidth=6;
  const a=Math.sin(t*Math.PI),x=505-65*a;
  c.beginPath();c.moveTo(120,168);c.bezierCurveTo(200,520,260,560,x,497-45*a);
  c.ellipse(x,497-45*a,28,17,-.6,0,t*6.28);c.lineTo(500,460);c.stroke()
 },()=>{
  lib.cue('stitch');state.stock[state.active]--;state.stitches.push(state.active);
  if(state.stitches.length===pattern().slots)state.auto=false;
  render();if(state.auto)later(180,()=>{if(state.auto)knit()})
 })
}
function nextDay(){
 const next={day:state.day+1,score:state.score,previous:state.outcome,scraps:state.scraps,scrapColors:state.scrapColors};
 save('sayeon-next',next);go('night')
}
function act(a,i){
 if(a==='sound'){sound=!sound;lib.soundEnabled(sound,true);document.querySelectorAll('[data-action=sound]').forEach(b=>b.textContent=sound?'♫ 켜짐':'♫ 꺼짐');return}
 if(a==='auto'&&state.auto){state.auto=false;$('.finish [data-action=auto]').textContent='이어 뜨기';return}
 if(state.busy)return;
 if(state.auto&&a!=='auto')state.auto=false;
 const b=STORY[state.step],k=state.step-3;
 switch(a){
 case 'profile':case 'settings':
  app.insertAdjacentHTML('beforeend','<dialog>'+(a==='profile'?profile():btn('sound',sound?'♫ 켜짐':'♫ 꺼짐')+'<h3>작품 수첩</h3>'+load('works',[]).join(' · '))+btn('close','닫기')+'</dialog>');$('dialog').onclose=()=> $('dialog')?.remove();$('dialog').showModal();break;
 case 'close':$('dialog').close();break;
 case 'home':state=fresh();go('title');break;
 case 'resume':case 'tomorrow':case 'start':
  state=Object.assign(fresh(),a==='start'?{}:load('sayeon-next',{}));lib.cue('start');go('arrival');break;
 case 'skip':lib.cue('bell');if(state.screen==='return')nextDay();else go('inside');break;
 case 'flip':state.busy=true;$('.wood').classList.add('turn');later(425,()=>lib.cue('snip'));later(1400,()=>{state.busy=false;go(state.screen==='lock'?'return':'entry')});break;
 case 'seat':$('#game').classList.remove('swing');go('tea');break;
 case 'drink':state.drink=drinks[i];go('talk');break;
 case 'talkChoice':state.identified=true;state.reply=b.choices[i][1];render();break;
 case 'talkNext':state.reply='';go(++state.step===3?'report':'talk');break;
 case 'box':go('box');break;
 case 'board':state.phase='search';go('board');break;
 case 'plan':if(state.pattern!==i){state.auto=false;restore();state.pattern=i;render()}break;
 case 'clue':
  state.heard=k+1;
  if(i!==b.clue){state.wrong.push(i);unwind('gray',()=>{state.phase='gray';render()})}
  else unwind('answer',()=>{state.phase='answer';render()});break;
 case 'answer':
  state.reply=b.choices[i][1];
  if(b.choices[i][2]==='good'){state.stock[k]=5-state.scars;state.phase='reply';render();thread('answer',1)}
  else{state.phase='knot';$('.saying').classList.add('vanish');animate(700,t=>thread('knot',.61+.39*t),render)}break;
 case 'cut':{
  if(!state.scissors){settle(false);break}
  const knot=state.phase==='knot';
  state.scissors--;state.scars+=2;
  later(490,()=>lib.cue('snip'));
  animate(1300,t=>thread(state.phase,1,Math.max(0,(t-.38)/.62)),()=>{
   if(knot){state.scraps++;state.scrapColors.push(Math.max(0,k))}state.phase=knot?'answer':'search';render()
  });break
 }
 case 'more':state.scars=0;if(++state.step===9)go('book');else resetThread();break;
 case 'work':if(pattern().slots>sum())state.pattern=0;go('work');break;
 case 'color':state.active=i;render();break;
 case 'auto':state.auto=true;knit();break;
 case 'stitch':knit();break;
 case 'undo':state.auto=false;state.stock[state.stitches.pop()]++;render();break;
 case 'gift':if(state.stitches.length===pattern().slots)settle(true);break;
 case 'bye':go('leave');break;
 case 'dust':if(state.screen==='clean'&&!state.dustCleared.includes(i)){state.dustCleared.push(i);render()}break;
 case 'floorScrap':if(state.screen==='clean'&&state.dustCleared.includes(i)&&!state.floorScraps.includes(i)){state.floorScraps.push(i);state.scraps++;state.scrapColors.push(i===1?2:4);render()}break;
 case 'finishClean':if(state.dustCleared.length===5&&state.floorScraps.length===2)go('lock');break
 }
}
app.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]');if(!button||button.disabled)return;
 lib.soundEnabled(sound,true);lib.cue('paper');act(button.dataset.action,Number(button.dataset.i))
});

function road(home){
  app.innerHTML='<main class="dawn"><div><div class="dawn-label">5월 20일　오전 5시 15분　·　출근길</div><img hidden id="locals" src="neighbours.png" alt=""><img hidden id="walker" src="walker.png" alt=""><div class="road"><canvas width="960" height="660" id="street" aria-label="새벽 골목 오른쪽 끝의 絲緣(사연) 2층까지 걸어가세요"></canvas><div id="speech" role="status"></div></div><p id="route" aria-live="polite">방향키나 A · D로 걷거나 가고 싶은 곳을 눌러 주세요.</p><div class="walk-buttons"><button aria-label="왼쪽으로 걷기">◀</button><button id="enterShop">絲緣(사연) 2층까지 걷기 →</button><button aria-label="오른쪽으로 걷기">▶</button></div></div></main>';
 app.insertAdjacentHTML('beforeend',btn('skip','건너뛰기','','skip'));
 $('.dawn-label').textContent=state.day+'일차　'+(home?'19:05　퇴근길':'05:15　출근길');
 const dir=home?-1:1,end=home?-142:597,street=$('#street'),c=street.getContext('2d'),speech=$('#speech'),enter=$('#enterShop');
 const messages=[[-6,'우산 좀 이쪽으로.'],[28,'어깨 다 젖었네.'],[123,state.previous==='failed'?'어제 2층 가게에서 빈손으로 왔대.':'이번 차 놓치면 늦겠다.'],[155,state.previous==='failed'?'다시 가긴 망설여지겠어.':'아직 오 분 남았어.'],[240,'빌린 책 오늘 반납해야 해.'],[272,'마지막 장만 읽고 줄게.'],[367,'두부야, 천천히!'],[391,'멍!'],[419,'발 좀 닦고 가자.'],[475,'화분은 안쪽으로 옮겨놔야지.']];
 let x=home?597:-142,target=x,face=dir,travel=0,cam,door=null,last=performance.now();
 roadAbort=new AbortController();
 const on=(el,event,f)=>el.addEventListener(event,f,{signal:roadAbort.signal});
 function walk(d){target=d<0?-142:597}
 function stop(){target=x}
 function open(){if(door!==null)return;if(Math.abs(x-end)>3){walk(dir);return}door=0;lib.cue('bell')}
 on(window,'keydown',e=>{if(['ArrowLeft','KeyA'].includes(e.code))walk(-1);if(['ArrowRight','KeyD'].includes(e.code))walk(1);if(e.code==='Enter')open()});
 on(window,'keyup',e=>{if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))stop()});
 on(street,'pointerdown',e=>target=Math.max(-142,Math.min(597,cam+320*(e.clientX-street.getBoundingClientRect().left)/street.clientWidth)));
 on(enter,'click',open);
 for(const d of [-1,1])on(d<0?enter.previousElementSibling:enter.nextElementSibling,'pointerdown',()=>walk(d));
 on(window,'pointerup',e=>{if(e.target.closest('.walk-buttons button:not(#enterShop)'))stop()});
 function tick(now){
  const dt=Math.min(.06,(now-last)/1000);last=now;
  let dx=Math.sign(target-x)*Math.min(Math.abs(target-x),dt*42);
  if(door!==null){door+=dt;dx=0;if(door>1.55){if(home)nextDay();else go('inside');return}}
  x+=dx;face=Math.sign(dx)||face;travel+=Math.abs(dx);
  enter.textContent=Math.abs(x-end)<3?(home?'집에 들어가기':'문 열기'):home?'← 집까지 걷기':'絲緣 2층까지 걷기 →';
  cam=Math.max(-195,Math.min(395,x-(home?202:108)));
  const visible=Math.min(320,320*innerWidth/street.clientWidth),crop=Math.max(0,Math.min(320-visible,x-cam-visible*.43));
  street.parentElement.style.setProperty('--crop',-crop/3.2+'%');street.style.backgroundPositionX=(cam+195)*100/595+'%';
  c.setTransform(3,0,0,3,0,0);drawStreet(c,cam,x,face,dx?travel:0,door,now/1000,$('#walker'),reduced,$('#locals'),home);
  const pair=messages.find(([a])=>(a-x)*dir>=-3&&(a-x)*dir<44);
  speech.style.display=pair?'block':'none';
  if(pair){speech.textContent=pair[1];const margin=speech.offsetWidth*160/street.clientWidth+2,anchor=pair[0]-cam;
   const center=Math.min(crop+visible-margin,Math.max(crop+margin,anchor));speech.style.left=center/3.2+'%';speech.style.setProperty('--tip',50+(anchor-center)*100/(margin*2)+'%')}
  frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function drawStreet(c,cam,x,face,travel,door,t,sprite,reduced,locals,home){
 const box=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
 const dot=(a,b,r,col)=>pixelCircle(c,Math.round(a),Math.round(b),r,col);
 const ink='#29263f',slate='#484463',gold='#ffda91',rose='#ed987c';
 c.clearRect(0,0,320,220);
 c.save();c.translate(-cam,0);
 const cream='#ffe6b8',mint='#75afa0',wood='#663e49';
 for(const a of [62,305,486]){
 box(a,131,2,32,wood);box(a-10,129,23,13,ink);box(a-9,130,21,10,wood);box(a-6,135,14,1,gold);
 for(let j=0;j<5;j++)box(a+(home?-1:1)*(7-j),135-j,1,1+2*j,gold)
 }
 if(door!==null&&!home){
  const w=Math.round(26*Math.min(1,door*2));
  box(610-w,83,w,34,'#ffe0a1');box(609-w,83,2,34,wood)
 }
 // Five transparent sprites share the same ground line as the player.
 if(locals.naturalWidth){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const cell=locals.naturalWidth/5,scale=42/locals.naturalHeight;
  for(const [i,a] of [[0,-6],[1,28],[0,123],[1,155],[2,240],[3,272],[2,367],[3,419],[4,391],[1,475]]){
   const bottom=i===4?175:172;
   c.fillStyle='#180d2777';c.beginPath();c.ellipse(a,bottom,8,1.3,0,0,Math.PI*2);c.fill();
   c.drawImage(locals,i*cell,0,cell,locals.naturalHeight,a-cell*scale/2,bottom-39.7,cell*scale,42)
  }
 }
 // Foot positions follow the apartment steps and the shop staircase.
 const descent=Math.min(1,Math.max(0,(x+110)/102));
 const climb=Math.min(1,Math.max(0,(x-486)/94));
 const feet=136+40*descent-57*climb;
 const step=Math.min(1,Math.max(0,((door||0)-.4)/.72));
 if(step<1&&sprite.naturalWidth){
  const walking=travel>0||step>0;
  const distance=travel+step*16;
  const frame=walking?[1,2,3,0][Math.floor(distance/5.5)%4]:0;
  const width=sprite.naturalWidth/4,height=sprite.naturalHeight;
  const scale=(48-7*step)/height;
  const lift=walking&&!reduced?Math.abs(Math.sin(distance*Math.PI/11))*.85:0;
  c.save();
  c.translate(x+((home?-142:597)-x)*step,feet-3*step-lift);
  c.scale(face,1);
  c.globalAlpha=Math.min(1,(1-step)*4);
  c.fillStyle='#170e2470';c.beginPath();c.ellipse(0,0,8,1.25,0,0,Math.PI*2);c.fill();
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.drawImage(sprite,width*frame,0,width,height,-width*.52*scale,-height*.90*scale,width*scale,height*scale);
  c.restore()
 }
 c.restore();
 if(door>1.04){c.globalAlpha=Math.min(1,(door-1.04)*2);box(0,0,320,220,'#ffe8bb');c.globalAlpha=1}
}
function pixelCircle(ctx,x,y,r,color){ctx.fillStyle=color;for(let dy=-r;dy<=r;dy++){let dx=Math.floor(Math.sqrt(r*r-dy*dy));ctx.fillRect(x-dx,y+dy,dx*2+1,1)}}
function pixelEllipse(ctx,x,y,rx,ry,color){ctx.fillStyle=color;for(let dy=-ry;dy<=ry;dy++){let dx=Math.floor(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));ctx.fillRect(x-dx,y+dy,dx*2+1,1)}}
function line(ctx,x1,y1,x2,y2,color,w=1){const dx=Math.abs(x2-x1),dy=Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1;let er=dx-dy,x=x1,y=y1;ctx.fillStyle=color;while(true){ctx.fillRect(Math.round(x),Math.round(y),w,w);if(Math.abs(x-x2)<1&&Math.abs(y-y2)<1)break;let e=2*er;if(e>-dy){er-=dy;x+=sx}if(e<dx){er+=dx;y+=sy}if(Math.abs(x-x1)>1000||Math.abs(y-y1)>1000)break}}
function drawPattern(c,type,colors,small){
 if(!c)return;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/160,c.height/120);
 const slot=(i,px,py,w,h,kind='rect')=>{
  const col=colors[i]===undefined?{color:'#d7c4a4',dark:'#b9a383'}:YARNS[colors[i]];
  if(kind==='ellipse'){pixelEllipse(x,px+w/2,py+h/2,Math.floor(w/2),Math.floor(h/2),col.dark);pixelEllipse(x,px+w/2,py+h/2,Math.max(1,Math.floor(w/2)-2),Math.max(1,Math.floor(h/2)-2),col.color)}
  else{x.fillStyle=col.dark;x.fillRect(px,py,w,h);x.fillStyle=col.color;x.fillRect(px+1,py+1,w-2,h-2)}
  if(colors[i]!==undefined){for(let yy=py+3;yy<py+h-2;yy+=5)for(let xx=px+3;xx<px+w-3;xx+=5){if(kind==='ellipse'&&((xx-px-w/2)/(w/2-1))**2+((yy-py-h/2)/(h/2-1))**2>.8)continue;line(x,xx,yy,xx+2,yy+2,col.dark);line(x,xx+2,yy+2,xx+4,yy,'#f7eadb90')}}
 };
 if(type==='flower'||type==='brooch'){const n=type==='flower'?4:8,r=type==='flower'?28:31;for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2;const cx=80+Math.cos(a)*r,cy=60+Math.sin(a)*r;slot(i,Math.round(cx-15),Math.round(cy-17),30,34,'ellipse')}pixelCircle(x,80,60,16,'#ad8556');pixelCircle(x,80,60,13,'#e8c68b');for(let i=0;i<5;i++)pixelCircle(x,74+i*3,59+(i%2)*3,1,'#a67e4d');if(type==='flower'){pixelEllipse(x,80,10,6,8,'#8c765e');pixelEllipse(x,80,10,3,5,'#f5e5c8')}}
 else if(type==='pouch'){for(let i=0;i<14;i++){const col=i%7,row=Math.floor(i/7);slot(i,31+col*14,43+row*27,14,27)}x.fillStyle='#87674d';x.fillRect(40,36,80,6);line(x,48,39,31,52,'#9b7656',3);line(x,112,39,129,51,'#9b7656',3);line(x,36,95,124,95,'#ad8a67',2)}
 else if(type==='bear'){
  const parts=[[52,14,20,20],[88,14,20,20],[57,28,23,21],[80,28,23,21],[57,49,23,17],[80,49,23,17],[39,63,19,20],[28,78,20,19],[102,63,19,20],[112,78,20,19],[58,65,22,14],[80,65,22,14],[58,79,22,13],[80,79,22,13],[58,92,22,13],[80,92,22,13],[50,103,25,12],[85,103,25,12],[62,35,12,10],[86,35,12,10]];
  parts.forEach((p,i)=>slot(i,...p,'ellipse'));pixelCircle(x,69,40,2,'#4c4038');pixelCircle(x,91,40,2,'#4c4038');pixelEllipse(x,80,53,6,4,'#c9a98a');pixelCircle(x,80,51,2,'#4c4038')
 }else if(type==='scarf'){
  for(let i=0;i<13;i++){slot(i,21+i*9,26,9,25);slot(13+i,102-i*7,51+i*4,14,8)}
  for(let j=0;j<5;j++){line(x,21,28+j*5,13,28+j*5,'#b18d65',2);line(x,18+j*3,107,18+j*3,116,'#b18d65',2)}
 }

 x.restore();
}
render();
