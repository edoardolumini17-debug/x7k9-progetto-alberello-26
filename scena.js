"use strict";
/* ============================================================
   SCENA
   ============================================================ */
const scene=document.getElementById('scene'), treeImg=document.getElementById('tree');
const back=document.getElementById('back'), front=document.getElementById('front');
const gb=back.getContext('2d'), gf=front.getContext('2d');
let T={x:0,y:0,w:100,h:150};
const live=new WeakMap(); // dati di animazione, non salvati

const zoom={z:1,x:0,y:0};      // ingrandimento della stanza
function nitidezza(W,H){ // da vicino disegno con più pixel, senza esagerare con la memoria
  const base=clamp(window.devicePixelRatio||1,1.5,2.5);
  return Math.max(1,Math.min(base*zoom.z, Math.sqrt(7e6/(W*H)), Math.max(base,4)));
}
let attesaNitida;
function applicaZoom(){
  const W=scene.clientWidth, H=scene.clientHeight;
  zoom.z=clamp(zoom.z,1,4); zoom.x=clamp(zoom.x,W*(1-zoom.z),0); zoom.y=clamp(zoom.y,H*(1-zoom.z),0);
  document.getElementById('mondo').style.transform=zoom.z>1?`translate(${zoom.x}px,${zoom.y}px) scale(${zoom.z})`:'';
  chiudiFumetto(); mostraVista();
  clearTimeout(attesaNitida); attesaNitida=setTimeout(()=>{ if(Math.abs(nitidezza(W,H)-stanza.dpr)>.2) layout(); },300);
}
function mostraVista(){ document.getElementById('vistaTotale').hidden=zoom.z<=1.001&&Math.abs(scorri)<2; }
function zoomaSu(cx,cy,z){ // tiene fermo il punto sotto il dito o il mouse
  const r=scene.getBoundingClientRect(), x=cx-r.left, y=cy-r.top, nuovo=clamp(z,1,4), f=nuovo/zoom.z;
  zoom.x=x-(x-zoom.x)*f; zoom.y=y-(y-zoom.y)*f; zoom.z=nuovo; applicaZoom();
}
let scorri=0;   // quanto hai fatto scorrere la stanza (pixel della foto)
function layout(){
  if(!scene.clientWidth||!scene.clientHeight) return;
  const W=scene.clientWidth,H=scene.clientHeight, dpr=nitidezza(W,H), AR=1696/2528;
  [fuoco,back,front].forEach(c=>{ c.width=W*dpr; c.height=H*dpr; c.getContext('2d').setTransform(dpr,0,0,dpr,0,0); });
  const k=Math.max(W/FOTO.w,H/FOTO.h);
  // albero e binario sono fissati ai pixel della stanza, così restano appoggiati al pavimento su ogni schermo
  const stringi=Math.min(1,W/k/(PAVIMENTO.largo+30)); // schermo molto stretto: avvicino i lati del tracciato
  const largo=Math.max(0,FOTO.w*k-W), oxBase=clamp(PAVIMENTO.centro*k-W/2,0,largo), ox=clamp(oxBase+scorri*k,0,largo), oy=FOTO.h*k-H;
  scorri=(ox-oxBase)/k;
  queueMicrotask(mostraVista); // il pavimento non viene mai tagliato
  stanza={k,x:-ox,y:-oy,dpr};
  document.getElementById('room').style.objectPosition=`${-ox}px ${-oy}px`;
  const schermo=(X,Y)=>[(PAVIMENTO.centro+(X-PAVIMENTO.centro)*stringi)*k-ox, Y*k-oy];
  teleModelli.clear();
  const h=PAVIMENTO.alto*k*Math.min(1,W/k/1000), w=h*AR, [tx,ty]=schermo(...PAVIMENTO.albero);
  T={x:tx-w/2,y:ty-h*.975,w,h};
  creaBinario(schermo,k,ty);
  chiudiFumetto();
  Object.assign(treeImg.style,{left:T.x+'px',top:T.y+'px',width:w+'px',height:h+'px'});
  stato.items.forEach(i=>live.delete(i));
}

/* ============================================================
   FUOCO (coordinate in pixel di ambient.jpg, 2576x1438)
   ============================================================ */
const FOTO={w:2576,h:1438,destra:2205};
const fuoco=document.getElementById('fuoco'), gx=fuoco.getContext('2d'), room=document.getElementById('room');
let stanza={k:1,x:0,y:0,dpr:1};
const BOCCA=new Path2D('M1987 830 L2202 840 L2202 1100 L2160 1110 L1987 1060Z'); // apertura del camino
const CEPPI=new Path2D('M2038 1062 L2072 1043 L2130 1020 L2146 1012 L2158 1036 L2201 1088 L2201 1108 L2166 1112 L2127 1066 L2064 1095 L2040 1082Z');
function lingua(x,base,larg,alt,piega,colore){
  const g=gx.createLinearGradient(0,base,0,base-alt);
  g.addColorStop(0,colore+'ee'); g.addColorStop(.55,colore+'bb'); g.addColorStop(1,colore+'00');
  gx.fillStyle=g; gx.beginPath(); gx.moveTo(x-larg,base);
  gx.bezierCurveTo(x-larg*1.1,base-alt*.35, x+piega*.3-larg*.2,base-alt*.55, x+piega,base-alt);
  gx.bezierCurveTo(x+piega*.2+larg*.5,base-alt*.55, x+larg*1.2,base-alt*.3, x+larg,base);
  gx.quadraticCurveTo(x,base+larg*.6,x-larg,base); gx.fill();
}
function disegnaFuoco(t){
  const {k,x,y,dpr}=stanza;
  gx.setTransform(1,0,0,1,0,0); gx.clearRect(0,0,fuoco.width,fuoco.height);
  if(!(room.complete&&room.naturalWidth)) return;
  gx.setTransform(dpr*k,0,0,dpr*k,dpr*x,dpr*y);
  const q=room.naturalWidth/FOTO.w, guizzo=.5+.25*Math.sin(t*7.3)+.15*Math.sin(t*13.1)+.1*Math.sin(t*23.7);
  gx.save(); gx.clip(BOCCA);
  // le fiamme disegnate ondeggiano: ridisegno la foto a strisce spostate
  for(let sy=845;sy<1035;sy+=4){
    const su=(1035-sy)/190, dx=(Math.sin(sy*.07+t*8)*6+Math.sin(sy*.031+t*5.3)*4)*su;
    gx.drawImage(room,2055*q,sy*q,135*q,5*q,2055+dx,sy,135,5);
  }
  gx.globalCompositeOperation='lighter';
  const bagliore=gx.createRadialGradient(2125,1010,5,2125,1010,150);
  bagliore.addColorStop(0,`rgba(255,140,30,${.12+.2*guizzo})`); bagliore.addColorStop(1,'rgba(255,90,0,0)');
  gx.fillStyle=bagliore; gx.fillRect(1975,820,240,300);
  gx.globalCompositeOperation='source-over';
  [['#ff7a14',[[2085,22,105],[2128,30,165],[2166,20,115]]],
   ['#ffbf2e',[[2096,15,72],[2130,20,118],[2158,13,78]]],
   ['#fff3a6',[[2108,9,42],[2133,12,70],[2150,8,40]]]].forEach(([col,l],strato)=>l.forEach(([bx,w,h],i)=>{
    const f=t*(5+strato*1.7)+i*2.4+strato;
    lingua(bx+Math.sin(f*.7)*3, 1048, w*(1+.12*Math.sin(f*1.3)), h*(.8+.2*Math.sin(f)+.12*Math.sin(f*2.3)), Math.sin(f*.9)*w*.8, col);
  }));
  for(let i=0;i<14;i++){ // scintille
    const vita=(t*(.35+(i%5)*.07)+i*.173)%1;
    gx.globalAlpha=1-vita;
    gx.fillStyle=i%3?'#ffb52e':'#fff0a0';
    gx.beginPath(); gx.arc(2125+Math.sin(i*7.1)*45+Math.sin(t*3+i)*10*vita, 1030-vita*190, 3.2*(1-vita*.6),0,TAU); gx.fill();
  }
  gx.globalAlpha=1; gx.restore();
  gx.save(); gx.clip(CEPPI); gx.drawImage(room,0,0,room.naturalWidth,room.naturalHeight,0,0,FOTO.w,FOTO.h); gx.restore(); // ceppi davanti
  gx.globalCompositeOperation='lighter'; // riflesso che tremola nella stanza
  const luce=gx.createRadialGradient(2100,1030,20,2100,1030,620);
  luce.addColorStop(0,`rgba(255,130,30,${.04+.1*guizzo})`); luce.addColorStop(1,'rgba(255,100,0,0)');
  gx.fillStyle=luce; gx.fillRect(1480,410,1100,1030);
  gx.globalCompositeOperation='source-over';
}
const px=u=>T.x+u*T.w, py=v=>T.y+v*T.h;
const scala=()=>T.h/560;

function percorso(it){ // punti 3D del filo avvolto sul cono dell'albero
  const spirale=it.mode==='spirale', giri=spirale?5:1, N=72*giri, pts=[];
  for(let i=0;i<=N;i++){
    const f=i/N;
    // nella spirale, trascinando su o giù i giri scorrono lungo l'albero
    const th=spirale ? (f-(it.y-.5)/.78)*TAU*giri*it.dir : (f-.5)*TAU;
    // la spirale copre sempre dalla cima alla base
    const v=spirale ? .11+.78*f : clamp(it.y+(it.mode==='giro'?it.dir*.05*th/Math.PI:0),.07,.91);
    const R=raggio(v)*T.w, prof=Math.cos(th);
    const gonfio=R*(spirale?.05:.075)*Math.abs(Math.sin(th*2)); // pancia tra un ramo e l'altro
    pts.push({
      x:px(.5)+Math.sin(th)*R*1.01,
      y:py(v)+(prof-1)*R*(spirale?.1:.17)+gonfio,
      davanti:prof>-.12
    });
  }
  return pts;
}
function anima(it,nuovo){
  let a=live.get(it);
  if(!a){
    a={angle:0,vel:0,reveal:nuovo?0:1};
    if(it.kind==='gar'){ a.base=percorso(it); a.dy=a.base.map(()=>nuovo?-26*scala():0); a.vy=a.base.map(()=>0); }
    if(nuovo){ a.angle=(Math.random()<.5?-1:1)*.5; a.pop=0; }
    live.set(it,a);
  }
  return a;
}
function fisica(it,a,dt){
  if(it.kind==='gar'){
    a.reveal=Math.min(1,a.reveal+dt*(it.mode==='spirale'?.4:.85));
    const lim=a.reveal*a.base.length;
    for(let i=0;i<a.base.length && i<lim;i++){
      const prima=a.dy[Math.max(0,i-1)], dopo=a.dy[Math.min(a.base.length-1,i+1)];
      const acc=-90*a.dy[i] + 260*(prima+dopo-2*a.dy[i]) - 6*a.vy[i];
      a.vy[i]+=acc*dt; a.dy[i]+=a.vy[i]*dt;
    }
  } else {
    a.vel+=(-38*a.angle-2.2*a.vel)*dt; a.angle+=a.vel*dt;
    if(a.pop!==undefined && a.pop<1) a.pop=Math.min(1,a.pop+dt*4);
  }
}
const Y_PUNTALE=-.02;
function dimensione(it){
  if(it.kind==='star') return T.h*.22;
  const png=it.kind==='png'?(MIEI_PNG.find(p=>p.file===it.type)?.scala||1):1;
  return T.h*.078*(it.size||1)*(it.kind==='fig'?1.4:1)*png;
}

let ultimoFuoco=0, ultimo=performance.now(), trascinato=null, anteprimaPos=null;
function frame(now){
  const dt=Math.min(.033,(now-ultimo)/1000); programmaModelli(now,(now-ultimo)/1000); animaAnteprime(now); ultimo=now; const t=now/1000, s=scala();
  gb.clearRect(0,0,back.width,back.height); gf.clearRect(0,0,front.width,front.height);
  if(now-ultimoFuoco>30){ ultimoFuoco=now; disegnaFuoco(t); }   // la fiamma basta a 30 fotogrammi
  const ordine={gar:0,ball:1,obj:1,fig:1,png:1,star:2};
  modelliInStanza().filter(i=>!davantiAlbero(i)).sort((a,b)=>a.y-b.y).forEach(i=>disegnaModello(gb,i)); // l'albero li copre
  const lista=stato.items.filter(i=>i!==trascinato&&i.kind!=='wagon'&&i.kind!=='model').sort((a,b)=>ordine[a.kind]-ordine[b.kind]);
  for(const it of lista){
    const a=anima(it,false);
    for(let k=0;k<4;k++) fisica(it,a,dt/4);
    if(it.kind==='gar'){
      const n=Math.ceil(a.reveal*a.base.length);
      let tratto=[], davanti=null;
      const chiudi=()=>{ if(tratto.length>1){ const g=davanti?gf:gb; disegnaFilo(g,tratto,it.type,it.color,s,t,true); } };
      for(let i=0;i<n;i++){
        const b=a.base[i], p={x:b.x,y:b.y+a.dy[i]};
        if(b.davanti!==davanti){ if(tratto.length) tratto.push(p); chiudi(); tratto=[]; davanti=b.davanti; }
        tratto.push(p);
      }
      chiudi();
    } else disegnaAppeso(gf,it,a,t);
  }
  if(anteprimaPos && anteprimaPos.kind==='gar'){ // ombra di dove si avvolgerà
    gf.save(); gf.globalAlpha=.85; gf.setLineDash([7,6]);
    const p=percorso(anteprimaPos); let seg=[];
    p.forEach(q=>{ if(q.davanti) seg.push(q); else { if(seg.length>1) traccia(gf,seg,'#fde68a',2.5); seg=[]; } });
    if(seg.length>1) traccia(gf,seg,'#fde68a',2.5);
    gf.restore();
  }
  disegnaTreno(dt,t);
  if((scelta.selected&&scelta.selected.kind==='model')||(trascinato&&trascinato.kind==='model')||(anteprimaPos&&anteprimaPos.kind==='model')) mostraZone(gf);
  if(anteprimaPos&&anteprimaPos.kind==='model') ombraModello(gf,anteprimaPos.X,anteprimaPos.Y,anteprimaPos.m);
  requestAnimationFrame(frame);
}
function disegnaAppeso(g,it,a,t){
  const d=dimensione(it), x=px(it.x), y=py(it.y);
  const img=sprite(it.kind,it.type,it.color);
  if(img instanceof HTMLImageElement && !(img.complete&&img.naturalWidth)) return;
  g.save();
  if(it.kind==='star'){
    g.translate(x,y);
    const stella=it.type==='stella'||it.type==='cristallo', cy=stella?-d*.1:d*.1;
    const alone=g.createRadialGradient(0,cy,0,0,cy,d*.75);
    alone.addColorStop(0,`rgba(255,226,140,${(stella?.55:.28)+.08*Math.sin(t*2)})`); alone.addColorStop(1,'rgba(255,210,90,0)');
    g.fillStyle=alone; g.fillRect(-d,cy-d,d*2,d*2);
    g.translate(0,d*.48); g.rotate(a.angle*.12); g.translate(0,-d*.48);
  } else {
    g.translate(x,y-d/2); g.rotate(a.angle + .025*Math.sin(t*1.3+it.x*20)); g.translate(0,d/2);
    g.shadowColor='rgba(0,0,0,.45)'; g.shadowBlur=7; g.shadowOffsetY=4;
  }
  const k=a.pop===undefined?1:.6+.4*a.pop;
  let w=d*k,h=d*k;
  if(img instanceof HTMLImageElement){ const r=img.naturalWidth/img.naturalHeight; if(r>1) h=w/r; else w=h*r; }
  g.drawImage(img,-w/2,-h/2,w,h);
  if(it.kind==='star'){ // riflessi che scintillano
    [[-.13,.08],[.07,-.2],[-.02,-.38]].forEach(([sx,sy],n)=>{
      const f=Math.max(0,Math.sin(t*1.7+n*2.1))**6; if(f<.05) return;
      const L=d*.09*f; linea(g,`M${sx*d-L} ${sy*d} H${sx*d+L} M${sx*d} ${sy*d-L} V${sy*d+L}`,'#fff',1.4);
    });
  }
  g.restore();
}
