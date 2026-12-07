"use strict";
/* ============================================================
   VILLAGGIO: 15 modellini animati (motore 3D e disegni)
   ============================================================ */
const VILLAGGIO=(()=>{
const TAU=Math.PI*2, INK='#24100a';
const tinta=(h,k)=>{const n=parseInt(h.slice(1),16),t=k>0?255:0,p=Math.min(1,Math.abs(k));return '#'+[n>>16,(n>>8)&255,n&255].map(c=>Math.round(c+(t-c)*p).toString(16).padStart(2,'0')).join('')};
let LUCI=true;
const luce=(c='#ffd66b')=>LUCI?c:'#53627a';

/* piccolo motore 3D: solidi, ordinati per profondità, contorno da disegno */
/* sfere e aloni: il gradiente si disegna una volta sola per colore, poi si copia (molto più leggero) */
const SPR=new Map();
const spr=(chiave,fa)=>{ let c=SPR.get(chiave); if(!c){ c=document.createElement('canvas'); c.width=c.height=64; fa(c.getContext('2d')); SPR.set(chiave,c); } return c; };
const sprSfera=col=>spr('b'+col,g=>{ const R=29, f=g.createRadialGradient(32-R*.35,32-R*.4,R*.1,32,32,R*1.1); f.addColorStop(0,tinta(col,.4)); f.addColorStop(.55,col); f.addColorStop(1,tinta(col,-.4)); g.fillStyle=f; g.beginPath(); g.arc(32,32,R,0,TAU); g.fill(); });
const sprSoffio=col=>spr('s'+col,g=>{ const f=g.createRadialGradient(32,32,0,32,32,32); f.addColorStop(0,col); f.addColorStop(.55,col+'cc'); f.addColorStop(1,col+'00'); g.fillStyle=f; g.fillRect(0,0,64,64); });
const sprAlone=col=>spr('g'+col,g=>{ const f=g.createRadialGradient(32,32,0,32,32,32); f.addColorStop(0,col+'ff'); f.addColorStop(1,col+'00'); g.fillStyle=f; g.fillRect(0,0,64,64); });
class Scena{
  constructor(yaw,pit=.34){ this.yaw=yaw; this.cp=Math.cos(pit); this.sp=Math.sin(pit); this.items=[]; this.T=[p=>p]; this.cy=Math.cos(yaw); this.sy=Math.sin(yaw); }
  push({x=0,y=0,z=0,ry=0,rz=0,rx=0},fn){
    const prev=this.T[this.T.length-1];
    this.T.push(p=>{ let [a,b,c]=p;
      if(rx){const C=Math.cos(rx),S=Math.sin(rx);[b,c]=[b*C-c*S,b*S+c*C];}
      if(rz){const C=Math.cos(rz),S=Math.sin(rz);[a,b]=[a*C-b*S,a*S+b*C];}
      if(ry){const C=Math.cos(ry),S=Math.sin(ry);[a,c]=[a*C+c*S,-a*S+c*C];}
      return prev([a+x,b+y,c+z]); });
    fn(); this.T.pop();
  }
  view(p){ const [x,y,z]=this.T[this.T.length-1](p), X=x*this.cy+z*this.sy, Z=-x*this.sy+z*this.cy; return [X, y*this.cp-Z*this.sp, y*this.sp+Z*this.cp]; }
  solid(verts,faces,color,o={}){
    const V=verts.map(v=>this.view(v)), c=[0,1,2].map(i=>V.reduce((s,v)=>s+v[i],0)/V.length);
    faces.forEach((f,fi)=>{
      const P=f.map(i=>V[i]), [a,b,d]=[P[0],P[1],P[2]];
      const u=[0,1,2].map(i=>b[i]-a[i]), w=[0,1,2].map(i=>d[i]-a[i]);
      let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      const m=[0,1,2].map(i=>P.reduce((s,v)=>s+v[i],0)/P.length), L=Math.hypot(...n)||1;
      const verso=(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])+n[2]*(m[2]-c[2]))<0?-1:1; n=n.map(q=>q*verso/L);
      if(n[2]<=0.001) return;
      const k=clampN(-n[0]*.28+n[1]*.3+n[2]*.12-.12,-.42,.3);
      const col=o.emit?color:tinta(color,k);
      const decals=(o.deco&&o.deco[fi]||[]).map(([pts,dc,tipo])=>[pts.map(([s,t])=>{ // coordinate sulla faccia (quad)
        const [A,B,C,D]=P; return [0,1,2].map(i=>(A[i]*(1-s)+B[i]*s)*(1-t)+(D[i]*(1-s)+C[i]*s)*t); }),dc,tipo]);
      this.items.push({z:m[2]+(o.bias||0),layer:o.layer??1,t:'p',P,col,w:o.w??1,decals});
    });
  }
  box(x,y,z,w,h,d,col,o={}){
    if(w>=11&&h>=9&&d>=8&&!o.liscio){ const trama=[], righe=Math.round(h/3.4), c=tinta(col,-.3), mattoni=col===PIETRA||col===ROSSO;
      for(let r=1;r<righe;r++) trama.push([[[0,r/righe],[1,r/righe]],c,'l']);
      if(mattoni) for(let r=0;r<righe;r++) for(let u=(r%2?.1:.2);u<1;u+=.2) trama.push([[[u,r/righe],[u,(r+1)/righe]],c,'l']);
      const deco={...(o.deco||{})}; [0,1,2,3].forEach(i=>deco[i]=[...trama,...(deco[i]||[])]); o={...o,deco}; }
    const a=w/2,b=d/2,V=[[x-a,y,z+b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z+b],[x+a,y,z-b],[x-a,y,z-b],[x-a,y+h,z-b],[x+a,y+h,z-b]];
    // facce: 0 davanti, 1 destra, 2 dietro, 3 sinistra, 4 tetto, 5 fondo
    this.solid(V,[[0,1,2,3],[1,4,7,2],[4,5,6,7],[5,0,3,6],[3,2,7,6],[5,4,1,0]],col,o);
  }
  prism(x,y,z,r0,r1,h,n,col,o={}){
    const V=[]; for(let k=0;k<2;k++) for(let i=0;i<n;i++){ const a=i/n*TAU+(o.rot||0), r=k?r1:r0; V.push([x+Math.cos(a)*r,y+h*k,z+Math.sin(a)*r]); }
    const F=[]; for(let i=0;i<n;i++){ const j=(i+1)%n; F.push(r1?[i,j,n+j,n+i]:[i,j,n+i]); }
    if(r1) F.push([...Array(n).keys()].map(i=>n+i));
    F.push([...Array(n).keys()]);
    const deco=o.sides?Object.fromEntries([...Array(n).keys()].map(i=>[i,o.sides(i)])):null;
    this.solid(V,F,col,{w:n>9?.5:1,...o,deco});
  }
  gable(x,y,z,w,h,d,col,wall,snow=true){ // tetto a due falde, colmo lungo z
    const a=w/2,b=d/2;
    this.solid([[x-a,y,z+b],[x+a,y,z+b],[x,y+h,z+b],[x-a,y,z-b],[x+a,y,z-b],[x,y+h,z-b]],[[0,1,2],[4,3,5]],wall);
    const falda=s=>{ const e=s*(a+2.5), y0=y-1.5, A=[x+e,y0,z+b+2], B=[x+e,y0,z-b-2], C=[x,y+h+1,z-b-2], D=[x,y+h+1,z+b+2];
      this.poly([A,B,C,D],col,{bias:.8});
      if(snow){ const l=t=>[x+e*(1-t),y0+(y+h+1-y0)*t,0]; const p=l(.5); this.poly([[p[0],p[1]+.6,z+b+2.2],[p[0],p[1]+.6,z-b-2.2],[x,y+h+2,z-b-2.2],[x,y+h+2,z+b+2.2]],'#f4f8ff',{bias:1.4}); } };
    falda(-1); falda(1);
    for(const s of [-1,1]){ const e=s*(a+2.5), y0=y-1.5;
      for(let k=1;k<=3;k++){ const t=k*.14; this.line([x+e*(1-t),y0+(y+h+1-y0)*t,z+b+2],[x+e*(1-t),y0+(y+h+1-y0)*t,z-b-2],tinta(col,-.4),.35,1.1); }
      for(let q=0;q<7;q++){ const zz=z-b+q*d/6, l=1.4+(q*7%4)*.6; this.line([x+e,y0,zz],[x+e,y0-l,zz],'#dff2ff',.7,1.2); } }
    this.line([x,y+h+2,z+b+2],[x,y+h+2,z-b-2],'#ffffff',1.6,2);
    const cols=['#ff4d4d','#ffd43b','#4dd2ff','#6dff7a'], t=performance.now()/1000;
    for(const v of [-1,1]) for(let i=1;i<6;i++){ const f=i/6, on=Math.sin(t*3+i*1.3+v)>-.3;
      this.ball(x+v*(a+2.5)*(1-f),y-1.8+(h+2)*f,z+b+2.8,.95,luce(on?cols[(i+(v>0?2:0))%4]:'#7a5a4a'),{flat:true,w:0,bias:2.4}); }
    this.ball(x,y+h+2.6,z+b+2.6,1.8,luce('#ffe27a'),{bias:3}); this.glow(x,y+h+2.6,z+b+2.6,7,'#ffd75a',.5);
  }
  poly(pts,col,o={}){ const P=pts.map(p=>this.view(p)); this.items.push({z:P.reduce((s,v)=>s+v[2],0)/P.length+(o.bias||0),layer:o.layer??1,t:'p',P,col,w:o.w??1,decals:[],alpha:o.alpha}); }
  ball(x,y,z,r,col,o={}){ const p=this.view([x,y,z]); this.items.push({z:p[2]+(o.bias||0),layer:o.layer??1,t:'b',p,r,col,w:o.w??1,flat:o.flat}); }
  line(a,b,col,w=1,bias=0){ const A=this.view(a),B=this.view(b); this.items.push({z:(A[2]+B[2])/2+bias,layer:1,t:'l',A,B,col,w}); }
  soffio(x,y,z,r,col,al,bias=6){ const p=this.view([x,y,z]); this.items.push({z:p[2]+bias,layer:1,t:'s',p,r,col,al:clampN(al,0,1)}); }
  glow(x,y,z,r,col,al=.6){ if(!LUCI) return; const p=this.view([x,y,z]); this.items.push({z:p[2]+4,layer:1,t:'g',p,r,col,al}); }
  draw(g,ox,oy,s){
    const X=p=>ox+p[0]*s, Y=p=>oy-p[1]*s;
    const path=P=>{ g.beginPath(); P.forEach((p,i)=>i?g.lineTo(X(p),Y(p)):g.moveTo(X(p),Y(p))); g.closePath(); };
    const lw=w=>w*Math.max(.35,s*.27);
    g.lineJoin=g.lineCap='round';
    this.items.sort((a,b)=>a.layer-b.layer||a.z-b.z).forEach(it=>{
      if(it.t==='p'){ g.globalAlpha=it.alpha??1; path(it.P); g.fillStyle=it.col; g.fill(); if(it.w){ g.strokeStyle=INK; g.lineWidth=lw(it.w); g.stroke(); }
        it.decals.forEach(([P,c,tipo])=>{
          const medio=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2], tratto=(a,b,col,w)=>{ g.beginPath(); g.moveTo(X(a),Y(a)); g.lineTo(X(b),Y(b)); g.strokeStyle=col; g.lineWidth=w; g.stroke(); };
          if(tipo==='l'){ tratto(P[0],P[1],c,lw(.55)); return; }
          path(P); g.fillStyle=c; g.fill();
          if((tipo==='f'||tipo==='p') && P.length===4){
            g.strokeStyle='#fbf3e2'; g.lineWidth=lw(2.4); g.stroke(); g.strokeStyle=INK; g.lineWidth=lw(.6); g.stroke();
            if(tipo==='f'){ tratto(medio(P[0],P[1]),medio(P[3],P[2]),'#7a4a22',lw(.9)); tratto(medio(P[0],P[3]),medio(P[1],P[2]),'#7a4a22',lw(.9));
              tratto(P[0],P[1],'#ffffff',lw(2)); }
            else { tratto(medio(P[0],P[1]),medio(P[3],P[2]),'rgba(0,0,0,.35)',lw(.8));
              const k=medio(medio(P[0],P[3]),medio(P[1],P[2])), q=medio(k,medio(P[1],P[2])); g.beginPath(); g.arc(X(q),Y(q),lw(1.1),0,TAU); g.fillStyle='#ffd75a'; g.fill(); }
          } else { g.strokeStyle=INK; g.lineWidth=lw(.6); g.stroke(); }
        }); g.globalAlpha=1; }
      else if(it.t==='b'){ const x=X(it.p),y=Y(it.p),r=it.r*s; let f=it.col;
        if(!it.flat&&r>1.4){ const q=r*32/29; g.drawImage(sprSfera(it.col),x-q,y-q,q*2,q*2); }
        else { g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=it.col; g.fill(); }
        if(it.w&&r>1.4){ g.beginPath(); g.arc(x,y,r,0,TAU); g.strokeStyle=INK; g.lineWidth=lw(it.w*.8); g.stroke(); } }
      else if(it.t==='l'){ g.beginPath(); g.moveTo(X(it.A),Y(it.A)); g.lineTo(X(it.B),Y(it.B)); g.strokeStyle=it.col; g.lineWidth=it.w*s; g.stroke(); }
      else if(it.t==='s'){ const x=X(it.p),y=Y(it.p),r=it.r*s; if(it.al<.02||r<.4) return; g.globalAlpha=it.al; g.drawImage(sprSoffio(it.col),x-r,y-r,r*2,r*2); g.globalAlpha=1; }
      else { const x=X(it.p),y=Y(it.p),r=it.r*s; if(it.al<.02) return; g.globalCompositeOperation='lighter'; g.globalAlpha=Math.min(1,it.al); g.drawImage(sprAlone(it.col),x-r,y-r,r*2,r*2); g.globalAlpha=1; g.globalCompositeOperation='source-over'; }
    });
  }
}
const clampN=(x,a,b)=>Math.max(a,Math.min(b,x));
/* ---------- pezzi riusabili ---------- */
const liscio=x=>{ x=clampN(x,0,1); return x*x*(3-2*x); };
const misto=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const brillio=(t,i)=>.5+.5*Math.sin(t*(2.2+(i%5)*.45)+i*2.7);          // luce che pulsa
const tremolio=(t,i=0)=>.82+.1*Math.sin(t*9.3+i)+.08*Math.sin(t*23.1+i*3); // fiamma di candela
const ROSSO='#b91c2c', VERDE='#23703a', LEGNO='#8a5328', ORO='#e9b824', NEVE='#eef5ff', BLU='#1d4ed8', PIETRA='#8d8a86';
// punto sul bordo di un esagono (vertici agli angoli rot, rot+60°, …); f va da 0 a 1 lungo il perimetro
const hexP=(R,f,rot)=>{ const u=(((f%1)+1)%1)*6, k=Math.floor(u), t=u-k, a=rot+k*Math.PI/3, b=a+Math.PI/3;
  return [R*(Math.cos(a)*(1-t)+Math.cos(b)*t), R*(Math.sin(a)*(1-t)+Math.sin(b)*t)]; };
// base esagonale: resta ferma rispetto alla stanza anche quando giri il modellino, così le basi combaciano
const base=(S,r=48,col=NEVE)=>{ const rot=S.yaw||0;
  S.prism(0,-7,0,r+2.5,r+2.5,4,6,'#6e4224',{layer:-3,w:.6,rot});
  S.prism(0,-3,0,r,r-1.5,3,6,col,{layer:-2,w:.6,rot});
  for(let i=0;i<24;i++){ const [x,z]=hexP(r-2.5,i/24,rot); S.ball(x,.2,z,1.3+(i*5%3)*.45,'#f2f7ff',{w:0,layer:-1}); }
  for(let i=0;i<24;i++){ const [x,z]=hexP(r+3,i/24,rot), [x2,z2]=hexP(r+3,(i+1)/24,rot); S.line([x,-4.6,z],[x2,-4.6,z2],'#1f5c2a',2.4); lucina(S,x,-4.8,z,i,1.15,2.5); }
};
const win=(s,t,w,h,c=luce(),tipo='f')=>[[[s,t],[s+w,t],[s+w,t+h],[s,t+h]],c,tipo];
const porta=(c=LEGNO)=>win(.39,0,.22,.48,c,'p');
function abete(S,x,z,h,t=0,lucine=false){
  S.prism(x,0,z,h*.06,h*.05,h*.15,8,LEGNO);
  [[.11,.34,.27],[.24,.31,.27],[.37,.27,.26],[.5,.23,.25],[.62,.18,.23],[.74,.13,.26]].forEach(([y,r,a],k)=>{
    S.prism(x,h*y,z,h*r,0,h*a,14,k%2?'#2a7d42':VERDE,{w:.35,rot:k*.22});
    for(let i=0;i<14;i+=2){ const q=i/14*TAU+k*.22; S.ball(x+Math.cos(q)*h*r*.93,h*y+.4,z+Math.sin(q)*h*r*.93,Math.max(.5,h*.017),'#f4f9ff',{w:0,bias:.6}); }
  });
  if(lucine) for(let i=0;i<14;i++){ const f=i/14, a=i*2.4, r=h*.3*(1-f)+1, c=['#ff5a5a','#ffd43b','#5ad2ff'][i%3];
    const k=brillio(t,i), p=[x+Math.cos(a)*r,h*(.18+f*.72),z+Math.sin(a)*r]; S.ball(...p,1+.45*k,luce(misto('#5a4a3a',c,.25+.75*k)),{flat:true,w:0,bias:3}); S.glow(...p,3+3.5*k,c,.55*k); }
}
function persona(S,x,y,z,col,{ry=0,k=1,braccio=0,berretto=ROSSO,passo=0}={}){
  S.push({x,y,z,ry},()=>{
    [-1.2,1.2].forEach(x=>{ const av=x*passo*2.2*k, su=Math.max(0,x*passo)*1.1*k; S.line([x*k,su,av],[x*k,2.6*k,0],'#2b3350',1.5*k); S.ball(x*k,.5*k+su,av+.9*k,1*k,'#33211a'); });
    S.prism(0,2*k,0,3.4*k,2*k,6.4*k,12,col,{w:.35});
    S.prism(0,7.6*k,0,2.3*k,2.1*k,1.4*k,12,ORO,{w:.3,bias:.4}); S.line([1*k,8*k,2*k],[1.6*k,4.8*k,3*k],ORO,1*k,1);
    S.ball(0,10.6*k,0,2.7*k,'#f3c4a0');
    [-1,1].forEach(x=>S.ball(x*k,11*k,2.6*k,.38*k,INK,{flat:true,w:0,bias:.8})); S.ball(0,10.2*k,2.8*k,.45*k,'#e8877a',{flat:true,w:0,bias:.9});
    S.prism(0,12*k,0,2.9*k,2.9*k,.9*k,12,NEVE,{w:.3,bias:.5});
    S.prism(0,12.8*k,0,2.6*k,0,3.4*k,12,berretto,{w:.35,bias:.6});
    S.ball(0,16.2*k,0,1*k,NEVE);
    S.line([-2*k,7*k,0],[-4.5*k,4*k,1],col,1.6*k);
    S.line([2*k,7*k,0],[4.8*k,(4+braccio*7)*k,1],col,1.6*k); S.ball(-4.6*k,3.8*k,1,.95*k,ROSSO); S.ball(4.9*k,(3.9+braccio*7.2)*k,1,.95*k,ROSSO);
  });
}
function fumo(S,x,y,z,t){ // sbuffi che salgono, si allargano e il vento li piega
  for(let i=0;i<11;i++){ const f=(t*.22+i/11)%1, vento=f*f*11+Math.sin(t*.7+i)*2*f;
    S.soffio(x+vento+Math.sin(f*7+i*2.1)*2.2*f, y+Math.pow(f,.75)*30, z+Math.cos(f*5+i)*2*f, 2+f*6.5, f<.35?'#ffffff':'#d5dce8', .85*Math.min(1,f*7)*(1-f), 6+i*.01); } }
function neve(S,t){ // fiocchi di grandezza e velocità diverse, che ondeggiano
  for(let i=0;i<42;i++){ const q=(i*.618)%1, a=i*2.39, r=6+(i*17)%42, f=(i*.137+t*(.045+q*.06))%1, o=Math.sin(t*(.8+q)+i)*(2+q*3);
    S.soffio(Math.cos(a)*r+o+f*5, 96*(1-f), Math.sin(a)*r+Math.cos(t*.6+i)*2, .55+q*.8, '#ffffff', Math.min(1,f*8,(1-f)*8)*(.6+.4*q), 8); } }
function lampione(S,x,z){ S.line([x,0,z],[x,15,z],INK,1.4); S.ball(x,16,z,2.2,luce(),{flat:true}); const k=tremolio(performance.now()/1000,x); S.glow(x,16,z,12*k,'#ffcf5a',.55*k); }

function corona(S,x,y,z){ for(let i=0;i<14;i++){ const a=i/14*TAU; S.ball(x+Math.cos(a)*3.2,y+Math.sin(a)*3.2,z,1.25,i%2?'#2a7d42':VERDE,{w:.4,bias:2}); }
  S.ball(x,y-3.4,z+.4,1.2,ROSSO,{bias:3}); }
const adesso_s=()=>performance.now()/1000;
const FESTA=['#ff4d4d','#ffd43b','#4dd2ff','#6dff7a'];
function lucina(S,x,y,z,i,r=1.2,bias=3){ const c=FESTA[i%4], k=brillio(adesso_s(),i); S.ball(x,y,z,r*(.85+.3*k),luce(misto('#6b4a3a',c,.35+.65*k)),{flat:true,w:0,bias}); if(i%2===0) S.glow(x,y,z,r*4,c,.35*k); }
function bastone(S,x,z,h=13){ const P=[[0,0],[0,h*.75],[.8,h*.93],[2.6,h],[4.4,h*.93],[5,h*.78]];
  for(let i=0;i<P.length-1;i++){ const [a,b]=P[i],[c,d]=P[i+1]; S.line([x+a,b,z],[x+c,d,z],'#fbf7ee',2.2,2); }
  for(let k=2;k<h*.75;k+=3.4) S.line([x-1,k,z],[x+1,k+1.6,z],'#d3182f',1.5,2.6); S.line([x+1.6,h*.96,z],[x+2.8,h,z],'#d3182f',1.8,2.6); }
function fiocchetto(S,x,y,z,k=1){ [-1,1].forEach(v=>{ S.ball(x+v*1.9*k,y,z,1.7*k,'#d3182f',{bias:4}); S.line([x,y,z],[x+v*2*k,y-3.6*k,z],'#a3122b',1.1*k,4); }); S.ball(x,y,z,1*k,'#ffd75a',{bias:5}); }
function pupazzo(S,x,z,k=1){ S.push({x,z},()=>{ S.ball(0,3.6*k,0,4*k,'#f4f9ff'); S.ball(0,8.8*k,0,2.9*k,'#f4f9ff',{bias:.5}); S.ball(0,12.8*k,0,2.2*k,'#f4f9ff',{bias:1});
  [-.8,.8].forEach(v=>S.ball(v*k,13.4*k,2.1*k,.35*k,INK,{flat:true,w:0,bias:1.6})); S.line([0,12.6*k,2*k],[1.4*k,12.2*k,4.2*k],'#ff8a1f',.9*k,2);
  S.prism(0,10.6*k,0,2.4*k,2.4*k,1.2*k,10,'#d3182f',{w:.3,bias:1.2}); S.line([1.2*k,11*k,2.2*k],[2*k,7*k,3.4*k],'#d3182f',1.2*k,2);
  S.prism(0,14.6*k,0,2.6*k,2.6*k,.7*k,10,'#26202a',{w:.3,bias:1.6}); S.prism(0,15.3*k,0,1.6*k,1.6*k,3*k,10,'#26202a',{w:.3,bias:1.8});
  [-1,1].forEach(v=>S.line([v*3*k,9*k,0],[v*6.5*k,11.5*k+Math.sin(adesso_s()*3+x)*v*k,0],'#6b4020',.8*k)); }); }
function babbo(S,x,y,z,{k=1,ry=0}={}){ const t=adesso_s(), saluta=.55+.45*Math.sin(t*5+x);
  persona(S,x,y,z,'#d3182f',{k,ry,braccio:saluta,berretto:'#d3182f'});
  S.push({x,y,z,ry},()=>{ [[-1.5,9],[0,8.2],[1.5,9],[-.7,7.4],[.8,7.4]].forEach(([a,b])=>S.ball(a*k,b*k,2.7*k,1.15*k,'#ffffff',{w:0,flat:true,bias:2.2})); S.line([-2.6*k,5*k,2.9*k],[2.6*k,5*k,2.9*k],'#26202a',1.1*k,2.5); S.ball(0,5*k,3.2*k,.6*k,'#ffd75a',{flat:true,w:0,bias:3}); }); }
function ghirlanda(S,A,B,calo=3,n=8){ let prima=A; for(let i=1;i<=n;i++){ const f=i/n, q=[0,1,2].map(j=>A[j]+(B[j]-A[j])*f); q[1]-=Math.sin(f*Math.PI)*calo;
  S.line(prima,q,'#1f5c2a',1.8,2); if(i<n) lucina(S,q[0],q[1]-.8,q[2],i,1,3.5); prima=q; } }

/* ---------- i 15 modellini ---------- */
const MODELLI=[
['Giostra dei cavallini','Ruota e i cavalli vanno su e giù',(S,t)=>{
  base(S); S.prism(0,0,0,34,32,5,16,ROSSO,{sides:i=>[win(.35,.25,.3,.5,i%2?ORO:luce())],layer:0});
  S.prism(0,5,0,5,5,40,10,ORO);
  S.push({ry:t*.75},()=>{ for(let i=0;i<6;i++){ const a=i/6*TAU, fase=t*2.6+i*Math.PI/3*2, y=14+Math.sin(fase)*4.2, c=['#f6f1e6','#c8914f','#e8588a'][i%3];
    S.push({x:Math.cos(a)*24,z:Math.sin(a)*24,ry:-a-Math.PI/2},()=>{
      S.line([0,5,0],[0,45,0],ORO,1.3,-1); S.ball(-3,y+2.6,0,3.1,c); S.ball(0,y+2.6,0,2.9,c,{w:0,bias:.3}); S.ball(3,y+2.8,0,3,c,{w:0,bias:.5});
      S.line([4,y+3,0],[6.5,y+8,0],c,3.2,1); S.ball(7.4,y+8.8,0,2.2,c,{bias:1.5}); S.ball(9.4,y+7.8,0,1.4,c,{bias:1.7});
      [-1.2,1.2].forEach(z=>S.line([6.8,y+10,z],[6.4,y+12.6,z],c,1,2)); S.ball(8.2,y+9.4,1.9,.4,INK,{flat:true,w:0,bias:3});
      S.line([4.6,y+5,0],[6.2,y+10.6,0],'#5a2f18',1.4,2.2); S.line([-5.6,y+4,0],[-8,y-.5,0],'#5a2f18',1.8,.5);
      S.box(-.4,y+4.6,0,4.4,1.5,5,ROSSO,{bias:3}); if(i%2===0) persona(S,-.4,y+4,0,[BLU,VERDE,'#7c3aed'][i/2],{k:.5,ry:Math.PI/2,braccio:.5+.5*Math.sin(fase)});
      [[-4,-1.6,1],[-3,1.6,-1],[2.8,-1.6,1],[4,1.6,-1]].forEach(([lx,z,v])=>{ const p=Math.sin(fase+1.4+v*.8)*1.9; S.line([lx,y+1,z],[lx+p,y-2,z],c,1.5,-.4); S.line([lx+p,y-2,z],[lx+p*.4,y-4.6,z],c,1.2,-.4); S.ball(lx+p*.4,y-4.8,z,.8,INK,{flat:true,w:0}); }); }); } });
  S.prism(0,44,0,36,36,5,16,'#f6f1e6',{sides:i=>[win(.3,.2,.4,.6,luce(misto('#ff5a4d','#ffe27a',liscio(.5+.9*Math.sin(t*3.5-i*.8)))))]});
  for(let i=0;i<16;i++){ const a=i/16*TAU,b=(i+1)/16*TAU; S.poly([[Math.cos(a)*38,49,Math.sin(a)*38],[Math.cos(b)*38,49,Math.sin(b)*38],[0,70,0]],i%2?ROSSO:'#f6f1e6',{bias:2,w:.6}); }
  S.ball(0,72,0,3.5,ORO,{bias:9}); S.glow(0,40,0,40,'#ffcf5a',.22);
  bastone(S,-38,12); bastone(S,32,18); babbo(S,0,0,40,{k:.8}); neve(S,t);
}],
['Ruota panoramica','La ruota gira e le cabine restano dritte',(S,t)=>{
  base(S); const cy=48,R=36;
  [-8,8].forEach(z=>{ S.line([-18,0,z],[0,cy,z],'#8f1230',3); S.line([18,0,z],[0,cy,z],'#8f1230',3); });
  [-5,5].forEach(z=>{ for(let i=0;i<24;i++){ const a=i/24*TAU+t*.4,b=a+TAU/24; const P=q=>[Math.cos(q)*R,cy+Math.sin(q)*R,z];
    S.line(P(a),P(b),ORO,1.8); if(i%3===0) S.line([0,cy,z],P(a),'#c9ced6',1);
    const c=['#ff5a5a','#ffd43b','#5ad2ff','#6dff7a'][(i+Math.floor(t*5))%4]; S.ball(...P(a),1.1,luce(c),{flat:true,w:0,bias:.5}); } });
  for(let i=0;i<8;i++){ const a=i/8*TAU+t*.4, dond=Math.sin(t*2.1+i*1.9)*.13+Math.sin(a)*.05, x=Math.cos(a)*R, y=cy+Math.sin(a)*R, c=[ROSSO,VERDE,BLU,'#e8588a'][i%4];
    S.push({x,y,rz:dond},()=>{ S.box(0,-11,0,9,6,8,c); S.box(0,-4,0,10,1.5,9,'#f6f1e6'); S.line([0,0,0],[0,-4,0],INK,.8); persona(S,0,-9,0,ORO,{k:.45,braccio:.5+.5*Math.sin(t*3+i)}); }); }
  S.line([0,cy,-9],[0,cy,9],INK,3); S.ball(0,cy,9,4,ORO); S.glow(0,cy,9,16,'#ffcf5a',.6);
  S.box(-30,0,16,12,11,10,VERDE,{deco:{0:[win(.2,.25,.6,.5)]}}); S.gable(-30,11,16,12,6,10,ROSSO,VERDE);
  for(let i=0;i<10;i++) lucina(S,Math.cos(i*TAU/10)*13,48+Math.sin(i*TAU/10)*13,9.6,i,1.3,6); fiocchetto(S,0,48,10,1.8); pupazzo(S,29,22); bastone(S,-38,4); neve(S,t);
}],
['Pista di pattinaggio','I pattinatori girano e fanno piroette',(S,t)=>{
  base(S); S.prism(0,0,0,38,38,1.5,28,'#9fd8f2',{layer:0});
  const dove=(i,u)=>{ const dir=i%2?1:-1, a=dir*u*(.62+i*.07)+i*1.7, r=15+i*6+Math.sin(u*.9+i*2)*3.5; return [Math.cos(a)*r,Math.sin(a)*r]; };
  for(let i=1;i<4;i++){ for(let k=1;k<16;k++){ const A=dove(i,t-k*.12), B=dove(i,t-(k+1)*.12); S.line([A[0],1.8,A[1]],[B[0],1.8,B[1]],misto('#ffffff','#9fd8f2',k/16),.5,-4); }
    const [x,z]=dove(i,t), [x2,z2]=dove(i,t+.08), rotta=Math.atan2(x2-x,z2-z), spinta=Math.sin(t*4.2+i*2);
    S.push({x,z,ry:rotta},()=>S.push({rz:(i%2?-1:1)*.16+spinta*.05,rx:.12},()=>persona(S,0,1.5,0,[ROSSO,VERDE,BLU,'#7c3aed'][i],{k:.95,passo:spinta*.8,braccio:.3+.25*spinta,berretto:[BLU,ROSSO,ORO,VERDE][i]}))); }
  const c=(t*.22)%1, giro=liscio(c/.7)*TAU*5;                          // piroetta: accelera, gira, rallenta
  persona(S,Math.sin(t*.4)*4+17,1.5,17,ROSSO,{ry:giro,k:1,braccio:Math.sin(Math.min(1,c/.7)*Math.PI),berretto:BLU,passo:c>.7?Math.sin(t*5)*.4:0});
  abete(S,0,0,34,t,true); lampione(S,-34,24); lampione(S,34,24); abete(S,-30,-26,20); abete(S,31,-24,24); neve(S,t);
  ghirlanda(S,[-34,16,24],[34,16,24],6,12); pupazzo(S,-30,-20,.9); bastone(S,38,-2);
}],
['Mulino ad acqua','La ruota gira e l’acqua scorre',(S,t)=>{
  base(S); S.box(-6,0,-4,34,24,26,PIETRA,{deco:{0:[porta(),win(.1,.5,.2,.3),win(.7,.5,.2,.3)],2:[win(.2,.4,.2,.3),win(.6,.4,.2,.3)],3:[win(.35,.4,.3,.35)]}});
  S.gable(-6,24,-4,34,20,26,ROSSO,'#a8672f'); S.box(-16,34,-10,6,16,6,PIETRA); fumo(S,-16,50,-10,t);
  S.box(22,0,4,16,2,56,'#4aa8d8',{layer:0});
  for(let i=0;i<7;i++){ const z=-22+((t*14+i*8)%52); S.line([16+(i%3)*4,2.4,z],[16+(i%3)*4,2.4,z+4],'#e8f7ff',1.2,2); }
  const cy=17; [13,21].forEach(x=>{ for(let i=0;i<16;i++){ const a=i/16*TAU-t*1.2,b=a+TAU/16, P=q=>[x,cy+Math.sin(q)*16,Math.cos(q)*16+2];
    S.line(P(a),P(b),LEGNO,2.4); if(i%2===0) S.line([x,cy,2],P(a),LEGNO,1.4); } });
  for(let i=0;i<10;i++){ const a=i/10*TAU-t*1.2, y=cy+Math.sin(a)*17, z=Math.cos(a)*17+2; S.box(17,y-1.2,z,10,2.4,3,'#a8672f'); }
  S.line([11,cy,2],[23,cy,2],INK,3);
  for(let i=0;i<14;i++){ const f=(t*1.1+i/14)%1; S.soffio(14+(i%5)*2, cy+6-f*f*22, 17+f*5+(i%3), .8+(1-f)*.5, '#e8f7ff', .95*(1-f*.5), 8); }
  for(let i=0;i<10;i++){ const f=(t*1.6+i*.31)%1, a=i*2.4; S.soffio(18+Math.cos(a)*f*8, 2.5+Math.sin(f*Math.PI)*6, 17+Math.sin(a)*f*7, 1.7*(1-f*.5), '#ffffff', .8*(1-f), 8); }
  for(let k=0;k<2;k++){ const f=(t*.7+k*.5)%1, r=3+f*7; for(let i=0;i<16;i++){ const a=i/16*TAU, b=(i+1)/16*TAU; if(Math.abs(Math.cos(a))*r<7) S.line([18+Math.cos(a)*r,2.3,18+Math.sin(a)*r],[18+Math.cos(b)*r,2.3,18+Math.sin(b)*r],misto('#ffffff','#4aa8d8',f),.7,2.5); } }
  abete(S,-31,18,30); abete(S,34,-22,22); neve(S,t);
  fiocchetto(S,-6,24,10,1.4); ghirlanda(S,[-22,18,9.6],[10,18,9.6],4,7); pupazzo(S,-24,26,.85);
}],
['Mulino a vento','Le pale girano al vento',(S,t)=>{
  base(S); S.prism(0,0,0,18,13,44,8,'#d9cdb8',{rot:TAU/16,sides:i=>i===1?[porta()]:i%2?[win(.3,.55,.4,.2)]:[win(.3,.25,.4,.18)]});
  S.prism(0,44,0,16,0,18,8,ROSSO,{rot:TAU/16}); S.ball(0,63,0,2.5,NEVE,{bias:5});
  const z=17.5; S.push({y:40,z,rz:-(t*.85+Math.sin(t*.47)*.75+Math.sin(t*1.13)*.22)},()=>{ for(let i=0;i<4;i++) S.push({rz:i*TAU/4},()=>{
    S.line([0,0,0],[32,0,0],LEGNO,1.8,1); S.poly([[8,.8,0],[31,.8,0],[31,9,0],[8,7,0]],'#f6f1e6',{bias:1});
    for(let k=12;k<31;k+=5) S.line([k,.8,0],[k,8,0],LEGNO,.7,1.5); S.ball(31,0,0,1.4,luce(),{flat:true,w:0,bias:3}); S.glow(31,0,0,7,'#ffcf5a',.5); });
    S.ball(0,0,1,3.5,ORO,{bias:4}); });
  S.line([0,40,12],[0,40,z],INK,3); abete(S,-30,10,26); abete(S,29,-14,34); persona(S,22,0,24,BLU,{braccio:.5+.5*Math.sin(t*4)}); neve(S,t);
  fiocchetto(S,0,18,15,1.6); pupazzo(S,-23,24,.9); bastone(S,32,16);
}],
['Bottega di Babbo Natale','L’elfo martella, il trenino gira, il camino fuma',(S,t)=>{
  base(S); S.box(-4,0,-10,48,28,28,ROSSO,{deco:{0:[porta(VERDE),win(.07,.3,.24,.42),win(.69,.3,.24,.42)],1:[win(.2,.3,.6,.4)],2:[win(.15,.3,.25,.4),win(.6,.3,.25,.4)],3:[win(.2,.3,.6,.4)]}});
  S.gable(-4,28,-10,48,20,28,VERDE,'#f6f1e6'); S.box(10,38,-16,7,18,7,PIETRA); fumo(S,10,56,-16,t);
  S.box(-4,25,5,30,7,2,ORO,{deco:{0:[...Array(7).keys()].map(i=>win(.05+i*.135,.25,.07,.5,luce(i%2===Math.floor(t*3)%2?ROSSO:'#fff3a6')))}});
  const c=(t*1.25)%1, b=c<.65?liscio(c/.65):1-Math.pow((c-.65)/.12,2)>0?1-Math.pow(Math.min(1,(c-.65)/.12),2):0;
  if(c>.77&&c<.95){ const f=(c-.77)/.18; for(let i=0;i<7;i++){ const a=i*.9; S.soffio(-19+Math.cos(a)*f*7, 8+Math.abs(Math.sin(a))*f*8-f*f*5, 21+Math.sin(a*2)*f*4, 1.1*(1-f), '#ffe27a', 1-f, 10); } }
  S.box(-19,0,20,13,7,7,LEGNO); persona(S,-29,0,20,VERDE,{braccio:b}); S.line([-24,4+b*7,21],[-20,8+b*6,21],INK,1.6,3); S.box(-18,7,20,5,4,4,BLU);
  for(let i=0;i<24;i++){ const a=i/24*TAU,b2=a+TAU/24; S.line([16+Math.cos(a)*14,.6,20+Math.sin(a)*10],[16+Math.cos(b2)*14,.6,20+Math.sin(b2)*10],PIETRA,1.2,-3); }
  { const a=t*1.5; for(let k=0;k<5;k++){ const f=(t*1.4+k/5)%1, q=a-f*1.1; S.soffio(16+Math.cos(q)*14, 8+f*9, 20+Math.sin(q)*10, 1+f*2.4, '#ffffff', .7*(1-f), 9); } }
  for(let i=0;i<3;i++){ const a=t*1.5-i*.55; S.push({x:16+Math.cos(a)*14,z:20+Math.sin(a)*10,ry:-a-Math.PI/2},()=>{ S.box(0,1,0,6,4,4,[ROSSO,BLU,ORO][i]); if(!i) S.box(-1.5,5,0,2,3,2,INK); }); }
  S.glow(-4,14,8,30,'#ffcf5a',.25); corona(S,-4,22,5.2); lampione(S,-37,6); abete(S,32,-12,26);
  babbo(S,32,0,8,{k:1.05,ry:-.3}); bastone(S,-38,14); neve(S,t);
}],
['Chiesetta','La campana oscilla e le vetrate cambiano luce',(S,t)=>{
  base(S); const tinte=['#ffd66b','#ff8a65','#6ec8ff','#b794f6'], q=t*.55, n=Math.floor(q), v=luce(misto(tinte[n%4],tinte[(n+1)%4],liscio((q-n)*1.6-.3))), arco=(s,w)=>[[[s,.2],[s+w,.2],[s+w,.65],[s+w/2,.82],[s,.65]],v];
  S.box(0,0,-10,28,26,38,'#e8dcc4',{deco:{1:[arco(.12,.18),arco(.42,.18),arco(.72,.18)],3:[arco(.12,.18),arco(.42,.18),arco(.72,.18)],2:[arco(.3,.4)]}});
  S.gable(0,26,-10,28,17,38,'#5b3a8a','#e8dcc4');
  S.box(0,0,14,16,40,14,'#e8dcc4',{deco:{0:[porta(),win(.35,.62,.3,.18,v)],1:[win(.35,.6,.3,.2,v)],3:[win(.35,.6,.3,.2,v)]}});
  [[-6,8],[6,8],[-6,20],[6,20]].forEach(([x,z])=>S.box(x,40,z,3,13,3,'#e8dcc4'));
  const forza=.45+.2*Math.sin(t*.5), a=Math.sin(t*3.5)*forza, lingua=Math.sin(t*3.5-.9)*forza; S.push({y:52,z:14,rz:a},()=>{ S.prism(0,-9,0,5,2,7,14,ORO); });
  S.line([0,52,14],[Math.sin(lingua*1.4)*10,52-Math.cos(lingua*1.4)*10,14],INK,.7,9); S.ball(Math.sin(lingua*1.4)*10,52-Math.cos(lingua*1.4)*10,14,1.4,INK,{bias:9});
  for(const lato of [-1,1]){ const f=(t*3.5/TAU+(lato>0?0:.5))%1; for(let k=-3;k<3;k++){ const r=10+f*10; S.line([lato*Math.cos(k*.22)*r,47+Math.sin(k*.22)*r,22],[lato*Math.cos((k+1)*.22)*r,47+Math.sin((k+1)*.22)*r,22],misto('#fff3c0','#35466b',f),.8*(1-f),10); } }
  S.box(0,53,14,17,2,15,'#e8dcc4'); S.prism(0,55,14,12,0,24,4,'#5b3a8a',{rot:TAU/8}); S.line([0,78,14],[0,88,14],ORO,1.5,2); S.line([-3,85,14],[3,85,14],ORO,1.5,2);
  S.glow(0,30,22,14,'#ffcf5a',.4); abete(S,-31,8,28,t,true); abete(S,30,-8,34); lampione(S,22,28); neve(S,t);
  fiocchetto(S,0,31,22,1.5); pupazzo(S,-22,27,.8); ghirlanda(S,[-8,40,21.6],[8,40,21.6],3,5); S.glow(0,88,14,10,'#ffe27a',.8); lucina(S,0,89,14,1,2,10);
}],
['Casetta di marzapane','Luci a catena, fumo e omino che saluta',(S,t)=>{
  base(S); S.box(0,0,-4,38,26,30,'#b4692a',{deco:{0:[porta('#8f1230'),win(.1,.35,.22,.35),win(.68,.35,.22,.35)],1:[win(.3,.35,.4,.35)],2:[win(.3,.35,.4,.35)],3:[win(.3,.35,.4,.35)]}});
  S.gable(0,26,-4,38,24,30,'#7a3b1c','#b4692a');
  for(let i=0;i<=10;i++){ const f=i/10, x=-21+42*f, y=25+(1-Math.abs(f-.5)*2)*25, k=liscio(.5+.8*Math.sin(t*3.2-i*.75)), c=['#ff4d6d','#6dff7a','#5ad2ff'][i%3]; S.ball(x,y,14,1.8+.6*k,luce(misto('#4a3328',c,.3+.7*k)),{flat:true,bias:5}); S.glow(x,y,14,4+5*k,c,.45*k); }
  S.box(11,36,-8,7,16,7,ROSSO); fumo(S,11,52,-8,t);
  [-30,30].forEach((x,i)=>{ S.line([x,0,18],[x,18,18],'#fbf7ee',3); for(let k=2;k<18;k+=5) S.line([x-1.4,k,18],[x+1.4,k+2,18],ROSSO,1.6,1); S.ball(x,22,18,6,i?'#e8588a':'#5ad2ff'); S.ball(x,22,18,3,'#fbf7ee',{bias:3}); });
  { const saluta=liscio((Math.sin(t*.9)+.4)*2); S.push({x:14,z:24,rz:Math.sin(t*2)*.04},()=>persona(S,0,0,0,'#b4692a',{braccio:saluta*(.8+.2*Math.sin(t*9)),berretto:'#b4692a',k:1.1})); }
  [-12,-4].forEach((x,i)=>S.ball(x,2.5,24,3,[ORO,VERDE][i])); neve(S,t);
  babbo(S,-22,0,23,{k:1,ry:.4}); bastone(S,24,22); pupazzo(S,-28,-6,.9);
}],
['Albero in piazza col coro','L’albero ruota, i cantori dondolano',(S,t)=>{
  base(S); S.prism(0,0,0,20,18,6,12,PIETRA); for(let i=0;i<10;i++){ const a=i/10*TAU; S.ball(Math.cos(a)*19,3,Math.sin(a)*19,1.5,i%2?ROSSO:ORO,{bias:1}); }
  S.push({y:6,ry:t*.5},()=>{ abete(S,0,0,66,t,true);
    [0,Math.PI/2].forEach(q=>S.push({y:69,ry:t+q},()=>{ S.poly([...Array(10).keys()].map(i=>{const a=i*Math.PI/5+Math.PI/2,r=i%2?3:7;return [Math.cos(a)*r,Math.sin(a)*r,0]}),luce('#ffe27a'),{bias:6}); })); S.glow(0,69,0,22,'#ffd75a',.7); });
  for(let i=0;i<4;i++){ const x=-24+i*16, z=30-Math.abs(i-1.5)*3, d=Math.sin(t*3+i*1.4);
    S.push({x,z,rz:Math.sin(t*1.5+i*.35)*.11,y:Math.max(0,Math.sin(t*3+i*.35))*.7},()=>{ persona(S,0,0,0,i%2?ROSSO:VERDE,{k:1.15,berretto:i%2?VERDE:ROSSO}); S.ball(0,10.6,3.3,.7+.5*Math.abs(Math.sin(t*6+i)),INK,{flat:true,w:0,bias:5}); S.box(0,5,4,5,3.5,1,ORO); });
    const f=(t*.3+i*.27)%1, nx=x+Math.sin(f*7+i)*3*f, ny=19+f*24, al=Math.min(1,f*6)*(1-f); S.soffio(nx,ny,z,1.8,'#ffe27a',al*1.4,9); S.soffio(nx,ny,z,4,'#ffe27a',al*.35,8.9); if(f<.75){ S.line([nx+1.2,ny,z],[nx+1.2,ny+5,z],'#ffe27a',.8*(1-f),9); S.line([nx+1.2,ny+5,z],[nx+3,ny+3.6,z],'#ffe27a',.8*(1-f),9); } }
  lampione(S,-36,4); lampione(S,36,4);
  babbo(S,30,0,-14,{k:.95}); bastone(S,-34,-18); bastone(S,36,-6);
}],
['Funivia di montagna','La cabina sale e scende sul cavo',(S,t)=>{
  base(S); [[-24,-6,22,42],[-4,-18,24,56],[-30,16,12,20]].forEach(([x,z,r,h])=>{ S.prism(x,0,z,r,0,h,9,'#7f93ad'); S.prism(x,h*.62,z,r*.39,0,h*.385,9,NEVE,{bias:3}); });
  S.box(28,0,14,16,12,14,LEGNO,{deco:{0:[win(.2,.3,.6,.45)],1:[win(.2,.3,.6,.45)]}}); S.gable(28,12,14,16,7,14,ROSSO,LEGNO);
  const A=[-6,55,-6], B=[28,24,16]; S.line([28,19,14],B,INK,2); S.line([-6,48,-8],A,INK,2); S.line(A,B,INK,1,6);
  const dove=u=>{ const c=(u/14)%1; return c<.1?0:c<.5?liscio((c-.1)/.4):c<.6?1:1-liscio((c-.6)/.4); };
  const f=dove(t), p=[0,1,2].map(i=>A[i]+(B[i]-A[i])*f), acc=(dove(t+.25)-2*f+dove(Math.max(0,t-.25))), d=clampN(-acc*55,-2.6,2.6)+Math.sin(t*2.3)*.5;
  [A,B].forEach((Q,k)=>{ for(let i=0;i<3;i++){ const a=f*30+i*TAU/3; S.line(Q,[Q[0]+Math.cos(a)*3.4,Q[1]+Math.sin(a)*3.4,Q[2]],INK,1,9); } S.ball(...Q,1.2,ORO,{bias:10}); });
  S.line(p,[p[0]+d,p[1]-5,p[2]],INK,1.2,8); S.box(p[0]+d,p[1]-15,p[2]+2,12,10,9,ROSSO,{bias:8,deco:{0:[win(.1,.35,.35,.45),win(.55,.35,.35,.45)],1:[win(.2,.35,.6,.45)],2:[win(.2,.35,.6,.45)],3:[win(.2,.35,.6,.45)]}});
  S.glow(p[0],p[1]-10,p[2]+6,14,'#ffcf5a',.45); abete(S,8,22,22); abete(S,34,-14,26); abete(S,-8,28,15); neve(S,t);
  pupazzo(S,18,24); ghirlanda(S,[28,14,28],[28,14,14],3,4); bastone(S,-34,0); neve(S,t);
}],
['Collina degli slittini','Gli slittini scendono dalla collina',(S,t)=>{
  base(S); S.prism(-6,0,-6,36,13,22,14,NEVE,{w:.4}); S.prism(-6,22,-6,13,5,8,14,NEVE,{w:.4});
  S.box(-10,28,-10,14,11,12,LEGNO,{deco:{0:[porta(INK),win(.08,.4,.22,.35)],1:[win(.3,.35,.4,.4)]}}); S.gable(-10,39,-10,14,9,12,ROSSO,LEGNO); S.glow(-10,34,-3,14,'#ffcf5a',.5);
  const pista=(i,f)=>{ const g=f*f*(1.6-.6*f), a=1.4-g*2.9+i+Math.sin(g*7)*.18, r=8+g*32, y=31*Math.pow(Math.max(0,1-g*1.12),1.2); return [-6+Math.cos(a)*r, y, -6+Math.sin(a)*r]; };
  for(let i=0;i<2;i++){ const c=(t*.19+i*.5)%1, f=Math.min(1,c/.85), [x,y,z]=pista(i,f), [x2,y2,z2]=pista(i,Math.min(1,f+.02)), [x0,,z0]=pista(i,Math.max(0,f-.02)), rotta=Math.atan2(x2-x0,z2-z0);
    for(let k=1;k<12;k++){ const q=f-k*.022; if(q<0) break; const P=pista(i,q); S.soffio(P[0]+Math.sin(k*7+i)*k*.35, P[1]+2+k*.25, P[2]+Math.cos(k*5)*k*.35, 1+k*.28, '#ffffff', .75*(1-k/12)*Math.min(1,f*2.5)*(c<.85?1:Math.max(0,1-(c-.85)*12)), 11); }
    if(c<.93) S.push({x,y:y+1+Math.abs(Math.sin(t*17+i))*.35*f,z,ry:rotta},()=>S.push({rx:clampN((y-y2)*.25,0,.5),rz:Math.sin(f*11)*.1},()=>{ S.box(0,0,0,6,2,10,i?BLU:ROSSO,{bias:12}); persona(S,0,1.5,0,i?ORO:VERDE,{k:.7,braccio:liscio(f*2)}); })); }
  abete(S,28,-20,34); abete(S,-34,20,22); abete(S,30,18,18,t,true); neve(S,t);
  pupazzo(S,30,-6,.9); abete(S,-28,18,20,t,true); neve(S,t);
}],
['Faro sulla scogliera','Il fascio di luce ruota',(S,t)=>{
  base(S,48,'#3f7fa8'); S.prism(0,0,0,24,18,9,9,PIETRA); S.prism(0,9,0,22,18,2,9,NEVE);
  for(let i=0;i<5;i++) S.prism(0,11+i*9,0,11-i,10-i,9,12,i%2?'#f6f1e6':ROSSO,{sides:k=>(k===2&&i%2)||(k===8&&i===2)?[win(.2,.25,.6,.5)]:[]});
  S.prism(0,56,0,9,9,2,12,INK); S.prism(0,58,0,5,5,9,10,luce('#fff3a6'),{emit:true}); S.prism(0,67,0,8,0,9,12,ROSSO); S.glow(0,62,0,24,'#fff0a0',.8);
  if(LUCI) [0,Math.PI].forEach(q=>{ const a=t*1.15+q, P=(d,l)=>[Math.cos(a+d)*l,62,Math.sin(a+d)*l], fronte=Math.max(0,S.view(P(0,10))[2]-S.view([0,62,0])[2])/10;
    for(const [w,l,al] of [[.2,40,.14],[.14,52,.14],[.07,64,.18]]) S.poly([[0,62,0],P(-w,l),P(w,l)],'#fff3a6',{w:0,alpha:al*(1+fronte*.8),bias:3});
    if(fronte>.7) S.glow(0,62,0,24+30*(fronte-.7)/.3,'#fff6c0',(fronte-.7)*2); });
  for(let i=0;i<22;i++){ const f=(t*.55+i*.377)%1, a=i*2.39, r=23+Math.sin(f*Math.PI)*3; S.soffio(Math.cos(a)*r,1+Math.sin(f*Math.PI)*4*((i%3)/2+.4),Math.sin(a)*r,1+Math.sin(f*Math.PI)*1.8,'#ffffff',Math.sin(f*Math.PI)*.85,5); }
  for(let i=0;i<10;i++){ const a=i/10*TAU, r=33+Math.sin(t*2+i)*2; S.line([Math.cos(a)*r,.6,Math.sin(a)*r],[Math.cos(a+.25)*r,.6,Math.sin(a+.25)*r],'#e8f7ff',1.3,-2); }
  S.box(20,9,10,12,9,10,'#e8dcc4',{deco:{0:[win(.2,.3,.6,.45)]}}); S.gable(20,18,10,12,6,10,BLU,'#e8dcc4'); neve(S,t);
  for(let i=0;i<5;i++){ const f=i/5, a=f*TAU*2.2+t*0, r=10.6-f*3.6; lucina(S,Math.cos(a)*r,16+f*38,Math.sin(a)*r,i,1.3,5); } for(let i=0;i<22;i++){ const f=i/22, a=f*TAU*3, r=11.4-f*3.4; S.ball(Math.cos(a)*r,12+f*43,Math.sin(a)*r,1.1,'#2a7d42',{w:0,bias:1}); lucina(S,Math.cos(a+.15)*r,12.6+f*43,Math.sin(a+.15)*r,i+2,.9,2); } fiocchetto(S,0,55,10,1.2); babbo(S,-26,0,18,{k:.85});
}],
['Mongolfiera di Babbo Natale','Sale e scende dondolando, con la fiamma',(S,t)=>{
  base(S); abete(S,-24,6,24,t,true); abete(S,25,-12,28); S.box(22,0,22,12,10,10,BLU,{deco:{0:[win(.2,.3,.6,.45)]}}); S.gable(22,10,22,12,6,10,ROSSO,BLU);
  const y=15+Math.sin(t*.75)*8+Math.sin(t*1.9)*.8, soffia=liscio(Math.cos(t*.75+.5)*2.2);
  S.push({y,x:Math.sin(t*.43)*2.5,ry:t*.18+Math.sin(t*.6)*.2},()=>S.push({rz:Math.sin(t*.9)*.035},()=>{ S.box(0,0,0,14,9,14,LEGNO); persona(S,0,6,0,ROSSO,{k:.9,braccio:.6+.4*Math.sin(t*5)});
    [[-6,-6],[6,-6],[6,6],[-6,6]].forEach(([x,z])=>S.line([x,9,z],[x*1.3,34,z*1.3],INK,.7));
    const prof=[[34,8],[40,16],[49,21],[58,20],[66,14],[71,4]];
    for(let i=0;i<prof.length-1;i++){ const [a,ra]=prof[i],[b,rb]=prof[i+1]; S.prism(0,a,0,ra,rb,b-a,12,ROSSO,{w:.35,sides:k=>k%2?[[[[0,0],[1,0],[1,1],[0,1]],'#f6f1e6']]:[]}); }
    S.ball(0,72,0,2.5,ORO,{bias:4}); const f=2+soffia*7*tremolio(t*1.7); S.prism(0,24,0,2.6,0,f+1,10,luce('#ff9a1f'),{emit:true,bias:10,w:0}); S.prism(0,24,0,1.4,0,f*.6,8,luce('#fff0a0'),{emit:true,bias:11,w:0}); S.glow(0,31,0,10+soffia*14,'#ffb52e',.3+.55*soffia*tremolio(t)); }));
  S.line([0,0,0],[0,y,0],LEGNO,.8,-6); neve(S,t);
  pupazzo(S,32,-18,.9); bastone(S,-38,8); fiocchetto(S,0,14,22,1.2); { const y=15+Math.sin(t*.75)*8; ghirlanda(S,[-8,y+10,8],[8,y+10,8],3,6); ghirlanda(S,[-12,y+50,18],[12,y+50,18],6,9); }
}],
['Slitta volante','Le renne volano in tondo sopra il paese',(S,t)=>{
  base(S); [[-14,8,ROSSO],[12,-10,BLU],[10,18,VERDE]].forEach(([x,z,c])=>{ S.box(x,0,z,14,11,12,c,{deco:{0:[porta(),win(.08,.4,.22,.35),win(.7,.4,.22,.35)],2:[win(.3,.35,.4,.4)]}}); S.gable(x,11,z,14,9,12,'#4a3328',c); });
  abete(S,-8,-22,30,t,true); abete(S,30,4,18); S.line([0,0,0],[0,50,0],'#c9ced6',.8,-8);
  for(let i=0;i<4;i++){ const a=t*.9-i*.38, r=31, y=56+Math.sin(t*1.7-i*.75)*5, salita=Math.cos(t*1.7-i*.75)*.22, galoppo=t*9-i*1.3;
    S.push({x:Math.cos(a)*r,y:y+(i===3?0:Math.abs(Math.sin(galoppo/2))*1.1),z:Math.sin(a)*r,ry:-a-Math.PI/2},()=>S.push({rz:salita,rx:-.18},()=>{
      if(i===3){ S.box(0,0,0,12,6,8,ROSSO); S.line([-7,-2,4],[8,-2,4],ORO,1.2,2); S.line([-7,-2,-4],[8,-2,-4],ORO,1.2); persona(S,1,4,0,ROSSO,{k:.8,braccio:.8}); S.ball(-4,8,0,4,LEGNO); }
      else { S.box(0,1,0,8,4,4,'#a8672f'); S.box(4.5,4,0,3,5,3,'#a8672f'); [[-3,0],[-2.4,.7],[2.4,Math.PI],[3,Math.PI+.7]].forEach(([x,v],k)=>{ const s=Math.sin(galoppo+v), z=k%2?1.4:-1.4; S.line([x,1.4,z],[x+s*2,-1,z],'#6b3d1c',1.2); S.line([x+s*2,-1,z],[x+s*3.4+Math.max(0,-Math.cos(galoppo+v))*(x<0?1:-1)*1.6,-3.4,z],'#2a1a14',1); });
        S.line([4,9,0],[2,13,2],LEGNO,.9,3); S.line([4,9,0],[2,13,-2],LEGNO,.9,3); if(!i){ S.ball(7,7,0,1.5,luce('#ff2d2d'),{flat:true,bias:4}); S.glow(7,7,0,7+4*brillio(t,1),'#ff3b3b',.9); } } })); }
  for(let i=0;i<40;i++){ const f=(t*1.3+i/40)%1, u=t-f*1.5, a=u*.9-1.3, k=brillio(t*3,i); S.soffio(Math.cos(a)*31+Math.sin(i*7)*3*f, 56+Math.sin(u*1.7-2.4)*5-f*f*13+Math.cos(i*5)*2*f, Math.sin(a)*31+Math.cos(i*3)*3*f, (.7+k*1.1)*(1-f*.5), i%3?'#ffe27a':'#ffffff', (1-f)*(.4+.6*k), 2); }
  pupazzo(S,-30,-20,.85); babbo(S,28,0,22,{k:.85,ry:-.3}); for(let i=0;i<5;i++){ const f=(t*.2+i/5)%1; S.soffio(Math.cos(i*2.4)*30,74-f*18,Math.sin(i*2.4)*30,1.6,'#ffe27a',Math.min(1,f*5,(1-f)*5),3); } neve(S,t);
}],
['Chiosco della cioccolata','Il fumo esce dalla tazzona, il venditore saluta',(S,t)=>{
  base(S); S.box(0,0,0,36,15,22,LEGNO,{deco:{0:[win(.07,.15,.24,.7,'#a8672f'),win(.38,.15,.24,.7,'#a8672f'),win(.69,.15,.24,.7,'#a8672f')]}}); S.box(0,15,1,40,2,26,'#f6f1e6');
  S.push({x:-6,ry:Math.sin(t*.8)*.5},()=>persona(S,0,9,0,VERDE,{k:1.2,braccio:.45+.3*Math.sin(t*3.6)}));
  [-17,17].forEach(x=>S.line([x,17,11],[x,33,11],'#f6f1e6',2,2)); [-17,17].forEach(x=>S.line([x,17,-9],[x,33,-9],'#f6f1e6',2));
  for(let i=0;i<8;i++){ const x=-20+i*5; S.poly([[x,32,15],[x+5,32,15],[x+5,40,-11],[x,40,-11]],i%2?ROSSO:'#f6f1e6',{bias:3}); }
  for(let i=0;i<=8;i++){ const x=-20+i*5; S.ball(x,30,15.5,1.4,luce((i+Math.floor(t*4))%2?'#ffd66b':'#ff6b6b'),{flat:true,w:0,bias:8}); S.glow(x,30,15.5,5,'#ffcf5a',.4); }
  S.push({y:43,z:0,ry:t*.8},()=>{ S.prism(0,0,0,8,10,14,12,ROSSO); S.prism(0,14,0,9,9,1.5,12,'#5a3218'); S.line([9,3,0],[14,7,0],ROSSO,2.4); S.line([14,7,0],[10,11,0],ROSSO,2.4); S.ball(-3,16,2,3,'#fbf7ee',{bias:6}); });
  fumo(S,0,60,0,t); S.box(12,17,6,4,5,4,'#f6f1e6',{bias:6}); { const sorso=liscio((Math.sin(t*.8)-.2)*2.5); S.push({x:24,z:18,rz:sorso*.08},()=>persona(S,0,0,0,BLU,{k:1.05,braccio:sorso*.8})); const tx=29+sorso*-.4, ty=4.5+sorso*7.6; S.box(tx,ty,19,2.6,3,2.6,'#f6f1e6',{bias:6});
    for(let i=0;i<4;i++){ const f=(t*.5+i/4)%1; S.soffio(tx+Math.sin(f*6+i),ty+4+f*8,19,.8+f*1.8,'#ffffff',.7*(1-f),9); } } abete(S,-31,10,28,t,true); lampione(S,32,-10); neve(S,t);
  ghirlanda(S,[-20,34,16],[20,34,16],4,10); fiocchetto(S,-20,34,16,1.1); fiocchetto(S,20,34,16,1.1); pupazzo(S,-30,-18,.85); bastone(S,34,12);
}]
];

return {Scena,MODELLI,K:{base,hexP,win,porta,abete,persona,fumo,neve,lampione,corona,lucina,bastone,fiocchetto,pupazzo,babbo,ghirlanda,
  luce,misto,liscio,brillio,tremolio,clampN,tinta}};
})();

/* ---------- superfici piane di ambient.jpg (pixel 2576x1438) ---------- */
const NOMI_BREVI=['Giostra','Ruota','Pattinaggio','Mulino ad acqua','Mulino a vento','Bottega di Babbo','Chiesetta','Marzapane','Coro','Funivia','Slittini','Faro','Mongolfiera','Slitta volante','Cioccolata'];
const taglia=y=>1.55+(y-1135)/300*.65;
const SUPERFICI=[
  {id:'pavimento',pit:.36,s:taglia,p:[[560,1438],[565,1362],[890,1180],[960,1205],[1240,1195],[1310,1128],[1690,1126],[1700,1162],[1830,1170],[1960,1250],[2100,1310],[2215,1360],[2225,1438]]},
  {id:'gradino',pit:.28,s:()=>1.3,p:[[1818,1052],[1990,1050],[2110,1085],[2215,1135],[2300,1195],[2290,1222],[2190,1224],[2060,1166],[1930,1108],[1822,1074]]},
  {id:'davanzale',pit:.14,s:()=>1.15,p:[[1270,922],[1605,922],[1605,958],[1270,958]]},
  {id:'primo',pit:.36,s:taglia,p:[[868,1352],[2080,1352],[2120,1406],[850,1406]]}   // davanti al trenino
];
const ZONA_BINARIO=[[985,1187],[1775,1187],[2095,1438],[868,1438]];
const Y_ALBERO=1270;
function nelPoligono([x,y],p){ let d=false; for(let i=0,j=p.length-1;i<p.length;j=i++){ const [a,b]=p[i],[c,e]=p[j]; if((b>y)!==(e>y) && x<(c-a)*(y-b)/(e-b)+a) d=!d; } return d; }
function superficie(x,y){
  for(const f of [...SUPERFICI].reverse()){
    if(!nelPoligono([x,y],f.p)) continue;
    if(f.id==='gradino'&&(x<1868||x>2245)) continue;
    const R=46*f.s(y);
    if(f.id==='davanzale'){ if(x-R*.8<1270||x+R*.8>1605) continue; return f; }
    if(f.id!=='pavimento') return f;
    if([[-R*.8,0],[R*.8,0],[0,-R*.12],[0,R*.14],[0,0]].every(([dx,dy])=>nelPoligono([x+dx,y+dy],f.p)&&!nelPoligono([x+dx,y+dy],ZONA_BINARIO))) return f;
  }
  return null;
}
function postoVicino(x,y){ // il punto valido più vicino, se non troppo lontano
  if(superficie(x,y)) return {x:Math.round(x),y:Math.round(y)};
  for(let r=8;r<420;r+=8) for(let a=0;a<TAU;a+=Math.PI/18){ const X=Math.round(x+Math.cos(a)*r), Y=Math.round(y+Math.sin(a)*r*.6); if(superficie(X,Y)) return {x:X,y:Y}; }
  return null;
}
const suStanza=(x,y)=>({x:(x-stanza.x)/stanza.k, y:(y-stanza.y)/stanza.k});   // schermo -> pixel della stanza
const suSchermo=(X,Y)=>({x:X*stanza.k+stanza.x, y:Y*stanza.k+stanza.y});
const scalaModello=it=>superficie(it.x,it.y).s(it.y)*stanza.k;

/* ---------- disegno: ogni modellino su una piccola tela, ridisegnata 20 volte al secondo ---------- */
const teleModelli=new Map();
/* Ridisegni equi e leggeri: ogni fotogramma tocca i modellini rimasti indietro da più tempo, entro un tempo massimo.
   Se il telefono fa fatica, la qualità scende da sola (meno pixel, meno aggiornamenti) e risale quando torna fluido. */
let qualita=1, msFrame=16, ultimaQualita=0;
const spesaMod={};                          // quanto costa (ms) ridisegnare ciascun modellino
let toccano=new Set();
const dentroVista=(it,s)=>{ const W=scene.clientWidth, H=scene.clientHeight, p=suSchermo(it.x,it.y), z=zoom.z;
  const x0=-zoom.x/z, x1=(W-zoom.x)/z, y0=-zoom.y/z, y1=(H-zoom.y)/z;
  return p.x+80*s>x0 && p.x-80*s<x1 && p.y+30*s>y0 && p.y-125*s<y1; };
function programmaModelli(ora,dt){
  msFrame=msFrame*.92+Math.min(120,dt*1000)*.08;
  if(ora-ultimaQualita>1200){
    if(msFrame>26&&qualita>.5){ qualita-=.25; ultimaQualita=ora; }
    else if(msFrame<18&&qualita<1&&ora-ultimaQualita>4000){ qualita+=.25; ultimaQualita=ora; }
  }
  const intervallo=qualita>=1?50:qualita>=.75?66:90, tetto=qualita>=1?7:5;
  const cand=modelliInStanza().filter(i=>dentroVista(i,scalaModello(i))).map(i=>{ const c=teleModelli.get(i.m); return {i,eta:c&&c.chiave?ora-c.quando:1e9}; })
    .filter(x=>x.eta>intervallo).sort((a,b)=>b.eta-a.eta);
  toccano=new Set(); let spesa=0;
  for(const {i} of cand){ if(toccano.size&&spesa>=tetto) break; toccano.add(i.m); spesa+=spesaMod[i.m]||5; }
}
const angoli={};                       // come hai girato ogni anteprima
const angolo=m=>{ const it=stato.items.find(i=>i.id==='model-'+m); return angoli[m]??(it?it.yaw:.4); };
function ruotaAnteprima(m,v){
  angoli[m]=+(angolo(m)+v).toFixed(3);
  const it=stato.items.find(i=>i.id==='model-'+m); if(it) metti({...it,yaw:angoli[m],t:Date.now()});
  if(scelta.selected&&scelta.selected.m===m) scelta.selected={...scelta.selected,yaw:angoli[m]};
}
let ultimaAnteprima=0, turno=0;
function animaAnteprime(ora){ // nel menu: poche per volta, per non appesantire
  if(scelta.tab!=='model'||ora-ultimaAnteprima<(qualita>=1?45:90)) return;
  ultimaAnteprima=ora;
  const box=document.getElementById('items').getBoundingClientRect();
  const viste=[...document.querySelectorAll('#items canvas[data-m]')].filter(c=>{ const r=c.getBoundingClientRect(); return r.right>box.left&&r.left<box.right&&r.bottom>box.top&&r.top<box.bottom; });
  for(let n=0;n<Math.min(qualita>=1?2:1,viste.length);n++){ const cv=viste[turno++%viste.length]; disegnaAnteprima(cv,+cv.dataset.m); }
}
function disegnaAnteprima(cv,m){
  const g=cv.getContext('2d'); g.clearRect(0,0,cv.width,cv.height);
  const S=new VILLAGGIO.Scena(angolo(m),.34); VILLAGGIO.MODELLI[m][2](S,performance.now()/1000+m); S.draw(g,110,184,1.72);
}
function disegnaModello(g,it){
  const f=superficie(it.x,it.y), s=scalaModello(it), ora=performance.now();
  if(!dentroVista(it,s)) return;                          // fuori dallo schermo: niente lavoro
  const k=Math.round(Math.min(stanza.dpr,2.6)*qualita*4)/4||.5;
  let c=teleModelli.get(it.m);
  if(!c) teleModelli.set(it.m,c={cv:document.createElement('canvas'),quando:0,chiave:''});
  const chiave=[it.yaw,f.id].join();                      // se giri o sposti di superficie, subito; il resto lo decide il pianificatore
  if(chiave!==c.chiave || toccano.has(it.m)){
    const inizio=performance.now(), w=Math.ceil(160*s*k), h=Math.ceil(150*s*k);
    if(c.cv.width!==w||c.cv.height!==h){ c.cv.width=w; c.cv.height=h; }
    const q=c.cv.getContext('2d'); q.setTransform(1,0,0,1,0,0); q.clearRect(0,0,w,h); q.setTransform(k,0,0,k,0,0);
    q.fillStyle='rgba(0,0,0,.36)'; q.beginPath(); for(let a=0;a<6;a++){ const A=a*Math.PI/3, X=82*s+Math.cos(A)*51.5*s, Y=122.5*s+Math.sin(A)*51.5*s*Math.sin(f.pit); a?q.lineTo(X,Y):q.moveTo(X,Y); } q.closePath(); q.fill();
    const S=new VILLAGGIO.Scena(it.yaw,f.pit); VILLAGGIO.MODELLI[it.m][2](S,ora/1000+it.m); S.draw(q,80*s,120*s-7*s*Math.cos(f.pit),s);
    c.quando=ora; c.chiave=chiave; spesaMod[it.m]=(spesaMod[it.m]||5)*.6+(performance.now()-inizio)*.4;
  }
  const p=suSchermo(it.x,it.y);
  g.drawImage(c.cv,p.x-80*s,p.y-120*s,160*s,150*s);
}
const modelliInStanza=()=>stato.items.filter(i=>i.kind==='model'&&i!==trascinato&&superficie(i.x,i.y));
const davantiAlbero=it=>it.y>=Y_ALBERO;
function modelloSotto(x,y,davantiSi){
  return modelliInStanza().filter(i=>davantiAlbero(i)===davantiSi).sort((a,b)=>b.y-a.y).find(i=>{
    const s=scalaModello(i), p=suSchermo(i.x,i.y);
    return Math.abs(x-p.x)<Math.max(18,46*s) && y<p.y+Math.max(10,16*s) && y>p.y-Math.max(36,85*s); })||null;
}
const miniature={};
function miniatura(m){
  if(!miniature[m]){ const cv=document.createElement('canvas'); cv.width=cv.height=220;
    const S=new VILLAGGIO.Scena(.45,.34); VILLAGGIO.MODELLI[m][2](S,2.3+m); S.draw(cv.getContext('2d'),110,184,1.72); miniature[m]=cv.toDataURL(); }
  return miniature[m];
}
/* ---------- basi esagonali: si attaccano per i lati ---------- */
const HEX_D=87.5;                                         // distanza tra i centri di due basi vicine (unità del modellino)
const HEX_DIR=[0,1,2,3,4,5].map(k=>(30+60*k)*Math.PI/180); // direzione dei sei lati
function vicini(o){ // i sei posti attorno a un modellino, in pixel della stanza
  const f=superficie(o.x,o.y); if(!f) return [];
  return HEX_DIR.map(a=>{ let x=o.x, y=o.y;
    for(let i=0;i<3;i++){ const u=(f.s(o.y)+f.s(y))/2; x=o.x+Math.cos(a)*HEX_D*u; y=o.y+Math.sin(a)*HEX_D*Math.sin(f.pit)*u; }
    return {x:Math.round(x),y:Math.round(y)}; });
}
function agganciaA(x,y,altri){ // il posto libero più vicino attorno ai modellini già messi, se sei abbastanza vicino
  const f0=superficie(x,y); if(!f0) return null;
  const sulla=altri.filter(i=>{ const f=superficie(i.x,i.y); return f&&f.id===f0.id; });
  const urto=sulla.some(q=>Math.hypot(q.x-x,(q.y-y)/Math.sin(f0.pit))<HEX_D*f0.s(y)*.9); // sei sopra un altro: cerco il posto libero più vicino
  let best=null;
  for(const o of sulla) for(const p of vicini(o)){
    const sf=superficie(p.x,p.y); if(!sf||sf.id!==f0.id) continue;
    const d=Math.hypot(p.x-x,(p.y-y)/Math.sin(f0.pit)); // in unità del piano
    if(d>HEX_D*f0.s(y)*(urto?1.15:.62)) continue;
    if(sulla.some(q=>Math.hypot(q.x-p.x,(q.y-p.y)/Math.sin(f0.pit))<HEX_D*f0.s(p.y)*.55)) continue; // posto occupato
    if(!best||d<best.d) best={x:p.x,y:p.y,d};
  }
  return best;
}
const agganciaModello=(x,y,id)=>agganciaA(x,y,modelliInStanza().filter(i=>i.id!==id));
function assestaVillaggio(){ // chi era già in stanza si sistema sulla griglia, sempre nello stesso ordine
  const fissi=[]; let cambiati=0;
  stato.items.filter(i=>i.kind==='model'&&superficie(i.x,i.y)).sort((a,b)=>a.m-b.m).forEach(it=>{
    const a=agganciaA(it.x,it.y,fissi);
    if(a&&(a.x!==it.x||a.y!==it.y)){ it={...it,x:a.x,y:a.y,t:Date.now()}; metti(it); cambiati++; }
    fissi.push(it);
  });
  if(cambiati) aggiorna();
}
function mettiModello(modello,X,Y,vecchio){
  let q=postoVicino(X,Y);
  if(!q){ avviso('Appoggialo sul pavimento, sul gradino del camino o sul davanzale 🏘️',2400); return; }
  const gia=vecchio||stato.items.find(i=>i.id==='model-'+modello.m);
  const ag=agganciaModello(q.x,q.y,gia?gia.id:'model-'+modello.m); if(ag) q={x:ag.x,y:ag.y};
  const it=gia?{...gia,...q,t:Date.now()}:{id:'model-'+modello.m,kind:'model',type:modello.type,m:modello.m,yaw:modello.yaw??angolo(modello.m),...q,owner:io,t:Date.now(),day:0};
  metti(it); aggiorna();
}
function mostraZone(g){ // si illuminano mentre scegli dove appoggiare
  g.save(); g.setLineDash([6,5]); g.lineWidth=1.5; g.strokeStyle='#fde68a'; g.fillStyle='rgba(253,230,138,.16)';
  SUPERFICI.forEach(f=>{ g.beginPath(); f.p.forEach(([X,Y],i)=>{ const p=suSchermo(X,Y); i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y); }); g.closePath(); g.fill(); g.stroke(); });
  g.restore();
}
function ombraModello(g,X,Y,m){
  let q=postoVicino(X,Y); if(!q) return;
  const ag=agganciaModello(q.x,q.y,'model-'+m); if(ag) q={x:ag.x,y:ag.y};
  const f=superficie(q.x,q.y), u=f.s(q.y)*stanza.k, p=suSchermo(q.x,q.y);
  g.save(); g.beginPath();
  for(let a=0;a<6;a++){ const A=a*Math.PI/3, x=p.x+Math.cos(A)*50.5*u, y=p.y+Math.sin(A)*50.5*u*Math.sin(f.pit); a?g.lineTo(x,y):g.moveTo(x,y); }
  g.closePath(); g.fillStyle=ag?'rgba(134,239,172,.5)':'rgba(253,230,138,.45)'; g.fill(); g.lineWidth=2; g.strokeStyle=ag?'#4ade80':'#fde047'; g.stroke(); g.restore();
}
