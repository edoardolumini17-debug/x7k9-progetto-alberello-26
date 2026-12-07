"use strict";
/* ============================================================
   PLAYER MUSICALE
   ============================================================ */
(()=>{
// Un link per riga. Il titolo viene letto dal nome del file.
const CANZONI = [
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/01%20-%20Eartha%20Kitt%20-%20Santa%20Baby%20(Official%20Music%20Video).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDEgLSBFYXJ0aGEgS2l0dCAtIFNhbnRhIEJhYnkgKE9mZmljaWFsIE11c2ljIFZpZGVvKS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NDkzLCJleHAiOjE3OTg5Mjg0OTN9.LEk5PYczSqO9bZpCllUNlnGlG8ZFSFHo9Gw7lwywSTqHaqTlibQVRuxKcnoFMzDcJvW8pb5ONSSsgMkmL8jSWA",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/02%20-%20The%20Ronettes%20-%20Frosty%20the%20Snowman%20(Official%20Lyric%20Video).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDIgLSBUaGUgUm9uZXR0ZXMgLSBGcm9zdHkgdGhlIFNub3dtYW4gKE9mZmljaWFsIEx5cmljIFZpZGVvKS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NTA4LCJleHAiOjE3OTg5Mjg1MDh9.7Zxn_gnVTYCGrP55OSOFfdYYvVZM0ZvQ66sQ3fiUcCUeuEQmIKOH4BZ7snr7lm9dyOut7enlGJpOQang3GX2oA",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/03%20-%20The%20Ronettes%20-%20Sleigh%20Ride%20(Official%20Music%20Video).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDMgLSBUaGUgUm9uZXR0ZXMgLSBTbGVpZ2ggUmlkZSAoT2ZmaWNpYWwgTXVzaWMgVmlkZW8pLm1wMyIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTYzMzY1MjEsImV4cCI6MTgyNzg3MjUyMX0.tpYWANHnX9D3tEC_wWWkyuWFUpe8-HwbLL2yZ2qsceIduD7a389sAsQDtyDqboX94BXD3e3CCnMkJF9dLt_xgg",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/04%20-%20The%20Ronettes%20-%20Frosty%20The%20Snowman%20(Official%20Audio).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDQgLSBUaGUgUm9uZXR0ZXMgLSBGcm9zdHkgVGhlIFNub3dtYW4gKE9mZmljaWFsIEF1ZGlvKS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NTM1LCJleHAiOjE4Mjc4NzI1MzV9.I2Y5iJ_erB8PfdptGZ-QIkyK-2EXL841PpFB8vaPITEd-HjfIyVO4heiHilhyIZHonJZQgsx0KE7RbKX0n6AZg",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/05%20-%20Darlene%20Love%20-%20White%20Christmas%20(Official%20Audio).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDUgLSBEYXJsZW5lIExvdmUgLSBXaGl0ZSBDaHJpc3RtYXMgKE9mZmljaWFsIEF1ZGlvKS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NTQ0LCJleHAiOjE3OTg5Mjg1NDR9.LvFeEQtKWs30Oh8soNEjm-WeDrkmCH7rSuLRiRLCdUHGYGDuAYPlBfsOJIelRCbtWw9OtNNyl-320ftpcFS9aA",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/06%20-%20The%20Crystals%20-%20Rudolph%20The%20Red-Nosed%20Reindeer%20(Official%20Audio).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDYgLSBUaGUgQ3J5c3RhbHMgLSBSdWRvbHBoIFRoZSBSZWQtTm9zZWQgUmVpbmRlZXIgKE9mZmljaWFsIEF1ZGlvKS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NTYwLCJleHAiOjE4Mjc4NzI1NjB9.60mgaUlHlkQgMDHz7e0DxPJTzo3elgSSWiXlxEti8bw3LThnWPwfeFqWuz5YscroJOnYga_UM4HW-q0uJXpyzg",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/07%20-%20Bob%20B.%20Soxx%20and%20The%20Blue%20Jeans%20-%20Here%20Comes%20Santa%20Claus%20(Official%20Audio).mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDcgLSBCb2IgQi4gU294eCBhbmQgVGhlIEJsdWUgSmVhbnMgLSBIZXJlIENvbWVzIFNhbnRhIENsYXVzIChPZmZpY2lhbCBBdWRpbykubXAzIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5NjMzNjU3NSwiZXhwIjoxODI3ODcyNTc1fQ.ZVcjhHkeEXiKD8nAlQuJcOzk8tNZGBXvD6oMk6r2yspqaRT5eTo7EXRJmZn5mdPBH6KaEKbXGEfYkLcmlbhFyw",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/08%20-%20Nat%20King%20Cole%20%20%20Chestnuts%20roasting%20on%20an%20open%20fire.mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDggLSBOYXQgS2luZyBDb2xlICAgQ2hlc3RudXRzIHJvYXN0aW5nIG9uIGFuIG9wZW4gZmlyZS5tcDMiLCJzY29wZSI6ImRvd25sb2FkIiwiaWF0IjoxNzk2MzM2NTg2LCJleHAiOjE4Mjc4NzI1ODZ9.h7KtFaedy0gCj-_gNeJxHP6THc2vADK9K1kBnSGS1jWmo7lUoaYadWcMx5xjFVsqRjEpOiAKGu-ufVGhsM8ErA",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/09%20-%20Libera%20-%20Carol%20of%20the%20Bells.mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMDkgLSBMaWJlcmEgLSBDYXJvbCBvZiB0aGUgQmVsbHMubXAzIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5NjMzNjU5NiwiZXhwIjoxODI3ODcyNTk2fQ.DrZciPlsone2yk9RRQfO3Bh8pprGwrg9RLWGxBQgfVrBTxG5063cGNqb7AryeIz9TC808WConO37D3rEvTYCyA",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/10%20-%20Mina%20-%20Mele%20Kalikimaka.mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMTAgLSBNaW5hIC0gTWVsZSBLYWxpa2ltYWthLm1wMyIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTYzMzY2MDYsImV4cCI6MTgyNzg3MjYwNn0.QqozAanm3vx0l3bzY7IAOf2foulMsLWG4o-_3c6l3cWA6jnx-VMyyiCDecAm-962M470gHKX7nJ-IqSn9s2oDw",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/11%20-%20Buon%20Natale%20-%20Enzo%20Iacchetti.mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMTEgLSBCdW9uIE5hdGFsZSAtIEVuem8gSWFjY2hldHRpLm1wMyIsInNjb3BlIjoiZG93bmxvYWQiLCJpYXQiOjE3OTYzMzY2MTMsImV4cCI6MTgyNzg3MjYxM30.99xleRHgKwYep2QfenGJEjYZsLuzhfEsOCb_OTFvw3gLBir8fD1Fbw1o6wJfwfa6dyW423R3nKT2xb7G6pCV6A",
  "https://ysvlswzvkfzrghnxquhv.supabase.co/storage/v1/object/sign/musica/12%20-%20Bobby%20Helms%20-%20Jingle%20Bell%20Rock.mp3?token=eyJraWQiOiJlNDlhMzA1YS0xMzQxLTRjMTUtYTYwNy1lZWRkNGFkM2UzOWMiLCJhbGciOiJFUzI1NiJ9.eyJ1cmwiOiJtdXNpY2EvMTIgLSBCb2JieSBIZWxtcyAtIEppbmdsZSBCZWxsIFJvY2subXAzIiwic2NvcGUiOiJkb3dubG9hZCIsImlhdCI6MTc5NjMzNjYyMSwiZXhwIjoxODI3ODcyNjIxfQ.YQ-eUZJ4BQz5zYOMGgaKAtHbqXoGPRnD_23tRpkAPp1Qu4xLkH1YWY_76uvbAup3EPyaiqiLmBJXJx8PhFgu1w"
];
const titoloDa=url=>decodeURIComponent(new URL(url).pathname.split('/').pop())
  .replace(/\.mp3$/i,'').replace(/^\d+\s*-\s*/,'').replace(/\s*\(Official[^)]*\)/i,'').replace(/\s{2,}/g,' - ').trim();

const audio=new Audio(); audio.preload='none';
const $=id=>document.getElementById(id);
const ICONA_PLAY='<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';
const ICONA_PAUSA='<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
let mazzo=[], storia=[], attuale=null, errori=0;

function pesca(){ // casuale, senza ripetizioni finché non sono passate tutte
  if(!mazzo.length){
    mazzo=CANZONI.map((_,i)=>i);
    for(let i=mazzo.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [mazzo[i],mazzo[j]]=[mazzo[j],mazzo[i]]; }
    if(mazzo.length>1 && mazzo[mazzo.length-1]===attuale) mazzo.unshift(mazzo.pop()); // niente doppione di fila
  }
  return mazzo.pop();
}
function scriviTitolo(testo){
  const t=$('titolo'); t.classList.remove('scorre'); t.textContent=testo;
  $('titoloBox').title=testo; adatta();
}
function adatta(){ // i titoli troppo lunghi scorrono
  const t=$('titolo'), extra=t.offsetWidth-$('titoloBox').clientWidth;
  t.style.setProperty('--corsa',`${-extra}px`); t.classList.toggle('scorre',extra>0);
}
function carica(i){
  attuale=i; audio.src=CANZONI[i];
  const nome=titoloDa(CANZONI[i]); scriviTitolo('🎵 '+nome);
  if('mediaSession' in navigator) navigator.mediaSession.metadata=new MediaMetadata({title:nome,album:'Il Nostro Avvento'});
}
function suona(){ audio.play().catch(()=>aggiornaTasto()); }
function avanti(){
  if(attuale!==null) storia.push(attuale);
  if(storia.length>50) storia.shift();
  carica(pesca()); suona();
}
function indietro(){
  if(!storia.length){ if(attuale===null) avanti(); else { audio.currentTime=0; suona(); } return; }
  carica(storia.pop()); suona();
}
function playPausa(){
  if(attuale===null) avanti();
  else if(audio.paused){ if(audio.error) carica(attuale); suona(); }
  else audio.pause();
}
function stop(){ // ferma e torna all'inizio della canzone
  audio.pause();
  if(audio.readyState) audio.currentTime=0;
}
function aggiornaTasto(){
  const b=$('playBtn'), inCorso=!audio.paused;
  b.innerHTML=inCorso?ICONA_PAUSA:ICONA_PLAY;
  b.title=inCorso?'Pausa':'Play'; b.setAttribute('aria-label',b.title);
}

const barra=$('volume');
audio.volume=clamp(Number(leggi('avvento_volume',.8)),0,1);
barra.value=Math.round(audio.volume*100);
barra.oninput=()=>{ audio.volume=barra.value/100; scrivi('avvento_volume',audio.volume); };
const prova=new Audio(); prova.volume=.5;
barra.hidden=prova.volume!==.5; // iPhone/iPad: il volume si regola solo coi tasti
$('playBtn').onclick=playPausa;
$('stopBtn').onclick=stop;
$('nextBtn').onclick=avanti;
$('prevBtn').onclick=indietro;
audio.addEventListener('play',aggiornaTasto);
audio.addEventListener('pause',aggiornaTasto);
audio.addEventListener('playing',()=>{ errori=0; });
audio.addEventListener('ended',avanti); // finita una, ne parte un'altra a caso
audio.addEventListener('error',()=>{ // link rotto o scaduto: passa oltre
  if(++errori<CANZONI.length) avanti();
  else { errori=0; scriviTitolo('⚠️ Canzoni non disponibili'); aggiornaTasto(); }
});
if('mediaSession' in navigator){
  const m=navigator.mediaSession;
  m.setActionHandler('play',playPausa); m.setActionHandler('pause',()=>audio.pause());
  m.setActionHandler('nexttrack',avanti); m.setActionHandler('previoustrack',indietro);
}
addEventListener('resize',adatta);
aggiornaTasto();
})();
