(function(lib){
"use strict";
const { artPositions } = lib;
const { paintScarf, paintBlanket } = lib;

const background = document.querySelector("#background");
const characters = document.querySelector("#characters");
const props = document.querySelector("#props");
const effects = document.querySelector("#effects");
const ctx = effects.getContext("2d");
const W = effects.width;
const H = effects.height;
const animatedScenes = new Set(["title", "open", "parlor"]);

let view;
let reduced = false;
let frame = 0;
let changedAt = 0;

function asset(type, name) {
  return "./assets/" + type + "/" + name + ".webp";
}

function bounds([x,y,width,height]) {
  return "left:" + x/W*100 + "%;top:" + y/H*100 + "%;width:" + width/W*100 + "%;height:" + height/H*100 + "%";
}

function image(type, name, placement = artPositions[name], classes = "", attributes = "") {
  return '<img src="' + asset(type, name) + '" alt="" decoding="async" draggable="false" class="sprite ' +
    classes + '" style="' + bounds(placement) + '" ' + attributes + ">";
}

function fixture(name, placement, classes) {
  return image("props", name, placement, classes);
}

function update(layer, html) {
  if (layer.dataset.content === html) return;
  layer.dataset.content = html;
  layer.innerHTML = html;
}


function paintScene(next){
 view=next;
 if(next.scene==='off'){cancelAnimationFrame(frame);return}
 const scene=view.scene,room=scene==='title'||scene==='parlor';
 update(background,image('backgrounds',room?'room':scene==='open'?'door':scene==='desk'?'knit':scene,[0,0,W,H],'plate')+(scene==='open'?image('backgrounds','door-gap',artPositions['door-gap'],'door-gap'):''));
 update(characters,scene==='open'?'<div class="door-moving">'+fixture('door-leaf',undefined,'door-leaf')+'</div>':'');
 let shelf='';
 if(room&&scene!=='title'){
  const wool=['indigo','cream','rose','loose'];
  for(const [i,x] of [32,65,98,131,164].entries()){
   shelf+=fixture('yarn-'+wool[i%4],[x,107+i*1.4,38,35],'skein');
   if(i<4)shelf+=fixture('yarn-'+wool[(i+2)%4],[x+16,80+i*1.4,36,33],'skein')
  }
  for(let i=0;i<3;i++)shelf+=fixture('yarn-'+wool[(i+1)%4],[47+i*30,163,35,33],'skein')
 }
 update(props,room?shelf+['lamp','album','scissors','saucer','yarn-red','coaster',...(scene==='title'?['cup']:[])].map(n=>fixture(n)).join(''):'');
 redrawEffects()
}
function wool(path, color, weight = 3, snag = false) {
  ctx.save();
  const stroke = (width, paint, dx, dy, dashed = false) => {
    ctx.lineWidth = width;
    ctx.strokeStyle = paint;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash(dashed ? [1,3] : []);
    ctx.translate(dx,dy);
    ctx.beginPath();
    path(ctx);
    ctx.stroke();
    ctx.translate(-dx,-dy);
  };
  stroke(weight + 1.6, "#170d19a8", 0, 1.6);
  stroke(weight, color, 0, 0);
  stroke(.72, "#ffce9d93", .2, -.65, true);
  if (snag) stroke(.55, "#eed5b48a", 0, -1.6, true);
  ctx.restore();
}

function titleThread(elapsed) {
  const pull = view.starting ? (reduced ? 1 : Math.min(1, elapsed / 570)) : 0;
  wool((p) => {
    p.moveTo(325,369);
    p.bezierCurveTo(341,394 - pull*14,376,365 - pull*5,406,399 - pull*15);
    p.bezierCurveTo(428,415 - pull*15,454,396 - pull*9,476,410 - pull*25);
    p.bezierCurveTo(548,431 - pull*19,501,395 - pull*10,523,385 - pull*19);
    p.bezierCurveTo(541,376 - pull*10,564,379 - pull*6,556 + pull*182,359 - pull*117);
    p.quadraticCurveTo(566 + pull*181,352 - pull*116,588 + pull*177,351 - pull*123);
  }, "#cf503f", 3.2);
}

function rain(time, start, end, bottom) {
  ctx.strokeStyle = "#becbe71b";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let index = 0; index < 30; index++) {
    const x = start + ((index * 97) % (end - start));
    const depth = (index * 21 + time * (.12 + index%4*.02)) % bottom;
    const length = 6 + index % 12;
    ctx.moveTo(x, depth);
    ctx.lineTo(x - 1, depth + length);
  }
  ctx.stroke();
}

function steam(time, x, y) {
  ctx.save();
  ctx.lineWidth = 1.3;
  for (let index = 0; index < 3; index++) {
    const t = ((time / 48 + index * 11) % 34) / 34;
    const at = y - t * 26;
    ctx.strokeStyle = "rgba(247,213,173," + (.22 * Math.sin(t * Math.PI)) + ")";
    ctx.beginPath();
    ctx.moveTo(x + index * 8, at + 6);
    ctx.bezierCurveTo(x + index*8 + 6, at+1, x + index*8 - 5, at-4, x+index*8, at-8);
    ctx.stroke();
  }
  ctx.restore();
}


function draw(now){
 ctx.clearRect(0,0,W,H);
 if(!view)return;
 if(view.scene==='open')rain(now,158,320,450);
 if(['title','parlor'].includes(view.scene))rain(now,337,721,238);
 if(view.scene==='title'){titleThread(now);steam(now,355,399)}
}
function animate(time) {
  frame = 0;
  draw(time);
  if (!reduced && (animatedScenes.has(view?.scene) || (view?.scene === "sample" && time - changedAt < 440))) {
    frame = requestAnimationFrame(animate);
  }
}

function redrawEffects() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (reduced) draw(performance.now());
  else frame = requestAnimationFrame(animate);
}

function setMotion(value) {
  reduced = value;
  redrawEffects();
}

Object.assign(lib, {asset, paintScene, redrawEffects, setMotion});
})(window.Sayeon ||= {});
