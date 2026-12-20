// One visit, one state. The studio reads the same memories and stitches as the dialogue.
(function(lib){
 const game=document.getElementById('game');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 lib.setMotion(reduced);
 lib.show=function(s){
  const connected=s.ending==='connected';
  const scene={
   title:'title',arrival:'title',inside:'open',entry:'open',tea:'visit',
   play:s.step===9?'gift':'listen',sample:'sample',craft:'knit',
   ending:connected?'gift':'listen',blanket:'blanket',reflection:'reflection'
  }[s.screen];
  const records=YARNS.flatMap((y,i)=>s.found[i]?[{
   id:i,motif:i%2?'wave':'flower',sample:{color:y.color},
   remnants:{pieces:s.scraps[i]?1:0,color:y.dark,pattern:'wave'}
  }]:[]);
  const giftPhase=connected?'received':s.step===9&&s.phase==='response'?'passing':'offer';
  game.hidden=s.screen==='arrival';
  game.classList.toggle('opening',s.screen==='entry');
  game.classList.toggle('silent',s.phase==='response'&&!!s.reply?.[0]?.includes('침묵'));
  Object.assign(game.dataset,{scene,screen:s.screen,giftPhase,reduced,blanketPhase:s.quiltPhase||'joining'});
  lib.rainAtDoor(s.screen==='entry'||s.screen==='arrival');
  lib.paintScene({
   scene,opening:s.screen==='entry',visitPhase:s.screen==='tea'?'tea':'conversation',
   samplePhase:s.sampleCut?'cut':'uncut',record:{received:s.screen==='ending'},
   arrangement:{giftPhase,working:false,pattern:s.pattern===4?'wave':'flower',yarn:s.stitches[0]??0},
   records,blanket:{joined:new Set(s.joined||[])},hasWrapped:s.screen==='reflection',
   selected:null,threadBroken:false,starting:false,listening:false
  });
 };
})(window.Sayeon);
