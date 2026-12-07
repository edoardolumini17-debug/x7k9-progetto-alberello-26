"use strict";
/* ============================================================
   CATALOGO
   ============================================================ */
const COLORI = ['#c81e2b','#8f1230','#e8588a','#7c3aed','#1d4ed8','#38bdf8','#0f766e','#2f8f3a','#e9b824','#ea6a12','#c9ced6','#f6f1e6'];
const PALLINE = [['lucida','Lucida'],['righe','A righe'],['pois','A pois'],['neve','Fiocco'],['cuoricino','Col cuore'],['glitter','Glitter'],['onde','Dorata'],['goccia','Goccia'],['vetro','Di vetro']];
const OGGETTI = [['campana','Campana'],['fiocco','Fiocco rosso'],['bastoncino','Bastoncino'],['biscotto','Omino'],['calza','Calza'],['cuore','Cuore'],['stellina','Stellina'],['cristallo','Fiocco di neve'],['regalo','Regalo'],['pigna','Pigna'],['candela','Candela'],['casetta','Casetta'],['tazza','Cioccolata'],['luna','Luna'],['alberello','Alberello'],['arancia','Arancia']];
const FILI = [['luciCalde','Luci calde'],['luciColori','Luci colorate'],['luciTinta','Luci a tinta'],['tinsel','Filo lucido'],['pino','Pino e bacche'],['nastro','Nastro'],['perle','Perle'],['popcorn','Popcorn']];
const PUNTALI = [['rosso','Vetro rosso'],['oro','Vetro oro'],['argento','Vetro argento'],['blu','Vetro blu'],['stella','Stella d\'oro'],['cristallo','Stella cristallo']];
const FIGURE = [['babbo','Babbo Natale'],['renna','Renna'],['slitta','Slitta'],['pupazzo','Pupazzo di neve'],['elfo','Elfo'],['angelo','Angelo'],['pinguino','Pinguino'],['orsetto','Orsetto'],['soldatino','Schiaccianoci']];

/* Sagoma di tree.png: [altezza, mezza larghezza] in frazioni dell'immagine */
const SAGOMA = [[0,0],[.03,.012],[.1,.065],[.2,.125],[.3,.17],[.4,.22],[.5,.285],[.6,.33],[.7,.37],[.8,.405],[.87,.40],[.92,.31],[.96,.1],[1,0]];
function raggio(v){
  for(let i=1;i<SAGOMA.length;i++){
    const [a,ra]=SAGOMA[i-1],[b,rb]=SAGOMA[i];
    if(v<=b) return ra+(rb-ra)*Math.max(0,(v-a)/(b-a));
  }
  return 0;
}
const TAU = Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rnd(seed){ return ()=>((seed=(seed*16807)%2147483647)/2147483647); }
function tinta(hex,k){ // k>0 schiarisce, k<0 scurisce
  const n=parseInt(hex.slice(1),16), t=k>0?255:0, p=Math.abs(k);
  return '#'+[n>>16,(n>>8)&255,n&255].map(c=>Math.round(c+(t-c)*p).toString(16).padStart(2,'0')).join('');
}

/* ============================================================
   DISEGNO ADDOBBI (area 100x100, centro 0,0)
   ============================================================ */
const INK='#24100a';
function forma(g,d,fill,w=2.6){ const p=new Path2D(d); g.fillStyle=fill; g.fill(p); if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke(p);} return p; }
function cerchio(g,x,y,r,fill,w=2.6){ g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=fill; g.fill(); if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke();} }
function linea(g,d,col,w){ g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.stroke(new Path2D(d)); }
function volume(g,c,x,y,r){ const gr=g.createRadialGradient(x-r*.4,y-r*.45,r*.08,x,y,r*1.1); gr.addColorStop(0,tinta(c,.55)); gr.addColorStop(.45,c); gr.addColorStop(1,tinta(c,-.5)); return gr; }
function gancio(g){ linea(g,'M0 -38 C-8 -50 8 -52 3 -43','#e7c670',2); }
function cappello(g,y){ gancio(g); forma(g,`M-9 ${y} L-9 ${y-9} Q0 ${y-13} 9 ${y-9} L9 ${y} Z`,'#e7b93c',2.2); }
function riflesso(g,x,y){ g.save(); g.globalAlpha=.65; g.fillStyle='#fff'; g.beginPath(); g.ellipse(x,y,5,10,.7,0,TAU); g.fill(); g.globalAlpha=1; g.restore(); }
function punteStella(g,n,R,r,cx=0,cy=0){ g.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, q=i%2?r:R; g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);} g.closePath(); }
const chiaro=c=>c==='#f6f1e6'||c==='#e9b824'||c==='#c9ced6';

function disegnaPallina(g,tipo,c){
  const deco = chiaro(c)?'#a3182a':'#fff3cf';
  const sagoma = new Path2D();
  if(tipo==='goccia') sagoma.addPath(new Path2D('M0 -27 C8 -12 28 0 28 20 C28 36 15 45 0 48 C-15 45 -28 36 -28 20 C-28 0 -8 -12 0 -27Z'));
  else sagoma.arc(0,9,35,0,TAU);
  cappello(g,tipo==='goccia'?-24:-23);
  g.save();
  if(tipo==='vetro') g.globalAlpha=.62;
  g.fillStyle=volume(g,c,0,9,38); g.fill(sagoma);
  g.clip(sagoma); g.globalAlpha=1;
  if(tipo==='righe') [-8,10,28].forEach((y,i)=>linea(g,`M-40 ${y} Q0 ${y+13} 40 ${y}`,i===1?'#e7b93c':deco,i===1?8:5));
  if(tipo==='pois') for(let y=-20;y<46;y+=17) for(let x=-34;x<40;x+=18) cerchio(g,x+((y/17)&1?9:0),y,4,deco,0);
  if(tipo==='neve') fiocco6(g,0,10,22,deco,3);
  if(tipo==='cuoricino') forma(g,'M0 30 C-30 10 -18 -14 0 1 C18 -14 30 10 0 30Z',deco,0);
  if(tipo==='glitter'){ const r=rnd(7); for(let i=0;i<150;i++) cerchio(g,r()*70-35,r()*70-26,.6+r()*1.8,i%3?tinta(c,.7):'#fff6c2',0); }
  if(tipo==='onde'){ linea(g,'M-40 8 Q-30 -4 -20 8 T0 8 T20 8 T40 8','#ffd75a',4); linea(g,'M-40 20 Q-30 8 -20 20 T0 20 T20 20 T40 20','#ffd75a',2); for(let x=-28;x<32;x+=14){cerchio(g,x,-6,2.5,'#fff0b0',0);cerchio(g,x+7,31,2.5,'#fff0b0',0);} }
  if(tipo==='goccia'){ linea(g,'M-30 16 Q0 28 30 16','#ffd75a',5); linea(g,'M-30 26 Q0 38 30 26','#ffd75a',2); }
  if(tipo==='vetro'){ cerchio(g,0,26,9,'#fff6c2',0); punteStella(g,5,14,6,0,12); g.fillStyle='#fff6c2'; g.fill(); }
  g.restore();
  g.strokeStyle=INK; g.lineWidth=2.8; g.stroke(sagoma);
  riflesso(g,-16,-4);
}
function fiocco6(g,x,y,r,col,w){
  g.save(); g.translate(x,y);
  for(let i=0;i<6;i++){ linea(g,`M0 0 L0 ${-r} M0 ${-r*.6} L${r*.25} ${-r*.85} M0 ${-r*.6} L${-r*.25} ${-r*.85}`,col,w); g.rotate(Math.PI/3); }
  g.restore();
}
function disegnaOggetto(g,tipo,c){
  switch(tipo){
    case 'campana':
      gancio(g); cerchio(g,0,34,9,'#c9821a');
      forma(g,'M0 -34 C-26 -34 -20 6 -36 28 Q0 38 36 28 C20 6 26 -34 0 -34Z',volume(g,c,0,-4,40));
      linea(g,'M-30 20 Q0 28 30 20','#ffd75a',5); riflesso(g,-12,-12); break;
    case 'fiocco':
      forma(g,'M-3 2 L-22 42 L-12 37 L-5 45 L6 6Z',tinta(c,-.25)); forma(g,'M3 2 L22 42 L12 37 L5 45 L-6 6Z',tinta(c,-.25));
      forma(g,'M0 0 C-18 -28 -46 -30 -42 -4 C-44 18 -16 16 0 0Z',c); forma(g,'M0 0 C18 -28 46 -30 42 -4 C44 18 16 16 0 0Z',c);
      linea(g,'M-10 -3 Q-24 -10 -32 -8 M10 -3 Q24 -10 32 -8',tinta(c,-.45),2.5); cerchio(g,0,0,9,tinta(c,.15)); break;
    case 'bastoncino': {
      const d='M12 42 L12 -18 C12 -46 -26 -46 -26 -18';
      linea(g,d,INK,19); linea(g,d,'#fbf7ee',14); g.setLineDash([8,12]); g.lineCap='butt';
      g.strokeStyle=chiaro(c)?'#c81e2b':c; g.lineWidth=14; g.stroke(new Path2D(d)); g.setLineDash([]); break; }
    case 'biscotto': {
      gancio(g); const d='M-28 0 L28 0 M0 -8 L0 16 M0 14 L-18 38 M0 14 L18 38';
      linea(g,d,INK,22); cerchio(g,0,-22,17,'#b4692a'); linea(g,d,'#b4692a',17);
      cerchio(g,-6,-25,2.4,'#fff',0); cerchio(g,6,-25,2.4,'#fff',0); linea(g,'M-7 -17 Q0 -11 7 -17','#fff',2.4);
      cerchio(g,0,0,3.5,c,0); cerchio(g,0,11,3.5,c,0); linea(g,'M-24 -5 l3 5 l-3 5 M24 -5 l-3 5 l3 5','#fff',2); break; }
    case 'calza':
      gancio(g); forma(g,'M-17 -30 L17 -30 L17 8 C17 18 38 18 38 30 C38 46 12 46 -4 40 C-18 34 -17 24 -17 10Z',c);
      forma(g,'M-21 -36 L21 -36 L21 -20 L-21 -20Z','#fbf7ee'); fiocco6(g,0,0,11,'#fff3cf',2.4); break;
    case 'cuore':
      gancio(g); forma(g,'M0 42 C-52 8 -42 -34 -20 -34 C-8 -34 -2 -26 0 -18 C2 -26 8 -34 20 -34 C42 -34 52 8 0 42Z',volume(g,c,0,0,45)); riflesso(g,-20,-14); break;
    case 'stellina':
      gancio(g); punteStella(g,5,42,19,0,3); g.fillStyle=volume(g,c,0,0,42); g.fill(); g.lineJoin='round'; g.strokeStyle=INK; g.lineWidth=2.8; g.stroke();
      punteStella(g,5,19,9,0,3); g.strokeStyle='#fff3cf'; g.lineWidth=2; g.stroke(); break;
    case 'cristallo':
      gancio(g); fiocco6(g,0,3,40,'#2d5675',8); fiocco6(g,0,3,40,'#e8f7ff',4.5); cerchio(g,0,3,6,'#bfe6ff',0); break;
    case 'regalo':
      gancio(g); forma(g,'M-30 -14 L30 -14 L30 38 L-30 38Z',c); forma(g,'M-35 -25 L35 -25 L35 -10 L-35 -10Z',tinta(c,.18));
      forma(g,'M-6 -25 L6 -25 L6 38 L-6 38Z','#ffd75a',1.8);
      forma(g,'M0 -25 C-26 -48 -30 -22 0 -25 C30 -22 26 -48 0 -25Z','#ffd75a',2); break;
    case 'pigna':
      gancio(g); for(let r=0;r<6;r++){ const y=32-r*11, n=[2,3,4,4,3,2][r]; for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*14;
        forma(g,`M${x-10} ${y-5} Q${x} ${y+16} ${x+10} ${y-5} Q${x} ${y-13} ${x-10} ${y-5}Z`,r%2?'#8a5328':'#9c6232',2);
        linea(g,`M${x-5} ${y+4} Q${x} ${y+8} ${x+5} ${y+4}`,'#f6f1e6',2.4);} }
      forma(g,'M0 -30 Q-24 -42 -30 -24 Q-12 -20 0 -30 Q24 -42 30 -24 Q12 -20 0 -30Z','#2f7a38',2); break;
    case 'candela': {
      const gl=g.createRadialGradient(0,-26,2,0,-26,28); gl.addColorStop(0,'rgba(255,214,90,.85)'); gl.addColorStop(1,'rgba(255,214,90,0)');
      g.fillStyle=gl; g.fillRect(-30,-54,60,60);
      forma(g,'M-13 -10 L13 -10 L13 34 L-13 34Z',c); forma(g,'M0 -42 C14 -24 8 -15 0 -15 C-8 -15 -14 -24 0 -42Z','#ffb52e',2);
      linea(g,'M0 -15 L0 -10',INK,2.5); forma(g,'M-26 34 L26 34 L18 45 L-18 45Z','#e7b93c'); break; }
    case 'casetta':
      gancio(g); forma(g,'M-28 -4 L28 -4 L28 40 L-28 40Z','#a85f2b'); forma(g,'M13 -24 L24 -24 L24 -6 L13 -6Z','#8a3f22',2);
      forma(g,'M-39 0 L0 -36 L39 0 L32 8 L0 -20 L-32 8Z','#fbf7ee'); forma(g,'M-7 40 L-7 18 Q0 10 7 18 L7 40Z',c,2);
      forma(g,'M-22 8 h11 v11 h-11Z','#ffe27a',2); forma(g,'M11 8 h11 v11 h-11Z','#ffe27a',2); break;
    case 'tazza':
      gancio(g); linea(g,'M23 0 C46 0 44 28 20 28',INK,11); linea(g,'M23 0 C46 0 44 28 20 28',c,6);
      forma(g,'M-28 -12 L26 -12 L22 34 Q0 46 -24 34Z',c); cerchio(g,-13,-14,9,'#fff',2); cerchio(g,2,-17,10,'#f9d9de',2); cerchio(g,15,-13,8,'#fff',2);
      forma(g,'M0 28 C-19 16 -11 1 0 11 C11 1 19 16 0 28Z','#fff3cf',0); break;
    case 'luna':
      gancio(g); forma(g,'M10 -36 C-24 -34 -42 -2 -30 20 C-16 46 24 46 38 18 C14 30 -8 14 -8 -4 C-8 -20 0 -31 10 -36Z',volume(g,c,-10,0,45));
      punteStella(g,5,11,5,18,-8); g.fillStyle='#ffd75a'; g.fill(); g.strokeStyle=INK; g.lineWidth=2; g.stroke(); break;
    case 'alberello':
      gancio(g); forma(g,'M-7 30 h14 v14 h-14Z','#7a4a2a');
      forma(g,'M0 -36 L19 -10 L10 -10 L28 12 L18 12 L36 33 L-36 33 L-18 12 L-28 12 L-10 -10 L-19 -10Z','#2f8f3a');
      [[-8,-8],[10,5],[-14,19],[4,23],[20,26],[1,-21]].forEach(([x,y],i)=>cerchio(g,x,y,4,i%2?'#ffd75a':c,1.5)); break;
    case 'arancia':
      gancio(g); cerchio(g,0,6,36,'#e8861c'); cerchio(g,0,6,30,'#ffb23e',0);
      for(let i=0;i<8;i++){ g.save(); g.translate(0,6); g.rotate(i*Math.PI/4); forma(g,'M0 -4 L-9 -25 Q0 -29 9 -25Z','#ff9a1f',0); g.restore(); }
      cerchio(g,0,6,4,'#ffe1a0',0); linea(g,'M-12 -31 Q0 -20 12 -31','#c81e2b',5); break;
  }
}

/* ---------- Figure ---------- */
function ovale(g,x,y,rx,ry,fill,w=2.4,rot=0){ g.beginPath(); g.ellipse(x,y,rx,ry,rot,0,TAU); g.fillStyle=fill; g.fill(); if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke();} }
function occhi(g,y,dx){ [-dx,dx].forEach(x=>{ cerchio(g,x,y,2.6,INK,0); cerchio(g,x-.8,y-.9,.9,'#fff',0); }); }
function guance(g,y,dx){ g.save(); g.globalAlpha=.5; cerchio(g,-dx,y,4,'#ff6b6b',0); cerchio(g,dx,y,4,'#ff6b6b',0); g.restore(); }
function disegnaFigura(g,tipo,c){
  const pelle='#f3c4a0', rosso='#c4182b';
  linea(g,'M0 -42 C-7 -52 8 -53 3 -45','#e7c670',2);
  switch(tipo){
    case 'babbo':
      ovale(g,-13,43,10,6,'#2a1a14'); ovale(g,13,43,10,6,'#2a1a14');
      forma(g,'M-22 6 C-34 18 -30 40 -24 42 L24 42 C30 40 34 18 22 6Z',volume(g,rosso,0,20,34));
      forma(g,'M-21 8 L-39 24 L-31 32 L-16 22Z',rosso); forma(g,'M21 8 L39 24 L31 32 L16 22Z',rosso);
      cerchio(g,-37,29,6,'#1f5c2a'); cerchio(g,37,29,6,'#1f5c2a');
      forma(g,'M-27 28 L27 28 L26 35 L-26 35Z','#2a1a14',1.5); forma(g,'M-6 26 h12 v11 h-12Z','#ffd75a',1.8);
      forma(g,'M-25 38 Q0 43 25 38 L24 44 Q0 49 -24 44Z','#fbf7ee',2);
      cerchio(g,0,-10,18,pelle);
      forma(g,'M-18 -9 C-27 4 -20 14 -13 12 C-12 22 -3 24 0 19 C3 24 12 22 13 12 C20 14 27 4 18 -9 C10 -1 -10 -1 -18 -9Z','#fbf7ee');
      occhi(g,-15,6); guance(g,-8,11); cerchio(g,0,-8,4.2,'#e8877a',1.6);
      forma(g,'M0 -4 C-4 -9 -14 -5 -13 1 C-7 4 -2 1 0 -4 C2 1 7 4 13 1 C14 -5 4 -9 0 -4Z','#fff',1.6);
      forma(g,'M-18 -22 C-14 -46 16 -46 28 -24 L20 -20 C16 -30 12 -30 18 -22Z',volume(g,rosso,0,-32,24));
      forma(g,'M-21 -26 Q0 -33 21 -26 L20 -18 Q0 -25 -20 -18Z','#fbf7ee'); cerchio(g,27,-20,6,'#fbf7ee'); break;
    case 'renna': {
      const corno='M-9 -24 C-18 -32 -14 -42 -22 -46 M-15 -33 L-28 -34 M-17 -40 L-10 -47';
      const corno2='M9 -24 C18 -32 14 -42 22 -46 M15 -33 L28 -34 M17 -40 L10 -47';
      [corno,corno2].forEach(d=>{linea(g,d,INK,8);linea(g,d,'#d9a566',4.5);});
      [[-14,36],[14,36]].forEach(([x,y])=>{ ovale(g,x,y,6,11,'#8a5328'); ovale(g,x,y+9,6,4,'#2a1a14',1.5); });
      ovale(g,0,20,22,21,volume(g,'#a8642f',0,16,25)); ovale(g,0,25,12,13,'#eac796',0);
      ovale(g,-23,-17,11,6,'#a8642f',2.4,.4); ovale(g,23,-17,11,6,'#a8642f',2.4,-.4);
      ovale(g,0,-9,19,21,volume(g,'#b4692a',0,-14,24)); ovale(g,0,3,13,10,'#eac796');
      occhi(g,-14,8); cerchio(g,0,0,6.5,volume(g,'#e0162b',0,0,7),1.8); cerchio(g,-2,-2,1.6,'#fff',0); linea(g,'M-5 8 Q0 11 5 8',INK,1.8);
      linea(g,'M-15 9 Q0 20 15 9',c,5); cerchio(g,0,18,4.5,'#ffd75a',1.6); break; }
    case 'slitta':
      linea(g,'M-26 -2 L0 -42 L24 -8','#e7c670',1.6);
      forma(g,'M-6 -4 C-8 -26 18 -30 22 -8 L20 6 L-4 6Z','#8a5a2b');
      linea(g,'M2 -22 L8 -2 M16 -18 L10 -2','#e7c670',2.5);
      forma(g,'M-20 -6 h18 v18 h-18Z','#2f8f3a'); linea(g,'M-11 -6 V12','#ffd75a',3.5);
      forma(g,'M17 -14 h14 v20 h-14Z','#1d4ed8'); linea(g,'M24 -14 V6','#f6f1e6',3);
      linea(g,'M-24 24 L-22 36 M22 24 L24 36',INK,5);
      forma(g,'M-40 -12 C-30 -16 -28 4 -14 6 L24 6 C32 6 36 0 40 -6 C46 14 32 28 14 28 L-18 28 C-34 28 -40 10 -40 -12Z',volume(g,chiaro(c)?'#c4182b':c,-4,8,46));
      linea(g,'M-33 4 C-28 18 -18 20 -4 20 L18 20 C28 20 34 14 38 8','#ffd75a',2.6);
      linea(g,'M-36 36 L28 36 C46 36 47 20 37 20',INK,7); linea(g,'M-36 36 L28 36 C46 36 47 20 37 20','#e9b824',3.8); break;
    case 'pupazzo':
      linea(g,'M-17 8 L-36 -6 M-30 -2 L-34 -12 M17 8 L36 -6 M30 -2 L35 -12','#6b4020',3.5);
      cerchio(g,0,25,21,volume(g,'#eef6ff',0,22,24)); cerchio(g,0,-6,16,volume(g,'#f4faff',0,-8,19));
      occhi(g,-11,5.5); forma(g,'M0 -7 L17 -3 L0 -1Z','#ff8a1f',1.6);
      [-6,-3,0,3,6].forEach((x,i)=>cerchio(g,x,2+[0,1.6,2.2,1.6,0][i],1.2,INK,0));
      forma(g,'M-16 5 Q0 14 16 5 L17 12 Q0 21 -17 12Z',c); forma(g,'M8 13 L15 31 L5 33 L2 15Z',c);
      cerchio(g,0,23,2.8,INK,0); cerchio(g,0,33,2.8,INK,0);
      forma(g,'M-19 -19 h38 v6 h-38Z','#26202a'); forma(g,'M-12 -39 h24 v21 h-24Z','#26202a'); forma(g,'M-12 -25 h24 v6 h-24Z',c,1.4); break;
    case 'elfo':
      ovale(g,-12,43,11,5,'#7a1f24'); ovale(g,12,43,11,5,'#7a1f24');
      linea(g,'M-7 26 L-9 40 M7 26 L9 40',INK,10); linea(g,'M-7 26 L-9 40 M7 26 L9 40','#f6f1e6',6.5); linea(g,'M-8 31 h1 M-8.5 37 h1 M8 31 h1 M8.5 37 h1',rosso,6);
      forma(g,'M-13 2 L13 2 L23 30 L14 26 L7 33 L0 27 L-7 33 L-14 26 L-23 30Z','#2f8f3a');
      forma(g,'M-17 20 L17 20 L18 25 L-18 25Z','#2a1a14',1.4); cerchio(g,0,22,4,'#ffd75a',1.4);
      forma(g,'M-14 -12 L-31 -22 L-16 0Z',pelle); forma(g,'M14 -12 L31 -22 L16 0Z',pelle);
      cerchio(g,0,-8,16,pelle); occhi(g,-9,6); guance(g,-3,9); linea(g,'M-6 -1 Q0 5 6 -1',INK,2);
      forma(g,'M-15 3 L-7 12 L0 4 L7 12 L15 3 L0 0Z',rosso,2);
      forma(g,'M-17 -15 C-10 -40 8 -42 30 -34 C18 -32 18 -24 17 -15 Q0 -23 -17 -15Z','#2f8f3a'); cerchio(g,31,-34,4.5,'#ffd75a'); break;
    case 'angelo':
      forma(g,'M-9 0 C-34 -22 -50 -2 -34 8 C-46 14 -34 28 -9 17Z','#fbf7ee'); forma(g,'M9 0 C34 -22 50 -2 34 8 C46 14 34 28 9 17Z','#fbf7ee');
      forma(g,'M-10 0 L10 0 L25 40 Q0 48 -25 40Z',volume(g,chiaro(c)?'#f6f1e6':tinta(c,.35),0,18,34));
      linea(g,'M-23 36 Q0 44 23 36','#e9b824',3.5);
      cerchio(g,0,-13,18,'#d9962f'); cerchio(g,0,-10,13.5,pelle,1.8);
      linea(g,'M-8 -11 q3 3 6 0 M2 -11 q3 3 6 0',INK,1.8); guance(g,-5,8); linea(g,'M-3 -3 Q0 0 3 -3',INK,1.5);
      forma(g,'M-13 -14 C-6 -28 6 -28 13 -14 C4 -18 -4 -18 -13 -14Z','#e5a83a',1.6);
      ovale(g,0,-33,14,4.5,'rgba(0,0,0,0)',0); g.strokeStyle='#ffd75a'; g.lineWidth=3.5; g.stroke();
      cerchio(g,-4,12,4,pelle,1.6); cerchio(g,4,12,4,pelle,1.6); punteStella(g,5,8,3.5,0,24); g.fillStyle='#e9b824'; g.fill(); break;
    case 'pinguino':
      ovale(g,-10,42,10,5,'#ff9a1f'); ovale(g,10,42,10,5,'#ff9a1f');
      ovale(g,-24,16,7,18,'#26334a',2.4,.45); ovale(g,24,16,7,18,'#26334a',2.4,-.45);
      ovale(g,0,10,25,33,volume(g,'#2f3f5c',0,0,36)); ovale(g,0,17,17,24,'#f6f8fb',0);
      ovale(g,-7,-9,9,9,'#f6f8fb',0); ovale(g,7,-9,9,9,'#f6f8fb',0); occhi(g,-10,7); forma(g,'M-7 -4 L7 -4 L0 5Z','#ff9a1f',1.8); guance(g,-2,13);
      forma(g,'M-22 6 Q0 17 22 6 L23 14 Q0 25 -23 14Z',c); forma(g,'M9 16 L17 32 L7 34 L3 19Z',c);
      forma(g,'M-17 -17 C-14 -40 14 -40 17 -17Z',c); forma(g,'M-19 -21 h38 v7 h-38Z','#fbf7ee',2); cerchio(g,0,-36,5.5,'#fbf7ee'); break;
    case 'orsetto':
      cerchio(g,-17,-27,9,'#a8672f'); cerchio(g,17,-27,9,'#a8672f'); cerchio(g,-17,-27,4,'#eac796',0); cerchio(g,17,-27,4,'#eac796',0);
      ovale(g,-23,13,8,14,'#a8672f',2.4,.6); ovale(g,23,13,8,14,'#a8672f',2.4,-.6);
      ovale(g,0,20,20,22,volume(g,'#b4733a',0,16,24)); ovale(g,0,23,11,13,'#eac796',0);
      cerchio(g,-15,38,9,'#a8672f'); cerchio(g,15,38,9,'#a8672f'); cerchio(g,-15,38,4,'#eac796',0); cerchio(g,15,38,4,'#eac796',0);
      cerchio(g,0,-13,20,volume(g,'#b4733a',0,-17,24)); ovale(g,0,-6,10,8,'#eac796',1.6); occhi(g,-17,8); ovale(g,0,-9,4,3,INK,0); linea(g,'M0 -7 V-3 M-4 -2 Q0 1 4 -2',INK,1.6);
      forma(g,'M0 8 L-16 0 L-15 17Z',c,2); forma(g,'M0 8 L16 0 L15 17Z',c,2); cerchio(g,0,8,4.5,tinta(c,.15),1.8); break;
    case 'soldatino':
      forma(g,'M-14 30 h12 v15 h-12Z','#26202a'); forma(g,'M2 30 h12 v15 h-12Z','#26202a');
      forma(g,'M-15 20 h30 v12 h-30Z','#f6f1e6');
      forma(g,'M-24 -3 h9 v26 h-9Z',c); forma(g,'M15 -3 h9 v26 h-9Z',c); cerchio(g,-19.5,26,4.5,pelle,1.6); cerchio(g,19.5,26,4.5,pelle,1.6);
      forma(g,'M-16 -4 h32 v26 h-32Z',c); [2,9,16].forEach(y=>{ linea(g,`M-8 ${y} H8`,'#ffd75a',2); cerchio(g,-8,y,2,'#ffd75a',0); cerchio(g,8,y,2,'#ffd75a',0); });
      forma(g,'M-13 -20 h26 v18 h-26Z',pelle); occhi(g,-14,5.5);
      forma(g,'M-9 -9 Q0 -13 9 -9 Q0 -6 -9 -9Z','#4a2c18',1.2); forma(g,'M-10 -6 h20 v9 L0 8 L-10 3Z','#f6f1e6',1.8); linea(g,'M-6 -3 H6',INK,1.6);
      forma(g,'M-15 -40 h30 v20 h-30Z','#26202a'); forma(g,'M-15 -26 h30 v6 h-30Z','#e9b824',1.6); cerchio(g,0,-33,4,'#e9b824',1.4); break;
  }
}

/* ---------- Puntale (resa lucida, senza contorni da disegno) ---------- */
const VETRI={rosso:'#b3101f',oro:'#c99416',argento:'#a9b4c2',blu:'#1747b0'};
function pieno(g,p,fill){ g.fillStyle=fill; g.fill(p); }
function vetro(g,p,c,x,y,rx,ry){
  const gr=g.createLinearGradient(x-rx,0,x+rx,0);
  [[0,tinta(c,-.72)],[.14,tinta(c,-.25)],[.3,tinta(c,.5)],[.42,c],[.68,tinta(c,-.45)],[.86,tinta(c,-.1)],[.93,'#ffae55'],[1,tinta(c,-.65)]].forEach(([a,b])=>gr.addColorStop(a,b));
  pieno(g,p,gr);
  g.save(); g.clip(p);
  const v=g.createLinearGradient(0,y-ry,0,y+ry);
  v.addColorStop(0,'rgba(255,255,255,.28)'); v.addColorStop(.45,'rgba(255,255,255,0)'); v.addColorStop(.62,'rgba(0,0,0,.28)'); v.addColorStop(1,'rgba(255,190,110,.4)');
  g.fillStyle=v; g.fillRect(x-rx,y-ry,rx*2,ry*2);
  const sx=x-rx*.38, sy=y-ry*.4, lu=g.createRadialGradient(sx,sy,0,sx,sy,rx*.5);
  lu.addColorStop(0,'rgba(255,255,255,1)'); lu.addColorStop(.25,'rgba(255,255,255,.75)'); lu.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=lu; g.fillRect(x-rx,y-ry,rx*2,ry*2);
  g.restore();
  g.strokeStyle='rgba(40,10,5,.45)'; g.lineWidth=.35; g.stroke(p);
}
function metallo(g,x,y,w,h){
  const gr=g.createLinearGradient(x-w/2,0,x+w/2,0);
  [[0,'#5c3d08'],[.25,'#f7dd84'],[.38,'#fffbe0'],[.55,'#c9941d'],[.78,'#7d550c'],[.9,'#e8b84a'],[1,'#5c3d08']].forEach(([a,b])=>gr.addColorStop(a,b));
  g.fillStyle=gr; g.fillRect(x-w/2,y,w,h);
  g.fillStyle='rgba(60,35,0,.55)'; for(let i=y+1.2;i<y+h;i+=1.6) g.fillRect(x-w/2,i,w,.35);
}
function brillantini(g,y,rx,n){ const r=rnd(23+n); for(let i=0;i<n;i++){ const a=r()*Math.PI; cerchio(g,-Math.cos(a)*rx,y+Math.sin(a)*3.2+(r()-.5)*2.2,.25+r()*.55,r()>.4?'#ffe9a0':'#ffffff',0); } }
function disegnaPuntale(g,tipo){
  if(VETRI[tipo]){
    const c=VETRI[tipo];
    vetro(g,new Path2D('M-3.4 30 L3.4 30 L5.6 48 Q0 49.5 -5.6 48Z'),c,0,39,5.6,10);
    const guglia=new Path2D('M0 -50 C1 -40 2 -33 4.6 -26 C7 -21 4 -18 3 -17 L-3 -17 C-4 -18 -7 -21 -4.6 -26 C-2 -33 -1 -40 0 -50Z');
    vetro(g,guglia,c,0,-33,6,17);
    const piccola=new Path2D(); piccola.arc(0,-9,8.6,0,TAU); vetro(g,piccola,c,0,-9,8.6,8.6);
    const grande=new Path2D(); grande.ellipse(0,15,17,15.5,0,0,TAU); vetro(g,grande,c,0,15,17,15.5);
    const oro=tipo==='oro'?'#fffaf0':'#ffd966';
    linea(g,'M-16.6 14 Q0 23 16.6 14',oro,1); linea(g,'M-16 19 Q0 29 16 19',oro,.6); linea(g,'M-8.4 -9 Q0 -4.5 8.4 -9',oro,.7);
    brillantini(g,16.5,15.8,90);
    metallo(g,0,-18.6,7,3); metallo(g,0,-2,8,2.6); metallo(g,0,29,9,3.2);
    g.save(); g.globalAlpha=.8; linea(g,'M-10 6 Q-13.5 11 -12.5 17','#fff',1.6); linea(g,'M-5 -13 Q-6.5 -11 -6 -8','#fff',1); linea(g,'M-1 -38 L-2.2 -27','#fff',.8); g.restore();
    return;
  }
  const oro=tipo==='stella';
  metallo(g,0,3,5,27); metallo(g,0,30,4,4);
  for(let i=0;i<5;i++) linea(g,`M-5 ${33+i*3} Q0 ${36+i*3} 5 ${34.5+i*3}`,oro?'#c9941d':'#9fb4c8',1.5);
  const luci= oro?['#fff3b0','#f2c445','#fffbe6','#d99c1c','#ffe27a','#a86f0a','#f7d25e','#8a5806','#eab530','#b57d0e']
                 :['#ffffff','#bfe4fb','#f4fcff','#7fb9e6','#e2f5ff','#5d93c4','#d3eefd','#4a7dac','#c4e6fb','#78a8d4'];
  const R=38,r=15.5,cy=-10, punta=i=>{ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r:R; return [Math.cos(a)*q,cy+Math.sin(a)*q]; };
  for(let i=0;i<10;i++){
    const [x1,y1]=punta(i),[x2,y2]=punta(i+1), p=new Path2D(`M0 ${cy} L${x1} ${y1} L${x2} ${y2}Z`);
    const gr=g.createLinearGradient(0,cy,(x1+x2)/2,(y1+y2)/2);
    gr.addColorStop(0,tinta(luci[i],.45)); gr.addColorStop(.55,luci[i]); gr.addColorStop(1,tinta(luci[i],-.22));
    pieno(g,p,gr); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=.3; g.stroke(p);
  }
  punteStella(g,5,R,r,0,cy); g.strokeStyle=oro?'#7a5207':'#4a7dac'; g.lineWidth=.9; g.lineJoin='round'; g.stroke();
  const rr=rnd(41); for(let i=0;i<70;i++){ const a=rr()*TAU,q=rr()*r; cerchio(g,Math.cos(a)*q,cy+Math.sin(a)*q,.2+rr()*.5,'#fff',0); }
  [[-8,-20,6],[11,-6,4],[0,-44,5]].forEach(([x,y,L])=>{ linea(g,`M${x-L} ${y} H${x+L} M${x} ${y-L} V${y+L}`,'rgba(255,255,255,.9)',.6); cerchio(g,x,y,1.2,'#fff',0); });
}

/* ---------- Anteprime dei fili ---------- */
function anteprimaFilo(g,tipo,c){
  const pts=[]; for(let i=0;i<=40;i++){ const t=i/40; pts.push({x:-46+92*t,y:-12+28*Math.sin(t*Math.PI)}); }
  disegnaFilo(g,pts,tipo,c,.62,0,false);
}

/* ---------- Sprite con cache ---------- */
const cache={}, immagini={};
function immagine(src){ if(!immagini[src]){ const i=new Image(); i.src=src; immagini[src]=i; } return immagini[src]; }
function sprite(kind,type,color){
  if(kind==='png') return immagine(type);
  if(kind==='star' && type==='mio') return immagine(MIO_PUNTALE);
  const k=kind+type+color;
  if(!cache[k]){
    const lato=kind==='star'?600:kind==='fig'?300:220;
    const cv=document.createElement('canvas'); cv.width=cv.height=lato;
    const g=cv.getContext('2d'); g.translate(lato/2,lato/2); g.scale(lato*.0096,lato*.0096);
    if(kind==='ball') disegnaPallina(g,type,color);
    else if(kind==='obj') disegnaOggetto(g,type,color);
    else if(kind==='fig') disegnaFigura(g,type,color);
    else if(kind==='star') disegnaPuntale(g,type);
    else anteprimaFilo(g,type,color);
    cache[k]=cv;
  }
  return cache[k];
}
function srcSprite(kind,type,color){
  if(kind==='model') return miniatura(+type.slice(9));
  if(kind==='png') return type;
  if(kind==='star' && type==='mio') return MIO_PUNTALE;
  return sprite(kind,type,color).toDataURL();
}
