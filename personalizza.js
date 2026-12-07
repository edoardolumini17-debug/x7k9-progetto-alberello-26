"use strict";
/* ============================================================
   PERSONALIZZAZIONE
   ============================================================ */
const MESSAGGI = [
  "1 Dic: Iniziamo insieme la magia di questo Natale ❤️",
  "2 Dic: Ogni giorno con te è un regalo speciale ✨",
  "3 Dic: Accendiamo le prime lucine sul nostro albero 💡💕",
  "4 Dic: Sei il mio pensiero più bello di ogni mattina 🥰",
  "5 Dic: Un piccolo addobbo per illuminare la nostra stanza 🌟",
  "6 Dic: Con te anche il freddo diventa dolcissimo ❄️",
  "7 Dic: Una ghirlanda per abbracciare il nostro albero 🎄",
  "8 Dic: Sei la mia persona preferita al mondo ❤️",
  "9 Dic: Questo albero parla di noi 💕",
  "10 Dic: Ancora più luce per il nostro Natale ✨",
  "11 Dic: Ti amo più di ieri e meno di domani 💖",
  "12 Dic: Metà strada verso Natale, sempre mano nella mano 🤝",
  "13 Dic: Sei la mia casa, ovunque siamo 🏡",
  "14 Dic: Un dolcetto per la persona più dolce che ci sia 🍪",
  "15 Dic: Ogni momento insieme è magia pura ✨",
  "16 Dic: Il mio regalo più grande sei già tu 🎁",
  "17 Dic: Manca sempre meno, che bello addobbare con te 🎄",
  "18 Dic: Il tuo sorriso illumina più di mille lucine 💡",
  "19 Dic: Grazie per rendere ogni giorno unico ❤️",
  "20 Dic: Quasi pronto! Proprio come il nostro Natale 🌟",
  "21 Dic: Abbracciami forte, è quasi Natale 🤗",
  "22 Dic: Non c'è posto migliore che tra le tue braccia 💕",
  "23 Dic: L'attesa è quasi finita... ✨",
  "24 Dic: Buona Vigilia amore mio, ti amo immensamente ❤️",
  "25 Dic: Buon Natale! La stella più bella sei tu 🌟🎄❤️"
];
const ADDOBBI_AL_GIORNO = 3;          // a testa
const COSTO_VAGONE = 2;               // un vagone del trenino vale 2 addobbi

/* ALBERO CONDIVISO */
const NOMI = ["la cutie", "il cutie"];          // scrivi qui i vostri due nomi
const SUPABASE_URL = "https://ysvlswzvkfzrghnxquhv.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlzdmxzd3p2a2Z6cmdobnhxdWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDI5MDEsImV4cCI6MjExMTg3ODkwMX0.hBZc-17sa5ImxRVQEC_s7S91C2ZzgEJG62XCUMW7Pa8";

/* I TUOI PNG: metti i file in una cartella "decorazioni" accanto a questo HTML
   e aggiungi una riga per ciascuno. scala: 1 = grande come una pallina.
   Esempio:  { nome:"Nostra foto", file:"decorazioni/foto.png", scala:1.2 },   */
const MIEI_PNG = [{ nome:"Ti Amo", file:"tiamo.png", scala:1.5 }
];
/* Puntale personalizzato (facoltativo), es. "decorazioni/puntale.png" */
const MIO_PUNTALE = "";
