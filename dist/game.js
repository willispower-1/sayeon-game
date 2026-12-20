'use strict';
const app=document.getElementById('app');
const $=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sound=true, audio=null, state, raf=0, history=[];
try{history=JSON.parse(localStorage.getItem('sayeon-works')||'[]');if(!Array.isArray(history))history=[]}catch{}
const fresh=()=>({screen:'title',step:0,phase:'intro',attempts:2,wrong:[],lengths:Array(6).fill(0),found:Array(6).fill(false),scraps:Array(6).fill(0),harsh:0,reply:null,pattern:null,remaining:Array(6).fill(0),stitches:[],active:0,ending:null,feedback:'',motion:'idle',motionYarn:0,cutLoss:0,reveal:false});
state=fresh();
function beep(kind='tap'){
 if(!sound)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const t=audio.currentTime;
 const notes={tap:[523],bell:[660,880,1046],fail:[260,180],cut:[150,110],thread:[440,660,880],finish:[523,659,784,1046]}[kind]||[440];
 notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=kind==='cut'?'square':'sine';o.frequency.value=f;g.gain.setValueAtTime(.001,t+i*.07);g.gain.exponentialRampToValueAtTime(.045,t+i*.07+.008);g.gain.exponentialRampToValueAtTime(.001,t+i*.07+.16);o.connect(g);g.connect(audio.destination);o.start(t+i*.07);o.stop(t+i*.07+.17)})}catch{}
}
function canvas(w,h,cls='',attrs=''){return '<canvas width="'+w+'" height="'+h+'" class="'+cls+'" '+attrs+'></canvas>'}
function head(){
 const play=state.screen==='play';
 return '<header class="topbar"><span class="when">'+(play?'5월 20일　오후 · 絲緣':'사연(絲緣) 있음')+'</span><div class="tools">'+
 (play?'<button class="iconbtn" data-action="journal">실과 수첩</button>':'')+
 '<button class="iconbtn" data-action="settings" aria-label="메뉴 열기">☰　메뉴</button></div></header>'
}
function total(){return state.lengths.reduce((a,b)=>a+b,0)}
function rem(){return state.remaining.reduce((a,b)=>a+b,0)}
function foot(){return ''}
function render(){
 window.Sayeon?.show(state);
 if(["tea","sample","blanket","reflection"].includes(state.screen)){cancelAnimationFrame(raf);return interlude()}
 cancelAnimationFrame(raf);
 if(state.screen==='title')return renderTitle();
 if(['arrival','inside'].includes(state.screen))return renderOpening();
 if(state.screen==='craft')return renderCraft();
 if(state.screen==='ending')return renderEnding();
 renderPlay();
}
function renderOpening(){
 if(state.screen==='inside'){
  app.innerHTML='<main class="ready"><div class="title-inner">'+canvas(48,45,'title-yarn','data-yarn="5"')+'<div class="kicker">5월 20일 · 오전 5시 20분</div><p>불부터 켜고, 가방은 카운터 밑에.<br>가게 열기 전에 어제 들어온 실부터 풀어 볼까?<br>노란색은 창가에 놓아야겠다.</p><button class="action start" data-action="openShop">오전 10시 · 영업 중으로 팻말 뒤집기</button></div></main>';
  drawSmall();return
 }
 app.innerHTML='<main class="dawn"><div><div class="dawn-label">5월 20일　오전 5시 15분　·　출근길</div><img hidden id="locals" src="neighbours.png" alt=""><img hidden id="walker" src="walker.png" alt=""><div class="road"><canvas width="960" height="660" id="street" aria-label="새벽 골목 오른쪽 끝의 絲緣(사연) 2층까지 걸어가세요"></canvas><div id="speech" role="status"></div></div><p id="route" aria-live="polite">방향키나 A · D로 걷거나 가고 싶은 곳을 눌러 주세요.</p><div class="walk-buttons"><button aria-label="왼쪽으로 걷기">◀</button><button id="enterShop">絲緣(사연) 2층까지 걷기 →</button><button aria-label="오른쪽으로 걷기">▶</button></div></div></main>';
 const street=$('#street');if(!street)return;
 const locals=document.querySelector('#locals'),sprite=document.querySelector('#walker');const ctx=street.getContext('2d');ctx.setTransform(3,0,0,3,0,0);const enter=$('#enterShop'),hint=$('#route');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let x=-142,cam=-195,face=1,dir=0,target=null,travel=0,last=null,door=null,near=false;
 const speech=$('#speech');
 const signs=[[-142,72,'햇살아파트'],[402,96,'모퉁이빵집'],[638,50,'달빛사진관'],[653,64,'絲緣'],[634,105,'봄꽃집']];
 const boards=signs.map(([a,b,name])=>{
  const el=document.createElement('span');el.className='road-sign';el.textContent=name;
  el.style.top=b/2.2+'%';street.parentElement.append(el);return el
 });
 const chats=[
  [60,[[123,'어제도 여기서 기다렸어?'],[155,'응. 첫차가 늦더라.'],[123,'그래서 걸어갔어?']]],
  [282,[[367,'두부야, 또 빵집이야?'],[419,'오늘도 냄새 맡고 왔네.'],[367,'얘가 길을 다 외웠어요.']]]
 ];
 let elapsed=0,active=null;
 function streetText(dt,crop,visible){
  boards.forEach((el,i)=>el.style.left=(signs[i][0]-cam)/3.2+'%');
  const chat=chats.find(([start])=>x>=start&&x<start+205);
  if(chat!==active){elapsed=0;active=chat}
  elapsed+=dt;
  const part=chat?.[1][Math.floor(elapsed/1.95)];
  const line=part?.[1]||'';
  if(speech.textContent!==line)speech.textContent=line;
  if(part){
   const pos=part[0]-cam;
   const center=Math.max(crop+visible*.34,Math.min(crop+visible*.66,pos));
   speech.style.left=center/3.2+'%';
   speech.style.setProperty('--tail',Math.max(-42,Math.min(42,(pos-center)*100/Math.max(1,visible*.55)))+'%')
  }
 }
 const move=d=>{dir=d;target=null};
 const stop=()=>{dir=0};
 const open=()=>{
  if(door!==null)return;
  if(!near){dir=0;target=597;return}
  door=0;beep('tap');hint.textContent='찰칵. 열쇠가 돌아갔다.';
  enter.textContent='들어가는 중…';
 };
 enter.onclick=open;
 street.onclick=e=>{
  const r=street.getBoundingClientRect(),px=cam+(e.clientX-r.left)*320/r.width;
  if(near&&Math.abs(px-597)<22)open();
  else{dir=0;target=Math.max(-142,Math.min(597,px))}
 };
 document.querySelectorAll('.walk-buttons button:not(#enterShop)').forEach((b,i)=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(i?1:-1)};
  b.onlostpointercapture=stop;
  b.onclick=e=>{if(!e.detail)move(i?1:-1)};
 });
 const keys={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
 const down=e=>{
  if(keys[e.code]){e.preventDefault();move(keys[e.code])}
  if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)open()}
 };
 const up=e=>{if(keys[e.code]===dir)stop()};
 document.addEventListener('keydown',down);document.addEventListener('keyup',up);
 window.addEventListener('blur',stop);
 function frame(now){
  const dt=last===null?0:Math.min(.05,(now-last)/1000);last=now;
  let moving=false;
  if(door===null){
   const delta=target===null?dir*dt*36:Math.sign(target-x)*Math.min(Math.abs(target-x),dt*36);
   const next=Math.max(-142,Math.min(597,x+delta));
   moving=x!==next;if(moving)face=Math.sign(next-x);
   travel+=Math.abs(next-x);x=next;
   if(target===x)target=null;
   if(near!==(x>=591)){
    near=!near;enter.textContent=near?'문 열기 ↵':'絲緣(사연) 2층까지 걷기 →';
    hint.textContent=near?'2층, 絲緣(사연) 앞이다. 문을 누르거나 Enter 키로 열어 주세요.':'방향키나 A · D로 걷거나 가고 싶은 곳을 눌러 주세요.';
   }
  }else{
   door+=dt*(reduced?4:1);
   if(door>=1.55){
    document.removeEventListener('keydown',down);document.removeEventListener('keyup',up);window.removeEventListener('blur',stop);
    state.screen='inside';render();return
   }
  }
  cam=Math.round(Math.max(-195,Math.min(395,x-108)));
  // Keep the walking character in the visible part of the panorama on narrow screens.
  const visible=Math.min(320,320*(window.innerWidth||960)/(street.clientWidth||960));
  const crop=Math.max(0,Math.min(320-visible,x-cam-visible*.4));
  street.parentElement.style?.setProperty('--crop',(-crop/3.2)+'%');
  street.style.backgroundPositionX=(cam+195)*100/595+'%';
  streetText(dt,crop,visible);
  drawStreet(ctx,cam,x,face,moving?travel:0,door,reduced?0:now/1000,sprite,reduced,locals);
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
}
function drawStreet(c,cam,x,face,travel,door,t,sprite,reduced,locals){
 const box=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
 const dot=(a,b,r,col)=>pixelCircle(c,Math.round(a),Math.round(b),r,col);
 const ink='#29263f',slate='#484463',gold='#ffda91',rose='#ed987c';
 c.clearRect(0,0,320,220);
 c.save();c.translate(-cam,0);
 const cream='#ffe6b8',mint='#75afa0',wood='#663e49';
 if(door!==null){
  const w=Math.round(26*Math.min(1,door*2));
  box(610-w,83,w,34,'#ffe0a1');box(609-w,83,2,34,wood)
 }
 // Five transparent sprites share the same ground line as the player.
 if(locals.naturalWidth){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const cell=locals.naturalWidth/5,scale=42/locals.naturalHeight;
  for(const [i,a] of [123,155,367,419,391].entries()){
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
  c.translate(x+(597-x)*step,feet-3*step-lift);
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
function endingPortrait(){
 return '<div class="farewell" role="img" aria-label="한으뜸 씨가 고개를 든다"></div>'
}
function customerArrival(){
 state.screen='entry';window.Sayeon?.show(state);
 app.innerHTML='<main class="moment"><p>문을 여니 빗소리가 더 가까워졌다.</p><button data-action="welcome">손님 맞이하기</button></main>';
 beep('bell');
 const start=performance.now();
 function arrive(now){
  if(state.screen!=='entry')return;
  if(now-start<1500&&!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(arrive);
  else{state.screen='tea';render()}
 }
 raf=requestAnimationFrame(arrive)
}
function renderTitle(){
 app.innerHTML='<main class="studio-title"><h1>사연<span>(絲緣)</span> 있음</h1><button data-action="start">새 이야기</button><button data-action="settings">설정</button></main>'
}
function interlude(){
 const keyed=(action,label)=>'<button data-action="'+action+'">'+label+'</button>';
 let body='';
 if(state.screen==='tea')body='<p>5월 20일 오후</p><p>비를 피해 들어온 손님이 창가에 앉았다.</p>'+keyed('serve','따뜻한 차 건네기');
 if(state.screen==='sample'){
  body='<article class="memory-page"><h2>한으뜸 <small>49세</small></h2><p>5월 20일　비</p><img src="assets/characters/portrait-shadow.webp" alt="한으뜸"><p>'+YARNS.filter((_,i)=>state.found[i]).map(y=>esc(y.name)).join(' · ')+'</p></article>'+
   '<section class="sample-actions"><p>'+STORY.filter(b=>state.found[b.yarn]).map(b=>'<span style="--thread:'+YARNS[b.yarn].color+'">'+esc(b.lines[b.clue])+'</span>').join('')+'</p>'+keyed(state.sampleCut?'pin':'snip',state.sampleCut?'실 한 가닥을 수첩에 꽂기':'쪽가위로 실 끝 자르기')+'</section>'
 }
 if(state.screen==='blanket'){
  const complete=state.joined.length===state.found.filter(Boolean).length;
  body='<p>한으뜸 씨가 돌아간 뒤, 수첩을 다시 펼쳤다.</p><h2>오늘의 조각을 담요에 잇기</h2><div class="patches">'+YARNS.map((y,i)=>!state.found[i]?'':'<button class="memory-card" data-action="join" data-i="'+i+'" '+(state.joined.includes(i)?'disabled':'')+' style="--shade:'+y.color+'">'+esc(y.name)+'</button>').join('')+'</div>'+(complete?keyed('wrap','마지막 코를 뜨고 담요 두르기'):'')
 }
 if(state.quiltPhase==='wrapping'&&state.screen==='blanket')body='';
 if(state.screen==='reflection')body='<p>가게 불을 끄기 전에, 나도 잠깐 앉았다.</p>'+keyed('record','오늘의 기록 보기')+keyed('backTitle','처음으로');
 app.innerHTML='<main class="moment '+state.screen+'">'+body+'</main>';
 window.Sayeon?.redrawEffects()
}
function notebook(){
 const seen=YARNS.map((y,i)=>state.found[i]?'<div class="memory" style="--thread:'+y.color+'">'+esc(y.memory)+'</div>':'').join('');
 const dates=Array.from({length:17},(_,i)=>i+4).map(d=>'<span class="day '+(d===20?'today':state.found.slice(0,4).some(Boolean)?'mark':'')+'">'+d+'</span>').join('');
 return '<section class="panel notebook"><h2>기억 수첩 <small>5월 20일</small></h2><div class="date-strip" aria-label="5월 4일부터 20일까지">'+dates+'</div><div class="memory-list">'+(seen||'<p class="empty-text">이야기에서 발견한 기억이 이곳에 기록됩니다.</p>')+'</div></section>';
}
function sidebar(){
 const spool=YARNS.map((y,i)=>'<div class="spool '+(!state.found[i]?'empty':'')+'">'+canvas(38,34,'','data-yarn="'+i+'"')+'<small>'+esc(state.found[i]?y.name:'미발견 실')+'</small><div class="mini-length"><i style="width:'+state.lengths[i]+'%;background:'+y.dark+'"></i></div></div>').join('');
 let label={idle:'작업대',retract:'실마리가 다시 숨어들었다.',extract:'새로운 실이 풀려 나왔다.',smooth:'실이 온전히 감겼다.',tangled:'실이 엉켜 버렸다.',cut:'잘린 실은 자투리 바구니로.',missed:'놓친 이야기는 아직 실이 되지 않았다.'}[state.motion];
 return '<aside class="side"><section class="panel woodpanel"><h2>오늘의 이야기 <small>'+Math.min(10,state.step+1)+' / 10</small></h2><div class="progress" aria-label="대화 진행">'+Array.from({length:10},(_,i)=>'<i class="'+(i<=state.step?'done':'')+'"></i>').join('')+'</div></section><section class="panel"><h2>작업대 <small>실타래</small></h2><div class="yarn-motion">'+canvas(172,84,'','data-motion="side"')+'<div class="motionlabel">'+label+'</div></div><div class="spools">'+spool+'</div><div class="total"><span>모은 실</span><strong>'+total()+' 단위</strong></div><div class="total" style="padding-top:4px"><span>자투리 바구니</span><strong>'+state.scraps.reduce((a,b)=>a+b,0)+'</strong></div></section>'+notebook()+'</aside>';
}
function choices(branch){
 return '<div class="choices">'+branch.choices.map((a,i)=>'<button class="choice" data-action="answer" data-i="'+i+'"><span class="key">'+(i+1)+'</span><span>'+esc(a[0])+'</span></button>').join('')+'</div>';
}
function renderPlay(){
 const b=STORY[state.step];let inner='';
 if(state.phase==='intro'){
  inner='<div class="lines">'+b.lines.map(l=>'<div class="line">'+esc(l)+'</div>').join('')+'</div>'+choices(b);
 }else if(state.phase==='search'){
  inner='<div class="prompt">마음에 걸리는 구절을 눌러 보세요　·　'+state.attempts+'번 남음</div><div class="lines">'+b.lines.map((l,i)=>state.wrong.includes(i)
    ?'<span class="passed">'+esc(l)+'</span>'
    :'<span class="linepick" role="button" tabindex="0" data-action="clue" data-i="'+i+'">'+esc(l)+'</span>').join(' ')+'</div>'
+(state.feedback?'<div class="feedback" role="status">'+esc(state.feedback)+'</div>':'')+'<div class="actions"><button class="subaction" data-action="skip">그냥 듣기</button></div>';
 }else if(state.phase==='answer'){
  inner='<div class="prompt">'+(state.found[b.yarn]?'실마리를 발견했습니다. 어떤 대답을 건넬까요?':'어떤 대답을 건넬까요?')+'</div><div class="answertext">'+esc(b.question)+'</div>'+choices(b);
 }else if(state.phase==='tangled'){
  inner='<div class="answertext">'+esc(state.reply[1])+'</div><div class="feedback">실의 엉킨 부분만 잘라내면 남은 실을 사용할 수 있어요.</div><div class="actions"><button class="action" data-action="cut">✂ 엉킨 실 잘라내기</button></div>';
 }else if(state.phase==='response'){
  inner='<div class="answertext">'+esc(state.reply[1])+'</div>'+(state.feedback?'<div class="feedback" role="status">'+esc(state.feedback)+'</div>':'')+'<div class="actions"><button class="action" data-action="next">'+(state.step===9?'선물 건네기':state.step===8&&total()>=80?'수첩 펼치기':state.step===8?'이야기 마치기':'계속 이야기하기')+'</button></div>';
 }
 const cue=state.phase==='tangled'?'으뜸 씨가 잠시 시선을 내린다.':state.phase==='response'&&state.reply?.[0]?.includes('침묵')?'잠시 말없이 찻잔을 바라보는 시간이 흐른다.':b.cue;
 app.innerHTML='<main class="game visit">'+head()+'<div class="layout"><section class="scene"><div class="scene-meta">5월 20일 <span>오후, 絲緣</span></div><div class="cue">'+esc(cue)+'</div><article class="dialogue" aria-live="polite"><span class="name">'+b.speaker+'</span>'+(state.motion!=='idle'?'<div class="mobile-yarn">'+canvas(172,84,'','data-motion="mobile"')+'</div>':'')+inner+'</article></section></div>'+foot()+'</main>';
 drawSmall();drawMotion();
}
function begin(){state=fresh();state.screen='play';setBranch(0)}
function setBranch(i){state.yarnMode=null;state.yarnStart=null;state.step=i;state.attempts=2;state.wrong=[];state.reply=null;state.feedback='';state.phase=STORY[i].clue===undefined?'intro':'search';state.motion='idle';state.screen='play';render()}
function pickClue(i){
 const b=STORY[state.step]; if(state.phase!=='search'||state.wrong.includes(i))return;state.yarnMode=null;
 state.motionYarn=b.yarn;
 if(i===b.clue){state.found[b.yarn]=true;state.motion='extract';state.phase='answer';state.feedback='';beep('thread');render();return}
 state.wrong.push(i);state.attempts--;state.motion='retract';state.feedback='실 끝이 잠깐 나타났다가 말속으로 다시 들어갔어요.';beep('fail');
 if(state.attempts===0){state.phase='answer';state.feedback='';state.motion='retract'}
 render()
}
function skipClue(){if(state.phase!=='search')return;state.phase='answer';state.motion='missed';state.feedback='';state.motionYarn=STORY[state.step].yarn;render()}
function choose(i){
 if(!['intro','answer'].includes(state.phase))return;
 const b=STORY[state.step],a=b.choices[i];if(!a)return;state.reply=a;
 if(b.yarn!==undefined&&state.found[b.yarn]){
  state.motionYarn=b.yarn;
  if(a[2]==='good'){state.lengths[b.yarn]=100;state.motion='smooth';state.feedback='실을 온전히 감았습니다.';state.phase='response';beep('thread')}
  else{state.motion='tangled';state.cutLoss=a[2]==='bad'?60:40;state.phase='tangled';beep('fail')}
 }else{state.phase='response';state.motion=b.yarn===undefined?'idle':'missed';state.feedback='';beep(a[2]==='good'?'tap':'fail');if(b.yarn!==undefined&&a[2]==='bad')state.harsh++}
 render();
}
function cut(){
 if(state.phase!=='tangled')return;
 const i=STORY[state.step].yarn;state.lengths[i]=100-state.cutLoss;state.scraps[i]+=state.cutLoss;
 if(state.reply[2]==='bad')state.harsh++;
 state.motion='cut';state.phase='response';state.feedback='엉킨 부분을 잘라 남은 실을 감았습니다. 자투리도 버리지 않아요.';beep('cut');render()
}
function next(){
 if(state.phase!=='response')return;
 if(state.harsh>=3&&state.step<9){end('broken');return}
 if(state.step===8){if(total()<80){end('missed');return}state.screen='craft';state.remaining=[...state.lengths];state.pattern=null;state.stitches=[];state.active=state.remaining.findIndex(n=>n>=20);render();beep('bell');return}
 if(state.step===9){end('connected');return}
 setBranch(state.step+1);beep('tap');
}
function renderCraft(){
 const p=state.pattern===null?null:PATTERNS[state.pattern];
 let html='<main class="game making">'+head()+'<section class="craft"><div class="craft-header"><div><h1>뜨개 작업대</h1><p>'+(!p?'남은 실로 만들 수 있는 도안을 골라 주세요.':'실을 골라 한 코씩 작품에 넣어 주세요.')+'</p></div><strong>'+rem()+' / '+total()+' 단위</strong></div><div class="craft-grid"><div class="workmat"><div class="loom">'+canvas(160,120,'','id="work-canvas"')+'</div><div class="instruction">'+(p?'선택한 실로 뜨개 코를 하나씩 완성할 수 있어요.':'도안의 실제 모습이 이곳에 표시됩니다.')+'</div>'+(p?'<div class="stitches">'+state.stitches.length+' / '+p.slots+' 코</div><div class="craft-actions"><button class="action" data-action="stitch" '+(state.stitches.length===p.slots?'disabled':'')+'>한 코 뜨기</button><button class="subaction" data-action="undo" '+(!state.stitches.length?'disabled':'')+'>한 코 되돌리기</button><button class="subaction" data-action="auto" '+(state.stitches.length===p.slots?'disabled':'')+'>나머지 자동으로 뜨기</button></div>':'')+'</div><div class="panel"><h2>'+(p?'실 고르기':'도안 수첩')+'</h2>';
 if(!p){html+='<div class="patterns">'+PATTERNS.map((pp,i)=>'<button class="pattern" data-action="pattern" data-i="'+i+'" '+(total()<pp.cost?'disabled':'')+'>'+canvas(96,74,'','data-preview="'+i+'"')+'<span><strong>'+pp.name+'</strong><small>'+pp.desc+' · '+pp.cost+' 단위</small></span><span class="locked">'+(total()<pp.cost?'잠김':'만들기')+'</span></button>').join('')+'</div>'}
 else{html+='<div class="palette">'+YARNS.map((y,i)=>'<button class="swatch '+(state.active===i?'selected':'')+'" data-action="color" data-i="'+i+'" '+(state.remaining[i]<20?'disabled':'')+'>'+canvas(38,34,'','data-yarn="'+i+'"')+'<small>'+esc(y.name)+'</small><strong>'+state.remaining[i]+'</strong></button>').join('')+'</div><div class="actions"><button class="subaction" data-action="patterns">도안 다시 고르기</button><button class="action" data-action="gift" '+(state.stitches.length!==p.slots?'disabled':'')+'>'+(state.stitches.length===p.slots?'완성 · 선물하기':'작품 완성하기')+'</button></div>'}
 html+='</div></div></section>'+foot()+'</main>';app.innerHTML=html;
 drawSmall();const c=$('#work-canvas');drawPattern(c,p?.type||'flower',p?state.stitches:[],false);
}
function pattern(i){if(state.screen!=='craft'||total()<PATTERNS[i].cost)return;state.pattern=i;state.remaining=[...state.lengths];state.stitches=[];state.active=state.remaining.findIndex(x=>x>=20);beep('tap');render()}
function stitch(fill=false){
 if(state.pattern===null)return;const p=PATTERNS[state.pattern];if(state.stitches.length>=p.slots)return;
 let i=state.active;if(i<0||state.remaining[i]<20)i=state.remaining.findIndex(n=>n>=20);
 if(i<0)return;
 do{state.remaining[i]-=20;state.stitches.push(i);if(state.remaining[i]<20)i=state.remaining.findIndex(n=>n>=20);state.active=i;if(fill&&i>=0){const possible=state.remaining.map((n,k)=>n>=20?k:-1).filter(k=>k!==-1);i=possible.length?possible[state.stitches.length%possible.length]:-1;state.active=i}}
 while(fill&&state.stitches.length<p.slots&&i>=0);
 beep(fill?'finish':'tap');render();
}
function undo(){if(!state.stitches.length)return;const i=state.stitches.pop();state.remaining[i]+=20;state.active=i;beep();render()}
function gift(){if(state.pattern===null||state.stitches.length!==PATTERNS[state.pattern].slots)return;beep('finish');setBranch(9)}
function end(kind){
 state.screen='ending';state.ending=kind;state.reveal=false;
 if(kind==='connected'){
  history.push({pattern:state.pattern,colors:[...state.stitches],date:'5월 20일',remaining:rem()+state.scraps.reduce((a,b)=>a+b,0)});
  try{localStorage.setItem('sayeon-works',JSON.stringify(history))}catch{}
 }
 beep('finish');render()
}
function renderEnding(){
 window.scrollTo?.(0,0);
 const ok=state.ending==='connected',broken=state.ending==='broken',p=ok?PATTERNS[state.pattern]:null;
 const title=ok?'이어진 실':broken?'끊어진 실':'놓쳐 버린 실마리';
 const story=ok?'<p class="spoken">“저기, 다음에 올 때 뜨다 만 모자 좀 가져와도 돼요? 두 줄 뜬 거요.”</p><p class="spoken">“그리고 내일은 병원에 한번 가 보려고요. 잠이 이렇게 늘었다고, 아까 여기서 얘기한 것부터 말씀드려 보죠, 뭐.”</p><p>으뜸 씨는 내가 떠 준 '+p.name+' 사진을 찍어 딸에게 보냈다. 사진 밑에 한 줄이 더 붙었다.</p><p class="spoken">“이건 엄마 거야.”</p>':broken?'<p class="spoken">“제가 너무 오래 붙잡고 있었죠? 이만 가 볼게요.”</p><p>으뜸 씨가 장바구니를 챙겨 일어났다. 문이 닫히고 나서야 차가 반이나 남은 게 보였다.</p>':'<p class="spoken">“어머, 저 버스 타야 돼요. 차 잘 마셨어요!”</p><p>정류장으로 뛰어가는 으뜸 씨가 유리창 너머로 손을 흔들었다. 의자를 밀어 넣다가 바닥에 떨어진 실 한 가닥을 주웠다.</p>';
 let reveal='';
 if(state.reveal){const list=YARNS.map((y,i)=>'<div class="memory" style="--thread:'+y.color+'"><strong>'+y.name+' · '+y.science+'</strong><br>'+esc(y.memory)+(state.found[i]?'':' (이번 플레이에서 미발견)')+'</div>').join('');
 reveal='<section class="reveal"><h2>마음은 언제나 같은 모습으로 아프지 않습니다.</h2><p>으뜸 씨의 이야기는 <strong>비전형적 양상을 동반한 우울증</strong>의 특징을 바탕으로 만들어졌습니다. 긍정적인 사건에 실제로 기분이 좋아져도, 다른 어려움이 사라졌다는 뜻은 아닙니다.</p><div class="memory-list">'+list+'</div><p><strong>5월 4일 → 5월 20일</strong><br>으뜸 씨의 여러 변화는 같은 시기에 시작되어 2주 이상 이어졌고 일상에도 영향을 주었습니다. 주요우울삽화의 평가에는 동일한 2주 동안의 증상, 그 수와 정도, 기능 저하 등 여러 조건이 필요합니다.</p><details><summary>비전형적 양상에 관하여</summary><p>DSM-IV-TR에서는 기분 반응성과 함께 과다수면, 식욕·체중 증가, 연마비, 오랜 거절 민감성 중 적어도 두 가지가 나타나는 것을 주요 특징으로 설명합니다. 다른 조건과 배제 기준도 있습니다. 이 게임은 진단 도구가 아닙니다. 비슷한 어려움이 지속되면 전문적인 평가가 도움이 될 수 있습니다.</p><a href="https://www.baltimorepsychologists.com/wp-content/uploads/2023/10/DSM-IV-TR.pdf#page=458" target="_blank" rel="noopener">참고: DSM-IV-TR, Atypical Features Specifier</a></details></section>'}
 app.innerHTML='<main class="game final">'+head()+'<article class="ending">'+endingPortrait()+'<div class="overline">CHAPTER 01 · 노란 목도리</div><h1>'+title+'</h1>'+(ok?canvas(160,120,'','id="final-work"'):canvas(64,58,'','data-yarn="'+(broken?3:0)+'"'))+story+'<p><strong>자투리 실 바구니</strong> · '+(ok?rem():total()+0)+ ' + 잘라낸 실 '+state.scraps.reduce((a,b)=>a+b,0)+' 단위가 남았습니다.</p>'+reveal+'<div class="end-actions">'+(ok?'<button class="action" data-action="blanket">오늘의 실로 담요 잇기</button>':'')+(!state.reveal?'<button class="action" data-action="reveal">오늘의 이야기 다시 보기</button>':'')+'<button class="subaction" data-action="start">처음부터 다시 하기</button><button class="subaction" data-action="home">가게 닫기</button></div></article>'+foot()+'</main>';drawSmall();if(ok)drawPattern($('#final-work'),p.type,state.stitches,false)
}
function dialog(type){
 let content='';
 if(type==='journal')content=sidebar();else if(type==='settings')content='<h2>설정</h2><div class="actions"><button class="action" data-action="sound">'+(sound?'소리 끄기':'소리 켜기')+'</button><button class="subaction" data-action="help">플레이 방법</button><button class="subaction" data-action="gallery">작품 수첩</button>'+(state.screen==='title'?'':'<button class="subaction" data-action="home">처음으로</button>')+'</div>';else if(type==='help')content='<h2>絲緣 이용 방법</h2><ol><li>손님의 이야기를 읽고 대답하세요. 침묵하기도 때에 따라 좋은 선택이에요.</li><li>특별한 말에 주목할 기회가 오면, 문장을 선택하세요. 기회는 두 번입니다.</li><li>실이 풀려 나오면 대답에 따라 실을 온전히 감거나 엉킨 부분을 잘라내세요.</li><li>모은 실로 도안을 고르고 색을 배치해 선물을 완성합니다.</li></ol><p>시간 제한은 없습니다. 작은 작품에도 긴 이야기가 담길 수 있어요.</p>';
 else if(type==='gallery')content='<h2>작품 수첩</h2><div class="patterns">'+history.slice().reverse().map((h,i)=>'<div class="pattern">'+canvas(96,74,'','data-history="'+(history.length-1-i)+'"')+'<span><strong>'+esc(PATTERNS[h.pattern]?.name||'뜨개 작품')+'</strong><small>'+esc(h.date)+' · 남은 실 '+h.remaining+' 단위</small></span></div>').join('')+'</div>';
 else content='<h2>가게를 닫을까요?</h2><p>지금 진행 중인 이야기와 작업은 저장되지 않습니다. 완성한 작품은 수첩에 남아요.</p><div class="actions"><button class="action" data-action="confirmhome">처음으로</button></div>';
 app.insertAdjacentHTML('beforeend','<div class="modal" role="dialog" aria-modal="true" aria-label="도움말 또는 확인"><div class="modalbox">'+content+'<div class="actions"><button class="subaction" data-action="close">닫기</button></div></div></div>');drawSmall();$('.modal button')?.focus()
}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const a=b.dataset.action,i=Number(b.dataset.i);
 switch(a){
 case 'journal':dialog('journal');cancelAnimationFrame(raf);drawMotion();break;case 'settings':dialog('settings');break;case 'start':window.Sayeon?.soundEnabled(sound,true);state=fresh();state.screen='arrival';render();break;
 
 case 'openShop':window.Sayeon?.cue('bell');customerArrival();break;
 case 'welcome':state.screen='tea';render();break;
 case 'serve':begin();break;
 case 'snip':state.sampleCut=true;window.Sayeon?.cue('snip');render();break;
 case 'pin':state.sampled=true;state.screen='play';next();break;
 case 'blanket':state.screen='blanket';state.quiltPhase='joining';state.joined=[];render();break;
 case 'join':if(!state.joined.includes(i))state.joined.push(i);window.Sayeon?.cue('stitch');render();break;
 case 'wrap':{
  const session=state;
  state.quiltPhase='wrapping';render();
  setTimeout(()=>{if(state===session&&state.screen==='blanket'){state.screen='reflection';render()}},700);break
 }
 case 'record':state.screen='ending';state.reveal=true;render();document.querySelector('.reveal')?.scrollIntoView();break;
 case 'backTitle':state=fresh();render();break;
 case 'sound':sound=!sound;window.Sayeon?.soundEnabled(sound,true);render();break;
 case 'home':document.querySelector('.modal')?.remove();if(state.screen==='title')break;if(state.screen==='ending'){state=fresh();render()}else dialog('home');break;
 case 'confirmhome':state=fresh();render();break;case 'close':$('.modal')?.remove();break;
 case 'help':document.querySelector('.modal')?.remove();dialog('help');break;case 'gallery':document.querySelector('.modal')?.remove();dialog('gallery');break;
 case 'clue':pickClue(i);break;case 'skip':skipClue();break;case 'answer':choose(i);break;case 'next':if(state.step===8&&state.phase==='response'&&total()>=80&&state.harsh<3&&!state.sampled){state.screen='sample';render()}else next();break;case 'cut':cut();break;
 case 'pattern':pattern(i);break;case 'patterns':state.pattern=null;state.stitches=[];state.remaining=[...state.lengths];render();break;
 case 'color':state.active=i;render();break;case 'stitch':stitch();break;case 'undo':undo();break;case 'auto':stitch(true);break;case 'gift':gift();break;
 case 'reveal':state.reveal=true;render();setTimeout(()=>$('.reveal')?.scrollIntoView({behavior:'smooth',block:'start'}),10);break;
 }
});
document.addEventListener('keydown',e=>{if($('.modal')){if(e.key==='Escape')$('.modal').remove();return}
 if(e.target?.matches?.('.linepick')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();return}
 if(state.screen==='play'&&['1','2','3','4'].includes(e.key)){const i=Number(e.key)-1;if(state.phase==='search')$('.linepick[data-i="'+i+'"]')?.click();else if(['intro','answer'].includes(state.phase))$('.choice[data-i="'+i+'"]')?.click()}
 if(e.code==='Space'&&e.target===document.body&&state.screen==='craft'){e.preventDefault();stitch()}
});
function pixelCircle(ctx,x,y,r,color){ctx.fillStyle=color;for(let dy=-r;dy<=r;dy++){let dx=Math.floor(Math.sqrt(r*r-dy*dy));ctx.fillRect(x-dx,y+dy,dx*2+1,1)}}
function pixelEllipse(ctx,x,y,rx,ry,color){ctx.fillStyle=color;for(let dy=-ry;dy<=ry;dy++){let dx=Math.floor(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));ctx.fillRect(x-dx,y+dy,dx*2+1,1)}}
function line(ctx,x1,y1,x2,y2,color,w=1){const dx=Math.abs(x2-x1),dy=Math.abs(y2-y1),sx=x1<x2?1:-1,sy=y1<y2?1:-1;let er=dx-dy,x=x1,y=y1;ctx.fillStyle=color;while(true){ctx.fillRect(Math.round(x),Math.round(y),w,w);if(Math.abs(x-x2)<1&&Math.abs(y-y2)<1)break;let e=2*er;if(e>-dy){er-=dy;x+=sx}if(e<dx){er+=dx;y+=sy}if(Math.abs(x-x1)>1000||Math.abs(y-y1)>1000)break}}
function spool(c,i){if(!c)return;const ctx=c.getContext('2d'),w=c.width,h=c.height,y=YARNS[i]||YARNS[0],r=Math.floor(Math.min(w,h)*.34),cx=Math.round(w*.48),cy=Math.round(h*.46);ctx.clearRect(0,0,w,h);pixelEllipse(ctx,cx+2,cy+r,Math.floor(r*1.3),3,'#785a4440');pixelCircle(ctx,cx,cy,r+1,y.dark);pixelCircle(ctx,cx,cy,r,y.color);for(let j=-r+2;j<=r-2;j+=3){const a=Math.floor(Math.sqrt(r*r-j*j));line(ctx,cx-a+1,cy+j,cx+Math.floor(a/2),cy+j-4,y.dark,1);line(ctx,cx-a+2,cy+j+1,cx+Math.floor(a/2),cy+j-3,'#ffd9ad65',1)}line(ctx,cx-3,cy-r,cx+r-1,cy+3,y.dark,1);line(ctx,cx+r-1,cy+3,cx-2,cy+r,y.dark,1);line(ctx,cx+4,cy+r-2,cx+r+8,cy+r+3,y.dark,2);line(ctx,cx+r+8,cy+r+3,cx+r+10,cy+r-3,y.color,2)}
function drawSmall(){document.querySelectorAll('canvas[data-yarn]').forEach(c=>spool(c,+c.dataset.yarn));document.querySelectorAll('canvas[data-preview]').forEach(c=>{const p=PATTERNS[+c.dataset.preview];drawPattern(c,p.type,Array.from({length:p.slots},(_,i)=>i%6),true)});document.querySelectorAll('canvas[data-history]').forEach(c=>{const h=history[+c.dataset.history];if(h&&PATTERNS[h.pattern])drawPattern(c,PATTERNS[h.pattern].type,h.colors,true)})}
function yarnLayout(canvas,small){
 if(small)return {w:172,h:84,sx:9,sy:16,x:132,y:45,r:26,phone:false,mini:true};
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const bubble=$('.dialogue .answertext, .dialogue .lines').getBoundingClientRect();
 const art=$('#art').getBoundingClientRect(),phone=w<=h;
 const x=art.left+art.width*308/836,y=art.top+art.height*353/470;
 return {w,h,sx:phone?bubble.left+35:bubble.right+4,sy:phone?bubble.top:bubble.top+32,
 x,y,r:art.width*31/836,phone,mini:false}
}
const clamp01=n=>Math.max(0,Math.min(n,1));
function ease(n){n=clamp01(n);return n*n*(3-2*n)}
function yarnStroke(ctx,points,yarn,width,offset=0){
 if(points.length<2)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
 for(const [size,color] of [[1.32,'#280f21ac'],[1.05,yarn.dark],[.70,yarn.color]]){
  ctx.strokeStyle=color;ctx.lineWidth=width*size;ctx.stroke()
 }
 ctx.translate(0,-width*.16);ctx.strokeStyle='#fff2c477';ctx.lineWidth=width*.24;
 ctx.setLineDash([width*.82,width*.57]);ctx.lineDashOffset=-offset;ctx.stroke();ctx.restore()
}
function paintWinding(ctx,layout,mode,yarn,age,phase){
 const {w,h,x,y,sx,sy,phone,mini}=layout;
 const wrong=mode==='retract'||mode==='missed',cut=mode==='cut',snag=mode==='tangled';
 const feed=wrong ? .29*Math.sin(Math.PI*ease(phase/970)):ease(age/830);
 const base=3*ease((age-830)/1420);
 const finish=mode==='smooth'?ease(phase/1670):cut?ease(phase/1150):0;
 const turns=base+finish*(cut?2:5),r=layout.r*(1+turns*.009);
 const width=Math.max(2.4,Math.min(5,r*.094));
 const tau=Math.PI*2,spin=turns*tau;
 const slack=Math.sin(Math.PI*feed)*.6+Math.exp(-Math.min(age,4000)/900)*Math.sin(age/136);
 const knot=snag?ease(phase/720):cut?1-ease(phase/510):0;
 ctx.clearRect(0,0,w,h);
 if(mini&&!wrong){
  ctx.save();ctx.globalAlpha=ease(age/430);
  const light=ctx.createRadialGradient(x-r*.4,y-r*.55,r*.05,x,y,r);
  light.addColorStop(0,'#d46a56');light.addColorStop(.7,'#892844');light.addColorStop(1,'#451427');
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  ctx.clip();ctx.translate(x,y);
  for(let group=0;group<3;group++){
   ctx.rotate(1.9);ctx.lineWidth=r*.071;
   for(let j=0;j<9;j++){
    const z=r*(j*.13-.95);ctx.beginPath();ctx.moveTo(-r,z);ctx.quadraticCurveTo(0,z+r*.6,r,z);
    ctx.strokeStyle=j%2?'#ec89646b':'#48132b98';ctx.stroke()
   }
  }
  ctx.restore()
 }
 // A loose length falls under gravity, then tightens against the guide.
 const ax=x+.94*r,ay=y+.10*r;
 const bend=phone?ax-15:Math.max(sx,ax)+w*.04;
 const bow=slack*18+Math.sin(spin)*2;
 const controls=phone?[[sx,sy],[sx+10,sy-46],[bend+bow,ay+26],[ax,ay]]:
  [[sx,sy],[bend+bow,sy+22],[bend,ay+r*.45+bow],[ax,ay]];
 const path=[];
 for(let i=0;i<=120;i++){
  const t=i/120,u=1-t;
  const a=controls;
  const p=[0,1].map(k=>a[0][k]*u*u*u+3*a[1][k]*u*u*t+3*a[2][k]*u*t*t+a[3][k]*t*t*t);
  const loop=knot*Math.exp(-(((t-.57)/.17)**2))*Math.min(24,r*.65);
  path.push([p[0]+loop*Math.sin(t*44),p[1]+loop*Math.cos(t*44)])
 }
 const end=Math.round(feed*120);
 const tail=Math.round(120*ease((finish-.30)/.70));
 if(cut){
  ctx.save();ctx.globalAlpha=1-ease(phase/530);ctx.translate(0,30*ease(phase/530));
  yarnStroke(ctx,path.slice(0,65),yarn,width);ctx.restore()
 }
 yarnStroke(ctx,path.slice(cut?66+Math.round(tail*.45):tail,end+1),yarn,width,turns*r*2);
 if(wrong||mode==='idle')return;
 // Each turn passes behind the ball, then lays one visible curved strand.
 // Earlier coils roll away from the point where the loose thread meets the ball.
 for(let i=0;i<Math.ceil(turns);i++){
  const progress=turns-i,arc=clamp01(progress/.78);
  const angle=.10+ease(progress/2.4)*(i<4 ? .50+i*.10 : -.92+i*.05);
  const curve=[];
  for(let j=0;j<=Math.ceil(arc*48);j++){
   const f=Math.min(j/48,arc),z=Math.PI*f;
   const a=Math.cos(z)*r*.94,b=Math.sin(z)*r*(.58-(i%4)*.29);
   curve.push([x+a*Math.cos(angle)-b*Math.sin(angle),y+a*Math.sin(angle)+b*Math.cos(angle)])
  }
  yarnStroke(ctx,curve,yarn,width*1.12,Math.min(progress,1)*r)
 }
}
function drawMotion(){
 const main=$('canvas[data-motion="mobile"]'),side=$('canvas[data-motion="side"]');
 if(!main&&!side)return;
 const mode=state.motion,now=performance.now(),yarn=YARNS[state.motionYarn]||YARNS[0];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(state.yarnMode!==mode){
  state.yarnMode=mode;state.yarnPhaseStart=now;
  if(mode==='extract')state.yarnStart=now
 }
 if(side&&mode==='idle'){spool(side,0);return}
 const winding=['smooth','cut','tangled'].includes(mode);
 const release=winding?Math.max(state.yarnPhaseStart,(state.yarnStart??now)+2250):state.yarnPhaseStart;
 const duration={extract:2250,smooth:1670,tangled:720,cut:1150,retract:970,missed:970}[mode]||0;
 // Leave room for the thread below the answers on shorter screens.
 if(main){
  const dialog=$('.visit .dialogue'),choices=$('.visit .choices');
  if(dialog&&choices){
   dialog.style.top='0px';
   const layout=yarnLayout(main,false);
   if(!layout.phone){
    const space=Math.max(0,dialog.getBoundingClientRect().top-60);
    const overlap=choices.getBoundingClientRect().bottom-(layout.y-layout.r-10);
    dialog.style.top=-Math.min(space,Math.max(0,overlap))+'px'
   }
  }
 }
 const layers=[main,side].filter(Boolean).map(c=>{
  const layout=yarnLayout(c,c===side),ratio=Math.min(2,window.devicePixelRatio||1);
  c.width=Math.round(layout.w*ratio);c.height=Math.round(layout.h*ratio);
  const ctx=c.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);
  return {ctx,layout}
 });
 function frame(time){
  const phase=Math.max(0,time-release);
  for(const {ctx,layout} of layers)paintWinding(ctx,layout,mode,yarn,Math.max(0,time-(state.yarnStart??state.yarnPhaseStart)),phase);
  if(time<release+duration)raf=requestAnimationFrame(frame)
 }
 frame(reduced?release+duration:now)
}
function refreshYarn(){
 if(state.screen!=='play'||state.motion==='idle')return;
 cancelAnimationFrame(raf);drawMotion()
}
window.addEventListener?.('resize',refreshYarn);
window.addEventListener?.('scroll',refreshYarn);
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
