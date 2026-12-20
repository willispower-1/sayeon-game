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
 return {screen:'title',day,score,previous,step:0,history:[],phase:'talk',reply:'',drink:'',identified:false,pattern:0,scars:0,dust:[],picked:[],clean:2,col:0,tangles:0,scissors:4,page:0,locked:false,yarn:0,wrong:[],stock:Array(6).fill(0),stitches:[],scraps:0,active:0,outcome:'',turns:0,heard:0,auto:false}
}
let state=fresh(),sound=load('sayeon-audio',true),frame=0,epoch=0,roadAbort;
const sum=()=>state.stock.reduce((a,b)=>a+b,0),pattern=()=>PATTERNS[state.pattern];
const time=()=>({inside:'05:30',entry:'10:00',tea:'10:03',talk:'10:15',report:'10:40',box:'11:00',work:'16:45',book:'16:40',gift:'17:00',thanks:'17:10',leave:'17:15',clean:'18:40',lock:'19:00',night:'22:30'}[state.screen]||'11:'+String((state.step-3)*9+5).padStart(2,'0'));
function banner(){
 return '<header class="hud"><span>☂　'+time()+'</span><b>'+state.day+'일차</b>'+btn('profile','첫 번째 손님')+meter(state.score)+btn('sound',sound?'소리 끄기':'소리 켜기')+'</header>'
}
function later(ms,fn){const ticket=epoch;setTimeout(()=>{if(epoch===ticket)fn()},reduced?Math.min(150,ms):ms)}
function go(screen){state.screen=screen;render()}
function guest(n=0,cls=''){return '<div aria-label="손님" class="guest pose'+n+' '+cls+'"></div>'}
function stage(scene){
 const host=$('#game');host.hidden=!scene;host.dataset.scene=scene||'off';host.dataset.screen=state.screen;
 host.classList.toggle('admitting',state.screen==='entry');
 lib.paintScene({scene:scene||'off'});
 lib.soundEnabled(sound,false);lib.music(state.screen,state.outcome);

}
function render(){
 renderScene();
 if(['tea','talk','gift','thanks','failure'].includes(state.screen))foreground()
}
function renderScene(){
 epoch++;cancelAnimationFrame(frame);roadAbort?.abort();roadAbort=null;
 const s=state.screen;
 app.className='chapter part-'+s;document.body.dataset.part=s;
 stage(({title:'title',inside:'open',entry:'open',tea:'parlor',talk:'parlor',report:'sample',box:'desk',board:'knit',work:'knit',book:'sample',gift:'parlor',thanks:'parlor',leave:'parlor',clean:'parlor',lock:'open',night:'sample',failure:'parlor'})[s]);
 if(s==='title'){
  const resume=load('sayeon-next',null);
  app.innerHTML='<main class="start"><h1>사연<span>(絲緣)</span> 있음,</h1>'+btn('start','새 이야기')+(resume?btn('resume',resume.day+'일차 이어하기'):'')+btn('settings','설정 · 작품 수첩')+'</main>';return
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
   later(4140,()=>{stage('parlor');app.classList.add('seating');foreground()});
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
  app.innerHTML=head+'<div class="present">'+guest(done?4:3,'receiver')+(done?'':'<div class="passing '+pattern().type+'"><canvas id="present" width="320" height="240"></canvas><div class="palms"></div></div>')+'</div>'+
   (done?'<section class="rpg endingline"><div><em>한으뜸</em><p>감사합니다.</p><small>으뜸 씨는 두 손을 한동안 모은 채 가만히 계셨다.</small></div>'+btn('bye','배웅하기')+'</section>':'');
  const c=$('#present');if(c&&state.pattern===4)lib.paintScarf(c,state.stitches[0],'wave','gift',state.stitches);else if(c)drawPattern(c,pattern().type,state.stitches,false);
  if(done)later(1050,()=>{const el=$('.receiver');if(el)el.className='guest pose5 receiver litFace'});if(!done){later(1930,()=>{$('#present')?.remove?.();$('.receiver').className='guest pose4 receiver'});later(2940,()=>go('thanks'))}return
 }
 if(s==='failure'){
  app.innerHTML=head+guest(0)+'<section class="rpg"><div><em>주인</em><p>오늘은 더 이상 작업이 어려울 것 같아요. 죄송합니다. 내일 다시 와 주실래요?</p><small>가게 평판 −10</small></div>'+btn('bye','배웅하기')+'</section>';return
 }
 if(s==='leave'){
  const shown=state.outcome==='gift';
  app.innerHTML=head+guest(shown?5:0,'rising')+'<div class="exitWalk '+(shown?'lit':'')+'"></div>';
  foreground();later(1640,()=>lib.cue('step'));later(2190,()=>lib.cue('step'));later(3040,()=>lib.cue('bell'));later(3970,()=>go('clean'));return
 }
 if(s==='clean'){tidy();return}
}
function foreground(){
 const art=$('#art');
 if(!art?.cloneNode||$('#deskFront'))return;
 const front=art.cloneNode(true);
 front.id='deskFront';
 const yarn=front.querySelector('img[src$="yarn-red.webp"]');
 if(yarn){
  const intact=yarn.cloneNode(true);
  intact.classList.add('tableYarn');app.appendChild(intact);
  yarn.remove()
 }
 front.querySelectorAll('canvas,#characters').forEach(el=>el.remove());
 front.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 app.appendChild(front)
}

function remember(key,line,who='한으뜸'){
 if(key&&state.history.some(row=>row.key===key))return;
 state.history.push({key,line,who})
}
const advice=[
 '처음 만난 분께는 내 얘기보다 그분이 건넨 말 한마디가 더 좋은 시작이 되곤 해요. 어떤 말에 잠시 머물렀는지 떠올려 보세요.',
 '예전엔 즐거웠던 일을 지금은 어떻게 느끼는지 들어 봐요. 얼른 다시 해 보라고 권하고 싶어도, 오늘은 그 마음을 조금만 미뤄 두고요.',
 '아침을 어떻게 보내는지 듣다 보면 내 생활 습관과 비교하기 쉬워요. 그분의 예전 아침은 어땠을까요?',
 '먹는 이야기를 할 땐 옳고 그름을 따지기 쉬워요. 평가하는 말은 잠시 접어 두고, 본인이 느낀 변화를 들어 봐요.',
 '몸이 힘들다는 말을 들으면 나도 모르게 힘내라는 말이 먼저 나오더군요. 그럴 땐 평범한 하루가 그분에겐 어땠을지 생각해 봐요.',
 '누군가의 말에 상처받았다는 분 앞에서 상대의 뜻을 대신 짐작할 필요는 없어요. 그 말이 왜 오래 남았을지 천천히 들어 봐요.',
 '잠깐 웃었다고 해서 그동안 힘들었던 마음까지 사라지는 건 아니겠지요. 두 마음이 함께 있어도 괜찮아요.'
];
const listeningTips=[
 '게을러졌다는 말이 마음에 걸리네요. 스스로를 탓하는 분께 부지런해지는 요령을 일러 주면 어떤 기분이 들까요?',
 '딸과 역할이 바뀌었다는 얘기네요. 내가 그 말을 들었다면 웃어넘기기 전에, 그 전화를 받는 아침이 어떤지 궁금했을 것 같아요.',
 '빵 한 입 이야기를 꺼내셨군요. 나도 모르게 먹는 양에 대해 한마디 하고 싶어질 때가 있어요. 그럴 땐 그분이 왜 예전 이야기를 먼저 꺼냈는지 생각해 봐요.',
 '딱 맞는 말을 찾느라 애쓰고 계시네요. 내가 먼저 이름을 붙여 버리면 그분이 고르던 말을 놓칠 수도 있어요.',
 '유난이냐고 물으면 얼른 아니라고 해 주고 싶지요. 그래도 남들과 견주느라 미처 못 한 이야기가 남았을지 몰라요.',
 '좋은 소식에 웃고 나니 아까 한 말이 마음에 걸리시나 봐요. 나도 힘든 날 반가운 전화를 받고 한참 웃었던 적이 있답니다.'
];
function openNotes(tip){
 const d=document.createElement('dialog');
 d.className='threadNotes';
 d.setAttribute('aria-label',tip?'선배 뜨개인의 팁':'대화 기록 보기');
 const index=state.locked?state.step-2:0;
 d.innerHTML='<header>'+(tip?'선배 뜨개인의 팁':'대화 기록 보기')+btn('dismiss','닫기')+'</header><article class="'+(tip?'letter':'transcript')+'">'+
 (tip?'<p>가게를 맡은 당신에게,</p><p>'+(index&&['answer','knot','knitting','reply'].includes(state.phase)?listeningTips[index-1]:advice[index])+'</p><p>말이 금방 떠오르지 않으면 차 한 모금 마실 만큼 기다려도 좋아요.</p><footer>먼저 이 자리에 앉았던 선배가</footer>':
 state.history.map(row=>'<p><b>'+row.who+'</b>'+esc(row.line)+'</p>').join(''))+'</article>';
 document.body.append(d);
 d.querySelector('button').onclick=()=>{lib.cue('paper');d.close()};
 d.onclose=()=>d.remove();
 d.showModal();
 const page=d.querySelector('article');
 if(!tip)page.scrollTop=page.scrollHeight
}
function talk(head){
 const b=STORY[state.step],speaking=!!state.reply;
 const lines=state.step===0?'…비가 좀 그칠 때까지만 있을게요.':b.lines.join(' ');
 if(!speaking)remember('line'+state.step,lines);
 app.innerHTML=head+(state.step===2&&!speaking?'<div class="memoryPhoto" role="img" aria-label="목도리를 두른 딸의 입학식 사진"></div>':'')+guest(1,'drinking')+'<section class="rpg"><div><em>'+(state.identified?'한으뜸':'손님')+'</em><p>'+(speaking?state.reply:lines)+'</p></div><nav>'+(speaking?btn('talkNext','계속 듣기'):b.choices.map((a,i)=>btn('talkChoice',esc(a[0]),i)).join(''))+'</nav></section>';
}
function profile(){
 return '<dl><dt>이름</dt><dd>'+(state.identified?'한으뜸':'??')+'</dd><dt>나이</dt><dd>'+(state.identified?'49세':'??')+'</dd></dl>'
}
function pages(s){
 const night=false,report=s==='report';
 const left=report?['한으뜸   ·   49세']:['한으뜸   ·   49세',['완성 작품',pattern().name]];
 const right=report?['첫 만남','비가 그치길 기다리다 가게에 들어오셨다.','실을 보시더니 딸의 입학식 사진을 꺼내 보여 주셨다.','딸이 기숙사로 떠난 뒤에도 저녁이면 쌀을 세 컵씩 씻는다고 하셨다.']:
 ['으뜸 씨의 말',['“영 재미가 없어요.”','흥미가 줄었나?'],['“낮에 또 자요.”','잠이 많아짐?'],['“또 먹고 싶어요.”','식욕이 늘었나?'],['“팔다리가 무거워요.”','몸이 무거움?'],['“날 싫어하나 싶으면…”','거절이 두려움?'],['“마음이 가벼워졌어요.”','좋은 소식에 웃음?']];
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
  function ink(t,x,y,size,w,spoken=false){c.font=spoken?'500 '+size+'px Pretendard, sans-serif':'700 '+size+'px GyunTitle, serif';c.fillText(t,x,y,w)}
  function rule(y,w){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  page(184,report?197:184,.32);
  if(portrait.naturalWidth){
   const revealed=night&&state.outcome==='gift';
   c.drawImage(portrait,revealed?1024:0,revealed?512:0,512,512,report?30:42,-9,report?170:148,report?170:148)
  }
  if(report){
   c.textAlign='center';ink(left[0],115,190,19,220);c.textAlign='left';
   page(542,151,.48);c.textAlign='center';ink('첫 만남',90,0,19,172);c.textAlign='left';rule(12,180);
   const lines=['비가 그치길 기다리다','가게에 들어오셨다.','','실을 보시더니 딸의','입학식 사진을 꺼내','보여 주셨다.','','딸이 기숙사로 떠난 뒤에도','저녁이면 쌀을 세 컵씩','씻는다고 하셨다.'];
   let y=35;for(const line of lines){if(line)ink(line,2,y,15,178);y+=line?21:10}
   return
  }
  c.textAlign='center';ink(left[0],115,156,18,226);c.textAlign='left';
  rule(169,228);
  left.slice(1).forEach(([k,v],i)=>{const y=169+i*28;c.fillStyle='#a757341c';c.fillRect(0,y,75,28);c.fillStyle='#553129';ink(k,7,y+19,13,64);ink(v,84,y+19,14,139);rule(y+28,228)});
  c.strokeRect(0,169,228,28*(left.length-1));
  page(542,151,.47);
  c.textAlign='center';ink(right[0],90,0,19,177);rule(12,180);
  right.slice(1).forEach(([quote,note],i)=>{
   const y=28+i*34;
   c.fillStyle='#402a25';c.textAlign='left';ink(quote,1,y,12.5,178,true);
   c.strokeStyle='#241e1ad9';c.lineWidth=.8;
   c.beginPath();c.ellipse(118,y+12,53,9,-.025,0,Math.PI*2.09);c.stroke();
   c.fillStyle='#181511';c.font='16px Memo, Pretendard';c.textAlign='center';c.fillText(note,118,y+16,97)
  });
 }
 portrait.onload=draw;draw();document.fonts.load('17px Memo').then(draw);document.fonts.ready.then(draw)
}
function prop(i){return '<i class="prop item'+i+'"></i>'}
function slot(v){return ('◉'.repeat(Math.floor(v/5))+(v%5?' '+v%5+'코':''))||'0코'}
const wool=i=>'<i class="skeinBall ball'+i+'"></i>';
const parts=[['첫 꽃잎','두 번째 꽃잎','세 번째 꽃잎','마지막 꽃잎'],['꽃잎 안쪽','꽃잎 바깥쪽'],['바닥','몸통','입구'],['머리','양팔','배','발'],['첫 단','가운데 무늬','끝단']];
function meter(score){
 return '<span class="reputation" aria-label="가게 평판 '+score+'점">가게 평판　'+Array.from({length:10},(_,j)=>'<i style="--level:'+Math.max(0,Math.min(100,(score-j*10)*10))+'%"></i>').join('')+'</span>'
}
function collection(){
 // Fixed positions keep the pile stable when the viewport changes.
 const pile=[[14,28,25,-23],[40,24,23,40],[67,28,27,78],[88,28,22,13],[29,55,27,52],[58,64,22,-5],[76,76,23,93],[14,73,26,44],[38,75,24,-70],[53,42,26,17],[89,63,20,125]];
 const balls=pile.map(([x,y,size,angle],i)=>'<span style="left:'+x+'%;top:'+y+'%;width:'+size+'%;rotate:'+angle+'deg">'+wool(i%3)+'</span>').join('');
 app.innerHTML=banner()+'<main class="caseBox"><div class="woolPile" aria-label="검은 실뭉치가 담긴 나무 상자">'+balls+'</div>'+btn('yarn','뜨개판 펼치기')+'</main>'
}
// A chart row consumes one length of yarn. Each cell is an individual stitch.
const forms={
 blossom:[['꽃잎 1',[3,5,5,3]],['꽃잎 2',[3,5,5,3]],['꽃잎 3',[3,5,5,3]],['꽃잎 4',[3,5,5,3]],['꽃잎 5',[3,5,5,3]],['꽃술',[2,4,4,2]]],
 cub:[['얼굴',[5,7,9,11,11,11,11,11,11,9,7,5]],['왼쪽 귀',[3,5,5,3]],['오른쪽 귀',[3,5,5,3]],['주둥이',[3,5,5,3]]]
};
function rowInfo(){
 let n=state.stitches.length;
 for(const [label,rows] of forms[pattern().type]||[]){
  if(n>=rows.length){n-=rows.length;continue}
  const width=rows[n],prev=rows[n-1]||width,edge=state.col===0||state.col===width-1;
  const op=n===rows.length-1?'코막음':edge&&prev<width?'늘려뜨기':edge&&prev>width?'줄임뜨기':'겉뜨기';
  return {label,rows,index:n,width,op}
 }
}
function chartView(info){
 if(!info)return '';
 const {rows,label,index,op,width}=info;
 const grid=rows.map((count,j)=>'<div>'+Array.from({length:count},(_,i)=>{
  const done=j<index||j===index&&(index%2?count-i<=state.col:i<state.col);
  return '<i class="'+(done?'filled':j===index?'current':'')+'"></i>'
 }).join('')+'</div>').reverse().join('');
 return '<section class="stitchMap"><b>'+label+' · '+(index+1)+'단</b>'+grid+'<small>'+op+'　'+(state.col+1)+' / '+width+'코</small></section>'
}
function fabric(info){
 const canvas=$('#rowFabric');if(!canvas||!info)return;
 const c=canvas.getContext('2d');c.clearRect(0,0,320,200);
 const {rows,index}=info;
 const size=Math.min(24,182/rows.length);
 for(let j=0;j<=index;j++){
  const col=YARNS[j===index?state.active:state.stitches[state.stitches.length-index+j]];
  const width=rows[j];
  for(let i=0;i<width;i++){
   if(j===index&&(j%2?width-1-i:i)>=state.col)continue;
   const x=160+(i-width/2)*size,y=184-(index-j)*size*.78;
   c.lineCap='round';
   for(const [weight,color] of [[.54,col.dark],[.35,col.color]]){
    c.strokeStyle=color;c.lineWidth=size*weight;
    c.beginPath();c.moveTo(x+.16*size,y-.65*size);c.lineTo(x+.5*size,y);c.lineTo(x+.84*size,y-.65*size);c.stroke()
   }
  }
 }
}
function decoration(x,type,stitches){
 const flower=type==='blossom';
 function disk(cx,cy,rx,ry,base,rows,shade){
  if(stitches.length<=base)return;
  const n=Math.min(rows,stitches.length-base);
  x.save();x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.clip();
  for(let j=0;j<n;j++){
   const palette=YARNS[stitches[base+j]],y=cy+ry-(j+1)*2*ry/rows;
   x.fillStyle=shade||palette.color;x.fillRect(cx-rx,y,rx*2,ry*2/rows+1);
   for(let py=y;py<y+2*ry/rows;py+=4)for(let px=cx-rx;px<cx+rx;px+=5){
    x.strokeStyle='#4b263680';x.beginPath();x.moveTo(px,py);x.lineTo(px+2,py+3);x.lineTo(px+4,py);x.stroke()
   }
  }
  x.restore()
 }
 if(flower){
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5-Math.PI/2;
   disk(80+32*Math.cos(a),60+32*Math.sin(a),21,22,i*4,4)
  }
  disk(80,60,16,16,20,4,'#dfac50')
 }else{
  disk(46,28,17,17,12,4);disk(114,28,17,17,16,4);disk(80,62,41,41,0,12);
  disk(80,75,18,13,20,4,'#efce9e');
  if(stitches.length>=12)for(const xx of [64,96])pixelCircle(x,xx,56,3,'#462332');
  if(stitches.length===24){pixelCircle(x,80,72,4,'#462332');line(x,80,75,75,80,'#462332');line(x,80,75,85,80,'#462332')}
 }
}
function target(){return Math.min(state.stitches.length+sum(),Math.round(pattern().slots*(state.step-2)/6))}
function board(head){
 const b=STORY[state.step],work=state.phase==='knitting',ready=state.phase==='reply',n=state.stitches.length;
 if(state.locked){
  remember('line'+state.step,b.lines.join(' '));
  if(state.phase==='answer')remember('question'+state.step,b.question)
 }
 const info=rowInfo(),names=parts[state.pattern]||[],part=info?.label||(names.length?names[Math.min(names.length-1,Math.floor(n*names.length/pattern().slots))]:'장식 완성');
 const choices=b.choices.map((a,i)=>btn('answer',esc(a[0]),i)).join('');
 let copy='';
 if(!state.locked)copy='<p>어떤 선물을 뜰까요?</p><small>왼쪽에서 도안을 골라 주세요.<br>실 한 뭉치로 다섯 코, 장식은 다섯 단을 떠요.</small>';
 else if(state.phase==='search')copy='<small>한으뜸　·　실마리를 찾아주세요.</small><p>'+b.lines.map((l,i)=>state.wrong.includes(i)?'<s>'+esc(l)+'</s>':btn('clue',esc(l),i,'word')).join(' ')+'</p>';
 else if(state.phase==='answer')copy='<small>한으뜸</small><p>'+b.question+'</p><nav><small>주인</small>'+choices+'</nav>';
 else if(work||ready)copy='<small>한으뜸</small><p>'+state.reply+'</p>';
 else copy='<p>'+(state.phase==='gray'?'다른 구절에 실마리가 있는 것 같다.':state.reply)+'</p><small>가위로 실을 정리하고 다시 들어 보세요.</small>'+btn('cut',state.scissors?'✂ '+(state.phase==='gray'?'회색 실 자르기':'엉킨 실 잘라내기'):'오늘 작업 마치기');
 const plans=PATTERNS.map((p,i)=>state.locked&&state.pattern!==i||!state.locked&&(i<state.page||i>=state.page+3)?'':'<button class="plan" data-action="plan" data-i="'+i+'" '+(state.locked?'disabled':'')+'><canvas width="128" height="96"></canvas><span>'+p.name+'<small>'+(forms[p.type]?'24단 · 실 5뭉치':slot(p.slots))+'</small></span></button>').join('');
 const arrow=(d)=>btn('page','<svg width="32" height="15" viewBox="0 0 16 8" aria-label="'+(d<0?'이전':'다음')+' 도안"><path fill="#ffd391" d="M0 0h4v2h2v2h4V2h2V0h4v2h-2v2h-2v2h-2v2H6V6H4V4H2V2H0Z"/></svg>',d,'turnPage');
 const prompt=ready?btn('more',state.step===8?'작품 완성 · 수첩 펼치기':'계속 듣기'):'';
 app.innerHTML=head+'<aside class="noteTabs">'+btn('history','대화 기록 보기')+btn('tip','선배 뜨개인의 팁')+'</aside><aside class="plans '+(state.locked?'fixedPlan':'')+'">'+(!state.locked&&state.page?arrow(-1):'')+plans+(!state.locked&&state.page<PATTERNS.length-3?arrow(1):'')+(state.locked?'<strong>'+part+'　'+n+'/'+pattern().slots+(forms[pattern().type]?'단':'코')+'</strong><progress max="'+pattern().slots+'" value="'+n+'"></progress>':'')+'</aside><section class="bench">'+
 '<div class="scissorRest"><img src="assets/props/scissors.webp" alt=""></div><div class="woolbox">'+wool(state.yarn)+'</div><div class="spare">'+prop(1)+Array.from({length:Math.min(state.scraps,4)},(_,j)=>'<i class="savedYarn" style="background-image:url(assets/props/yarn-'+['loose','cream','loose','cream'][j]+'.webp)"></i>').join('')+'<span>자투리 '+state.scraps+'</span></div>'+
 '<div class="readout"><span>실마리 '+(state.step-2)+' / 6</span><span>실 엉킴 '+state.tangles+'회</span><span>가위 사용 '+(4-state.scissors)+'/4회</span></div>'+
 (work&&info?chartView(info)+'<canvas id="rowFabric" width="320" height="200"></canvas>':'')+'<div class="saying '+state.phase+(state.locked&&state.phase!=='gray'?' spoken':'')+'">'+copy+'</div><canvas id="piece" width="320" height="240"></canvas><div class="needles"><i></i><i></i></div><canvas id="fiber"></canvas></section><div class="finish">'+prompt+'</div>';
 document.querySelectorAll('.plan canvas').forEach(c=>{const p=PATTERNS[Number(c.parentElement.dataset.i)];drawPattern(c,p.type,Array.from({length:p.slots},(_,j)=>j%6),true)});
 if(state.phase==='search')$('.woolbox i').style.transform='rotate('+(-state.turns)+'turn) scale('+Math.max(.58,1-state.turns*.059)+')';
 if(n)drawPattern($('#piece'),pattern().type,state.stitches,false);if(work&&info){$('.bench').classList.add('hasChart');fabric(info)}
 if(['gray','knot','answer','knitting','reply'].includes(state.phase))thread(state.phase,1)
}
function finalWork(){
 app.innerHTML=banner()+'<div class="finished"><canvas width="640" height="480"></canvas>'+btn('gift','완성 · 선물하기')+'</div>';
 drawPattern($('.finished canvas'),pattern().type,state.stitches,false)
}
function tidy(){
 const points=[[21,48],[47,40],[56,54],[33,72],[53,76],[13,68]];
 const left=points.filter((_,i)=>!state.dust.includes(i)).length;
 const ready=!left&&state.picked.length===2;
 app.innerHTML='<div class="tidy sweep'+state.clean+'"><div class="basket">'+(state.scraps?'<i></i>':'')+'</div>'+
 points.map(([x,y],i)=>{
 const cleared=state.dust.includes(i),thread=cleared&&(i===1||i===3)&&!state.picked.includes(i);
 if(cleared&&!thread)return '';
 return '<button style="left:'+x+'%;top:'+y+'%" data-action="'+(thread?'gather':'dust')+'" data-i="'+i+'" class="spot '+(thread?'looseEnd':'pile')+'" aria-label="'+(thread?'실 조각 줍기':'먼지 쓸기')+'">'+(thread?'<svg viewBox="0 0 120 55"><path stroke="#ffc278" stroke-width="5" fill="none" d="M3 37 Q30 9 54 26 C102 66 90 0 55 19 S75 50 117 11"/></svg>':Array.from({length:24},(_,j)=>'<i style="left:'+(11+37*(1+Math.sin(37*j)))+'%;top:'+(14+33*(1+Math.cos(28*j)))+'%;width:'+(2+j%9)+'%"></i>').join(''))+'</button>'
 }).join('')+
 (ready?btn('sweep',state.clean===3?'찬장에 넣기':'바구니 확인하기'):'<strong>먼지 '+(6-left)+' / 6　·　찾은 실 '+state.picked.length+' / 2</strong>')+
 (state.clean===3?'<p>자투리 실　'+state.scraps+'조각</p>':'')+'</div>'
}
function clearSpot(i,pick){
 if((pick?state.picked:state.dust).includes(i))return;
 state.busy=true;
 const spot=$('.spot[data-i="'+i+'"]');
 if(spot?.getBoundingClientRect){
  const r=spot.getBoundingClientRect(),basket=$('.basket').getBoundingClientRect();
  const dx=basket.left+basket.width/2-r.left-r.width/2,dy=basket.top+basket.height*.43-r.top-r.height/2;
  const tool=document.createElement('div');tool.className=pick?'collectHand':'dustBrush';
  tool.style.left=(r.left+r.width/2)+'px';tool.style.top=(r.top+r.height/2)+'px';
  $('.tidy').appendChild(tool);
  if(pick){
   const lift='translate('+dx+'px,'+dy+'px)';
   tool.animate([{transform:'translate(15vw,65vh)'},{transform:'none',offset:.26},{transform:lift,offset:.78},{transform:'translate(38vw,60vh)'}],{duration:1440,easing:'ease-in-out'});
   spot.animate([{transform:'none'},{transform:'none',offset:.26},{transform:lift,offset:.78},{transform:lift+' scale(.42)'}],{duration:1440,easing:'ease-in-out'})
  }else{
   tool.animate([{rotate:'30deg',opacity:0},{rotate:'14deg',opacity:1},{rotate:'-8deg'},{rotate:'11deg'},{rotate:'-12deg',opacity:1},{rotate:'-20deg',opacity:0}],{duration:950});
   spot.animate([{opacity:1},{opacity:.66,translate:'10% 0'},{opacity:0,translate:'43% 10%'}],{duration:950})
  }
 }
 lib.cue(pick?'paper':'slack');
 later(pick?1440:950,()=>{state.busy=false;if(pick){state.picked.push(i);state.scraps++}else state.dust.push(i);render()})
}
function sweep(){
 if(state.dust.length!==6||state.picked.length!==2)return;
 const p=state.clean;
 state.busy=true;$('.tidy').classList.add('moving');lib.cue('paper');
 later(p===2?800:1350,()=>{state.busy=false;state.clean++;if(p===3)go('lock');else render()})
}
function night(){
 const date=new Date(2026,4,state.day);
 const stamp=(date.getMonth()+1)+'월 '+date.getDate()+'일';
 const record={cuts:4-state.scissors,tangles:state.tangles,day:state.day,date:stamp,score:state.score,scraps:state.scraps,heard:state.heard,outcome:state.outcome};
 record.story=notes.slice(0,state.heard);const history=load('sayeon-log',{});for(const old of Object.values(history))delete old.income;history[state.day]=record;save('sayeon-log',history);
 app.innerHTML='<section class="moon"><h2>Day '+state.day+'　·　'+stamp+'</h2><div>'+meter(state.score)+'　'+state.score+'점</div><p>자투리 실 바구니　'+state.scraps+'조각</p><p>가위 사용 '+record.cuts+'회　·　실 엉킴 '+record.tangles+'회</p><h3>으뜸 씨에게 들은 이야기</h3>'+notes.slice(0,state.heard).map(n=>'<p>'+n+'</p>').join('')+'<div>'+btn('tomorrow','다음 날로 가기')+btn('home','처음으로')+'</div></section>'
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
  for(const [width,color] of [[.58,gray?'#6b6669':y.dark],[.41,gray?'#939196':y.color]]){
   if(path===strand&&typeof CanvasGradient!=='undefined'){
    const dye=c.createLinearGradient(10,0,22,0);
    dye.addColorStop(0,'#201b20');dye.addColorStop(.26,'#352b31');dye.addColorStop(1,color);c.strokeStyle=dye
   }else c.strokeStyle=color;
   c.lineWidth=width;c.stroke(path)
  }
  if(c.setLineDash){c.setLineDash([.12,.39]);c.lineWidth=.46;c.strokeStyle='#46283544';c.stroke(path);c.setLineDash([])}
 }
 // Each turn pays out from a tangent on the spool, with slack settling behind it.
 const path=new Path2D(),strand=path,a=loop*Math.PI*2;
 const endX=50-1.1*Math.sin(a),endY=70+.74*Math.sin(a*2);
 const spin=state.turns+u*.38+loop*.042;
 const shrink=Math.max(.58,1-spin*.059);
 const spool=$('.woolbox i');
 spool.style.transform='rotate('+(-spin)+'turn) scale('+shrink+')';
 const radius=spool.offsetWidth?spool.offsetWidth/innerHeight*46*shrink:11;
 const sway=Math.sin(spin*6.28);
 for(let j=0;j<=Math.ceil(180*u);j++){
  const p=Math.min(u,j/180),q=1-p;
  const x=q*q*q*(12-1.45*shrink)+3*q*q*p*19+3*q*p*p*31+p*p*p*endX;
  const y0=24+radius*.945;
  const y1=y0+2+sway*.15;
  const y2=endY-5+Math.cos(a)*.38;
  const h=q*q*q*y0+3*q*q*p*y1+3*q*p*p*y2+p*p*p*endY;
  path.lineTo(x,h+Math.sin(7*p-3*t)*q*p*.6*(1-u))
 }
 c.globalAlpha=1-cut;stroke(path);c.globalAlpha=1;
 if(u===1){
  const coil=new Path2D(),v=Math.max(0,(t-.7)/.3);
  c.save();c.translate(endX+37*cut,endY+3*cut-21*Math.sin(cut*Math.PI));c.scale(1-.55*cut,1-.55*cut);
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
 if(state.screen!=='board'||state.phase!=='knitting')return;
 if(!state.stock[state.active])state.active=state.stock.findIndex(Boolean);
 const chosen=state.active,info=rowInfo(),needles=$('.needles');
 const duration=info?240:750;
 needles.style.setProperty('--period',duration+'ms');
 needles.classList.add('loop');
 if(info)needles.classList.add('tech'+['겉뜨기','늘려뜨기','줄임뜨기','코막음'].indexOf(info.op));
 animate(duration,t=>thread('knitting',1,0,t),()=>{
  state.turns+=.042;
  if(!info||state.col===0||(!reduced&&state.col%2===0))lib.cue('stitch');
  if(info&&++state.col<info.width){
   needles.classList.remove('loop','tech0','tech1','tech2','tech3');
   void needles.offsetWidth;
   fabric(info);
   const label=$('.stitchMap small');
   if(label)label.textContent=rowInfo().op+'　'+(state.col+1)+' / '+info.width+'코';
   later(reduced?0:24,knit);
   return
  }
  state.col=0;state.stock[chosen]--;state.stitches.push(chosen);
  if(state.stitches.length>=target())state.phase='reply';
  render();
  if(state.phase==='knitting')later(reduced?0:info?140:65,knit)
 })
}
function nextDay(){
 const next={day:state.day+1,score:state.score,previous:state.outcome,scraps:state.scraps};
 save('sayeon-next',next);go('night')
}
if(typeof window.addEventListener==='function')window.addEventListener('storage',e=>{
 if(e.key==='sayeon-audio'&&sound!==(e.newValue!=='false')){
  sound=e.newValue!=='false';lib.soundEnabled(sound,false);
  document.querySelectorAll('[data-action=sound]').forEach(b=>b.textContent=sound?'소리 끄기':'소리 켜기')
 }
});
function act(a,i){
 if(a==='sound'){sound=!sound;save('sayeon-audio',sound);lib.soundEnabled(sound,true);document.querySelectorAll('[data-action=sound]').forEach(b=>b.textContent=sound?'소리 끄기':'소리 켜기');return}

 if(a==='history'||a==='tip')return openNotes(a==='tip');
 if(state.busy)return;

 const b=STORY[state.step],k=state.step-3;
 switch(a){
 case 'profile':case 'settings':
  app.insertAdjacentHTML('beforeend','<dialog>'+(a==='profile'?profile():btn('sound',sound?'소리 끄기':'소리 켜기')+'<h3>작품 수첩</h3>'+load('works',[]).join(' · ')+Object.values(load('sayeon-log',{})).reverse().map(d=>'<details><summary>'+esc(d.date)+'　가게 평판 '+Number(d.score)+'점 · 실 '+Number(d.scraps)+'조각</summary>'+esc((d.story||notes.slice(0,d.heard)).join(' '))+'</details>').join(''))+btn('close','닫기')+'</dialog>');$('dialog').onclose=()=> $('dialog')?.remove();$('dialog').showModal();break;
 case 'close':$('dialog').close();break;
 case 'home':state=fresh();go('title');break;
 case 'resume':case 'tomorrow':case 'start':
  state=Object.assign(fresh(),a==='start'?{}:load('sayeon-next',{}));lib.cue('start');go('arrival');break;
 case 'skip':lib.cue('bell');if(state.screen==='return')nextDay();else go('inside');break;
 case 'flip':state.busy=true;lib.cue('flip');$('.wood').classList.add('turn');later(425,()=>{$('.wood span').textContent=state.screen==='lock'?'영업 종료':'영업 중'});later(1400,()=>{state.busy=false;go(state.screen==='lock'?'return':'entry')});break;
 case 'seat':$('#game').classList.remove('swing');go('tea');break;
 case 'drink':state.drink=drinks[i];state.busy=true;app.classList.add('serving');app.insertAdjacentHTML('beforeend','<div class="pour"><img src="assets/props/cup.webp" alt=""></div>');later(850,()=>lib.cue('tea'));later(1420,()=>{state.busy=false;go('talk')});break;
 case 'talkChoice':state.identified=true;remember(null,b.choices[i][0],'주인');state.reply=b.choices[i][1];remember(null,state.reply);render();break;
 case 'talkNext':state.reply='';go(++state.step===3?'report':'talk');break;
 case 'box':go('box');break;
 case 'yarn':state.yarn=0;state.phase='search';go('board');break;
 case 'page':state.page=Math.max(0,Math.min(PATTERNS.length-3,state.page+i));render();break;
 case 'plan':if(!state.locked){state.pattern=i;state.busy=true;$('.plans').classList.add('vanish');later(420,()=>{state.locked=true;state.busy=false;render()})}break;
 case 'clue':
  state.heard=k+1;state.active=(k+state.yarn)%6;
  if(i!==b.clue){state.wrong.push(i);unwind('gray',()=>{state.phase='gray';render()})}
  else unwind('answer',()=>{state.phase='answer';render()});break;
 case 'answer':
  remember(null,b.choices[i][0],'주인');state.reply=b.choices[i][1];remember(null,state.reply);
  if(b.choices[i][2]!=='bad'||i===3){
   state.stock[state.active]+=5-state.scars;
   state.phase=state.stitches.length<target()?'knitting':'reply';render();
   if(state.phase==='knitting')later(290,knit)
  }else{state.tangles++;state.phase='knot';$('.saying').classList.add('vanish');animate(750,t=>thread('knot',.7+.3*t),render)}break;
 case 'cut':{
  if(!state.scissors){settle(false);break}
  const knot=state.phase==='knot';state.scissors--;state.scars++;
  $('.bench').classList.add('cutting');$('.bench').insertAdjacentHTML('beforeend','<div class="cutHand"></div>');
  later(1060,()=>lib.cue('snip'));
  animate(2120,t=>thread(state.phase,1,Math.max(0,(t-.5)*2)),()=>{
   if(knot)state.scraps++;
   state.phase=knot?'answer':'search';
   $('.bench').classList.remove('cutting');state.turns+=.38;if(knot)unwind('answer',render);else render()
  });break
 }
 case 'more':state.turns+=.38;state.scars=0;if(++state.step===9)go('book');else resetThread();break;
 case 'work':go('work');break;

 case 'gift':if(state.stitches.length===pattern().slots)settle(true);break;
 case 'bye':go('leave');break;
 case 'sweep':sweep();break;case 'dust':clearSpot(i,false);break;case 'gather':clearSpot(i,true);break
 }
}
app.addEventListener('click',e=>{
 if(state.screen==='title'&&sound&&!e.target.closest('button'))lib.soundEnabled(true,true);
 const button=e.target.closest('[data-action]')||(state.screen==='clean'&&e.target.closest('.broom,.strand,.basket')?$('.tidy button'):null);if(!button||button.disabled)return;
 if(button.dataset.action==='sound'){act('sound');if(sound)lib.cue('paper');return}
 lib.soundEnabled(sound,true);lib.cue('paper');act(button.dataset.action,Number(button.dataset.i))
});

function road(home){
  app.innerHTML='<main class="dawn"><div><div class="dawn-label">5월 20일　오전 5시 15분　·　출근길</div><img hidden id="locals" src="neighbours.png" alt=""><img hidden id="walker" src="walker.png" alt=""><div class="road"><canvas width="960" height="660" id="street" aria-label="새벽 골목 오른쪽 끝의 사연 2층까지 걸어가세요"></canvas><div id="speech" role="status"></div></div><p id="route" aria-live="polite">방향키나 A · D로 걷거나 가고 싶은 곳을 눌러 주세요.</p><div class="walk-buttons"><button aria-label="왼쪽으로 걷기">◀</button><button id="enterShop">사연 2층까지 걷기 →</button><button aria-label="오른쪽으로 걷기">▶</button></div></div></main>';
 app.insertAdjacentHTML('beforeend',btn('skip','건너뛰기','','skip')+btn('sound',sound?'소리 끄기':'소리 켜기','','roadSound'));
 $('.dawn-label').textContent=state.day+'일차　'+(home?'19:05　퇴근길':'05:15　출근길');
 const dir=home?-1:1,end=home?-142:597,street=$('#street'),c=street.getContext('2d'),speech=$('#speech'),enter=$('#enterShop');
 const news=home?state.outcome:state.previous;
 const words=[
  news==='failed'?'어제 사연에 맡긴 거, 아직 못 찾았대.':news==='gift'?'그 집 주인, 내 얘길 다 기억하더라.':'이 시간에 벌써 2층에 불이 켜졌네.',
  home?'오늘도 저 불이 제일 늦게 꺼지네.':'지난번에 맡긴 단추, 찾으러 가야지.',
  news==='failed'?'오늘은 주문 받으려나.':'엄마가 그 집에서 뜨개질을 다시 시작했어.',
  '두부야, 주인 보러 또 계단 올라가게?',
  news==='gift'?'저기서 받은 선물, 아직도 들고 다닌대.':'버스 기다리던 분, 오늘은 올라가 보시려나.'
 ];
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
  enter.textContent=Math.abs(x-end)<3?(home?'집에 들어가기':'문 열기'):home?'집까지 걷기':'사연 2층까지 걷기';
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
 if(forms[type])decoration(x,type,colors);else if(type==='flower'||type==='brooch'){const n=type==='flower'?4:8,r=type==='flower'?28:31;for(let i=0;i<n;i++){const a=i/n*Math.PI*2-Math.PI/2;const cx=80+Math.cos(a)*r,cy=60+Math.sin(a)*r;slot(i,Math.round(cx-15),Math.round(cy-17),30,34,'ellipse')}pixelCircle(x,80,60,16,'#ad8556');pixelCircle(x,80,60,13,'#e8c68b');for(let i=0;i<5;i++)pixelCircle(x,74+i*3,59+(i%2)*3,1,'#a67e4d');if(type==='flower'){pixelEllipse(x,80,10,6,8,'#8c765e');pixelEllipse(x,80,10,3,5,'#f5e5c8')}}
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
