(function(lib){
"use strict";
const { yarns } = lib;

const linen = { color: "#795449", light: "#b2745e", dark: "#523740" };

function shade(hex, amount) {
  const value = Number.parseInt(hex.slice(1), 16);
  const rgb = [value >> 16, (value >> 8) & 255, value & 255];
  return "rgb(" + rgb.map((channel) => Math.max(0, Math.min(255, channel + amount))).join(" ") + ")";
}

function stitch(ctx, x, y, width, height, palette, grain) {
  ctx.fillStyle = shade(palette.dark, grain);
  ctx.fillRect(x, y, width + 1, height + 1);
  ctx.fillStyle = shade(palette.color, grain);
  ctx.fillRect(x, y, width - 1, height - 1);
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 1);
  ctx.lineTo(x + width / 2, y + height - 1);
  ctx.lineTo(x + width - 1, y + 1);
  ctx.strokeStyle = shade(palette.light, grain);
  ctx.lineWidth = 1.3;
  ctx.stroke();
}

function embroidery(ctx, motif, centerX, centerY, scale, pale) {
  const line = (points, color, width) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      const coordinate = [centerX + x * scale, centerY + y * scale];
      if (index) ctx.lineTo(...coordinate);
      else ctx.moveTo(...coordinate);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = width * scale;
    ctx.stroke();
  };
  if (motif === "wave") {
    for (const offset of [-7, 2, 11]) {
      line([[-23,offset],[-14,offset-6],[-5,offset], [4,offset+5],[13,offset],[22,offset-5]], pale ? "#5a4c77" : "#ead6ad", 2.5);
    }
    return;
  }
  if (motif !== "flower") return;
  const stems = [[-15,-4], [0,-16], [15,-8]];
  const green = pale ? "#536153" : "#a6a274";
  stems.forEach(([x,y]) => {
    line([[0,20],[x*.48,7],[x,y]], green, 2.2);
    line([[x*.65,8],[x*.65+5,3]], green, 2.8);
    for (const [dx,dy] of [[-4,0],[0,-4],[4,0],[0,4]]) {
      ctx.fillStyle = pale ? "#b57139" : "#e2a84a";
      ctx.fillRect(centerX + (x+dx-1.3)*scale, centerY+(y+dy-1.3)*scale, 3.7*scale, 3.7*scale);
    }
    ctx.fillStyle = "#ffe193";
    ctx.fillRect(centerX+(x-1)*scale,centerY+(y-1)*scale, 2.8*scale, 2.8*scale);
  });
  line([[0,17],[-7,15],[-11,11]], green, 3.1);
  line([[0,14],[10,13],[14,8]], green, 3.1);
}

function paintScarf(canvas, yarn, pattern, kind, stitches=[]) {
  const ctx = canvas.getContext("2d");
  const palette = yarns[yarn];
  const { width, height } = canvas;
  const stitchSize = kind === "preview" ? 6 : 7;
  for (let y = 0; y < height; y += stitchSize) {
    for (let x = 0; x < width; x += stitchSize) {
      const grain = (x * 13 + y * 9 + (x ^ y) * 17) % 15 - 7;
      const stripe=stitches[Math.floor(x/width*stitches.length)];
      stitch(ctx, x, y, stitchSize, stitchSize, yarns[stripe] || palette, grain);
    }
  }
  embroidery(ctx, pattern, width * .57, height * .43, Math.min(width / 142, height / 61), yarn === "cream");
  ctx.fillStyle = "#d47558";
  for (let x = 6; x < width - 5; x += 14) {
    ctx.fillRect(x, height - 14, 5, 2);
    ctx.fillRect(x + 1, height - 15, 2, 5);
  }
  ctx.fillStyle = palette.dark;
  ctx.fillRect(0, height - 5, width, 5);
}

function samplePalette(color) {
  return { color, light: shadeToHex(color, 37), dark: shadeToHex(color, -27) };
}

function shadeToHex(hex, amount) {
  const base = Number.parseInt(hex.slice(1), 16);
  return "#" + [base >> 16, (base >> 8) & 255, base & 255].map((channel) =>
    Math.max(0, Math.min(255, channel + amount)).toString(16).padStart(2, "0")).join("");
}

function paintBlanket(canvas, records, joined) {
  const pieces = records.filter((entry) => joined.has(entry.id)).flatMap((entry) => [
    { palette: samplePalette(entry.sample.color), motif: entry.motif },
    ...Array.from({ length: entry.remnants.pieces }, () => ({
      palette: samplePalette(entry.remnants.color), motif: entry.remnants.pattern,
    })),
  ]);
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const tileWidth = Math.ceil(width / Math.max(3, Math.ceil(Math.sqrt(pieces.length * 1.25))));
  const rows = Math.max(2, Math.ceil(pieces.length / Math.floor(width / (tileWidth - 1))));
  const tileHeight = Math.ceil(height / rows);
  const columnCount = Math.ceil(width / tileWidth);
  const rowCount = Math.ceil(height / tileHeight);
  const order = Array.from({ length: columnCount * rowCount }, (_, i) => i).sort((a, b) =>
    Math.hypot(a % columnCount - 1, Math.floor(a / columnCount)) -
    Math.hypot(b % columnCount - 1, Math.floor(b / columnCount)));
  const tiles = new Map(order.slice(0, pieces.length).map((index, i) => [index, pieces[i]]));

  for (let index = 0; index < columnCount * rowCount; index++) {
    const left = index % columnCount * tileWidth;
    const top = Math.floor(index / columnCount) * tileHeight;
    const piece = tiles.get(index);
    const palette = piece?.palette ?? linen;
    for (let y = top; y < top + tileHeight; y += 7) {
      for (let x = left; x < left + tileWidth; x += 7) {
        stitch(ctx, x, y, 7, 7, palette, ((x + 13) * (y + 27)) % 17 - 8);
      }
    }
    if (piece?.motif) embroidery(ctx, piece.motif, left + tileWidth / 2, top + tileHeight / 2, .82, false);
    ctx.strokeStyle = "#e18867";
    ctx.setLineDash([2, 4]);
    ctx.strokeRect(left + 1, top + 1, tileWidth - 1, tileHeight - 1);
    ctx.setLineDash([]);
  }
}

function paintWorkpiece(canvas, pattern, stitches) {
  if (!canvas) return;
  const ctx=canvas.getContext('2d'), {width,height}=canvas;
  ctx.clearRect(0,0,width,height);
  const n=stitches.length, total=pattern.slots;
  const coords=[];
  if(pattern.type==='flower'||pattern.type==='brooch'){
    for(let i=0;i<total;i++){
      const a=-Math.PI/2+i/total*Math.PI*2;
      coords.push([160+Math.cos(a)*61,116+Math.sin(a)*59,38,44]);
    }
  }else if(pattern.type==='bear'){
    const places=[[112,40],[181,40],[127,63],[165,63],[132,89],[162,89],[91,111],[75,142],[207,111],[222,142],[131,116],[162,116],[130,139],[164,139],[132,160],[162,160],[120,185],[176,185],[138,59],[173,59]];
    places.forEach(([x,y])=>coords.push([x,y,30,27]));
  }else if(pattern.type==='pouch'){
    for(let i=0;i<total;i++)coords.push([64+(i%7)*28,78+Math.floor(i/7)*34,27,34]);
  }else{
    for(let i=0;i<total;i++)coords.push([31+(i%13)*20,88+Math.floor(i/13)*34,20,34]);
  }
  // The faint chalk outline is the chosen pattern; only completed stitches become fabric.
  ctx.strokeStyle='#70584a99';ctx.setLineDash([3,4]);ctx.lineWidth=2;
  for(const [x,y,w,h] of coords){ctx.strokeRect(x,y,w,h)}
  ctx.setLineDash([]);
  coords.slice(0,n).forEach(([x,y,w,h],i)=>{
    const palette=yarns[stitches[i]], size=6;
    ctx.save();ctx.beginPath();
    if(['flower','brooch','bear'].includes(pattern.type))ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
    else ctx.rect(x,y,w,h);
    ctx.clip();
    for(let yy=y;yy<y+h;yy+=size)for(let xx=x;xx<x+w;xx+=size)stitch(ctx,xx,yy,size,size,palette,((xx*7+yy*11+i*13)%13)-6);
    ctx.restore();
  });
  if(n&&['flower','brooch'].includes(pattern.type)){
    ctx.fillStyle='#dfbd8b';ctx.beginPath();ctx.arc(160,116,15,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#785742';for(const [dx,dy] of [[-5,-3],[4,-2],[0,5]])ctx.fillRect(160+dx,116+dy,3,3);
  }
  if(n&&pattern.type==='pouch'){
    ctx.strokeStyle='#bd9b6d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(72,78);ctx.lineTo(66,61);ctx.moveTo(250,78);ctx.lineTo(256,61);ctx.stroke();
  }
  // Stitches remain on the left needle, with a working strand leading into the fabric.
  ctx.strokeStyle='#5b3d35';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(35,194);ctx.lineTo(285,174);ctx.stroke();
  ctx.strokeStyle='#d8b27d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(35,192);ctx.lineTo(285,172);ctx.stroke();
  if(n){ctx.strokeStyle=yarns[stitches[n-1]].color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(coords[n-1][0]+14,coords[n-1][1]+23);ctx.bezierCurveTo(180,205,225,195,286,172);ctx.stroke()}
}

function paintPatternChart(canvas, pattern, stitches){
  if(!canvas)return;
  const ctx=canvas.getContext('2d'), cols=pattern.type==='scarf'?13:pattern.type==='pouch'?7:5,rows=Math.ceil(pattern.slots/cols),cell=Math.min(24,Math.floor(125/cols),Math.floor(104/rows));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const left=(canvas.width-cols*cell)/2,top=15;
  for(let i=0;i<pattern.slots;i++){
    const x=left+(i%cols)*cell,y=top+Math.floor(i/cols)*cell;
    ctx.fillStyle=i<stitches.length?yarns[stitches[i]].color:'#fff5df';ctx.fillRect(x+1,y+1,cell-2,cell-2);
    ctx.strokeStyle='#785c55';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,cell-1,cell-1);
    ctx.strokeStyle=i<stitches.length?'#58444a':'#af9685';ctx.beginPath();ctx.moveTo(x+3,y+3);ctx.lineTo(x+cell/2,y+cell-4);ctx.lineTo(x+cell-3,y+3);ctx.stroke();
  }
}

Object.assign(lib, {paintScarf, paintBlanket,paintWorkpiece,paintPatternChart});
})(window.Sayeon ||= {});
