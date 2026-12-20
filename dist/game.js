'use strict';
const app=document.getElementById('app'), $=q=>document.querySelector(q), lib=window.Sayeon;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,label,i='',cls='')=>'<button class="'+cls+'" data-action="'+a+'" data-i="'+i+'">'+label+'</button>';
const drinks=['캐모마일차','루이보스차','라벤더차','커피','녹차'];
const colors=['안개빛','등꽃빛','살구빛','남빛','장미빛','꿀빛'];
const notes=[
 '으뜸 씨는 예전엔 한 줄만 더 뜨자며 새벽까지 바늘을 잡곤 하셨단다. 요즘은 두 줄 뜨기도 어렵다고 하셨다.',
 '밤에 열 시간쯤 자고도 낮에 다시 잠이 든다고 하셨다.',
 '저녁을 먹고 설거지까지 마쳤는데, 빵이 생각나 다시 나가신 날도 있었다고 한다.',
 '팔다리가 무거워 빨래 바구니 앞에 한참 앉아 계셨다는 말이 마음에 남는다.',
 '따님이 알아서 먹겠다고 한 말이, 엄마가 귀찮다는 뜻처럼 들리셨단다. 그런 날엔 며칠씩 일이 손에 안 잡힌다고 하셨다.',
 '따님이 장학금을 받는다는 전화를 끊고 으뜸 씨가 잠깐 웃으셨다. 그제야 마음이 조금 가벼워졌다고 하셨다.'
];
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function fresh(day=1,score=70,previous=''){
 return {screen:'title',day,score,previous,step:0,phase:'talk',reply:'',drink:'',identified:false,pattern:0,scars:0,scissors:4,page:0,locked:false,yarn:0,wrong:[],stock:Array(6).fill(0),stitches:[],scraps:0,active:0,outcome:'',turns:0,heard:0,auto:false}
}
let state=fresh(),sound=load('sayeon-audio',true),frame=0,epoch=0,roadAbort;
const sum=()=>state.stock.reduce((a,b)=>a+b,0),pattern=()=>PATTERNS[state.pattern];
const time=()=>({inside:'05:30',entry:'10:00',tea:'10:03',talk:'10:15',report:'10:40',box:'11:00',work:'16:45',book:'16:40',gift:'17:00',thanks:'17:10',leave:'17:15',clean:'18:40',lock:'19:00',night:'22:30'}[state.screen]||'11:'+String((state.step-3)*9+5).padStart(2,'0'));
function banner(){
 return '<header class="hud"><span>☂　'+time()+'</span><b>'+state.day+'일차</b>'+btn('profile',state.identified?'한으뜸　49세':'손님　?? · ??세')+meter(state.score)+btn('sound',sound?'♫ 켜짐':'♫ 꺼짐')+'</header>'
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
  app.innerHTML='<main class="start"><h1>사연<span>(絲緣)</span> 있음</h1>'+btn('start','새 이야기')+(resume?btn('resume',resume.day+'일차 이어하기'):'')+btn('settings','설정 · 작품 수첩')+'</main>';return
 }
 if(s==='arrival'||s==='return'){road(s==='return');return}
 const head=banner();
 if(s==='inside'||s==='lock'||s==='entry'){
  const close=s==='lock',entry=s==='entry';
  const label=entry||close?'영업 중':'준비 중';
  const plaque='<div class="rig"><div class="cord"></div><span>'+label+'</span></div>';
  const line=close?'이제 문을 잠그고 집에 가자.':state.day===1?'5월의 첫 출근날.<br>슬슬 가게를 열어볼까.':'비가 또 내린다.<br>오늘은 조금 더 천천히 들어 봐야지.';
  app.innerHTML=head+(entry?'<div class="threshold"><div class="visitor"></div><div class="green">'+plaque+'</div></div><div class="toChair"></div>'+btn('seat','건너뛰기','','skip'):
   '<div class="openingText">'+line+'</div>'+btn('flip',plaque+'<small>'+(close?'팻말 뒤집고 문 잠그기':'영업 중으로 뒤집기')+'</small>','','wood'));
  if(entry){
   later(1600,()=>lib.cue('bell'));
   later(2700,()=>lib.cue('step'));later(3240,()=>lib.cue('step'));
   later(4140,()=>{stage('parlor');app.classList.add('seating')});
   later(6050,()=>go('tea'))
  }
  return
 }
 if(s==='tea'){
  app.innerHTML=head+guest(0,'sit')+'<section class="rpg"><div><em>주인</em><p>비 맞으셨죠. 잠시 앉아 계세요.<br>마실 걸 좀 내드릴게요.</p></div><nav class="drinks">'+drinks.map((d,i)=>btn('drink','<img alt="" src="assets/props/cup.webp">'+d,i)).join('')+'</nav></section>';return
 }
 if(s==='talk'){talk(head);return}
 if(s==='night'){night();return}
 if(s==='report'||s==='book'){pages(s);return}
 if(s==='box'){collection();return}
 if(s==='board'){board(head);return}
 if(s==='work'){finalWork();return}
 if(s==='gift'||s==='thanks'){
  const done=s==='thanks';
  app.innerHTML=head+'<div class="present">'+guest(done?5:3,'receiver')+(done?guest(4,'shade'):'')+'<div class="passing '+pattern().type+'"><canvas id="present" width="320" height="240"></canvas><div class="palms"></div></div></div>'+
   (done?'<section class="rpg endingline"><div><em>한으뜸</em><p>감사합니다.</p><small>으뜸 씨는 선물을 두 손으로 받아 한참 들여다보았다.</small></div>'+btn('bye','배웅하기')+'</section>':'');
  const c=$('#present');if(state.pattern===4)lib.paintScarf(c,state.stitches[0],'wave','gift',state.stitches);else drawPattern(c,pattern().type,state.stitches,false);
  if(!done){later(1180,()=>{$('.receiver').className='guest pose4 receiver'});later(2050,()=>go('thanks'))}return
 }
 if(s==='failure'){
  app.innerHTML=head+guest(0)+'<section class="rpg"><div><em>주인</em><p>오늘은 더 이상 작업이 어려울 것 같아요. 죄송합니다. 내일 다시 와 주실래요?</p><small>평판 −10</small></div>'+btn('bye','배웅하기')+'</section>';return
 }
 if(s==='leave'){app.innerHTML=head+'<div class="depart"></div>';later(1500,()=>lib.cue('bell'));later(2250,()=>go('clean'));return}
 if(s==='clean'){tidy();return}
}
function talk(head){
 const b=STORY[state.step],speaking=!!state.reply;
 const lines=state.step===0?'…비가 좀 그칠 때까지만 있을게요.':b.lines.join(' ');
 app.innerHTML=head+(state.step===2&&!speaking?'<div class="memoryPhoto" role="img" aria-label="목도리를 두른 딸의 입학식 사진"></div>':'')+guest(1,'drinking')+'<section class="rpg"><div><em>'+(state.identified?'한으뜸':'손님')+'</em><p>'+(speaking?state.reply:lines)+'</p></div><nav>'+(speaking?btn('talkNext','계속 듣기'):b.choices.map((a,i)=>btn('talkChoice',esc(a[0]),i)).join(''))+'</nav></section>';
}
function profile(){
 return '<dl><dt>이름</dt><dd>'+(state.identified?'한으뜸':'??')+'</dd><dt>나이</dt><dd>'+(state.identified?'49세':'??')+'</dd><dt>가족</dt><dd>'+(state.step>=5?'남편, 대학에 입학한 딸':state.step>=3?'대학에 입학한 딸':'미상')+'</dd><dt>직업</dt><dd>미상</dd></dl>'
}
function pages(s){
 const night=false,report=s==='report';
 const left=
 ['한으뜸   ·   49세',['가족','대학생 딸'+(report?'':', 남편')],['직업','미상']];
 const right=report?['첫 만남','비가 그치길 기다리다 가게에 들어오셨다.','실을 보다가 딸의 입학식 사진을 꺼내 보여 주셨다.','딸이 기숙사로 떠난 뒤에도 저녁이면 쌀을 세 컵씩 씻는다고 하셨다.']:
 night?['으뜸 씨에게 들은 이야기',...notes.slice(0,state.heard)]:['으뜸 씨의 말','“뜨개질도, 그 좋아하던 영화도 영 재미가 없어요.”','“낮에 두세 시간씩 또 자요.”','“팔다리가 어찌나 무거운지 몰라요.”','“지금은 잠깐 마음이 가벼워졌어요.”'];
 app.innerHTML='<canvas class="journal" width="1920" height="1080" role="img" aria-label="'+esc([...left,...right].join(' '))+'"></canvas><nav class="page-actions">'+(night?btn('tomorrow','다음 날 출근')+btn('home','처음으로'):report?btn('box','실 상자 열기'):btn('work','뜨개판으로 돌아가기'))+'</nav>';
 const canvas=$('.journal');
 if(!canvas.getContext||typeof Image==='undefined')return;
 const portrait=new Image();portrait.src='assets/characters/eutteum.png';
 function draw(){
  const c=canvas.getContext('2d');c.clearRect(0,0,1920,1080);
  function page(x,y,skew){
   c.setTransform(2,-.36,skew,2,x*2,y*2);
   c.fillStyle='#573329';c.strokeStyle='#9c573e99';c.lineWidth=.8
  }
  function ink(t,x,y,size,w){c.font='500 '+size+'px Pretendard, sans-serif';c.fillText(t,x,y,w)}
  function rule(y,w){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  page(184,184,.32);
  if(portrait.naturalWidth){
   const revealed=night&&state.outcome==='gift';
   c.drawImage(portrait,revealed?1024:0,revealed?512:0,512,512,42,-9,148,148)
  }
  c.textAlign='center';ink(left[0],115,156,18,226);c.textAlign='left';
  rule(169,228);
  left.slice(1).forEach(([k,v],i)=>{const y=169+i*28;c.fillStyle='#a757341c';c.fillRect(0,y,75,28);c.fillStyle='#553129';ink(k,7,y+19,13,64);ink(v,84,y+19,14,139);rule(y+28,228)});
  c.strokeRect(0,169,228,28*(left.length-1));
  page(536,138,.47);
  ink(right[0],2,0,17,186);rule(10,187);
  for(let size=15;size>=9;size-=.25){
   c.font='500 '+size+'px Pretendard, sans-serif';
   let rows=[],y=29;
   for(const line of right.slice(1)){
    let row='';
    for(const word of line.split(' ')){
     if(row&&c.measureText(row+' '+word).width>182){rows.push([row,y]);y+=size*1.34;row=''}
     row+=(row?' ':'')+word
    }
    rows.push([row,y]);y+=size*1.34+5
   }
   if(y>246&&size>9)continue;
   for(const [row,baseline] of rows)ink(row,2,baseline,size,183);
   break
  }
 }
 portrait.onload=draw;draw();document.fonts.ready.then(draw)
}
function prop(i){return '<i class="prop item'+i+'"></i>'}
function slot(v){return ('◉'.repeat(Math.floor(v/5))+(v%5?' '+v%5+'코':''))||'0코'}
const wool=i=>'<i class="skeinBall ball'+i+'"></i>';
const parts=[['첫 꽃잎','두 번째 꽃잎','세 번째 꽃잎','마지막 꽃잎'],['꽃잎 안쪽','꽃잎 바깥쪽'],['바닥','몸통','입구'],['머리','양팔','배','발'],['첫 단','가운데 무늬','끝단']];
function meter(score){
 return '<span class="reputation" aria-label="가게 평판 '+score+'점">평판　'+Array.from({length:10},(_,j)=>'<i style="--level:'+Math.max(0,Math.min(100,(score-j*10)*10))+'%"></i>').join('')+'</span>'
}
function liftBall(i){
 state.yarn=i;state.busy=true;
 const source=document.querySelectorAll('.caseBox button')[i];
 function place(){state.phase='search';state.busy=false;go('board')}
 if(!source||reduced){place();return}
 const r=source.firstElementChild.getBoundingClientRect();
 const carry=document.createElement('div');carry.className='carry';
 carry.innerHTML=wool(i)+prop(2);document.body.appendChild(carry);
 Object.assign(carry.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});
 const dx=innerWidth*.12-r.left-r.width/2,dy=innerHeight*.24-r.top-r.height/2;
 const ratio=Math.min(innerWidth*.14,innerHeight*.24)/r.width;
 const hand=carry.lastElementChild;
 hand.animate([{transform:'translate(16vw,65vh)'},{transform:'translate(0,0)',offset:.19},{transform:'translate(0,0)',offset:.8},{transform:'translate(2vw,95vh)'}],{duration:1740,fill:'both',easing:'ease-in-out'});
 source.style.opacity=0;
 carry.animate([{transform:'none',offset:0},{transform:'none',offset:.16},{transform:'translate(0,-3vh) scale(1.18)',offset:.34},{transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')',offset:.84}],{duration:1740,fill:'forwards',easing:'ease-in-out'});
 $('.caseBox').classList.add('picking');
 later(840,()=>{place();state.busy=true;$('.woolbox').style.visibility='hidden';
  later(900,()=>{carry.remove();$('.woolbox').style.visibility='';state.busy=false})
 })
}
function collection(){
 app.innerHTML=banner()+'<main class="caseBox"><p>저희는 손님의 상황에 맞춰서 실을 선택해 드립니다.</p><div>'+Array.from({length:6},(_,i)=>btn('yarn',wool(i)+'<span class="sr">실뭉치 '+(i+1)+'</span>',i)).join('')+'</div><p>실뭉치를 눌러 꺼내 주세요.</p></main>'
}
function target(){return Math.min(state.stitches.length+sum(),Math.round(pattern().slots*(state.step-2)/6))}
function board(head){
 const b=STORY[state.step],work=state.phase==='knitting',ready=state.phase==='reply',n=state.stitches.length;
 const names=parts[state.pattern],part=names[Math.min(names.length-1,Math.floor(n*names.length/pattern().slots))];
 const choices=b.choices.map((a,i)=>btn('answer',esc(a[0]),i)).join('');
 let copy='';
 if(!state.locked)copy='<p>어떤 선물을 뜰까요?</p><small>왼쪽에서 도안을 골라 주세요.<br>실 한 뭉치로 다섯 코를 뜰 수 있어요.</small>';
 else if(state.phase==='search')copy='<small>실마리를 찾아주세요.</small><p>'+b.lines.map((l,i)=>state.wrong.includes(i)?'<s>'+esc(l)+'</s>':btn('clue',esc(l),i,'word')).join(' ')+'</p>';
 else if(state.phase==='answer')copy='<small>판단을 잠시 미루고 으뜸 씨의 말에 귀 기울여 보세요.</small><p>'+b.question+'</p><nav>'+choices+'</nav>';
 else if(work||ready)copy='<p>'+state.reply+'</p>';
 else copy='<p>'+(state.phase==='gray'?'다른 구절에 실마리가 있는 것 같다.':state.reply)+'</p><small>가위로 실을 정리하고 다시 들어 보세요.</small>'+btn('cut',state.scissors?'✂ '+(state.phase==='gray'?'회색 실 자르기':'엉킨 실 잘라내기'):'오늘 작업 마치기');
 const plans=PATTERNS.map((p,i)=>state.locked&&state.pattern!==i||!state.locked&&(i<state.page||i>=state.page+3)?'':'<button class="plan" data-action="plan" data-i="'+i+'" '+(state.locked?'disabled':'')+'><canvas width="128" height="96"></canvas><span>'+p.name+'<small>'+slot(p.slots)+'</small></span></button>').join('');
 const arrow=(d)=>btn('page','<svg width="32" height="15" viewBox="0 0 16 8" aria-label="'+(d<0?'이전':'다음')+' 도안"><path fill="#ffd391" d="M0 0h4v2h2v2h4V2h2V0h4v2h-2v2h-2v2h-2v2H6V6H4V4H2V2H0Z"/></svg>',d,'turnPage');
 const prompt=work?btn('stitch','한 코 뜨기　'+(n+1)+' / '+target()):ready?btn('more',state.step===8?'작품 완성 · 수첩 펼치기':'계속 듣기'):'';
 app.innerHTML=head+'<aside class="plans '+(state.locked?'fixedPlan':'')+'">'+(!state.locked&&state.page?arrow(-1):'')+plans+(!state.locked&&state.page<2?arrow(1):'')+(state.locked?'<strong>'+part+'　'+n+'/'+pattern().slots+'코</strong><progress max="'+pattern().slots+'" value="'+n+'"></progress>':'')+'</aside><section class="bench">'+
 '<div class="scissorRest"><img src="assets/props/scissors.webp" alt=""></div><div class="woolbox">'+wool(state.yarn)+'</div><div class="spare">'+prop(1)+'<span>자투리 '+state.scraps+'</span></div>'+
 '<div class="readout"><span>실마리 '+(state.step-2)+' / 6</span><span>가위　'+[0,1,2,3].map(i=>i<state.scissors?'✂':'·').join(' ')+'</span></div>'+
 '<div class="saying">'+copy+'</div><canvas id="piece" width="320" height="240"></canvas><div class="needles"><i></i><i></i></div><canvas id="fiber"></canvas></section><div class="finish">'+prompt+'</div>';
 document.querySelectorAll('.plan canvas').forEach(c=>{const p=PATTERNS[Number(c.parentElement.dataset.i)];drawPattern(c,p.type,Array.from({length:p.slots},(_,j)=>j%6),true)});
 if(state.phase==='search')$('.woolbox i').style.transform='rotate('+(-state.turns)+'turn)';
 if(n)drawPattern($('#piece'),pattern().type,state.stitches,false);
 if(['gray','knot','answer','knitting','reply'].includes(state.phase))thread(state.phase,1)
}
function finalWork(){
 app.innerHTML=banner()+'<div class="finished"><canvas width="640" height="480"></canvas>'+btn('gift','완성 · 선물하기')+'</div>';
 drawPattern($('.finished canvas'),pattern().type,state.stitches,false)
}
function tidy(){
 const count=state.scraps,phase=state.clean||0;
 const copy=['바닥 쓸기','떨어진 실 줍기','자투리 실 바구니 확인하기','찬장에 넣기'];
 app.innerHTML='<div class="tidy sweep'+phase+'"><div class="basket">'+(count?'<i></i>':'')+'</div><div class="broom"></div><div class="specks">✧　·　✧</div><div class="pickHand">'+prop(2)+'</div><div class="strand"><svg viewBox="0 0 150 70"><path d="M3 47 Q22 10 69 33 C140 78 105 3 67 25 S98 75 146 20" fill="none" stroke="#ffc485" stroke-width="6"/></svg></div>'+(phase===3?'<p>자투리 실　'+count+'조각</p>':'')+btn('sweep',copy[phase])+'</div>'
}
function sweep(){
 const p=state.clean||0;
 state.busy=true;$('.tidy').classList.add('moving');lib.cue(p===0?'slack':'paper');
 later([1850,1550,800,1350][p],()=>{
  state.busy=false;if(p===1)state.scraps++;
  state.clean=p+1;if(p===3)go('lock');else render()
 })
}
function night(){
 const date=new Date(2026,4,state.day);
 const stamp=(date.getMonth()+1)+'월 '+date.getDate()+'일';
 const record={day:state.day,date:stamp,score:state.score,scraps:state.scraps,heard:state.heard,outcome:state.outcome};
 record.story=notes.slice(0,state.heard);const history=load('sayeon-log',{});for(const old of Object.values(history))delete old.income;history[state.day]=record;save('sayeon-log',history);
 app.innerHTML='<section class="moon"><h2>Day '+state.day+'　·　'+stamp+'</h2><div>'+meter(state.score)+'　'+state.score+'점</div><p>자투리 실 바구니　'+state.scraps+'조각</p><h3>으뜸 씨에게 들은 이야기</h3>'+notes.slice(0,state.heard).map(n=>'<p>'+n+'</p>').join('')+'<div>'+btn('tomorrow','다음 날로 가기')+btn('home','처음으로')+'</div></section>'
}
function settle(ok){
 state.outcome=ok?'gift':'failed';
 state.score+=ok?5:-10;
 if(ok)save('works',[pattern().name,...load('works',[])].slice(0,8));
 go(ok?'gift':'failure')
}
function resetThread(){state.phase='search';state.wrong=[];state.reply='';render()}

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
function thread(kind,t,cut=0,loop=0){
 const canvas=$('#fiber'),c=canvas.getContext('2d');
 if(canvas.width!==1200){canvas.width=1200;canvas.height=800}
 c.setTransform(12,0,0,8,0,0);c.clearRect(0,0,100,100);
 const gray=kind==='gray',knot=kind==='knot',y=YARNS[state.active],u=Math.min(1,t/.7);
 c.lineJoin=c.lineCap='round';
 function stroke(path){
  for(const [width,color] of [[.67,'#37183177'],[.48,gray?'#73707a':y.dark],[.28,gray?'#cccbd0':y.color],[.069,'#fff4ceaa']]){
   c.strokeStyle=color;c.lineWidth=width;c.stroke(path)
  }
 }
 // Each turn pays out from a tangent on the spool, with slack settling behind it.
 const path=new Path2D(),a=loop*Math.PI*2;
 const endX=50-2.1*Math.sin(a),endY=70+1.4*Math.sin(a*2);
 const spin=state.turns+u*.64+loop*.15;
 const spool=$('.woolbox i');
 spool.style.transform='rotate('+(-spin)+'turn)';
 const radius=spool.offsetWidth?spool.offsetWidth/innerHeight*47:11;
 const sway=Math.sin(spin*6.28);
 for(let j=0;j<=Math.ceil(180*u);j++){
  const p=Math.min(u,j/180),q=1-p;
  const x=q*q*q*10+3*q*q*p*19+3*q*p*p*31+p*p*p*endX;
  const y0=24+radius*.94;
  const y1=y0+3+sway*.7;
  const y2=endY+6+Math.cos(a)*2;
  const h=q*q*q*y0+3*q*q*p*y1+3*q*p*p*y2+p*p*p*endY;
  path.lineTo(x,h+Math.sin(8*p-6*t)*q*p*4*(1-u))
 }
 c.globalAlpha=1-cut;stroke(path);c.globalAlpha=1;
 if(u===1){
  const coil=new Path2D(),v=Math.max(0,(t-.7)/.3);
  c.save();c.translate(endX+37*cut,endY+6*cut-21*Math.sin(cut*Math.PI));c.scale(1-.55*cut,1-.55*cut);
  if(gray)c.globalAlpha=1-cut;
  if(knot||gray){
   for(let j=0;j<=260*v;j++){
    const angle=j*.093,r=Math.min(1,j/52);
    coil.lineTo(r*(6+2*Math.sin(.13*angle))*Math.sin(.79*angle),r*(6*Math.cos(angle*1.12)+1.6*Math.sin(angle*.32)))
   }
  }else{
   for(let j=0;j<=80*v;j++){
    const p=j/80;
    coil.lineTo(Math.sin(p*6.28)*(1.15+.45*Math.sin(a)),(Math.cos(p*6.28)-1)*1.1-p*.7)
   }
  }
  stroke(coil);c.restore()
 }
}
function unwind(kind,done){
 $('.saying').classList.add('vanish');
 animate(1750,t=>thread(kind,t),done)
}
function knit(){
 if(state.phase!=='knitting'||state.stitches.length>=target())return;
 if(!state.stock[state.active])state.active=state.stock.findIndex(Boolean);
 const chosen=state.active;
 $('.needles').classList.add('loop');
 animate(1040,t=>thread('knitting',1,0,t),()=>{
  lib.cue('stitch');state.turns+=.15;state.stock[chosen]--;state.stitches.push(chosen);
  if(state.stitches.length>=target())state.phase='reply';
  render()
 })
}
function nextDay(){
 const next={day:state.day+1,score:state.score,previous:state.outcome,scraps:state.scraps};
 save('sayeon-next',next);go('night')
}
function act(a,i){
 if(a==='sound'){sound=!sound;save('sayeon-audio',sound);lib.soundEnabled(sound,true);document.querySelectorAll('[data-action=sound]').forEach(b=>b.textContent=sound?'♫ 켜짐':'♫ 꺼짐');return}

 if(state.busy)return;

 const b=STORY[state.step],k=state.step-3;
 switch(a){
 case 'profile':case 'settings':
  app.insertAdjacentHTML('beforeend','<dialog>'+(a==='profile'?profile():btn('sound',sound?'♫ 켜짐':'♫ 꺼짐')+'<h3>작품 수첩</h3>'+load('works',[]).join(' · ')+Object.values(load('sayeon-log',{})).reverse().map(d=>'<details><summary>'+esc(d.date)+'　평판 '+Number(d.score)+'점 · 실 '+Number(d.scraps)+'조각</summary>'+esc((d.story||notes.slice(0,d.heard)).join(' '))+'</details>').join(''))+btn('close','닫기')+'</dialog>');$('dialog').onclose=()=> $('dialog')?.remove();$('dialog').showModal();break;
 case 'close':$('dialog').close();break;
 case 'home':state=fresh();go('title');break;
 case 'resume':case 'tomorrow':case 'start':
  state=Object.assign(fresh(),a==='start'?{}:load('sayeon-next',{}));lib.cue('start');go('arrival');break;
 case 'skip':lib.cue('bell');if(state.screen==='return')nextDay();else go('inside');break;
 case 'flip':state.busy=true;lib.cue('flip');$('.wood').classList.add('turn');later(425,()=>{$('.wood span').textContent=state.screen==='lock'?'영업 종료':'영업 중'});later(1400,()=>{state.busy=false;go(state.screen==='lock'?'return':'entry')});break;
 case 'seat':$('#game').classList.remove('swing');go('tea');break;
 case 'drink':state.drink=drinks[i];state.busy=true;app.classList.add('serving');app.insertAdjacentHTML('beforeend','<div class="pour"><img src="assets/props/cup.webp" alt=""></div>');later(850,()=>lib.cue('tea'));later(1420,()=>{state.busy=false;go('talk')});break;
 case 'talkChoice':state.identified=true;state.reply=b.choices[i][1];render();break;
 case 'talkNext':state.reply='';go(++state.step===3?'report':'talk');break;
 case 'box':go('box');break;
 case 'yarn':liftBall(i);break;
 case 'page':state.page=Math.max(0,Math.min(2,state.page+i));render();break;
 case 'plan':if(!state.locked){state.pattern=i;state.busy=true;$('.plans').classList.add('vanish');later(420,()=>{state.locked=true;state.busy=false;render()})}break;
 case 'clue':
  state.heard=k+1;state.active=(k+state.yarn)%6;
  if(i!==b.clue){state.wrong.push(i);unwind('gray',()=>{state.phase='gray';render()})}
  else unwind('answer',()=>{state.phase='answer';render()});break;
 case 'answer':
  state.reply=b.choices[i][1];
  if(b.choices[i][2]!=='bad'||i===3){
   state.stock[state.active]+=5-state.scars;
   state.phase=state.stitches.length<target()?'knitting':'reply';render()
  }else{state.phase='knot';$('.saying').classList.add('vanish');animate(750,t=>thread('knot',.7+.3*t),render)}break;
 case 'cut':{
  if(!state.scissors){settle(false);break}
  const knot=state.phase==='knot';state.scissors--;state.scars++;
  $('.bench').classList.add('cutting');$('.bench').insertAdjacentHTML('beforeend','<div class="cutHand"></div>');
  later(1060,()=>lib.cue('snip'));
  animate(2120,t=>thread(state.phase,1,Math.max(0,(t-.5)*2)),()=>{
   if(knot)state.scraps++;
   state.phase=knot?'answer':'search';
   $('.bench').classList.remove('cutting');state.turns+=.64;if(knot)unwind('answer',render);else render()
  });break
 }
 case 'more':state.turns+=.64;state.scars=0;if(++state.step===9)go('book');else resetThread();break;
 case 'work':go('work');break;
 case 'stitch':knit();break;
 case 'gift':if(state.stitches.length===pattern().slots)settle(true);break;
 case 'bye':go('leave');break;
 case 'sweep':sweep();break
 }
}
app.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]')||(state.screen==='clean'&&e.target.closest('.broom,.strand,.basket')?$('.tidy button'):null);if(!button||button.disabled)return;
 if(button.dataset.action==='sound'){act('sound');if(sound)lib.cue('paper');return}
 lib.soundEnabled(sound,true);lib.cue('paper');act(button.dataset.action,Number(button.dataset.i))
});

function road(home){
  app.innerHTML='<main class="dawn"><div><div class="dawn-label">5월 20일　오전 5시 15분　·　출근길</div><img hidden id="locals" src="neighbours.png" alt=""><img hidden id="walker" src="walker.png" alt=""><div class="road"><canvas width="960" height="660" id="street" aria-label="새벽 골목 오른쪽 끝의 絲緣(사연) 2층까지 걸어가세요"></canvas><div id="speech" role="status"></div></div><p id="route" aria-live="polite">방향키나 A · D로 걷거나 가고 싶은 곳을 눌러 주세요.</p><div class="walk-buttons"><button aria-label="왼쪽으로 걷기">◀</button><button id="enterShop">絲緣(사연) 2층까지 걷기 →</button><button aria-label="오른쪽으로 걷기">▶</button></div></div></main>';
 app.insertAdjacentHTML('beforeend',btn('skip','건너뛰기','','skip')+btn('sound',sound?'♫ 켜짐':'♫ 꺼짐','','roadSound'));
 $('.dawn-label').textContent=state.day+'일차　'+(home?'19:05　퇴근길':'05:15　출근길');
 const dir=home?-1:1,end=home?-142:597,street=$('#street'),c=street.getContext('2d'),speech=$('#speech'),enter=$('#enterShop');
 const news=home?state.outcome:state.previous;
 const words=news==='failed'?['2층 가게, 오늘은 쉬나?','주문을 못 받았다던데.','그 손님, 그냥 가셨어?','내일 다시 오시랬대.','다시 가 볼까 하시더라.']:
 news==='gift'?['어제 거기 다녀왔다며?','응, 내 얘길 다 들어주더라.','손에 든 건 그 집에서?','응. 직접 떠 주셨어.','나도 한번 들러 볼까 봐.']:
 ['2층에 실 가게 생겼지?','응. 이름이 사연이래.','거긴 주문을 어떻게 해?','먼저 얘길 듣고 실을 골라 준대.','우리 엄마도 좋아하시겠다.'];
 const messages=[-5,104,212,324,435].map((a,i)=>[a,words[home?4-i:i]]);
 let fast=false,shift=false;app.insertAdjacentHTML('beforeend','<button class="fastWalk">빨리 걷기</button>');
 let x=home?597:-142,target=x,face=dir,travel=0,steps=0,cam,door=null,last=performance.now();
 roadAbort=new AbortController();
 const on=(el,event,f)=>el.addEventListener(event,f,{signal:roadAbort.signal});
 function walk(d){target=d<0?-142:597}
 function stop(){target=x}
 function open(){if(door!==null)return;if(Math.abs(x-end)>3){walk(dir);return}door=0;lib.cue('bell')}
 on($('.fastWalk'),'click',()=>{fast=!fast;$('.fastWalk').textContent=fast?'보통 걷기':'빨리 걷기';if(target===x)walk(dir)});on(window,'blur',()=>{shift=false;stop()});on(window,'keydown',e=>{if(e.key==='Shift')shift=true;if(['ArrowLeft','KeyA'].includes(e.code))walk(-1);if(['ArrowRight','KeyD'].includes(e.code))walk(1);if(e.code==='Enter')open()});
 on(window,'keyup',e=>{if(e.key==='Shift')shift=false;if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))stop()});
 on(street,'pointerdown',e=>target=Math.max(-142,Math.min(597,cam+320*(e.clientX-street.getBoundingClientRect().left)/street.clientWidth)));
 on(enter,'click',open);
 for(const d of [-1,1])on(d<0?enter.previousElementSibling:enter.nextElementSibling,'pointerdown',()=>walk(d));
 on(window,'pointerup',e=>{if(e.target.closest('.walk-buttons button:not(#enterShop)'))stop()});
 function tick(now){
  const dt=Math.min(.06,(now-last)/1000);last=now;
  let dx=Math.sign(target-x)*Math.min(Math.abs(target-x),dt*(fast||shift?132:68));
  if(door!==null){door+=dt;dx=0;if(door>1.55){if(home)nextDay();else go('inside');return}}
  x+=dx;face=Math.sign(dx)||face;travel+=Math.abs(dx);
  if(dx&&(home||(x>-116&&x<0)||(x>482&&x<585))){
   steps+=Math.abs(dx);
   if(steps>=21){steps-=21;lib.cue('step')}
  }else steps=0;
  enter.textContent=Math.abs(x-end)<3?(home?'집에 들어가기':'문 열기'):home?'집까지 걷기':'絲緣 2층까지 걷기';
  cam=Math.max(-195,Math.min(395,x-(home?202:108)));
  const visible=Math.min(320,320*innerWidth/street.clientWidth),crop=Math.max(0,Math.min(320-visible,x-cam-visible*.43));
  street.parentElement.style.setProperty('--crop',-crop/3.2+'%');street.style.backgroundPositionX=(cam+195)*100/595+'%';
  c.setTransform(3,0,0,3,0,0);drawStreet(c,cam,x,face,dx?travel:0,door,now/1000,$('#walker'),reduced,$('#locals'),home);
  const pair=messages.find(([a])=>(a-x)*dir>=-3&&(a-x)*dir<95);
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
 for(const a of [486]){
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
  for(const [i,a] of [[0,-5],[1,104],[2,212],[3,324],[4,346],[1,435]]){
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
  const frame=walking?[1,2,3,0][Math.floor(distance/10.5)%4]:0;
  const width=sprite.naturalWidth/4,height=sprite.naturalHeight;
  const scale=(48-7*step)/height;
  const lift=walking&&!reduced?Math.abs(Math.sin(distance*Math.PI/21))*.85:0;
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
  if(colors[i]===undefined)return;const col=colors[i]===undefined?{color:'#d7c4a4',dark:'#b9a383'}:YARNS[colors[i]];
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
