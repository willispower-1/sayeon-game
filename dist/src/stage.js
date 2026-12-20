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
const animatedScenes = new Set(["title", "open", "visit", "listen", "gift", "empty"]);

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

function character(name, placement, classes, role) {
  return image("characters", name, placement, classes, role);
}

function update(layer, html) {
  if (layer.dataset.content === html) return;
  layer.dataset.content = html;
  layer.innerHTML = html;
}

function surface(name, dimensions, placement, classes = "") {
  return '<canvas class="sprite textile ' + classes + '" data-textile="' + name + '" width="' +
    dimensions[0] + '" height="' + dimensions[1] + '" style="' + bounds(placement) + '"></canvas>';
}

function paintScene(next) {
  if (view?.scene !== next.scene || view?.opening !== next.opening || view?.starting !== next.starting ||
      view?.selected !== next.selected || view?.visitPhase !== next.visitPhase || view?.threadBroken !== next.threadBroken || view?.samplePhase !== next.samplePhase) {
    changedAt = performance.now();
  }
  view = next;
  const scene = view.scene;
  const room = ["title", "visit", "listen", "gift", "empty"].includes(scene);
  const plate = room ? "room" : scene === "open" ? "door" : scene === "reflection" ? "window" : scene;
  update(background, image("backgrounds", plate, [0,0,W,H], "plate") +
    (scene === "open" ? image("backgrounds", "door-gap", artPositions["door-gap"], "door-gap") : ""));

  let people = "";
  let objects = "";
  if (scene === "open") {
    const placement = [602,98,54,72];
    people = '<div class="door-moving">' + fixture("door-leaf", undefined, "door-leaf") +
      '<div class="open-reflection"><div class="reflection-coat"></div>' +
      character("owner-shadow", placement, "", 'data-owner-face="shadow"') +
      "</div></div>";
    if (view.opening) objects += character("hand-door", undefined, "door-hand");
  }
  if (room) {
    objects += fixture("lamp") + fixture("album") + fixture("scissors") + fixture("saucer");
    if (scene !== "gift") objects += fixture("yarn-red");
    objects += fixture("coaster");
    if (scene === "title" || (scene === "visit" && view.visitPhase === "tea")) objects += fixture("cup");
    if (scene === "empty") objects += fixture("cup-empty", [352,392,79,59]);
  }
  const received = view.record?.received;
  if (scene === "visit" || scene === "listen") {
    const arrival = scene === "visit" && view.visitPhase === "tea";
    const pose = arrival ? "guest-arrival" : "guest-listening";
    people = character(pose, undefined, "seated-guest", 'data-guest-face="shadow"');
    if (received) {
      people += character("guest-head-received", [482,103,149,132], "guest-face-returned", 'data-guest-face="revealed"');
    }
    if (!arrival) objects += fixture("listening-cup", undefined, scene === "visit" ? "cup-arriving" : "");
  }
  if (scene === "sample") {
    objects += fixture("yarn-loose", [738,-26,123,128]);
    objects += fixture("scissors", [636,185,144,101], "sample-scissors" + (view.samplePhase === "cut" ? " snipped" : ""));
  }
  if (scene === "knit") {
    objects += fixture("yarn-loose", [215,25,96,96]) +
      '<span class="needle needle-left"></span><span class="needle needle-right"></span>' +
      surface("swatch", [210,75], [333,362,167,79], view.arrangement.working ? "work-in-progress" : "");
  }
  if (scene === "gift") {
    people = character("guest-offer", undefined, "", 'data-guest-face="shadow"');
    if (received) people += character("guest-received", undefined, "guest-receipt", 'data-guest-face="revealed"');
    objects += fixture("cup", [152,320,64,52], "resting-cup") +
      '<div class="gift-props">' +
      surface("scarf", [371,168], [193,258,384,177], "gift-scarf") +
      character("hand-left", [158,366,116,104], "gift-hand") +
      character("hand-right", [481,363,116,107], "gift-hand") + "</div>" +
      (view.arrangement.giftPhase === "offer" ? "" :
        character("guest-taking-hand", undefined, "guest-taking-hand"));
  }
  if (scene === "blanket") {
    objects += surface("blanket", [604,180], [43,317,750,170], "table-blanket") +
      character("hand-left", undefined, "blanket-hand") + character("hand-right", undefined, "blanket-hand") +
      '<span class="last-needle"></span>';
  }
  if (scene === "reflection" && view.hasWrapped) {
    people = '<div class="self-reflection">' + character("owner-revealed", undefined, "", 'data-owner-face="revealed"') + "</div>";
    objects += surface("blanket", [435,205], [211,231,415,206], "wrapped-blanket") +
      character("self-hand", undefined, "self-hand") + fixture("coaster", [41,430,110,29]) + fixture("cup", [54,381,89,66]) +
      '<div class="glass-glint"></div>';
  }
  update(characters, people);
  update(props, objects);

  for (const canvas of props.querySelectorAll("[data-textile]")) {
    const kind = canvas.dataset.textile;
    if (kind === "swatch") continue;
    if (kind === "blanket") paintBlanket(canvas, view.records, view.blanket.joined);
    else {
      const { yarn, pattern } = view.arrangement;
      canvas.dataset.threadColor = yarn;
      canvas.dataset.pattern = pattern;
      if(state.pattern===4)paintScarf(canvas,yarn,pattern,"gift",state.stitches);
      else {
        canvas.className='sprite gift-object';
        canvas.width=160;canvas.height=120;
        canvas.style.cssText=bounds([296,263,190,143]);
        drawPattern(canvas,PATTERNS[state.pattern].type,state.stitches,false);
      }
    }
  }
  redrawEffects();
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

function emptyThread(elapsed) {
  const kind = view.emptyThread;
  if (kind === "waiting") {
    wool((p) => {
      p.moveTo(329,372); p.bezierCurveTo(351,400,450,357,461,412);
    }, "#a45951", 2.8);
    return;
  }
  if (kind === "break") {
    const fall = reduced ? 22 : Math.min(22, elapsed / 18);
    wool((p) => {
      p.moveTo(330,371); p.bezierCurveTo(382,376,391,401,425,399 + fall);
    }, "#8a6689", 2.3, true);
    wool((p) => {
      p.moveTo(448,402 + fall); p.bezierCurveTo(483,415 + fall,512,393 + fall,549,401 + fall);
    }, "#8a6689", 2.3, true);
    return;
  }
  const color = kind === "gift" ? "#9b7899" : "#9a5555";
  wool((p) => {
    p.moveTo(330,373); p.bezierCurveTo(371,412,421,393,449,416);
    p.bezierCurveTo(467,432,502,415,531,425); p.quadraticCurveTo(567,440,584,419);
  }, color, 2.5);
}

function threadFromSpeech(selector, anchor, color, clue) {
  const mark = document.querySelector(selector)?.getBoundingClientRect();
  const bounds = effects.getBoundingClientRect();
  if (!mark || !bounds.width) return;
  const x = Math.min(W-15, (mark.right-bounds.left)/bounds.width*W);
  const y = Math.min(464, (mark.bottom-bounds.top)/bounds.height*H);
  const ms = reduced ? 2500 : Math.max(0,performance.now()-changedAt);
  const ease = t => { t=Math.max(0,Math.min(1,t));return t*t*(3-2*t); };
  const reach = clue ? ease(ms/800) : .45*Math.sin(Math.PI*ease(ms/1100));
  const turns = 4*ease((ms-800)/1650);
  const [cx,cy] = anchor;
  const r = 30+turns*.55;
  const bend = Math.sin(5*reach)*14*(1-reach);
  // Feed a loose strand into the top of the ball, tightening as it arrives.
  if (reach>0 && turns<4) wool(p=>{
    for(let j=0;j<=90;j++){
      const t=reach*(j/90+(1-j/90)*ease((turns-3))), u=1-t;
      p.lineTo(u*u*u*x+3*u*u*t*(x+65+bend)+3*u*t*t*(cx+90)+t*t*t*cx,
        u*u*u*y+3*u*u*t*(y+35)+3*u*t*t*(cy-r-18)+t*t*t*(cy-r));
    }
  },color,clue?3:2.3,!clue);
  for(let i=0;i<turns;i++){
    const amount=turns-i, tilt=ease(amount*.85)*(.58+i*.045);
    wool(p=>{
      for(let j=0;j<=42;j++){
        const theta=Math.PI*Math.min(amount/.84,j/42);
        const a=r*Math.sin(theta)*(.55-.235*i), b=-r*Math.cos(theta);
        p.lineTo(cx+a*Math.cos(tilt)-b*Math.sin(tilt),cy+a*Math.sin(tilt)+b*Math.cos(tilt));
      }
    },color,3.2);
  }
}

function breakThread(elapsed) {
  const canvasBounds = effects.getBoundingClientRect();
  const origin = document.querySelector('[data-piece="' + view.selected + '"]') ?? document.querySelector(".speech p:last-child");
  if (!origin) return;
  const box = origin.getBoundingClientRect();
  const x = (box.right - canvasBounds.left) / canvasBounds.width * W;
  const y = (box.bottom - canvasBounds.top) / canvasBounds.height * H;
  const fall = Math.max(0, Math.min(1, (elapsed - 100) / 580));
  const middle = [(x + 327) / 2, (y + 353) / 2];
  wool((p) => {
    p.moveTo(x, y);
    p.quadraticCurveTo(x + 13 * fall, y + 20 * fall, middle[0] - 6 * fall, middle[1] + 74 * fall);
  }, "#8a6689", 2.4, true);
  wool((p) => {
    p.moveTo(middle[0] + 9 * fall, middle[1] + 90 * fall);
    p.quadraticCurveTo(324, 309 + 50 * fall, 327, 353);
  }, "#8a6689", 2.4, true);
}

function sampleThread(elapsed) {
  wool((p) => {
    p.moveTo(794,45); p.bezierCurveTo(823,115,739,139,728,150);
    if (view.samplePhase === "cut") {
      const retreat = reduced ? 1 : Math.min(1, elapsed / 340);
      p.quadraticCurveTo(692 + retreat * 19,188 - retreat * 40,661 + retreat * 37,230 - retreat * 71);
    } else {
      p.bezierCurveTo(682,184,672,206,655,225);
      p.bezierCurveTo(585,263,538,195,463,278);
    }
  }, "#bf3d3c", 5);
  if (view.samplePhase === "cut") {
    wool((p) => {
      p.moveTo(567,282); p.quadraticCurveTo(600,252,625,265);
    }, "#d45148", 4);
  }
}

function boardThread() {
  wool((p) => {
    p.moveTo(260,112); p.bezierCurveTo(281,140,303,93,338,94);
    p.bezierCurveTo(420,96,473,88,527,101);
    p.bezierCurveTo(576,115,570,202,575,249);
    p.bezierCurveTo(589,324,556,359,487,342);
    p.bezierCurveTo(441,327,419,361,389,346);
    p.bezierCurveTo(358,333,385,301,394,324);
    p.bezierCurveTo(400,345,366,360,311,346);
    p.bezierCurveTo(254,337,242,310,252,263);
    p.bezierCurveTo(268,207,225,144,278,132);
  }, "#bd4a44", 4.2);
}

function blanketThreads() {
  const cards = [...document.querySelectorAll(".memory-card")];
  if (cards.length === 0) return;
  const bounds = effects.getBoundingClientRect();
  cards.forEach((card, index) => {
    const cardBounds = card.getBoundingClientRect();
    const x = (cardBounds.left + cardBounds.width / 2 - bounds.left) / bounds.width * W;
    const y = (cardBounds.bottom - bounds.top - 4) / bounds.height * H;
    const entry = view.records[index];
    if (view.blanket.joined.has(entry.id)) {
      wool((p) => {
        p.moveTo(x-8,y);
        p.bezierCurveTo(x-44,y+68,440+index*7,268,433+index*4,331);
      }, entry.sample.color, 4);
      for (let piece = 0; piece < entry.remnants.pieces; piece++) {
        wool((p) => {
          p.moveTo(x + 14 + piece*13,y);
          p.bezierCurveTo(x+52+piece*13,y+79,411+index*7,275+piece*7,438+index*4,331);
        }, entry.remnants.color, 3.8);
      }
    } else {
      wool((p) => {
        p.moveTo(x-11,y); p.bezierCurveTo(x-11,y+14,x+3,y+17,x-4,y+32);
      }, entry.sample.color, 3);
    }
  });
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

function draw(now) {
  ctx.clearRect(0,0,W,H);
  if (!view || view.scene === "reflection") return;
  const time = reduced ? 250 : now;
  const elapsed = now - changedAt;
  if (["title","empty"].includes(view.scene)) rain(time, 337,721,238);
  if (["visit","listen","gift"].includes(view.scene)) {
    rain(time, 337, 444, 238);
    rain(time, 682, 721, 238);
  }
  if (view.scene === "open") rain(time, 158,320,450);
  if (view.scene === "title") titleThread(elapsed);
  if (view.scene === "empty") emptyThread(elapsed);
  if (view.scene === "title" || (view.scene === "visit" && view.visitPhase === "tea")) steam(time, 355,399);
  if (view.scene === "visit" && view.visitPhase === "greeting") threadFromSpeech(".speech p", [308,353], "#c04b42", true);
  if (view.scene === "listen" && view.threadBroken) breakThread(elapsed);
  else if (view.scene === "listen" && !view.listening && view.selected) {
    threadFromSpeech('[data-piece="' + view.selected + '"]', [308,353], view.lastClue ? "#f17e65" : "#a97388", view.lastClue);
  }
  if (view.scene === "listen" && view.listening) {
    steam(time, 568,281);
    wool((p) => {
      p.moveTo(325,369); p.bezierCurveTo(367,392,425,391,434,367);
      p.bezierCurveTo(447,338,394,373,429,386); p.quadraticCurveTo(469,404,501,390);
    }, "#866888", 3.1, true);
  }
  if (view.scene === "sample") sampleThread(elapsed);
  if (view.scene === "knit") boardThread();
  if (view.scene === "blanket") blanketThreads();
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
