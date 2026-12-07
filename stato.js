"use strict";
const NUM_MODELLI=25;   // quanti modellini del villaggio esistono (15 + 10)
/* ============================================================
   FILI: lucine e ghirlande
   ============================================================ */
const aloni={};
function alone(c){
  if(!aloni[c]){ const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d');
    const gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,c); gr.addColorStop(.25,c+'99'); gr.addColorStop(1,c+'00');
    g.fillStyle=gr; g.fillRect(0,0,64,64); aloni[c]=cv; }
  return aloni[c];
}
function passi(pts,d,fn){ // punti equidistanti lungo il filo
  let resto=d/2, n=0;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i], L=Math.hypot(b.x-a.x,b.y-a.y); let s=resto;
    while(s<=L){ const t=s/L; fn(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t, Math.atan2(b.y-a.y,b.x-a.x), n++); s+=d; }
    resto=s-L;
  }
}
function traccia(g,pts,col,w){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.stroke(); }
function disegnaFilo(g,pts,tipo,c,s,tempo,acceso){
  if(pts.length<2) return;
  if(tipo.startsWith('luci')){
    traccia(g,pts,'#12240f',2.4*s);
    const multi=['#ff4d4d','#ffd43b','#4dd2ff','#6dff7a','#ff6fd8'];
    passi(pts,15*s,(x,y,a,n)=>{
      const col= tipo==='luciCalde'?'#ffd978' : tipo==='luciTinta'?tinta(c,.25) : multi[n%multi.length];
      const forza= acceso ? .62+.38*Math.sin(tempo*2.6+n*1.9) : .8;
      g.globalAlpha=forza; g.drawImage(alone(col),x-13*s,y-9*s,26*s,26*s); g.globalAlpha=1;
      g.fillStyle='#2b3a22'; g.fillRect(x-2*s,y,4*s,3.5*s);
      g.beginPath(); g.ellipse(x,y+7*s,3.4*s,4.8*s,0,0,TAU); g.fillStyle=col; g.fill(); g.lineWidth=1*s; g.strokeStyle=INK; g.stroke();
      cerchio(g,x-1*s,y+5.5*s,1.1*s,'#fff',0);
    });
  } else if(tipo==='tinsel'){
    traccia(g,pts,tinta(c,-.45),6*s);
    const r=rnd(11);
    passi(pts,2.2*s,(x,y,a,n)=>{
      const an=r()*TAU, L=(5+r()*6)*s;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L);
      const brilla=acceso && Math.sin(tempo*3+n*7.3)>.96;
      g.strokeStyle=brilla?'#ffffff':tinta(c,[-.2,0,.25,.5][n%4]); g.lineWidth=1.3*s; g.stroke();
    });
  } else if(tipo==='pino'){
    traccia(g,pts,'#3b2614',4*s);
    const r=rnd(5);
    passi(pts,3.5*s,(x,y,a,n)=>{
      const an=a+(n%2?1:-1)*(.6+r()*.8), L=(8+r()*5)*s;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L);
      g.strokeStyle=['#1f5c2a','#3f8f3f','#6aa84f','#2c7335'][n%4]; g.lineWidth=2.2*s; g.stroke();
    });
    passi(pts,38*s,(x,y)=>{ cerchio(g,x-3*s,y+1*s,3.6*s,c,1*s); cerchio(g,x+3*s,y+2*s,3.6*s,c,1*s); cerchio(g,x,y-3*s,3.6*s,c,1*s); });
  } else if(tipo==='nastro'){
    traccia(g,pts,INK,13*s); traccia(g,pts,c,10.5*s); traccia(g,pts,chiaro(c)?'#b45309':'#ffd75a',2*s);
    passi(pts,95*s,(x,y)=>{ g.save(); g.translate(x,y); g.scale(.34*s,.34*s); disegnaOggetto(g,'fiocco',c); g.restore(); });
  } else if(tipo==='perle'){
    traccia(g,pts,'#6b4a1f',1.2*s);
    passi(pts,8*s,(x,y,a,n)=>{ const col=n%4===0?'#f6f1e6':c; cerchio(g,x,y,(n%4===0?4.8:3.8)*s,tinta(col,-.1),1*s); cerchio(g,x-1.2*s,y-1.4*s,1.4*s,tinta(col,.75),0); });
  } else if(tipo==='popcorn'){
    traccia(g,pts,'#6b4a1f',1.2*s);
    passi(pts,10*s,(x,y,a,n)=>{
      if(n%4===3){ cerchio(g,x,y,5*s,'#b3122b',1*s); return; }
      [[-2.5,1],[2.5,1.5],[0,-2.5]].forEach(([dx,dy],i)=>cerchio(g,x+dx*s,y+dy*s,3.4*s,i===n%3?'#ffe9a8':'#fff8e4',.8*s));
    });
  }
}

/* ============================================================
   STATO E SINCRONIZZAZIONE
   ============================================================ */
const parametri=new URLSearchParams(location.search);
const ANTEPRIMA = parametri.has('anteprima'); // solo per te: aggiungi ?anteprima all'indirizzo
const adesso=new Date();
const STAGIONE = adesso.getMonth()===0 ? adesso.getFullYear()-1 : adesso.getFullYear();
const leggi=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v===null?d:v; }catch(e){ return d; } };
const scrivi=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };

let codice=(location.hash.match(/albero=([A-Za-z0-9_-]{3,})/)||[])[1] || leggi('avvento_codice','');
if(codice) scrivi('avvento_codice',codice);
const CONFIGURATO = Boolean(SUPABASE_URL && SUPABASE_KEY);
const ONLINE = CONFIGURATO && !ANTEPRIMA && Boolean(codice);
const CHIAVE = `avvento_v3_${STAGIONE}${ANTEPRIMA?'_prova':ONLINE?'_'+codice:''}`;
let io=leggi('avvento_io',null);

function oggi(){
  if(ANTEPRIMA) return 25;
  const d=new Date();
  if(d.getMonth()===11) return Math.min(25,d.getDate());
  return d.getMonth()===0 && d.getFullYear()>STAGIONE ? 25 : 0;
}

const elenco={ball:PALLINE,obj:OGGETTI,fig:FIGURE,gar:FILI,star:PUNTALI};
function valido(i){ // scarta dati rovinati o sconosciuti
  if(!i||typeof i.id!=='string'||!Number.isFinite(i.x)||!Number.isFinite(i.y)) return false;
  if(i.owner!==0&&i.owner!==1) return false;
  if(i.kind==='model') return Number.isInteger(i.m)&&i.m>=0&&i.m<NUM_MODELLI&&i.id==='model-'+i.m&&Number.isFinite(i.yaw);
  if(i.kind==='wagon') return Number.isInteger(i.n)&&i.n>=1&&i.n<=25&&i.id==='vagone-'+i.n;
  if(i.color && !/^#[0-9a-f]{6}$/i.test(i.color)) return false;
  if(i.kind==='png') return MIEI_PNG.some(p=>p.file===i.type);
  if(i.kind==='star'&&i.type==='mio') return Boolean(MIO_PUNTALE);
  return Object.hasOwn(elenco,i.kind) && elenco[i.kind].some(e=>e[0]===i.type);
}

const salvato=leggi(CHIAVE,{});
let stato={ items:(salvato.items||[]).filter(valido), letti:salvato.letti||[] };
let inAttesa=salvato.inAttesa||{}; // modifiche non ancora arrivate al database
let remoto=ONLINE?Object.fromEntries(stato.items.map(i=>[i.id,i])):{};
let rete=ONLINE?'collegamento…':'';
function salva(){ scrivi(CHIAVE,{items:stato.items,letti:stato.letti,inAttesa}); }

const TABELLA = ONLINE ? `${SUPABASE_URL.replace(/\/+$/,'').replace(/\/rest\/v1$/,'')}/rest/v1/albero` : '';
const intestazioni=extra=>({apikey:SUPABASE_KEY,'x-albero':codice,...extra}); // x-albero: il database mostra solo il vostro

function metti(it){ // aggiunge o aggiorna un addobbo
  const n=stato.items.findIndex(i=>i.id===it.id);
  if(n<0) stato.items.push(it); else stato.items[n]=it;
  if(ONLINE) inAttesa[it.id]={...it};
  salva(); invia();
}
function togli(it){
  stato.items=stato.items.filter(i=>i.id!==it.id);
  if(ONLINE) inAttesa[it.id]=null;
  salva(); invia();
}
let inInvio=false, versione=0;
async function invia(){
  if(!ONLINE||inInvio) return;
  inInvio=true;
  try{
    while(Object.keys(inAttesa).length){ // anche quelli aggiunti mentre sto salvando
      const id=Object.keys(inAttesa)[0], v=inAttesa[id];
      const r=v
        ? await fetch(`${TABELLA}?on_conflict=codice,stagione,id`,{method:'POST',
            headers:intestazioni({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}),
            body:JSON.stringify({codice,stagione:STAGIONE,id,dati:v})})
        : await fetch(`${TABELLA}?codice=eq.${codice}&stagione=eq.${STAGIONE}&id=eq.${encodeURIComponent(id)}`,{method:'DELETE',headers:intestazioni()});
      if(!r.ok) throw new Error(r.status);
      if(v) remoto[id]=v; else delete remoto[id];
      versione++;
      if(inAttesa[id]===v) delete inAttesa[id];
      salva();
    }
  }catch(e){ rete='non riesco a salvare: riprovo'; aggiorna(); }
  inInvio=false;
}
function ricostruisci(avvisa){
  const unione={...remoto,...inAttesa};
  const vecchi=new Map(stato.items.map(i=>[i.id,i]));
  let novita=null;
  stato.items=Object.values(unione).filter(valido).sort((a,b)=>(a.t||0)-(b.t||0)).map(n=>{
    const v=vecchi.get(n.id);
    if(v && v.x===n.x && v.y===n.y && v.type===n.type && v.t===n.t) return v;
    const copia={...n};
    if(avvisa){ anima(copia,true); if(!v && copia.owner!==io) novita=copia; }
    return copia;
  });
  if(novita) avviso(`${NOMI[novita.owner]} ${novita.kind==='model'?'ha sistemato un pezzo del villaggio 🏘️':novita.kind==='wagon'?'ha agganciato un vagone al trenino 🚂':"ha appeso qualcosa sull'albero 💕"}`,3200);
  salva(); aggiorna();
}
let primaLettura=true, inLettura=false;
async function scarica(){
  if(!ONLINE||inLettura||document.hidden) return;
  inLettura=true;
  const prima=versione;
  try{
    const r=await fetch(`${TABELLA}?select=id,dati&codice=eq.${codice}&stagione=eq.${STAGIONE}`,{headers:intestazioni(),cache:'no-store'});
    if(!r.ok){ rete=`il database rifiuta l'accesso (errore ${r.status}): controlla chiave e SQL`; aggiorna(); }
    else {
      const righe=await r.json();
      if(prima===versione && !inInvio){ // se intanto ho salvato, la risposta è vecchia
        const nuovo=Object.fromEntries(righe.map(x=>[x.id,x.dati]));
        const firma=o=>Object.keys(o).sort().map(k=>k+':'+o[k]?.t).join();
        const cambiato=primaLettura || firma(nuovo)!==firma(remoto) || rete!=='collegato';
        remoto=nuovo; rete='collegato';
        if(cambiato && !trascinato) ricostruisci(!primaLettura);
        primaLettura=false;
        if(typeof assestaVillaggio==='function') assestaVillaggio();
      }
    }
  }catch(e){ rete='senza connessione: riprovo'; aggiorna(); }
  inLettura=false;
}
function collega(){
  if(!ONLINE) return;
  const giro=()=>{ invia(); scarica(); };
  giro(); setInterval(giro,4000);
  addEventListener('online',giro);
  document.addEventListener('visibilitychange',giro);
}

const miei=()=>stato.items.filter(i=>i.kind!=='star'&&i.owner===io);
const costo=i=>i.kind==='model'?0:i.kind==='wagon'?COSTO_VAGONE:1;   // il villaggio è gratis
const rimasti=()=>Math.max(0,oggi()*ADDOBBI_AL_GIORNO-miei().reduce((n,i)=>n+costo(i),0));
function giornoLibero(){
  const m=miei();
  if(!rimasti()) return null;
  for(let d=1;d<=oggi();d++) if(m.filter(i=>i.day===d).reduce((n,i)=>n+costo(i),0)<ADDOBBI_AL_GIORNO) return d;
  return null;
}

const scelta={tab:'ball',color:COLORI[0],size:1,mode:'giro',dir:1,selected:null};
