"use strict";
/* ============================================================
   VILLAGGIO 2: altri 10 modellini animati, più ricchi di dettagli
   ============================================================ */
(()=>{
const {base,hexP,win,porta,abete,persona,fumo,neve,lampione,corona,lucina,bastone,fiocchetto,pupazzo,babbo,ghirlanda,
  luce,misto,liscio,brillio,tremolio,clampN,tinta}=VILLAGGIO.K;
const TAU=Math.PI*2, INK='#24100a';
const ROSSO='#b91c2c', VERDE='#23703a', LEGNO='#8a5328', ORO='#e9b824', NEVE='#eef5ff', BLU='#1d4ed8', PIETRA='#8d8a86', CREMA='#efe3c8';

/* ---------- dettagli riusabili ---------- */
// finestra con cornice, davanzale innevato e ante
function finestra(s,t,w,h,ante){
  const q=(a,b,c,d,col,tipo)=>[[[a,b],[a+c,b],[a+c,b+d],[a,b+d]],col,tipo];
  return [ ...(ante?[q(s-w*.34,t,w*.28,h,ante),q(s+w*1.06,t,w*.28,h,ante)]:[]),
    q(s,t,w,h,luce(),'f'), q(s-w*.1,t-h*.14,w*1.2,h*.11,'#f6faff'), q(s,t+h*1.04,w,h*.09,'#f6faff') ];
}
// tetto a due falde con file di tegole, neve sul colmo e ghiaccioli (colmo lungo z)
function tetto(S,x,y,z,w,h,d,col,muro,decoFronte){
  const a=w/2,b=d/2;
  S.solid([[x-a,y,z+b],[x+a,y,z+b],[x,y+h,z+b],[x-a,y,z-b],[x+a,y,z-b],[x,y+h,z-b]],[[0,1,2],[4,3,5]],muro);
  for(const v of [-1,1]){
    const E=[x+v*(a+2),y-1.2], C=[x,y+h+.8], P=(f,zz)=>[E[0]+(C[0]-E[0])*f,E[1]+(C[1]-E[1])*f,zz];
    const righe=6;
    for(let r=0;r<righe;r++){ const f0=r/righe, f1=(r+1)/righe, alta=r>=righe-2;
      S.poly([P(f0,z+b+2),P(f0,z-b-2),P(f1,z-b-2),P(f1,z+b+2)],alta?(r===righe-1?'#ffffff':'#e6effa'):tinta(col,r%2?-.14:.04),{bias:1+r*.02,w:.45});
      if(!alta) for(let k=0;k<7;k++){ const zz=z-b+(k+(r%2?.5:0))*d/6.5; S.line(P(f0,zz),P(f1,zz),tinta(col,-.45),.35,1.3); } }
    for(let k=0;k<9;k++){ const zz=z-b-1+k*(d+2)/8, l=1.1+(k*5%4)*.7; S.line([E[0],E[1],zz],[E[0],E[1]-l,zz],'#cfeaff',.65,1.5); }
    for(let i=1;i<6;i++) lucina(S,E[0]+(C[0]-E[0])*i/6,E[1]+(C[1]-E[1])*i/6-.6,z+b+2.8,i+(v>0?2:0),.9,2.6);
  }
  S.line([x,y+h+1.2,z+b+2.2],[x,y+h+1.2,z-b-2.2],'#ffffff',2,2);
}
function camino(S,x,y,z,t){ S.box(x,y,z,6,13,6,ROSSO,{bias:2}); S.box(x,y+13,z,7.6,2,7.6,PIETRA,{bias:3}); S.box(x,y+15,z,6.4,1.2,6.4,NEVE,{bias:3.5}); fumo(S,x,y+17,z,t); }
function staccionata(S,x0,z0,x1,z1,n=7){
  for(const y of [2.2,4.6]) S.line([x0,y,z0],[x1,y,z1],'#6b3f1f',.9,.4);
  for(let i=0;i<=n;i++){ const f=i/n, x=x0+(x1-x0)*f, z=z0+(z1-z0)*f; S.line([x,0,z],[x,6,z],LEGNO,1.5,.8); S.ball(x,6.5,z,1.05,'#ffffff',{w:0,bias:1.4}); }
}
function pacco(S,x,y,z,l,c,n=ORO){ S.box(x,y,z,l,l*.8,l,c,{bias:1,deco:{0:[win(.42,0,.16,1,n,'x')],1:[win(.42,0,.16,1,n,'x')],3:[win(.42,0,.16,1,n,'x')]}});
  [-1,1].forEach(v=>S.ball(x+v*l*.16,y+l*.9,z,l*.14,n,{bias:3})); }
function stella(S,x,y,z,r,col='#ffe27a'){ const t=performance.now()/1000;
  S.poly([...Array(10).keys()].map(i=>{ const a=i*Math.PI/5+Math.PI/2, q=i%2?r*.45:r; return [x+Math.cos(a)*q,y+Math.sin(a)*q,z]; }),luce(col),{bias:8,w:.5});
  S.glow(x,y,z,r*(3+.6*Math.sin(t*3)),col,.7); }
function muso(S,x,y,z,r){ [-1,1].forEach(v=>S.ball(x+v*r*.45,y+r*.2,z+r*.85,r*.16,INK,{flat:true,w:0,bias:2})); }
function quadrupede(S,col,{corna=false,orecchie=3,t=0,china=0}={}){ // guarda verso +x
  [[-4,-2],[-3,2],[3,-2],[4,2]].forEach(([x,z])=>{ S.line([x,5,z],[x,0,z],tinta(col,-.25),1.7,-.3); S.ball(x,.6,z,1,INK,{flat:true,w:0}); });
  S.ball(-3,6.5,0,3.8,col); S.ball(0,6.6,0,3.7,col,{w:0,bias:.2}); S.ball(3,6.8,0,3.6,col,{w:0,bias:.4});
  const hx=7.4, hy=11-china*5+Math.sin(t*1.7)*.4;
  S.line([4,8,0],[hx,hy,0],col,3.6,.8); S.ball(hx,hy,0,2.9,col,{bias:1.4}); S.ball(hx+2.4,hy-.9,0,1.8,tinta(col,.25),{bias:1.8});
  [-1.9,1.9].forEach(z=>{ S.line([hx-.6,hy+2,z*.7],[hx-1.4,hy+2+orecchie,z],col,1.2,1.6); S.ball(hx+1.1,hy+.7,z,.45,INK,{flat:true,w:0,bias:3});
    if(corna){ S.line([hx,hy+2.4,z*.5],[hx+1,hy+6,z],CREMA,.9,2.4); S.line([hx+.6,hy+4.4,z*.8],[hx+2.6,hy+5.4,z],CREMA,.7,2.4); } });
  S.line([-6.4,7.5,0],[-8.2,4+Math.sin(t*3)*1,0],tinta(col,-.2),1.1);
}
function pinguino(S,k=1,ali=0){
  S.ball(0,4*k,0,3.8*k,'#1f2a44'); S.ball(0,3.8*k,1.5*k,2.8*k,'#f6f9ff',{w:0,bias:1.6}); S.ball(0,9*k,0,2.9*k,'#1f2a44',{bias:.8});
  [-1,1].forEach(v=>{ S.ball(v*1*k,9.5*k,2.5*k,.75*k,'#ffffff',{flat:true,w:0,bias:2}); S.ball(v*1*k,9.5*k,3*k,.38*k,INK,{flat:true,w:0,bias:2.4});
    S.line([v*3.2*k,6*k,0],[v*(4.6+ali)*k,(2.6+ali*2.4)*k,.4*k],'#1f2a44',1.9*k,.5); S.ball(v*1.6*k,.5*k,2*k,1.1*k,'#ff9a1f',{bias:2}); });
  S.line([0,8.6*k,2.8*k],[0,8.2*k,4.6*k],'#ff9a1f',1.2*k,3);
  S.prism(0,6.4*k,0,3*k,2.8*k,1.1*k,12,ROSSO,{w:.3,bias:1.7}); S.prism(0,11.2*k,0,2*k,0,3*k,10,ROSSO,{w:.35,bias:1.8}); S.ball(0,14.4*k,0,.8*k,'#ffffff',{bias:3});
}

/* ---------- i 10 nuovi modellini ---------- */
const NUOVI=[
['Stazioncina','Il trenino merci va e viene, la campanella suona',(S,t)=>{
  base(S);
  S.box(-8,0,-14,40,22,20,'#c8553d',{deco:{0:[porta(VERDE),...finestra(.09,.28,.2,.4),...finestra(.71,.28,.2,.4)],1:finestra(.3,.3,.4,.4,VERDE),3:finestra(.3,.3,.4,.4,VERDE),2:[...finestra(.18,.3,.2,.4),...finestra(.62,.3,.2,.4)]}});
  tetto(S,-8,22,-14,40,15,20,VERDE,CREMA); camino(S,-19,26,-18,t);
  S.prism(-8,24,-3.4,5,5,.8,4,CREMA,{rot:TAU/8,bias:3});                      // targa
  { const c=[-8,29,-3]; S.ball(...c,4.6,'#fbf7ee',{bias:6}); for(let i=0;i<12;i++){ const a=i/12*TAU; S.ball(c[0]+Math.cos(a)*3.5,c[1]+Math.sin(a)*3.5,c[2]+4.7,.3,INK,{flat:true,w:0,bias:7}); }
    [[t*.8,3.4,.6],[t*.066,2.3,.9]].forEach(([a,l,w])=>S.line([c[0],c[1],c[2]+4.8],[c[0]+Math.sin(a)*l,c[1]+Math.cos(a)*l,c[2]+4.8],INK,w,8)); }
  S.box(-8,0,2,48,2.2,11,PIETRA,{bias:-4});
  for(let x=-38;x<=38;x+=5.4) S.line([x,.4,13],[x,.4,25],'#5a3a22',1.9,-5);
  [15.5,22.5].forEach(z=>S.line([-39,1,z],[39,1,z],'#c9ced6',1,-4));
  const x=Math.sin(t*.55)*17;
  S.push({x,z:19},()=>{ S.box(8,3,0,15,7,8,BLU,{bias:2,deco:{0:[win(.12,.4,.2,.36),win(.42,.4,.2,.36),win(.72,.4,.2,.36)]}}); S.box(8,10,0,16,1.4,9,NEVE,{bias:3});
    S.box(-9,3,0,13,6,8,ROSSO,{bias:2}); S.box(-13,9,0,6,7,8,ROSSO,{bias:3,deco:{0:[win(.2,.25,.6,.55)]}}); S.box(-13,16,0,8,1.4,9,INK,{bias:4});
    S.prism(-5,9,0,1.8,2.6,6,10,INK,{bias:4});
    [-14,-5,3,13].forEach(w=>{ S.ball(w,2.6,4.6,2.5,'#26202a',{bias:5}); S.ball(w,2.6,4.8,.8,ORO,{flat:true,w:0,bias:6}); S.line([w,2.6,5],[w+Math.cos(x*.4)*2,2.6+Math.sin(x*.4)*2,5],ORO,.5,7); });
    S.line([-2,5,0],[1,5,0],INK,1.2); pacco(S,5,11.4,0,5,VERDE); pacco(S,11,11.4,0,4,ROSSO); });
  fumo(S,x-5,16,19,t*1.8);
  S.push({x:21,z:3},()=>persona(S,0,2,0,VERDE,{k:.95,braccio:.5+.5*Math.sin(t*4),berretto:BLU}));
  persona(S,-27,2,3,'#7c3aed',{k:.85}); pacco(S,-21,2.2,4,4,ORO,ROSSO);
  { const a=Math.sin(t*6)*.5; S.line([30,0,-4],[30,22,-4],INK,1.4); S.push({x:30,y:22,z:-4,rz:a},()=>S.prism(0,-6,0,3.4,1.4,5,12,ORO)); S.line([30,22,-4],[33,22,-4],INK,1.2); }
  lampione(S,36,6); abete(S,-33,-12,28,t,true); abete(S,31,-18,32); neve(S,t);
}],
['Lo Schiaccianoci','La ballerina fa piroette, il soldatino marcia',(S,t)=>{
  base(S); S.prism(0,0,0,34,34,4,32,LEGNO,{layer:0}); S.prism(0,4,0,31,31,.6,32,'#f2c6d4',{layer:0});
  S.box(0,4,-22,50,42,3,'#4b2a6b',{liscio:true,bias:-6,deco:{0:[win(.34,.25,.32,.55,luce('#9fd0ff'),'f'),...[...Array(16).keys()].map(i=>win((i*.618)%.92+.02,(i*.37)%.85+.05,.025,.03,'#fff3a6','x'))]}});
  [-1,1].forEach(v=>{ for(let i=0;i<4;i++) S.line([v*(24-i*2.2),46,-19],[v*(25-i*.6),6,-19],i%2?'#a3122b':'#d3182f',3.4,2); S.ball(v*23.5,24,-18,2,ORO,{bias:4}); S.line([v*27,4,-18],[v*27,48,-18],ORO,2.2,3); });
  S.box(0,45,-20,58,6,5,ROSSO,{liscio:true,bias:2}); for(let i=0;i<13;i++){ S.ball(-24+i*4,45,-17,2,'#d3182f',{bias:4}); lucina(S,-24+i*4,51.5,-17.5,i,1.1,5); }
  stella(S,0,57,-18,5.5);
  { const giro=t*3.4, su=.8+Math.max(0,Math.sin(t*1.7))*3;
    S.push({x:-10,y:4.6+su,z:6,ry:giro},()=>{ S.line([0,0,0],[0,8,0],'#f6d0b4',1.4); S.line([0,8,0],[4.6,6+Math.sin(t*1.7)*2,1],'#f6d0b4',1.3);
      S.prism(0,7,0,8.5,2,3.4,18,'#ff9ec4',{w:.35,bias:1}); S.prism(0,9.8,0,2.2,2.6,5,12,'#f06fa0',{bias:2});
      [-1,1].forEach(v=>{ S.line([v*2,14,0],[v*5.6,19,0],'#f6d0b4',1.1,3); S.line([v*5.6,19,0],[v*2.4,23,0],'#f6d0b4',1,3); });
      S.ball(0,17.6,0,2.7,'#f6d0b4',{bias:4}); S.ball(0,20,-.6,2.1,'#6b3d1c',{bias:3.6}); muso(S,0,17.4,0,2.7); S.ball(0,20.4,1,.8,ORO,{bias:6}); }); }
  { const m=Math.sin(t*4), x=12+Math.sin(t*.7)*7;
    S.push({x,y:4.6,z:9,ry:Math.cos(t*.7)>0?.7:-.7},()=>{ [-1,1].forEach(v=>{ const av=v*m*3; S.line([v*2,9,0],[v*2,Math.max(0,v*m)*2,av],'#f6f1e6',2.4); S.box(v*2,Math.max(0,v*m)*2,av+.6,3,2.4,4,INK,{bias:1}); });
      S.box(0,9,0,8,10,6,'#c8102e',{bias:2,deco:{0:[win(.44,.08,.12,.84,ORO,'x'),win(.14,.62,.2,.1,ORO,'x'),win(.66,.62,.2,.1,ORO,'x'),win(0,0,1,.14,INK,'x')]}});
      [-1,1].forEach(v=>{ S.line([v*4.6,18,0],[v*6,11,-v*m*2.4],'#c8102e',2.2,3); S.ball(v*6,10.4,-v*m*2.4,1.1,'#ffffff',{bias:4}); S.ball(v*4.6,18.6,0,1.7,ORO,{bias:4}); });
      S.box(0,19,0,6.4,6,5.6,'#f3c4a0',{bias:3}); muso(S,0,22,0,3.2); S.line([-2.4,20.6,3],[2.4,20.6,3],'#ffffff',1.3,5); S.box(0,19,2.6,4,1.4,1,'#ffffff',{bias:5});
      S.prism(0,25,0,3.9,3.9,7,14,INK,{bias:4}); S.prism(0,25,0,4.2,4.2,1.2,14,ORO,{bias:4.5}); S.ball(0,32.6,0,1.6,'#d3182f',{bias:6}); }); }
  S.push({x:25,z:-8},()=>abete(S,0,0,24,t,true)); pacco(S,-25,4.6,-8,8,BLU); pacco(S,-24,11,-8,5,ROSSO); pacco(S,22,4.6,18,5,VERDE);
  for(let i=0;i<12;i++){ const a=i/12*TAU; lucina(S,Math.cos(a)*34.6,2,Math.sin(a)*34.6,i,1.2,4); } neve(S,t);
}],
['Presepe','La stella cometa brilla, il bue e l’asinello si muovono',(S,t)=>{
  base(S,48,'#e6dcc3');
  S.box(0,0,-17,40,24,3,'#7a4a24',{bias:-8,deco:{0:[...[...Array(9).keys()].map(i=>win((i+1)/10,0,.008,1,'#4a2a12','x'))]}});
  [-19,19].forEach(x=>{ S.line([x,0,5],[x,23,5],'#6b3f1f',2.8,1); S.line([x,0,-15],[x,23,-15],'#6b3f1f',2.8,-1); });
  for(const v of [-1,1]){ for(let r=0;r<5;r++){ const f0=r/5,f1=(r+1)/5, P=(f,z)=>[v*23*(1-f),23+13*f,z];
      S.poly([P(f0,8),P(f0,-19),P(f1,-19),P(f1,8)],r>2?'#f4f8ff':(r%2?'#b8893a':'#cf9f48'),{bias:r*.05+3,w:.45}); }
    for(let k=0;k<12;k++){ const f=k/12; S.line([v*23*(1-f),23+13*f,8.4],[v*23*(1-f)+v*1.4,20.6+13*f,8.4],'#d9ad55',.8,5); } }
  const cx=Math.sin(t*.8)*1.2; stella(S,cx,47,2,6.5); for(let i=1;i<12;i++){ const f=i/12; S.soffio(cx+f*22,47+f*7-f*f*3+Math.sin(t*5+i)*.5,1,(1-f)*3.2+.4,'#ffe9a0',(1-f)*.85,7); }
  // mangiatoia
  S.line([-5,0,2],[3,6,2],LEGNO,1.4,1); S.line([5,0,2],[-3,6,2],LEGNO,1.4,1); S.box(0,4,2,11,4,7,'#a8672f',{bias:2});
  for(let i=0;i<22;i++){ const a=i*2.39; S.line([Math.cos(a)*5,8,2+Math.sin(a)*3],[Math.cos(a)*7,7+(i%3),2+Math.sin(a)*4.4],'#f2cf5b',.7,3); }
  S.ball(-1,9.4,2,2.6,'#ffffff',{bias:4}); S.ball(1.2,9.6,2,2.2,'#ffffff',{w:0,bias:4.2}); S.ball(-2.6,11,2.6,1.9,'#f3c4a0',{bias:5}); S.glow(0,11,3,15+2*Math.sin(t*2),'#ffe9a0',.75);
  const figura=(x,z,veste,manto,ry,china,velo)=>S.push({x,z,ry},()=>S.push({rx:china},()=>{ S.prism(0,0,0,5,2.4,11,14,veste,{w:.35}); S.prism(0,3,-1.2,4.6,2.6,9,10,manto,{w:.3,bias:-.5});
    S.ball(0,13.6,0,2.9,'#e8b48c',{bias:1}); muso(S,0,13.4,0,2.9); S.ball(0,15,-.9,3.1,velo,{bias:.6});
    S.line([-2.6,9,0],[-.6,8,3.8],manto,1.7,2); S.line([2.6,9,0],[.6,8,3.8],manto,1.7,2); S.ball(0,8,4.2,1,'#e8b48c',{bias:3}); }));
  figura(-10,5,'#c8102e','#1d4ed8',.9,.14+Math.sin(t*.9)*.03,'#eef5ff');
  figura(10.5,4,'#7a4a24','#a8672f',-.9,.07,'#6b4a30'); S.line([14,0,6],[13,19,6],'#5a3a22',1.2,3);
  S.push({x:-10,z:-9,ry:-.35},()=>quadrupede(S,'#9a8f86',{orecchie:5.5,t,china:.35+.25*Math.sin(t*.8)}));
  S.push({x:11,z:-9,ry:Math.PI+.35},()=>quadrupede(S,'#a0522d',{t:t+2,china:.35+.25*Math.sin(t*.7+2)}));
  // re magi
  [[-31,13,'#7c3aed',1.1],[-27,25,'#0f766e',.7],[30,17,'#b45309',-1]].forEach(([x,z,c,ry],i)=>S.push({x,z,ry,y:Math.max(0,Math.sin(t*1.6+i*2))*.5},()=>{
    S.prism(0,0,0,4.4,2.2,10,12,c,{w:.35}); S.ball(0,12.4,0,2.6,['#e8b48c','#8a5a3a','#d9a27a'][i],{bias:1}); muso(S,0,12.2,0,2.6); S.ball(0,10.6,1.6,1.9,['#f4f4f4','#33241a','#a0612c'][i],{w:0,bias:2});
    S.prism(0,14.4,0,2.5,3,2.6,8,ORO,{bias:3}); pacco(S,0,6,5,3.4,[ORO,ROSSO,VERDE][i],'#fff3a6'); }));
  [[20,26,0],[31,0,1]].forEach(([x,z,i])=>S.push({x,z,ry:i?2.4:-2.2},()=>{ const c=Math.max(0,Math.sin(t*1.3+i*3)); [[-2,-1.4],[-2,1.4],[2,-1.4],[2,1.4]].forEach(([a,b])=>S.line([a,3,b],[a,0,b],INK,1));
    [[-2,4,0],[1,4.4,0],[-.4,5.4,0],[0,3.8,1.6]].forEach(([a,b,d])=>S.ball(a,b,d,2.6,'#f7f4ee',{bias:.2})); S.ball(4,6-c*3,0,2,'#4a3b30',{bias:2}); muso(S,4,6-c*3,0,2); }));
  staccionata(S,22,-22,37,-6,4); abete(S,-31,-17,30); abete(S,32,-20,22); lampione(S,-37,0); neve(S,t);
}],
['Mercatino di Natale','Bancarelle, luci e clienti con i pacchetti',(S,t)=>{
  base(S);
  const banco=(x,z,ry,tenda,merce)=>S.push({x,z,ry},()=>{ S.box(0,0,0,24,10,10,LEGNO,{deco:{0:[win(.06,.12,.26,.7,'#a8672f','x'),win(.37,.12,.26,.7,'#a8672f','x'),win(.68,.12,.26,.7,'#a8672f','x')]}}); S.box(0,10,.6,26,1.4,12,CREMA,{bias:1});
    [-11.6,11.6].forEach(a=>{ S.line([a,11,5],[a,25,5],'#6b3f1f',1.5,3); S.line([a,11,-5],[a,25,-5],'#6b3f1f',1.5,-1); });
    persona(S,0,6,-3,tenda===ROSSO?VERDE:ROSSO,{k:1,braccio:.4+.4*Math.sin(t*3+x)});
    for(let i=0;i<6;i++){ const a=-12+i*4; S.poly([[a,24,8],[a+4,24,8],[a+4,31,-5],[a,31,-5]],i%2?'#f6f1e6':tenda,{bias:4,w:.5}); S.ball(a+2,23.6,8.2,2,i%2?'#f6f1e6':tenda,{bias:4.5}); }
    S.line([-12,31,-5],[12,31,-5],'#ffffff',2.4,6);
    for(let i=0;i<7;i++){ const a=-10.5+i*3.5; lucina(S,a,21,8.6,i,.9,7); merce(i,a); } corona(S,0,5,5.4); });
  banco(-17,-8,.5,ROSSO,(i,a)=>{ S.ball(a,13,4,1.5,['#e11d48','#f59e0b','#22c55e','#38bdf8'][i%4],{bias:5}); S.line([a,14.4,4],[a,15.4,4],ORO,.7,5.5); });
  banco(17,-8,-.5,VERDE,(i,a)=>{ if(i%2) bastone(S,a-1,4,17); else { S.ball(a,13.4,4,1.7,'#a8672f',{bias:5}); S.line([a-1,13.6,5.6],[a+1,13.6,5.6],'#ffffff',.5,6); } });
  { const x=Math.sin(t*.45)*20, va=Math.cos(t*.45)>0?1:-1, p=Math.sin(t*5); S.push({x,z:17,ry:va*1.2},()=>{ persona(S,0,0,0,BLU,{k:.95,passo:p*.7,braccio:.15}); pacco(S,5,3.4,1,4.4,ROSSO); });
    S.push({x:x-va*10,z:18,ry:va*1.2},()=>persona(S,0,0,0,ORO,{k:.62,passo:-p,braccio:.8,berretto:VERDE})); }
  abete(S,0,-24,40,t,true); stella(S,0,42,-24,4);
  [-34,34].forEach(x=>S.line([x,0,14],[x,34,14],'#6b3f1f',1.8,1)); ghirlanda(S,[-34,34,14],[34,34,14],8,15);
  pupazzo(S,-31,19,.85); S.prism(27,0,23,3,3.6,5,10,INK); S.glow(27,6,23,9*tremolio(t),'#ff9a1f',.9);
  for(let i=0;i<4;i++){ const f=(t*1.3+i/4)%1; S.soffio(27+Math.sin(i*3+t*6)*1.4,5+f*7,23,2*(1-f)+.4,i%2?'#ffd23b':'#ff7a1f',1-f,8); } neve(S,t);
}],
['Palla di neve','La neve turbina dentro il globo',(S,t)=>{
  { const rot=S.yaw||0;
    S.prism(0,-7,0,50.5,47.5,6,6,'#6e4224',{layer:-3,w:.6,rot}); S.prism(0,-1,0,47.5,45.5,3,6,ORO,{layer:-2.5,w:.6,rot}); S.prism(0,2,0,45.5,43,6,6,'#8a1c2b',{layer:-2,w:.6,rot}); S.prism(0,8,0,42,41,2,6,NEVE,{layer:-1.5,w:.6,rot});
    for(let i=0;i<36;i++){ const [x,z]=hexP(46.5,i/36,rot); lucina(S,x,5,z,i,1.3,3); } }
  S.push({y:10},()=>{ S.box(-6,0,-4,20,14,15,'#3b6ea8',{deco:{0:[porta(ROSSO),...finestra(.08,.4,.2,.34),...finestra(.72,.4,.2,.34)],1:finestra(.3,.34,.4,.4),3:finestra(.3,.34,.4,.4)}});
    tetto(S,-6,14,-4,20,10,15,ROSSO,CREMA); camino(S,-12,17,-7,t);
    abete(S,15,-6,32,t,true); abete(S,-23,2,20); pupazzo(S,10,13,.8); staccionata(S,-22,14,-6,20,4);
    persona(S,19,0,10,VERDE,{k:.7,braccio:.5+.5*Math.sin(t*4)}); });
  // fiocchi dentro la sfera, a spirale
  const R=38, cy=34;
  for(let i=0;i<70;i++){ const f=(i*.137+t*(.05+(i%7)*.008))%1, y=cy+30-f*52, q=Math.sqrt(Math.max(0,R*R-(y-cy)*(y-cy)))*.88*((i*.618)%1), a=i*2.39+t*(.5+(i%3)*.2);
    S.soffio(Math.cos(a)*q,y,Math.sin(a)*q,.6+(i%4)*.28,'#ffffff',Math.min(1,f*8,(1-f)*8),9); }
  // vetro: bordo e riflessi, sempre rivolti verso chi guarda
  const c=S.view([0,cy,0]), arco=(r,a0,a1,col,w,al,n=40)=>{ for(let i=0;i<n;i++){ const a=a0+(a1-a0)*i/n, b=a0+(a1-a0)*(i+1)/n;
      S.items.push({z:c[2]+60,layer:2,t:'l',A:[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,0],B:[c[0]+Math.cos(b)*r,c[1]+Math.sin(b)*r,0],col:col+al,w}); } };
  arco(R,-.62,Math.PI+.62,'#dff4ff',1.1,'cc'); arco(R-1.6,-.5,Math.PI+.5,'#bfe6ff',1.6,'44'); arco(R-5,1.9,2.75,'#ffffff',2.6,'bb',12); arco(R-5,2.9,3.05,'#ffffff',2.4,'bb',3); arco(R-5,-.2,.25,'#ffffff',1.4,'77',8);
  S.items.push({z:c[2]+59,layer:2,t:'s',p:c,r:R,col:'#9fd4ff',al:.1});
  fiocchetto(S,0,4,38.6,1.8);
}],
['Babbo sul tetto','Babbo Natale scende nel camino con il sacco',(S,t)=>{
  base(S);
  S.box(-3,0,-6,42,24,28,'#e3c9a0',{deco:{0:[porta('#8f1230'),...finestra(.09,.32,.2,.38,VERDE),...finestra(.71,.32,.2,.38,VERDE)],1:finestra(.3,.32,.4,.4,VERDE),3:finestra(.3,.32,.4,.4,VERDE),2:[...finestra(.18,.32,.2,.38),...finestra(.62,.32,.2,.38)]}});
  tetto(S,-3,24,-6,42,22,28,'#9b2335','#e3c9a0'); stella(S,-3,38,9.4,3.6); corona(S,-3,19,8.4);
  const cx=9, cz=2; S.box(cx,30,cz,10,16,10,ROSSO,{bias:5}); S.box(cx,46,cz,12,2,12,PIETRA,{bias:5.5});
  { const c=(t*.16)%1, giu=c<.35?0:c<.6?liscio((c-.35)/.25):c<.75?1:1-liscio((c-.75)/.25), y=48-giu*15, agita=Math.sin(t*6);
    if(giu<.98){ S.push({x:cx,y,z:cz},()=>{ S.prism(0,0,0,4.4,3.4,8,12,'#d3182f',{bias:8}); S.line([-4,3,3.8],[4,3,3.8],INK,1.6,10); S.ball(0,3,4.2,.9,ORO,{flat:true,w:0,bias:11});
        S.ball(0,11,0,3.2,'#f3c4a0',{bias:10}); muso(S,0,11,0,3.2); [[-2,9],[0,8],[2,9],[-1,7],[1,7]].forEach(([a,b])=>S.ball(a,b,3,1.5,'#ffffff',{w:0,flat:true,bias:13})); S.prism(0,13,0,3.4,3.4,1.2,12,NEVE,{bias:11}); S.line([0,14,0],[4,17,0],'#d3182f',3.2,12); S.ball(5,16.4,0,1.3,NEVE,{bias:13});
        S.line([3.4,6,0],[7,10+agita*3,1],'#d3182f',2.4,12); S.ball(7.4,10.8+agita*3,1,1.3,'#ffffff',{bias:13}); S.ball(-6.6,6,-1,4.6,'#8a5a30',{bias:9}); S.line([-6.6,10,-1],[-3,6,2],'#6b3f1f',1.4,12); pacco(S,-7.4,9.4,-1,3.4,VERDE); }); }
    for(let i=0;i<14;i++){ const f=(t*.9+i/14)%1, a=i*2.4, attivo=c>.36&&c<.9; if(attivo) S.soffio(cx+Math.cos(a)*f*9,48+Math.sin(f*Math.PI)*7+f*4,cz+Math.sin(a)*f*8,1.4*(1-f)+.3,i%2?'#ffe27a':'#ffffff',1-f,16); } }
  S.push({x:27,z:20,ry:-.5},()=>quadrupede(S,'#9c6232',{corna:true,t})); S.glow(36,10,24,5+2*brillio(t,2),'#ff3b3b',.9); S.ball(36.2,10,24.6,1.2,'#ff2d2d',{flat:true,bias:9});
  S.box(-27,1.5,19,14,5,8,ROSSO,{deco:{0:[win(.06,.12,.88,.14,ORO,'x')]}}); [16,22.5].forEach(z=>{ S.line([-35,.8,z],[-20,.8,z],ORO,1.1,1); S.line([-20,.8,z],[-18.5,3.6,z],ORO,1.1,1); });
  pacco(S,-30,6.5,19,5,BLU); pacco(S,-24,6.5,19,4,VERDE); abete(S,-33,-10,32,t,true); abete(S,32,-14,24); lampione(S,10,24); neve(S,t);
}],
['Igloo dei pinguini','I pinguini dondolano e scivolano sul ghiaccio',(S,t)=>{
  base(S,48,'#d9ecfb');
  const R=21, piani=6;
  for(let i=0;i<piani;i++){ const a=i/piani*Math.PI/2, b=(i+1)/piani*Math.PI/2;
    S.prism(-9,R*Math.sin(a),-10,R*Math.cos(a),i===piani-1?3:R*Math.cos(b),R*(Math.sin(b)-Math.sin(a)),18,i%2?'#e3f0fc':'#f6fbff',{rot:i%2*TAU/36,w:.4,sides:()=>[[[[.5,0],[.5,1]],'#9dbfd9','l']]}); }
  S.box(-9,0,11,13,10,8,'#e9f4ff',{bias:3,deco:{0:[[[[.2,0],[.8,0],[.8,.55],[.65,.78],[.5,.84],[.35,.78],[.2,.55]],'#1d3557']]}}); S.box(-9,10,11,14,2,9,NEVE,{bias:4}); S.glow(-9,5,16,9*tremolio(t),'#ffb347',.75);
  S.prism(20,0,9,17,17,.8,24,'#8fd3f4',{layer:0}); for(let i=0;i<6;i++){ const a=i*1.1; S.line([20+Math.cos(a)*6,1,9+Math.sin(a)*6],[20+Math.cos(a+.5)*12,1,9+Math.sin(a+.5)*12],'#ffffff',.6,-4); }
  { const a=t*1.5, x=20+Math.cos(a)*11, z=9+Math.sin(a)*11;
    for(let k=1;k<10;k++){ const q=a-k*.13; S.soffio(20+Math.cos(q)*11,1.6,9+Math.sin(q)*11,1.6*(1-k/10)+.3,'#ffffff',.8*(1-k/10),2); }
    S.push({x,y:2.6,z,ry:-a},()=>S.push({rx:1.38},()=>S.push({y:-5},()=>pinguino(S,.9,1.2)))); }
  [[-31,15,.5,1],[-23,23,.15,.7],[5,25,-.2,.85]].forEach(([x,z,ry,k],i)=>{ const p=Math.sin(t*4+i*2); S.push({x:x+(i===2?Math.sin(t*.6)*6:0),z,ry,y:Math.abs(p)*.5},()=>S.push({rz:p*.13},()=>pinguino(S,k,Math.max(0,Math.sin(t*2+i*3))*1.6))); });
  S.push({x:-9,y:21,z:-10},()=>pinguino(S,.85,.8+.8*Math.sin(t*7)));
  S.line([14,0,-22],[14,26,-22],'#c8102e',1.8); for(let i=0;i<7;i++) S.line([13,3+i*3.2,-21.6],[15,4.6+i*3.2,-21.6],'#ffffff',1.1,1);
  S.poly([[14,26,-22],...[1,2,3,4].map(i=>[14+i*3,26+Math.sin(t*5-i)*1.2,-22]),...[4,3,2,1].map(i=>[14+i*3,20+Math.sin(t*5-i)*1.2,-22])],ROSSO,{bias:2}); stella(S,20,23,-21.4,2.2);
  abete(S,31,-17,30,t,true); abete(S,-34,-14,18); pacco(S,19,0,28,5,ROSSO); pacco(S,25,0,27,4,VERDE); neve(S,t);
}],
['Torre dell’orologio','Le lancette girano e a tratti escono i campanari',(S,t)=>{
  base(S);
  S.box(0,0,-6,24,14,22,PIETRA,{deco:{0:[porta('#5a2f18')],1:finestra(.35,.25,.3,.5),3:finestra(.35,.25,.3,.5)}}); S.box(0,14,-6,26,2,24,NEVE,{bias:1});
  S.box(0,16,-6,19,30,17,'#c8553d',{deco:{0:[...finestra(.35,.16,.3,.2)],1:[...finestra(.35,.16,.3,.2),...finestra(.35,.6,.3,.2)],3:[...finestra(.35,.16,.3,.2),...finestra(.35,.6,.3,.2)]}});
  corona(S,0,32,3);
  S.box(0,46,-6,23,2,21,CREMA,{bias:2}); S.box(0,48,-6,19,17,17,CREMA,{liscio:true,bias:2});
  const faccia=(ry)=>S.push({y:56.5,z:-6,ry},()=>{ const z=8.9, P=(a,r,d=0)=>[Math.sin(a)*r,Math.cos(a)*r,z+d];
    if(S.view([0,0,10])[2]<=S.view([0,0,0])[2]+1) return;
    S.poly([...Array(28).keys()].map(i=>P(i/28*TAU,7.6)),ORO,{bias:6}); S.poly([...Array(28).keys()].map(i=>P(i/28*TAU,6.4,.2)),'#fffaf0',{bias:6.4});
    for(let i=0;i<12;i++) S.line(P(i/12*TAU,4.9,.4),P(i/12*TAU,5.9,.4),INK,i%3?.45:.9,7);
    S.line(P(0,0,.6),P(t*1.1,5.2,.6),INK,.7,8); S.line(P(0,0,.7),P(t*.092+1,3.4,.7),INK,1.2,8.2); S.ball(0,0,z+1,.8,ROSSO,{flat:true,w:0,bias:9}); });
  [0,Math.PI/2,Math.PI,-Math.PI/2].forEach(faccia);
  S.box(0,65,-6,23,2,21,NEVE,{bias:3}); S.prism(0,67,-6,15,0,20,4,'#2f5d50',{rot:TAU/8,bias:3}); for(let k=1;k<4;k++){ const r=15*(1-k*.22); [[-1,1],[1,1]].forEach(([a])=>S.line([a*r*.7,67+20*k*.22,-6+r*.7],[0,67+20*k*.22,-6+r*.7],'#1f4036',.6,5)); }
  stella(S,0,89,-6,3.4);
  { const fuori=liscio((Math.sin(t*.7)+.2)*2), z=2+fuori*7; S.box(0,17,3.4,17,1.6,3+fuori*8,LEGNO,{bias:5});
    [-4.5,4.5].forEach((x,i)=>S.push({x,y:18.6,z:z-1,ry:i?-.6:.6},()=>persona(S,0,0,0,i?VERDE:ROSSO,{k:.62,braccio:.5+.5*Math.sin(t*9+i*Math.PI)*fuori})));
    const a=Math.sin(t*9)*.45*fuori; S.push({y:28,z:z-1,rz:a},()=>S.prism(0,-5,0,3,1.2,4.4,12,ORO,{bias:9})); }
  ghirlanda(S,[-12,14,5.6],[12,14,5.6],3,8); lampione(S,-22,14); lampione(S,22,14);
  { const a=t*.6; S.push({x:Math.cos(a)*29,z:Math.sin(a)*29-4,ry:-a},()=>persona(S,0,0,0,BLU,{k:.85,passo:Math.sin(t*5)*.8,braccio:.3,berretto:ORO})); }
  abete(S,-30,-14,34,t,true); abete(S,31,-18,26); pupazzo(S,27,20,.8); bastone(S,-35,18); neve(S,t);
}],
['Fabbrica dei giocattoli','I regali scorrono sul nastro e gli ingranaggi girano',(S,t)=>{
  base(S);
  S.box(0,0,-14,52,30,20,'#2f7d6d',{deco:{0:[...finestra(.07,.52,.16,.3),...finestra(.42,.52,.16,.3),...finestra(.77,.52,.16,.3)],1:finestra(.3,.4,.4,.35),3:finestra(.3,.4,.4,.35),2:[...finestra(.15,.4,.2,.35),...finestra(.65,.4,.2,.35)]}});
  tetto(S,-13,30,-14,24,12,20,ROSSO,CREMA); tetto(S,13,30,-14,24,12,20,ROSSO,CREMA); camino(S,-20,33,-18,t); camino(S,21,33,-18,t+.4);
  const ruota=(x,y,r,n,v,c)=>{ const z=-3.2; for(let i=0;i<n;i++){ const a=i/n*TAU+t*v; S.line([x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,z],[x+Math.cos(a)*(r+1.8),y+Math.sin(a)*(r+1.8),z],c,2,4); }
    S.ball(x,y,z-r*.1,r,c,{bias:r*.1+4.2}); for(let i=0;i<4;i++){ const a=i/4*TAU+t*v; S.ball(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z+r,r*.18,INK,{flat:true,w:0,bias:6}); } S.ball(x,y,z+r+.2,r*.24,'#fbf7ee',{bias:7}); };
  ruota(-6,34,6,10,1.2,ORO); ruota(5.4,34,4.2,7,-1.714,'#c9ced6');
  S.box(-23,0,6,9,17,14,'#c8102e',{bias:2,deco:{0:[win(.18,.2,.64,.36,'#1d1a24','x')],1:[win(.15,.12,.7,.4,'#1d1a24','x')]}}); S.box(-23,17,6,11,2,16,ORO,{bias:3});
  for(let i=0;i<3;i++) S.ball(-26+i*3,21,13,1.3,luce(Math.floor(t*4+i)%3?'#7a4a3a':['#ff4d4d','#ffd43b','#6dff7a'][i]),{flat:true,bias:5});
  [-16,0,18].forEach(x=>{ S.line([x,0,10],[x,7,10],'#4a4f5a',1.8); S.line([x,0,2],[x,7,2],'#4a4f5a',1.8,-1); });
  S.box(5,7,6,48,2.6,10,'#3a3f4a',{liscio:true,bias:-1}); for(let i=0;i<13;i++){ const x=-18+((i*3.8+t*7)%46); S.line([x,9.9,2],[x,9.9,10],'#6b7280',.7,.2); }
  [-18,28].forEach(x=>{ S.ball(x,8,11.4,2.2,'#c9ced6',{bias:3}); S.line([x,8,13.8],[x+Math.cos(t*4)*1.8,8+Math.sin(t*4)*1.8,13.8],INK,.8,6); });
  for(let i=0;i<4;i++){ const f=(t*.16+i/4)%1, x=-17+f*43; pacco(S,x,10,6,6,[ROSSO,BLU,VERDE,'#e8588a'][i],i%2?'#ffffff':ORO); }
  S.push({x:3,z:-2},()=>persona(S,0,2,0,VERDE,{k:.8,braccio:.5+.5*Math.sin(t*7)})); S.push({x:16,z:18,ry:3},()=>persona(S,0,0,0,ROSSO,{k:.8,braccio:.5+.5*Math.sin(t*5+2),berretto:VERDE}));
  S.prism(32,0,9,6,8,8,10,'#a8672f'); pacco(S,30,8,9,4,ORO,ROSSO); S.ball(34,11,9,2.6,'#a0612c',{bias:3}); S.ball(34,14.6,9,1.9,'#a0612c',{bias:4}); [-1.5,1.5].forEach(v=>S.ball(34+v,16.4,9,.8,'#a0612c',{bias:3.8})); muso(S,34,14.6,9,1.9);
  corona(S,0,9,-3.4); abete(S,-34,-14,26,t,true); abete(S,34,-16,22); bastone(S,-35,22); lampione(S,-6,26); neve(S,t);
}],
['Battaglia di palle di neve','Le palle di neve volano tra i fortini',(S,t)=>{
  base(S);
  [-25,25].forEach((x,k)=>{ for(let r=0;r<3;r++) for(let i=0;i<4-(r===2?1:0);i++) S.box(x,r*4.4,-9+i*6.4+(r%2?3.2:0),6,4.2,6,r%2?'#e3effb':'#f7fbff',{bias:r*.1});
    const bx=x+(k?8:-8); S.line([bx,0,-8],[bx,26,-8],'#6b3f1f',1.4); const v=k?-1:1;
    S.poly([[bx,26,-8],[bx+v*5,25+Math.sin(t*6+k)*1.2,-8],[bx+v*10,23+Math.sin(t*6+k-1.4)*1.4,-8],[bx+v*5,20+Math.sin(t*6+k)*1.2,-8],[bx,19,-8]],k?BLU:ROSSO,{bias:2}); });
  const lati=[[-1,0,ROSSO],[-1,11,ORO],[1,.5,BLU],[1,10,VERDE]];
  lati.forEach(([lato,z,c],i)=>{ const f=(t*.6+i*.263)%1, lancio=f<.18?liscio(f/.18):1-liscio((f-.18)/.3), giu=Math.max(0,Math.sin(t*1.9+i*2.1))*1.6;
    S.push({x:lato*(17+(i%2)*2),y:-giu*(f>.5?1:0),z:z-3,ry:-lato*1.2},()=>persona(S,0,0,0,c,{k:.9,braccio:lancio*1.1,berretto:[VERDE,ROSSO,ORO,BLU][i]}));
    if(f>.14&&f<.74){ const u=(f-.14)/.6, a=lato*14, b=-lato*16, x=a+(b-a)*u, y=13+Math.sin(u*Math.PI)*(15+i*3)-u*3, zz=z-3+Math.sin(i*2)*3*u;
      S.ball(x,y,zz,2,'#ffffff',{bias:10}); for(let q=1;q<5;q++){ const v=Math.max(0,u-q*.035); S.soffio(a+(b-a)*v,13+Math.sin(v*Math.PI)*(15+i*3)-v*3,zz,1.7-q*.3,'#ffffff',.6-q*.11,9); } }
    if(f>=.74&&f<.94){ const u=(f-.74)/.2; for(let q=0;q<9;q++){ const a=q*.7; S.soffio(-lato*16+Math.cos(a)*u*7,10+Math.sin(a)*u*7-u*u*5,z-3+Math.sin(q*3)*u*5,1.6*(1-u)+.4,'#ffffff',1-u,12); } } });
  pupazzo(S,0,-15,1.3); abete(S,-16,-28,30,t,true); abete(S,17,-27,24); abete(S,35,16,20); abete(S,-34,19,18);
  for(let i=0;i<9;i++){ const a=i*2.4; S.ball(-7+Math.cos(a)*4,1.2+(i>5?2:0),23+Math.sin(a)*2.4,1.8,'#ffffff',{bias:i>5?2:0}); }
  staccionata(S,-18,30,-34,20,4); lampione(S,24,24); neve(S,t);
}]
];
VILLAGGIO.MODELLI.push(...NUOVI);
NOMI_BREVI.push('Stazioncina','Schiaccianoci','Presepe','Mercatino','Palla di neve','Babbo sul tetto','Pinguini','Orologio','Giocattoli','Palle di neve');
})();
