function cuoreInTempo(){
 const area=document.getElementById('gameArea');
 const data={
  normal:{name:'Battito normale',label:'RITMO REGOLARE',color:'#5eff91',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L118 54 L124 60 L131 20 L138 82 L145 54 H190',message:'Battito regolare nella simulazione.',action:'La partita inizia con il battito normale.'},
  vfib:{name:'V-Fib',label:'EMERGENZA — FIBRILLAZIONE VENTRICOLARE',color:'#ffd45e',path:'M0 54 L8 26 L16 72 L24 35 L32 82 L40 20 L48 66 L56 32 L64 78 L72 18 L80 64 L88 30 L96 82 L104 24 L112 70 L120 34 L128 78 L136 20 L144 66 L152 30 L160 82 L168 22 L176 68 L190 35',message:'La V-Fib è un ritmo di arresto cardiaco che può essere defibrillabile.',action:'Puoi registrare un’analisi DAE simulata. Nella realtà segui le indicazioni della centrale e del DAE.'},
  arrest:{name:'Arresto cardiaco',label:'ALLARME — ARRESTO CARDIACO',color:'#ff7777',path:'M0 54 H12 L18 50 L24 57 L30 54 H42 L48 42 L54 65 L60 54 H76 L82 49 L88 58 L94 54 H110 L116 45 L122 62 L128 54 H144 L150 50 L156 57 L162 54 H190',message:'Evento generico di arresto cardiaco. Non rappresenta uno specifico ritmo ECG.',action:'Evento distinto nel gioco; il tracciato è solo illustrativo.'},
  pea:{name:'PEA — il coso bugiardo',label:'ATTIVITÀ ELETTRICA SENZA POLSO (PEA)',color:'#ff9d59',path:'M0 54 H18 L25 46 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 46 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 46 L176 54 H190',message:'Attività elettrica presente, ma nello scenario è stata verificata l’assenza di polso: PEA.',action:'Il tracciato da solo non permette di verificare il polso.'},
  flatline:{name:'Flatline — asistolia',label:'ASISTOLIA — LINEA PIATTA',color:'#ff6666',path:'M0 54 H190',message:'La simulazione mostra un tracciato compatibile con asistolia.',action:'La valutazione reale non si basa soltanto sull’immagine del monitor.'}
 };
 const randomEvents=['arrest','pea','flatline'];
 let current='normal',active=false,paused=false,daeUsed=false,compressions=0,event=0,timer=null;
 area.innerHTML=`
 <style>
 .ct-wrap{color:#eef3ff}.ct-banner{padding:13px;margin-bottom:14px;border:1px solid #47728d;border-left:5px solid #56c8ff;border-radius:13px;background:#142c40}.ct-banner span{display:block;color:#c5d7e8;font-size:.88rem;margin-top:4px}.ct-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.ct-monitor{margin:14px 0;padding:14px;border-radius:16px;background:#050b12;border:1px solid #24445b}.ct-monitor svg{display:block;width:100%;height:auto}.ct-grid{stroke:#173447;stroke-width:1}.ct-trace{fill:none;stroke:var(--trace);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px var(--trace))}.ct-live{stroke-dasharray:12 5;animation:ct-sweep 1.4s linear infinite}@keyframes ct-sweep{to{stroke-dashoffset:-34}}.ct-status,.ct-panel{padding:12px;border-radius:12px;background:#142236;border:1px solid #34516b;margin:12px 0}.ct-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:9px;margin:12px 0}.ct-wrap button{min-height:50px;border:1px solid #55718c;border-radius:12px;background:#1a3048;color:white;font-weight:800;padding:10px;cursor:pointer}.ct-wrap button:disabled{opacity:.45;cursor:not-allowed}.ct-main{width:100%;background:#17405a!important;border-color:#63b5db!important}.ct-compress{width:100%;min-height:62px;background:#702b49!important;border:2px solid #ff8aab!important;font-size:1.05rem}.ct-small{font-size:.88rem;color:#bac8dc;line-height:1.5}.ct-wrap button:focus-visible{outline:3px solid #8bdcff;outline-offset:3px}
 </style>
 <div class="ct-wrap">
  <div class="ct-banner"><strong>🏥 PHONE ARCADE — PER LA SALUTE</strong><span>Simulazione arcade educativa, non sostituisce un corso di primo soccorso.</span></div>
  <div class="ct-head"><strong>❤️‍🩹 CUORE IN TEMPO · ENDLESS</strong><span id="ct-event">PRONTO</span><span id="ct-clock">IN ATTESA</span></div>
  <div class="ct-monitor" id="ct-monitor" style="--trace:#5eff91">
   <svg viewBox="0 0 190 108" role="img" aria-label="Tracciato cardiaco illustrativo"><defs><pattern id="ct-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="ct-grid" fill="none"/></pattern></defs><rect width="190" height="108" fill="url(#ct-grid)"/><path id="ct-path" class="ct-trace" d="M0 54 H190"/></svg>
   <div id="ct-name" class="ct-small">In attesa di iniziare</div>
  </div>
  <div class="ct-status" id="ct-status">🟢 PRONTO</div>
  <div class="ct-panel"><strong id="ct-message">Premi INIZIA per avviare la modalità Endless.</strong><p id="ct-action" class="ct-small">Battito normale, poi V-Fib e infine eventi casuali tra arresto cardiaco, PEA e flatline.</p></div>
  <div class="ct-controls"><button id="ct-dae" disabled>⚡ Analisi DAE (simulata)</button><button id="ct-pause" disabled>⏸ Pausa</button><button id="ct-reset">↻ Riavvia</button></div>
  <button id="ct-compress" class="ct-compress" disabled>💗 COMPRESSIONI — <span id="ct-count">0</span></button>
  <button id="ct-start" class="ct-main">▶ INIZIA</button>
  <p class="ct-small">Il pulsante COMPRESSIONI registra solo le pressioni come contatore di gioco: non mostra tecnica o frequenza. I tracciati sono illustrativi e non permettono diagnosi. In un'emergenza reale chiama il 112/118 e segui le indicazioni della centrale e del DAE.</p>
 </div>`;
 const el=id=>area.querySelector('#'+id);
 function stop(){if(timer){clearTimeout(timer);timer=null;}}
 function render(){
  const s=data[current];
  el('ct-event').textContent=active?'ENDLESS · EVENTO '+event:'PRONTO';
  el('ct-name').textContent=s.name+' · tracciato illustrativo';
  el('ct-path').setAttribute('d',s.path);
  el('ct-monitor').style.setProperty('--trace',s.color);
  el('ct-path').classList.toggle('ct-live',current!=='flatline');
  el('ct-status').textContent=s.label;el('ct-message').textContent=s.message;el('ct-action').textContent=s.action;
  el('ct-dae').textContent=daeUsed?'✓ Analisi registrata':'⚡ Analisi DAE (simulata)';
  el('ct-dae').disabled=!active||paused||current!=='vfib'||daeUsed;
  el('ct-compress').disabled=!active||paused;
  el('ct-pause').disabled=!active;el('ct-pause').textContent=paused?'▶ Riprendi':'⏸ Pausa';
  el('ct-clock').textContent=active?(paused?'IN PAUSA':'IN CORSO'):'IN ATTESA';
  el('ct-count').textContent=compressions;
 }
 function schedule(){stop();timer=setTimeout(nextEvent,12000);}
 function nextEvent(){
  stop();
  if(current==='normal')current='vfib';
  else current=randomEvents[Math.floor(Math.random()*randomEvents.length)];
  event++;daeUsed=false;render();if(active&&!paused)schedule();
 }
 el('ct-start').addEventListener('click',()=>{if(active)return;current='normal';event=1;compressions=0;daeUsed=false;active=true;paused=false;el('ct-start').disabled=true;render();schedule();});
 el('ct-dae').addEventListener('click',()=>{if(!active||paused||current!=='vfib'||daeUsed)return;daeUsed=true;el('ct-action').textContent='Analisi DAE registrata nella simulazione. Nella realtà segui le istruzioni vocali del dispositivo e della centrale.';el('ct-dae').textContent='✓ Analisi registrata';el('ct-dae').disabled=true;});
 el('ct-compress').addEventListener('click',()=>{if(!active||paused)return;compressions++;el('ct-count').textContent=compressions;el('ct-action').textContent='Pressione registrata. Totale: '+compressions+'. Il contatore non valuta la tecnica.';});
 el('ct-pause').addEventListener('click',()=>{if(!active)return;paused=!paused;if(paused)stop();else schedule();render();});
 function reset(){stop();current='normal';active=false;paused=false;daeUsed=false;compressions=0;event=0;el('ct-start').disabled=false;el('ct-dae').textContent='⚡ Analisi DAE (simulata)';render();}
 el('ct-reset').addEventListener('click',reset);render();
}
