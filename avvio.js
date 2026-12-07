"use strict";
new ResizeObserver(layout).observe(scene);
layout(); aggiorna(); requestAnimationFrame(frame); collega();
if(!ONLINE) assestaVillaggio();
if(CONFIGURATO && !ANTEPRIMA && !codice) apri('senzaCodice');
else if(io===null) apriCoppia();
