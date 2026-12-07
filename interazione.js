"use strict";
/* ============================================================
   TRASCINAMENTO
   ============================================================ */
function posizione(e){ const r=front.getBoundingClientRect(); return {x:(e.clientX-r.left)/zoom.z,y:(e.clientY-r.top)/zoom.z,dentro:(()=>{ const s=scene.getBoundingClientRect(); return e.clientX>=s.left&&e.clientX<=s.right&&e.clientY>=s.top&&e.clientY<=s.bottom; })()}; }
function suAlbero(kind,x,y){ // coordinate albero valide, oppure null
  let u=(x-T.x)/T.w, v=(y-T.y)/T.h;
  if(kind==='star') return v>-.2&&v<.35&&Math.abs(u-.5)<.25 ? {x:.502,y:Y_PUNTALE} : null;
  if(v<-.04||v>.97) return null;
  const margine=kind==='gar'?.14:.07;
  if(Math.abs(u-.5)>raggio(clamp(v,0,.93))+margine) return null;
  v=clamp(v,.07,.91);
  if(kind==='gar') return {x:.5,y:clamp(v,.1,.9)};
  const r=raggio(v);
  return {x:clamp(u,.5-r,.5+r),y:v};
}

const nuovoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function aggiungi(modello,x,y){
  if(io===null){ apriCoppia(); return; }
  if(modello.kind==='model'){ const q=suStanza(x,y); mettiModello(modello,q.x,q.y); return; }
  const pos=suAlbero(modello.kind,x,y);
  if(!pos){ avviso(modello.kind==='star'?'Il puntale va in cima all\'albero 👑':'Appoggialo sui rami dell\'albero 🎄',1800); return; }
  const it={...modello,...pos,id:nuovoId(),owner:io,t:Date.now()};
  delete it.scala;
  if(it.kind==='star'){
    if(oggi()<25){ avviso('Il puntale si mette il 25 dicembre 👑'); return; }
    stato.items.filter(i=>i.kind==='star'&&i.id!=='puntale').forEach(togli);
    it.id='puntale'; it.day=25;
  } else {
    const g=giornoLibero();
    if(!g){ avviso(oggi()===0?'Il calendario si apre il 1° dicembre 🎄':oggi()<25?`Per oggi hai finito! Torna domani per altri ${ADDOBBI_AL_GIORNO} addobbi 🌙`:'Hai usato tutti gli addobbi. Puoi spostarli o toglierli ✨'); return; }
    it.day=g;
  }
  metti(it); anima(it,true); scossa(it.x,it.y,it);
  if(!stato.letti.includes(it.day)){ stato.letti.push(it.day); salva(); avviso(MESSAGGI[it.day-1],5200); }
  aggiorna();
}
function scossa(u,v,escluso){ // fa dondolare gli addobbi vicini
  stato.items.forEach(i=>{
    if(i===escluso||i.kind==='gar'||i.kind==='wagon'||i.kind==='model') return;
    const d=Math.hypot(i.x-u,(i.y-v)*1.5);
    if(d<.2) anima(i,false).vel+=(i.x<u?-1:1)*(.2-d)*14;
  });
}
function trova(x,y){
  for(let n=stato.items.length-1;n>=0;n--){
    const i=stato.items[n]; if(i.kind==='gar'||i.kind==='wagon'||i.kind==='model') continue;
    if(Math.hypot(px(i.x)-x,py(i.y)-y)<Math.max(18,dimensione(i)*.48)) return i;
  }
  for(let n=stato.items.length-1;n>=0;n--){
    const i=stato.items[n]; if(i.kind!=='gar') continue;
    if(anima(i,false).base.some(p=>p.davanti&&Math.hypot(p.x-x,p.y-y)<18)) return i;
  }
  return null;
}

function fantasma(src){ const el=document.createElement('img'); el.className='ghost'; el.src=src; document.body.appendChild(el); return el; }
const AVVISO_ZOOM='Per modificare torna alla vista totale 🔍';
function trascina(e,{modello,esistente}){
  const kind=modello.kind, ghost=fantasma(srcSprite(kind,modello.type,modello.color));
  const alza=e.pointerType==='touch'?48:0, id=e.pointerId; // sopra il dito
  const partenza=e.partenzaY??e.clientY;
  const spostaFilo=ev=>({x:.5,y:clamp(esistente.y+(ev.clientY-partenza)/(T.h*zoom.z),.1,.9)});
  // per i modellini già in stanza ricordo dove li hai afferrati
  const presa=esistente&&kind==='model'?(()=>{ const r=front.getBoundingClientRect(), q=suSchermo(esistente.x,esistente.y); return {x:q.x-(e.partenzaX-r.left)/zoom.z, y:q.y-(e.partenzaY-r.top)/zoom.z}; })():null;
  const meta=p=>presa?suStanza(p.x+presa.x,p.y+presa.y):suStanza(p.x,p.y-alza/zoom.z);
  const muovi=ev=>{
    if(ev.pointerId!==id) return;
    ghost.style.left=ev.clientX+'px'; ghost.style.top=(ev.clientY-alza)+'px';
    const p=posizione(ev), filo=esistente&&kind==='gar';
    if(kind==='model'){ const q=meta(p); anteprimaPos=p.dentro?{kind,X:q.x,Y:q.y,m:modello.m}:null; return; }
    const q=p.dentro&&kind==='gar'?(filo?spostaFilo(ev):suAlbero(kind,p.x,p.y-alza/zoom.z)):null;
    ghost.style.display=filo&&p.dentro?'none':''; // sull'albero basta la traccia tratteggiata
    anteprimaPos=q?{...modello,...q}:null;
  };
  const fine=ev=>{
    if(ev.pointerId!==id) return;
    removeEventListener('pointermove',muovi); removeEventListener('pointerup',fine); removeEventListener('pointercancel',fine);
    ghost.remove(); anteprimaPos=null; trascinato=null;
    if(ev.type==='pointercancel') return;
    if(zoom.z>1.001){ avviso(AVVISO_ZOOM,2200); return; }
    const p=posizione(ev), x=p.x, y=p.y-alza/zoom.z;
    if(kind==='model'){
      const pr=document.getElementById('panel').getBoundingClientRect(), nelPannello=ev.clientX>=pr.left&&ev.clientX<=pr.right&&ev.clientY>=pr.top&&ev.clientY<=pr.bottom;
      const ora=esistente&&stato.items.find(i=>i.id===esistente.id);
      if(esistente&&!ora) return;
      if(nelPannello){ if(ora) rimuoviModello(ora); return; }
      if(!p.dentro) return;
      if(io===null){ apriCoppia(); return; }
      const q=meta(p); mettiModello(modello,q.x,q.y,ora); return;
    }
    if(!esistente){ if(p.dentro) aggiungi(modello,x,y); return; }
    const r=document.getElementById('panel').getBoundingClientRect();
    const attuale=stato.items.find(i=>i.id===esistente.id);
    if(!attuale) return; // nel frattempo l'ha tolto l'altra persona
    if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom){
      if(attuale.owner!==io && kind!=='star') avviso(`Questo l'ha messo ${NOMI[attuale.owner]}: puoi solo spostarlo 💕`);
      else { togli(attuale); avviso('Rimesso nella scatola 📦',1500); }
    } else {
      const q=kind==='gar'?(p.dentro?spostaFilo(ev):null):suAlbero(kind,x,y);
      if(q){ const spostato={...attuale,...q,t:Date.now()}; metti(spostato); anima(spostato,true); scossa(q.x,q.y,spostato); }
    }
    aggiorna();
  };
  addEventListener('pointermove',muovi); addEventListener('pointerup',fine); addEventListener('pointercancel',fine);
  muovi(e);
}

let timerFumetto;
function rimuoviModello(it){
  if(it.owner!==io){ avviso(`Questo l'ha messo ${NOMI[it.owner]}: puoi spostarlo e girarlo 💕`); return; }
  togli(it); avviso('Rimesso nella scatola 📦',1500); aggiorna();
}
function fumettoModello(id,x,y){
  const f=document.getElementById('fumetto'), it=stato.items.find(i=>i.id===id); if(!it) return;
  const gira=v=>()=>{ const a=stato.items.find(i=>i.id===id); if(!a) return; angoli[a.m]=+(a.yaw+v).toFixed(3); metti({...a,yaw:angoli[a.m],t:Date.now()}); riarma(); };
  const riarma=()=>{ clearTimeout(timerFumetto); timerFumetto=setTimeout(chiudiFumetto,6000); };
  const b=(testo,fn,cls='btn')=>{ const n=el('button',cls,testo); n.onclick=fn; return n; };
  const riga=el('div'); riga.style.cssText='display:flex;gap:6px';
  riga.append(b('↺ Gira',gira(-Math.PI/8)),b('Gira ↻',gira(Math.PI/8)));
  f.replaceChildren(el('div','',`${NOMI_BREVI[it.m]} · messo da ${it.owner===io?'te':NOMI[it.owner]}`),riga);
  if(it.owner===io) f.append(b('🗑️ Rimuovi',()=>{ chiudiFumetto(); const a=stato.items.find(i=>i.id===id); if(a) rimuoviModello(a); },'btn red'));
  f.classList.add('show');
  const meta=f.offsetWidth/2+6;
  f.style.left=clamp(x,meta,innerWidth-meta)+'px'; f.style.top=Math.max(y-24,f.offsetHeight+6)+'px';
  riarma();
}
function chiudiFumetto(){ document.getElementById('fumetto').classList.remove('show'); clearTimeout(timerFumetto); }
function apriFumetto(it,x,y){
  const f=document.getElementById('fumetto'), tuo=it.owner===io||it.kind==='star';
  f.replaceChildren(el('div','',`Messo da ${it.owner===io?'te':NOMI[it.owner]} · ${it.day} dic`));
  if(tuo){
    const b=el('button','btn red','🗑️ Rimuovi');
    b.onclick=()=>{
      chiudiFumetto();
      const attuale=stato.items.find(i=>i.id===it.id);
      if(attuale){ togli(attuale); avviso('Rimesso nella scatola 📦',1500); aggiorna(); }
    };
    f.append(b);
  } else f.append(el('div','','Può toglierlo solo chi l\'ha messo 💕'));
  f.classList.add('show');
  const meta=f.offsetWidth/2+6;
  f.style.left=clamp(x,meta,innerWidth-meta)+'px';
  f.style.top=Math.max(y-22,f.offsetHeight+6)+'px';
  clearTimeout(timerFumetto); timerFumetto=setTimeout(chiudiFumetto,5000);
}
addEventListener('pointerdown',e=>{ if(!e.target.closest('#fumetto')) chiudiFumetto(); },true);
front.addEventListener('pointerdown',e=>{
  if(io===null){ apriCoppia(); return; }
  if(zoom.z>1.001){ if(scelta.selected) avviso(AVVISO_ZOOM,2200); scorriStanza(e); return; }   // da vicino si guarda soltanto
  const p=posizione(e);
  if(scelta.selected){ appoggiaAlRilascio(e); return; }
  const addobbo=trova(p.x,p.y), pezzo=modelloSotto(p.x,p.y,true)||(addobbo?null:modelloSotto(p.x,p.y,false));
  if(pezzo){ premiModello(e,pezzo); return; }
  const it=addobbo;
  if(!it&&toccaTreno(p.x,p.y)){ apriTreno(); return; }
  if(!it){ scossa((p.x-T.x)/T.w,(p.y-T.y)/T.h); scorriStanza(e); return; }
  const sx=e.clientX, sy=e.clientY, id=e.pointerId;
  const muovi=ev=>{ if(ev.pointerId===id&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>7){ stop(); trascinato=it; ev.partenzaY=sy; trascina(ev,{modello:it,esistente:it}); } };
  const su=ev=>{ if(ev.pointerId!==id) return; stop(); const a=anima(it,false);
    apriFumetto(it,ev.clientX,ev.clientY);
    if(it.kind==='gar') a.vy=a.vy.map((_,i)=>120*Math.sin(i*.25)); else a.vel+=4; };
  const stop=()=>{ removeEventListener('pointermove',muovi); removeEventListener('pointerup',su); removeEventListener('pointercancel',stop); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',su); addEventListener('pointercancel',stop);
});

function premiModello(e,it){ // tocco = gira o rimuovi, trascinamento = sposta
  const sx=e.clientX, sy=e.clientY, id=e.pointerId;
  const stop=()=>{ removeEventListener('pointermove',muovi); removeEventListener('pointerup',su); removeEventListener('pointercancel',stop); };
  const muovi=ev=>{ if(ev.pointerId!==id||Math.hypot(ev.clientX-sx,ev.clientY-sy)<=7) return; stop(); trascinato=it; ev.partenzaX=sx; ev.partenzaY=sy; trascina(ev,{modello:it,esistente:it}); };
  const su=ev=>{ if(ev.pointerId!==id) return; stop(); fumettoModello(it.id,ev.clientX,ev.clientY); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',su); addEventListener('pointercancel',stop);
}
function appoggiaAlRilascio(e){
  const sx=e.clientX, sy=e.clientY, id=e.pointerId;
  const stop=()=>{ removeEventListener('pointermove',muovi); removeEventListener('pointerup',su); removeEventListener('pointercancel',annulla); };
  const muovi=ev=>{ if(ev.pointerId!==id||Math.hypot(ev.clientX-sx,ev.clientY-sy)<=12) return; stop(); scorriStanza(ev); };
  const su=ev=>{ if(ev.pointerId!==id||!scelta.selected) return; stop(); const p=posizione(ev); aggiungi(scelta.selected,p.x,p.y); scelta.selected=null; aggiorna(); };
  const annulla=ev=>{ if(ev.pointerId===id) stop(); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',su); addEventListener('pointercancel',annulla);
}
function scorriStanza(e){ // sul telefono: trascina uno spazio vuoto per vedere il resto della stanza
  let ux=e.clientX, uy=e.clientY; const id=e.pointerId;
  const muovi=ev=>{ if(ev.pointerId!==id) return;
    const dx=ev.clientX-ux, dy=ev.clientY-uy; if(Math.abs(dx)+Math.abs(dy)<2) return; ux=ev.clientX; uy=ev.clientY;
    if(zoom.z>1){ zoom.x+=dx; zoom.y+=dy; applicaZoom(); }
    else if(FOTO.w*stanza.k>scene.clientWidth+2){ scorri-=dx/stanza.k; layout(); } };
  const stop=ev=>{ if(ev.pointerId!==id) return; removeEventListener('pointermove',muovi); removeEventListener('pointerup',stop); removeEventListener('pointercancel',stop); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',stop); addEventListener('pointercancel',stop);
}

/* ---------- pizzico sul telefono, rotella sul computer ---------- */
const dita=new Map();
let pizzico=null;
scene.addEventListener('pointerdown',e=>{
  if(e.target.id==='vistaTotale') return;
  if(e.isPrimary) { dita.clear(); pizzico=null; }
  dita.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(dita.size===2){
    e.stopPropagation(); e.preventDefault();
    const [primo]=dita.keys(); dispatchEvent(new PointerEvent('pointercancel',{pointerId:primo})); // annulla tocco o trascinamento
    const [a,b]=[...dita.values()];
    pizzico={d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  } else if(dita.size>2) e.stopPropagation();
},true);
addEventListener('pointermove',e=>{
  if(!dita.has(e.pointerId)) return;
  dita.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!pizzico||dita.size<2) return;
  const [a,b]=[...dita.values()], d=Math.hypot(a.x-b.x,a.y-b.y)||1, x=(a.x+b.x)/2, y=(a.y+b.y)/2;
  zoom.x+=x-pizzico.x; zoom.y+=y-pizzico.y;
  zoomaSu(x,y,zoom.z*d/pizzico.d);
  pizzico={d,x,y};
});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{ if(!e.isTrusted) return; dita.delete(e.pointerId); if(dita.size<2) pizzico=null; }));
scene.addEventListener('wheel',e=>{ e.preventDefault(); zoomaSu(e.clientX,e.clientY,zoom.z*Math.exp(-e.deltaY*(e.deltaMode?0.05:0.0016))); },{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault()); // iPhone: niente zoom di tutta la pagina
document.getElementById('vistaTotale').onclick=()=>{ zoom.z=1; zoom.x=zoom.y=0; scorri=0; applicaZoom(); layout(); };

/* ============================================================
   PANNELLO
   ============================================================ */
const el=(tag,cls,text)=>{ const n=document.createElement(tag); if(cls) n.className=cls; if(text) n.textContent=text; return n; };
function chip(testo,on,fn){ const b=el('button','chip'+(on?' on':''),testo); b.onclick=()=>{fn();aggiorna();}; return b; }
const TABS=[['ball','🔴 Palline'],['obj','🧸 Addobbi'],['fig','🎅 Figure'],['gar','💡 Fili'],['star','👑 Puntale'],['model','🏘️ Villaggio']];

function catalogo(){
  const t=scelta.tab, base={color:scelta.color,size:scelta.size};
  if(t==='model') return NOMI_BREVI.map((nome,m)=>({nome,m:{kind:'model',type:'villaggio'+m,m,color:'',yaw:angolo(m)}}));
  if(t==='ball') return PALLINE.map(([type,nome])=>({nome,m:{kind:'ball',type,...base}}));
  if(t==='obj') return [
    ...MIEI_PNG.map(p=>({nome:p.nome,m:{kind:'png',type:p.file,color:'',size:scelta.size,scala:p.scala||1}})),
    ...OGGETTI.map(([type,nome])=>({nome,m:{kind:'obj',type,...base}}))];
  if(t==='fig') return FIGURE.map(([type,nome])=>({nome,m:{kind:'fig',type,...base}}));
  if(t==='gar') return FILI.map(([type,nome])=>({nome,m:{kind:'gar',type,color:scelta.color,mode:scelta.mode,dir:scelta.dir}}));
  const st=PUNTALI.map(([type,nome])=>({nome,m:{kind:'star',type,color:''}}));
  if(MIO_PUNTALE) st.unshift({nome:'Il nostro',m:{kind:'star',type:'mio',color:''}});
  return st;
}
const chiaveModello=m=>m.kind+m.type;

function aggiorna(){
  const tabs=document.getElementById('tabs'), opts=document.getElementById('options'), items=document.getElementById('items');
  const sx=items.scrollLeft, sy=items.scrollTop, ox=opts.scrollLeft;
  tabs.replaceChildren(...TABS.map(([k,n])=>{ const b=el('button','tab'+(k===scelta.tab?' on':''),n);
    b.onclick=()=>{ scelta.tab=k; scelta.selected=null; items.scrollLeft=items.scrollTop=0; aggiorna(); }; return b; }));

  opts.replaceChildren();
  if(scelta.tab==='gar'){
    opts.append(chip('Dritto',scelta.mode==='dritto',()=>{scelta.mode='dritto';scelta.selected=null;}),
      chip('Obliquo',scelta.mode==='giro',()=>{scelta.mode='giro';scelta.selected=null;}),
      chip('Spirale',scelta.mode==='spirale',()=>{scelta.mode='spirale';scelta.selected=null;}),
      chip(scelta.dir>0?'↘':'↗',false,()=>{scelta.dir*=-1;scelta.selected=null;}), el('span','sep'));
  }
  if(['ball','obj','fig'].includes(scelta.tab)){
    [['S',.75],['M',1],['L',1.3]].forEach(([n,v])=>opts.append(chip(n,scelta.size===v,()=>{scelta.size=v;scelta.selected=null;})));
    opts.append(el('span','sep'));
  }
  if(scelta.tab==='model'){
    const sel=scelta.selected&&scelta.selected.kind==='model'?scelta.selected.m:null;
    if(sel===null) opts.append(el('span','chip','Gratis · tocca un pezzo per sceglierlo e girarlo'));
    else opts.append(chip('↺ Gira',false,()=>ruotaAnteprima(sel,-Math.PI/8)),chip('Gira ↻',false,()=>ruotaAnteprima(sel,Math.PI/8)),el('span','chip on',NOMI_BREVI[sel]));
  }
  else if(scelta.tab!=='star'){
    const scegli=c=>{ scelta.color=c; scelta.selected=null; aggiorna(); };
    COLORI.forEach(c=>{ const b=el('button','swatch'+(c===scelta.color?' on':'')); b.style.background=c; b.setAttribute('aria-label','Colore '+c); b.onclick=()=>scegli(c); opts.append(b); });
    const lab=el('label','swatch custom'+(COLORI.includes(scelta.color)?'':' on')), inp=el('input');
    inp.type='color'; inp.value=scelta.color; inp.onchange=()=>scegli(inp.value); lab.title='Scegli il tuo colore'; lab.append(inp); opts.append(lab);
  } else opts.append(el('span','chip',oggi()>=25?'Uno per tutti e due, non consuma addobbi':'Si sblocca il 25 dicembre 🔒'));

  const bloccato = scelta.tab==='model' ? false : scelta.tab==='star' ? oggi()<25 : rimasti()===0;
  items.replaceChildren(...catalogo().map(({nome,m})=>{
    const sel=scelta.selected&&chiaveModello(scelta.selected)===chiaveModello(m);
    const messo=m.kind==='model'&&stato.items.some(i=>i.id==='model-'+m.m);
    const d=el('div','item'+(sel?' on':'')+(bloccato?' off':'')+(messo?' messo':''));
    if(messo) nome='✓ '+nome;
    let img;
    if(m.kind==='model'){ img=el('canvas'); img.width=img.height=220; img.dataset.m=m.m; disegnaAnteprima(img,m.m); d.classList.add('pezzo'); }
    else { img=el('img'); img.src=srcSprite(m.kind,m.type,m.color); img.alt=''; img.draggable=false; }
    d.append(img,el('span','',nome));
    d.addEventListener('pointerdown',e=>premi(e,m));
    return d;
  }));
  items.scrollLeft=sx; items.scrollTop=sy; opts.scrollLeft=ox;
  if(document.getElementById('treno').classList.contains('show')) riempiTreno();

  const o=oggi(), r=rimasti();
  document.getElementById('counter').textContent = io===null?'Chi sei? 👤' : `${ANTEPRIMA?'Prova':NOMI[io]} · ${r} 🎁`;
  document.getElementById('statoRete').textContent = ONLINE?`Albero condiviso: ${rete}` : ANTEPRIMA?'Modalità prova: non viene condiviso nulla' : 'Per ora l\'albero è solo su questo dispositivo (mancano SUPABASE_URL e SUPABASE_KEY)';
  document.getElementById('invita').style.display = ONLINE?'':'none';
  document.getElementById('hint').textContent =
    scelta.tab==='model' ? (scelta.selected?'Ora tocca la stanza dove vuoi appoggiarlo':'Tocca o trascina · pizzico o rotella per ingrandire') :
    scelta.selected ? 'Ora tocca l\'albero dove vuoi metterlo' :
    o===0 ? 'Il calendario si apre il 1° dicembre' :
    r===0 ? 'Finiti per oggi! Puoi spostare o rimuovere i tuoi' :
    'Trascina o tocca · tocca un addobbo sull\'albero per rimuoverlo';
}
function premi(e,m){ // tocco = seleziona, trascinamento = porta sull'albero
  const sx=e.clientX, sy=e.clientY, id=e.pointerId, stretto=innerWidth<800;
  const muovi=ev=>{
    if(ev.pointerId!==id) return;
    const dx=Math.abs(ev.clientX-sx), dy=Math.abs(ev.clientY-sy);
    if(Math.hypot(dx,dy)<8) return;
    if(ev.pointerType==='touch' && (stretto?dx>dy:dy>dx)){ stop(); return; } // sta scorrendo la lista
    stop(); scelta.selected=null; trascina(ev,{modello:{...m}});
  };
  const su=ev=>{ if(ev.pointerId!==id) return; stop();
    scelta.selected = scelta.selected&&chiaveModello(scelta.selected)===chiaveModello(m) ? null : {...m}; aggiorna(); };
  const stop=()=>{ removeEventListener('pointermove',muovi); removeEventListener('pointerup',su); removeEventListener('pointercancel',annulla); };
  const annulla=ev=>{ if(ev.pointerId===id) stop(); };
  addEventListener('pointermove',muovi); addEventListener('pointerup',su); addEventListener('pointercancel',annulla);
}

/* ============================================================
   MESSAGGI E PULSANTI
   ============================================================ */
let timer;
function avviso(testo,ms=3000){
  const t=document.getElementById('toast'); t.textContent=testo; t.classList.add('show');
  clearTimeout(timer); timer=setTimeout(()=>t.classList.remove('show'),ms);
}
document.getElementById('diaryBtn').onclick=()=>{
  const l=document.getElementById('diaryList');
  const letti=[...stato.letti].sort((a,b)=>a-b);
  l.replaceChildren(...(letti.length?letti.map(d=>el('p','',MESSAGGI[d-1])):[el('p','','Metti il primo addobbo per scoprire il primo messaggio 💕')]));
  document.getElementById('diary').classList.add('show');
};
const apri=id=>document.getElementById(id).classList.add('show');
const chiudi=id=>document.getElementById(id).classList.remove('show');
function apriCoppia(){
  document.getElementById('chi').replaceChildren(...NOMI.map((n,k)=>{
    const b=el('button','btn'+(io===k?' red':''),n);
    b.onclick=()=>{ io=k; scrivi('avvento_io',k); chiudi('coppia'); aggiorna(); };
    return b;
  }));
  aggiorna(); apri('coppia');
}
const linkAlbero=()=>`${location.origin}${location.pathname}#albero=${codice}`;
document.getElementById('counter').onclick=apriCoppia;
document.getElementById('trainBtn').onclick=apriTreno;
document.getElementById('invita').onclick=async()=>{
  try{ await navigator.clipboard.writeText(linkAlbero()); avviso('Link copiato: mandalo alla tua metà 💌'); }
  catch(e){ prompt('Copia questo link:',linkAlbero()); }
};
document.getElementById('creaAlbero').onclick=()=>{
  const raw=document.getElementById('nomeAlbero').value;
  const nuovo=raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g,'');
  if(nuovo.length<3){ avviso('Scrivi un nome di almeno 3 lettere o numeri'); return; }
  scrivi('avvento_codice',nuovo); location.hash='albero='+nuovo; location.reload();
};
addEventListener('hashchange',()=>location.reload());
document.getElementById('resetBtn').onclick=()=>document.getElementById('reset').classList.add('show');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('show'));
document.getElementById('confirmReset').onclick=()=>{ stato.items.filter(i=>i.owner===io).forEach(togli); chiudi('reset'); aggiorna(); };

['room','tree'].forEach(id=>{ const i=document.getElementById(id); const err=()=>{ if(/\.webp/.test(i.currentSrc||i.src)) return; document.getElementById('missing').style.display='block'; };
  i.addEventListener('error',err); if(i.complete&&!i.naturalWidth) err(); });
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) aggiorna(); });
[...MIEI_PNG.map(p=>p.file), MIO_PUNTALE].filter(Boolean).forEach(immagine);

if(ONLINE && location.hash!=='#albero='+codice) history.replaceState(null,'','#albero='+codice); // così il segnalibro è completo
