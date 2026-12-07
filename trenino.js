"use strict";
/* ============================================================
   TRENINO: binario preso dalla foto di riferimento
   [x, y a terra, altezza] in pixel della foto; l'albero è in x=135, y=222
   ============================================================ */
const GIRO=[
  // giro esterno
  [18,214],[34,237],[80,250],[140,256],[205,265],[255,280],[300,298],[352,305],[420,298],[462,285],[470,266],[450,246],[405,229],[350,212],[285,198],[215,190],[150,183],[85,185],[40,196],
  // giro interno, con il ponte
  [38,218],[68,233],[120,243],[180,246],[222,247],[255,254,10],[290,265,21],[325,277,23],[360,288,17],[390,292,5],[418,283],[418,262],[392,243],[340,224],[275,208],[200,200],[130,194],[75,196],[34,200]
];
// Pavimento libero di ambient.jpg (pixel 2576x1438): tra divano, poltrona, muro e camino
const PAVIMENTO={
  albero:[1235,1270], alto:850,      // punto d'appoggio del tronco e altezza dell'albero
  centro:1480, largo:1200,
  dietro:{y:1198,sx:1010,dx:1750},   // bordo del tracciato verso il muro
  avanti:{y:1408,sx:900,dx:2060}     // bordo del tracciato verso chi guarda
};
const FS=.5; // schiacciamento del pavimento visto di sbieco
let binario={p:[],lungo:1,base:0}, corsa=0, fumo=[], ingombro=[];
function creaBinario(schermo,k,base){
  const n=GIRO.length, p=[], {dietro:a,avanti:b}=PAVIMENTO;
  // la foto di riferimento (x 18..470, y 183..305) stesa in prospettiva sul pavimento
  const P=GIRO.map(([x,y,z=0])=>{
    const v=(y-183)/122, u=(x-18)/452, sx=a.sx+(b.sx-a.sx)*v, dx=a.dx+(b.dx-a.dx)*v;
    const [X,Y]=schermo(sx+(dx-sx)*u, a.y+(b.y-a.y)*v);
    return [X, Y/FS, z*2.4*k];
  });
  for(let i=0;i<n;i++){
    const [a,b,c,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]);
    for(let j=0;j<12;j++){
      const t=j/12;
      const v=[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));
      p.push({x:v[0],d:v[1],z:Math.max(0,v[2])});
    }
  }
  let s=0; p.forEach((q,i)=>{ q.s=s; const r=p[(i+1)%p.length]; s+=Math.hypot(r.x-q.x,r.d-q.d); });
  binario={p,lungo:s,base};
  strati=null; fumo=[];
}
function punto(s){
  const {p,lungo}=binario; s=((s%lungo)+lungo)%lungo;
  let a=0,b=p.length-1;
  while(a<b){ const m=(a+b+1)>>1; if(p[m].s<=s) a=m; else b=m-1; }
  const q=p[a], r=p[(a+1)%p.length], L=(a+1<p.length?r.s:lungo)-q.s, t=L?(s-q.s)/L:0;
  return {x:q.x+(r.x-q.x)*t, d:q.d+(r.d-q.d)*t, z:q.z+(r.z-q.z)*t};
}
const davanti=d=>d*FS>binario.base-T.h*.025; // davanti o dietro il tronco
const misura=()=>T.h*.12;           // lunghezza di un vagone
const SCARTAMENTO=.16;              // mezza distanza tra le rotaie = posizione delle ruote
const alto=q=>q.z>1.5;              // tratto sul ponte

function lato(i,k){ // punto spostato di lato rispetto al binario
  const {p}=binario, n=p.length, a=p[(i-1+n)%n], b=p[(i+1)%n], q=p[i%n], L=Math.hypot(b.x-a.x,b.d-a.d)||1;
  return {x:q.x-(b.d-a.d)/L*k, y:(q.d+(b.x-a.x)/L*k)*FS-q.z};
}
function pezzoBinario(g,indici){ // massicciata, traversine e rotaie dei tratti indicati
  const {p}=binario, n=p.length, L=misura();
  const linee=(k,col,w)=>{ g.beginPath();
    indici.forEach(i=>{ const a=lato(i,k), b=lato((i+1)%n,k); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); });
    g.strokeStyle=col; g.lineWidth=w; g.lineCap='butt'; g.stroke(); };
  linee(0,'#cfc6ba',L*.46); linee(0,'#e9e3da',L*.34); linee(L*.23,INK,1); linee(-L*.23,INK,1);
  indici.forEach(i=>{ if(i%2) return; const a=lato(i,L*.215), b=lato(i,-L*.215);
    g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.strokeStyle='#8b6a4c'; g.lineWidth=Math.max(1,L*.04); g.stroke(); });
  [1,-1].forEach(v=>{ linee(v*L*SCARTAMENTO,'#4d4a52',Math.max(1.2,L*.05)); linee(v*L*SCARTAMENTO,'#d5d9e2',Math.max(.5,L*.018)); });
}
function piloni(g,i){ // un'arcata del ponte
  const {p}=binario, n=p.length, a=p[i], b=p[(i+12)%n], L=misura();
  if(a.z<2&&b.z<2) return;
  const ax=a.x, ay=a.d*FS+L*.12, bx=b.x, by=b.d*FS+L*.12, m=.14;
  g.beginPath(); g.moveTo(ax,ay-a.z); g.lineTo(bx,by-b.z); g.lineTo(bx,by);
  g.lineTo(bx+(ax-bx)*m,by+(ay-by)*m);
  g.quadraticCurveTo((ax+bx)/2,(ay+by)/2-(a.z+b.z)*.8, ax+(bx-ax)*m,ay+(by-ay)*m);
  g.lineTo(ax,ay); g.closePath();
  g.fillStyle='#b3aaa0'; g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.lineJoin='round'; g.stroke();
}
/* Tutto il trenino sta in un solo strato, nell'ordine giusto. Ciò che passa dietro
   l'albero viene ritagliato con la sua sagoma. */
const tela=()=>{ const c=document.createElement('canvas'); c.width=front.width; c.height=front.height;
  c.getContext('2d').setTransform(stanza.dpr,0,0,stanza.dpr,0,0); return c; };
const ritaglia=c=>{ const g=c.getContext('2d'); g.save(); g.globalCompositeOperation='destination-out';
  g.drawImage(treeImg,T.x,T.y,T.w,T.h); g.restore(); };
const incolla=c=>{ const [x,y,w,h]=strati.area; gf.save(); gf.setTransform(1,0,0,1,0,0); gf.drawImage(c,x,y,w,h,x,y,w,h); gf.restore(); };
let strati=null;
function preparaStrati(){
  if(strati) return true;
  if(!(treeImg.complete&&treeImg.naturalWidth)||!front.width) return false;
  const {p}=binario, dietro=tela(), avanti=tela();
  const terra=p.map((_,i)=>i).filter(i=>!alto(p[i]));
  pezzoBinario(dietro.getContext('2d'),terra.filter(i=>!davanti(p[i].d))); ritaglia(dietro);
  pezzoBinario(avanti.getContext('2d'),terra.filter(i=>davanti(p[i].d)));
  dietro.getContext('2d').save(); dietro.getContext('2d').setTransform(1,0,0,1,0,0); dietro.getContext('2d').drawImage(avanti,0,0); dietro.getContext('2d').restore();
  const m=misura()*1.5, k=stanza.dpr, xs=p.map(q=>q.x), ys=p.map(q=>q.d*FS-q.z);
  const x0=Math.max(0,Math.floor((Math.min(...xs)-m)*k)), y0=Math.max(0,Math.floor((Math.min(...ys)-m)*k));
  const x1=Math.min(front.width,Math.ceil((Math.max(...xs)+m)*k)), y1=Math.min(front.height,Math.ceil((Math.max(...ys)+m)*k));
  strati={binario:dietro,mobile:tela(),area:[x0,y0,x1-x0,y1-y0]};
  return true;
}

/* ---------- Vagoni: uno per giorno ---------- */
const VAGONI=[
  ['passeggeri','Carrozza rossa','#c81e2b'],['tronchi','Carro legna','#2f8f3a'],['cisterna','Cioccolata calda','#8a5328'],['alberelli','Carro abeti','#1d4ed8'],
  ['palline','Carro palline','#e9b824'],['pupazzo','Pupazzo di neve','#38bdf8'],['bastoncini','Bastoncini','#2f8f3a'],['passeggeri','Carrozza verde','#2f8f3a'],
  ['carbone','Carro carbone','#4b5563'],['orsetto','Orsetto','#e8588a'],['cisterna','Latte e miele','#e9b824'],['pinguino','Pinguino','#1d4ed8'],
  ['passeggeri','Carrozza blu','#1d4ed8'],['tronchi','Carro baita','#c81e2b'],['elfo','Elfo','#c81e2b'],['palline','Carro luccichii','#7c3aed'],
  ['angelo','Angelo','#e8588a'],['alberelli','Carro bosco','#8f1230'],['renna','Renna','#2f8f3a'],['bastoncini','Dolcetti','#7c3aed'],
  ['soldatino','Schiaccianoci','#1d4ed8'],['passeggeri','Carrozza reale','#7c3aed'],['slitta','Carro slitta','#0f766e'],['passeggeri','Vigilia','#e9b824'],['babbo','Babbo Natale','#c81e2b']
];
// misure in "unità vagone": a=avanti/indietro, b=lato, h=altezza
function disegnaVagone(g,c,proietta,vx,vd,giro){
  const L=Math.hypot(...[0,1].map(i=>proietta(0,0,1)[i]-proietta(0,0,0)[i])), tratto=clamp(L*.022,.6,1.6);
  const traccia2=pts=>{ g.beginPath(); pts.forEach((q,i)=>{ const [x,y]=proietta(...q); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); };
  const poli=(pts,fill,w=tratto)=>{ traccia2(pts); g.fillStyle=fill; g.fill(); g.strokeStyle=w?INK:fill; g.lineWidth=w||.6; g.lineJoin='round'; g.stroke(); };
  const seg=(a,b,col,w)=>{ g.beginPath(); g.moveTo(...proietta(...a)); g.lineTo(...proietta(...b)); g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.stroke(); };
  const lati=vx>=0?1:-1, capo=vd>=0?1:-1; // fianco e testata rivolti verso chi guarda
  const sfuma=(col,b,h0,h1)=>{ const [x0,y0]=proietta(0,b,h1), [,y1]=proietta(0,b,h0), q=g.createLinearGradient(x0,y0,x0,y1);
    q.addColorStop(0,tinta(col,.18)); q.addColorStop(1,tinta(col,-.22)); return q; };
  const scatola=(a0,a1,mb,h0,h1,col,fin)=>{
    const testa=capo>0?a1:a0, b=mb*lati;
    poli([[testa,-mb,h0],[testa,mb,h0],[testa,mb,h1],[testa,-mb,h1]],tinta(col,-.35));
    poli([[a0,b,h0],[a1,b,h0],[a1,b,h1],[a0,b,h1]],sfuma(col,b,h0,h1));
    if(fin) for(let i=0;i<fin;i++){ const w=(a1-a0)/fin, s=a0+w*(i+.18), e=s+w*.64, lo=h0+(h1-h0)*.34, hi=h1-(h1-h0)*.16;
      poli([[s,b,lo],[e,b,lo],[e,b,hi],[s,b,hi]],'#ffe27a');
      seg([(s+e)/2,b,lo],[(s+e)/2,b,hi],'#8a5a1c',tratto*.7); seg([s,b,(lo+hi)/2],[e,b,(lo+hi)/2],'#8a5a1c',tratto*.7); }
    poli([[a0,-mb,h1],[a1,-mb,h1],[a1,mb,h1],[a0,mb,h1]],tinta(col,.25));
  };
  const filetto=(a0,a1,mb,h,col='#ffd75a')=>seg([a0,mb*lati,h],[a1,mb*lati,h],col,tratto*1.3);
  // cilindro coricato lungo il vagone
  const cilindro=(a0,a1,r,hc,col,bocca,bande=[])=>{
    const N=18, ang=i=>i/N*TAU, pt=(a,i)=>[a,Math.cos(ang(i))*r,hc+Math.sin(ang(i))*r];
    const profondo=i=>Math.cos(ang(i+.5))*vx*.8+Math.sin(ang(i+.5)); // più alto = più vicino a chi guarda
    [...Array(N).keys()].sort((i,j)=>profondo(i)-profondo(j)).forEach(i=>{
      const luce=Math.sin(ang(i+.5))*.35+Math.cos(ang(i+.5))*lati*.1-.08;
      poli([pt(a0,i),pt(a1,i),pt(a1,i+1),pt(a0,i+1)],tinta(col,clamp(luce,-.45,.4)),0); });
    bande.forEach(a=>{ for(let i=0;i<N;i++) if(profondo(i)>0) seg(pt(a,i),pt(a,i+1),'#ffd75a',tratto*1.5); });
    const a=capo>0?a1:a0;
    poli([...Array(N).keys()].map(i=>pt(a,i)),bocca||tinta(col,-.25));
    for(const i of [0,N/2]) seg(pt(a0,i),pt(a1,i),INK,tratto);
  };
  const tondo=(a,b,h,r,col)=>{ const [x,y]=proietta(a,b,h), [,y2]=proietta(a,b,h+r); cerchio(g,x,y,Math.abs(y-y2),col,tratto); };
  const ruota=(a,v,r)=>{ const b=v*SCARTAMENTO, cerchia=(q,col,w)=>poli([...Array(20).keys()].map(i=>[a+Math.cos(i/20*TAU)*q,b,r+Math.sin(i/20*TAU)*q]),col,w);
    cerchia(r,'#231712',tratto); cerchia(r*.7,'#c9cdd6',tratto*.6); cerchia(r*.55,'#3a2a22',0);
    const f=-giro*.1/r;
    for(let i=0;i<3;i++){ const an=f+i*Math.PI/3; seg([a+Math.cos(an)*r*.62,b,r+Math.sin(an)*r*.62],[a-Math.cos(an)*r*.62,b,r-Math.sin(an)*r*.62],'#e7b93c',tratto*.8); }
    cerchia(r*.2,'#ffd75a',tratto*.6); };
  const assi=c.tipo==='loco'?[[-.3,.14],[.08,.1],[.32,.1]]:[[-.3,.1],[.3,.1]];
  const ruote=v=>[...assi].sort((p,q)=>(p[0]-q[0])*capo).forEach(([a,r])=>ruota(a,v,r));
  const figura=(nome,a,quanto)=>{ const [x,y]=proietta(a,0,.3), [,y2]=proietta(a,0,.3+quanto), d=y-y2;
    g.drawImage(sprite('fig',nome,'#c81e2b'),x-d/2,y-d*.95,d,d); };
  const ordinati=as=>capo>0?as:[...as].reverse();
  const col=c.col;

  ruote(-lati);                                   // ruote del lato lontano
  const gancio2=()=>{ if(c.tipo!=='loco') seg([.46,0,.14],[.68,0,.14],INK,tratto*3); };
  if(capo<0) gancio2();
  scatola(-.5,.5,.2,.1,.19,'#4a3328');

  if(c.tipo==='loco'){
    const cabina=()=>{ scatola(-.5,-.14,.24,.19,.7,col,1); filetto(-.5,-.14,.24,.27); scatola(-.55,-.09,.28,.7,.77,'#2c2630'); };
    const caldaia=()=>{
      scatola(-.14,.46,.15,.19,.26,'#2c2630');
      cilindro(-.14,.42,.17,.4,col,'#2c2630',[-.02,.22]);
      cilindro(.42,.47,.13,.4,'#2c2630');
      const pezzi=[
        ()=>{ cerchio(g,...proietta(.04,0,.6),L*.065,'#e7b93c',tratto); },
        ()=>{ scatola(.25,.35,.05,.54,.72,'#2c2630'); scatola(.21,.39,.09,.72,.79,'#e7b93c'); }];
      ordinati(pezzi).forEach(f=>f());
      if(capo>0){ tondo(.48,0,.42,.055,'#fff2a8'); }
      poli([[.47,-.18,.19],[.62,0,.05],[.47,.18,.19]],'#e7b93c');
    };
    ordinati([cabina,caldaia]).forEach(f=>f());
  }
  else if(c.tipo==='passeggeri'){ scatola(-.46,.46,.22,.19,.58,col,3); filetto(-.46,.46,.22,.25); scatola(-.5,.5,.25,.58,.65,'#f6f1e6'); scatola(-.36,.36,.14,.65,.7,'#d9d2c4'); }
  else if(c.tipo==='cisterna'){
    scatola(-.42,.42,.19,.19,.27,tinta(col,-.25));
    cilindro(-.4,.4,.2,.45,col,null,[-.22,.22]);
    scatola(-.07,.07,.07,.63,.72,'#e7b93c');
  } else {
    scatola(-.46,.46,.22,.19,.32,col); filetto(-.46,.46,.22,.255);
    if(c.tipo==='tronchi') [[-.1,.4],[.1,.4],[0,.56]].forEach(([b,h])=>{
      const spostato=(a,bb,hh)=>proietta(a,bb+b,hh);
      disegnaTronco(g,spostato,h,vx,capo,tratto); });
    else if(c.tipo==='carbone') ordinati([-.3,-.15,0,.15,.3]).forEach((a,i)=>{ tondo(a,0,.36+(i%2)*.06,.1,'#2b2830'); tondo(a-.03,0,.4+(i%2)*.06,.022,'#77737f'); });
    else if(c.tipo==='palline') ordinati([-.28,0,.28]).forEach((a,i)=>{ tondo(a,0,.45,.13,['#c81e2b','#38bdf8','#e9b824'][i]); tondo(a-.035,0,.5,.03,'#ffffff'); });
    else if(c.tipo==='alberelli') ordinati([-.25,.22]).forEach(a=>{ scatola(a-.03,a+.03,.03,.32,.4,'#7a4a2a');
      [[.38,.17],[.51,.13],[.63,.09]].forEach(([h,r])=>{ const [x,y]=proietta(a,0,h), [x2,y2]=proietta(a,0,h+r*1.5), q=(y-y2)/1.5;
        g.beginPath(); g.moveTo(x-q,y); g.lineTo(x2,y2); g.lineTo(x+q,y); g.closePath(); g.fillStyle='#2f8f3a'; g.fill(); g.strokeStyle=INK; g.lineWidth=tratto; g.stroke(); }); });
    else if(c.tipo==='bastoncini') ordinati([-.26,0,.26]).forEach(a=>{ const [x,y]=proietta(a,0,.32), [,y2]=proietta(a,0,.78), d=y-y2;
      g.drawImage(sprite('obj','bastoncino','#c81e2b'),x-d/2,y-d*.9,d,d); });
    else figura(c.tipo,0,.72);
  }
  if(capo>0) gancio2();
  ruote(lati);                                    // ruote del lato vicino
  if(c.tipo==='loco'){ // biella che muove le ruote
    const f=-giro*.1/.12, dx=Math.cos(f)*.045, dh=Math.sin(f)*.045, b=SCARTAMENTO*lati*1.15;
    seg([-.3+dx,b,.12+dh],[.32+dx,b,.1+dh],INK,tratto*2.6); seg([-.3+dx,b,.12+dh],[.32+dx,b,.1+dh],'#d5d9e2',tratto*1.2);
  }
}
function disegnaTronco(g,proietta,hc,vx,capo,tratto){
  const N=10, r=.09, pt=(a,i)=>[a,Math.cos(i/N*TAU)*r,hc+Math.sin(i/N*TAU)*r];
  const poli=(pts,fill,w)=>{ g.beginPath(); pts.forEach((q,i)=>{ const [x,y]=proietta(...q); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath();
    g.fillStyle=fill; g.fill(); g.strokeStyle=w?INK:fill; g.lineWidth=w||.6; g.stroke(); };
  const prof=i=>Math.cos((i+.5)/N*TAU)*vx*.8+Math.sin((i+.5)/N*TAU);
  [...Array(N).keys()].sort((i,j)=>prof(i)-prof(j)).forEach(i=>poli([pt(-.4,i),pt(.4,i),pt(.4,i+1),pt(-.4,i+1)],tinta('#8a5a30',Math.sin((i+.5)/N*TAU)*.25),prof(i)>0?tratto*.5:0));
  poli([...Array(N).keys()].map(i=>pt(.4*capo,i)),'#eac796',tratto);
}
const vagoniAgganciati=()=>stato.items.filter(i=>i.kind==='wagon').sort((a,b)=>a.n-b.n);
let percorsa=0;
function disegnaTreno(dt,t){
  if(!preparaStrati()) return;
  const {p,lungo}=binario, n=p.length, L=misura(), passo=L*1.2;
  const sopra=punto(corsa).z>1.5;
  const avanzo=Math.max(0,dt)*T.h*(sopra?.16:.2); // rallenta un poco sul ponte
  corsa=(corsa+avanzo)%lungo; percorsa+=avanzo;
  const convoglio=[{tipo:'loco',col:'#b3122b'},...vagoniAgganciati().map(i=>({tipo:VAGONI[i.n-1][0],col:VAGONI[i.n-1][2]}))];
  const oggetti=[];
  ingombro=[];
  convoglio.forEach((c,i)=>{
    const s=corsa-i*passo, a=punto(s+L*.3), b=punto(s-L*.3), lun=Math.hypot(a.x-b.x,a.d-b.d)||1;
    const m={x:(a.x+b.x)/2, d:(a.d+b.d)/2, z:(a.z+b.z)/2}; // il vagone poggia sui due assi: resta sulle rotaie
    const vx=(a.x-b.x)/lun, vd=(a.d-b.d)/lun, pendenza=(a.z-b.z)/lun;
    const proietta=(u,v,h)=>[m.x+(vx*u-vd*v)*L, (m.d+(vd*u+vx*v)*L)*FS-m.z-(h+pendenza*u)*L];
    // se è sul ponte va disegnato dopo il tratto che ha sotto le ruote
    let chiave=m.d;
    if(m.z>.5) for(let k=-3;k<=3;k++) chiave=Math.max(chiave,punto(s+k*L*.22).d+.5);
    ingombro.push({x:m.x,y:m.d*FS-m.z-L*.3});
    oggetti.push({chiave,dietro:!davanti(m.d),disegna:g=>{
      g.save(); g.globalAlpha=.25; g.fillStyle='#000'; g.beginPath();
      [[-.5,-.24],[.5,-.24],[.5,.24],[-.5,.24]].forEach(([u,v],j)=>{ const [x,y]=proietta(u,v,.01); j?g.lineTo(x,y):g.moveTo(x,y); }); g.fill(); g.restore();
      disegnaVagone(g,c,proietta,vx,vd,percorsa/L);
    }});
    if(c.tipo==='loco' && percorsa%(L*.45)<avanzo){ const [x,y]=proietta(.3,0,.82); fumo.push({x,y,v:0,dietro:!davanti(m.d),verso:Math.random()*2-1}); }
  });
  for(let i=0;i<n;i+=4){ // tratti del ponte, ordinati in profondità insieme ai vagoni
    const indici=[0,1,2,3].map(k=>(i+k)%n).filter(k=>alto(p[k]));
    if(indici.length) oggetti.push({chiave:Math.max(...indici.map(k=>p[k].d)), dietro:!davanti(p[i].d),
      disegna:g=>{ if(i%12===0) piloni(g,i); pezzoBinario(g,indici); }});
    else if(i%12===0 && (p[i].z>2||p[(i+12)%n].z>2)) oggetti.push({chiave:p[i].d-1,dietro:!davanti(p[i].d),disegna:g=>piloni(g,i)});
  }
  // i pezzi del villaggio davanti all'albero si ordinano in profondità con il treno
  modelliInStanza().filter(davantiAlbero).forEach(it=>{
    const primo=superficie(it.x,it.y).id==='primo';
    oggetti.push({chiave:suSchermo(it.x,it.y).y/FS+(primo?1e5:0), dietro:false, disegna:g=>disegnaModello(g,it)});
  });
  oggetti.sort((a,b)=>a.chiave-b.chiave);

  const m=strati.mobile, gm=m.getContext('2d');
  gm.save(); gm.setTransform(1,0,0,1,0,0); gm.clearRect(...strati.area); gm.restore();
  oggetti.filter(o=>o.dietro).forEach(o=>o.disegna(gm)); ritaglia(m);
  incolla(strati.binario); if(oggetti.some(o=>o.dietro)) incolla(m);
  oggetti.filter(o=>!o.dietro).forEach(o=>o.disegna(gf));

  fumo=fumo.filter(f=>(f.v+=Math.max(0,dt)/1.8)<1);
  fumo.forEach(f=>{ const g=f.dietro?gb:gf, r=L*(.07+.24*f.v), x=f.x+f.verso*f.v*L*.45, y=f.y-Math.sqrt(f.v)*L*1.1;
    g.save(); g.globalAlpha=.7*(1-f.v)*(1-f.v*.3);
    [[0,0,1],[-.8,.25,.7],[.75,.3,.65]].forEach(([dx,dy,q])=>cerchio(g,x+dx*r,y+dy*r,r*q,'#f4f1ee',0));
    g.restore(); });
}
const toccaTreno=(x,y)=>ingombro.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(20,T.h*.06));

/* ---------- Finestra dei vagoni ---------- */
function anteprimaVagone(n){
  const cv=el('canvas'); cv.width=224; cv.height=140;
  const g=cv.getContext('2d'), L=150, [tipo,,col]=VAGONI[n-1];
  disegnaVagone(g,{tipo,col},(a,b,h)=>[112+(a-b*.15)*L, 124+b*L*.35-h*L],1,.1,0);
  return cv;
}
function riempiTreno(){
  const su=vagoniAgganciati(), o=oggi();
  document.getElementById('infoTreno').textContent=
    `Si sblocca un vagone al giorno. Agganciarlo vale ${COSTO_VAGONE} addobbi. Agganciati: ${su.length}/25 · ${io===null?0:rimasti()} 🎁 disponibili`;
  document.getElementById('vagoni').replaceChildren(...VAGONI.map(([,nome],k)=>{
    const n=k+1, it=su.find(i=>i.n===n), libero=n<=o;
    const d=el('div','vagone'+(it?' su':libero?'':' chiuso'));
    d.append(anteprimaVagone(n), el('span','',libero||it?`${n} dic · ${nome}`:`${n} dic 🔒`));
    if(it){
      if(it.owner===io){ const b=el('button','btn','Stacca'); b.onclick=()=>{ togli(it); aggiorna(); }; d.append(b); }
      else d.append(el('span','',`Agganciato da ${NOMI[it.owner]} 💕`));
    } else if(libero){
      const b=el('button','btn red',`Aggancia (${COSTO_VAGONE} 🎁)`);
      b.disabled=io!==null&&rimasti()<COSTO_VAGONE; b.onclick=()=>aggancia(n); d.append(b);
    }
    return d;
  }));
}
function apriTreno(){ apri('treno'); riempiTreno(); }
function aggancia(n){
  if(io===null){ chiudi('treno'); apriCoppia(); return; }
  if(n>oggi()||vagoniAgganciati().some(i=>i.n===n)) return;
  if(rimasti()<COSTO_VAGONE){ avviso(`Per un vagone servono ${COSTO_VAGONE} addobbi 🎁`); return; }
  const it={id:'vagone-'+n,kind:'wagon',type:'vagone',n,x:0,y:0,owner:io,t:Date.now(),day:giornoLibero()};
  metti(it);
  if(!stato.letti.includes(it.day)){ stato.letti.push(it.day); salva(); avviso(MESSAGGI[it.day-1],5200); }
  else avviso('Vagone agganciato 🚂',1800);
  aggiorna();
}
