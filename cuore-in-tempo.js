function cuoreInTempo(){
 const area=document.getElementById('gameArea');
 const data={
  normal:{name:'Battito normale',label:'RITMO REGOLARE',color:'#5eff91',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L118 54 L124 60 L131 20 L138 82 L145 54 H190',message:'Battito regolare nella simulazione.',action:'La sequenza inizia con il ritmo normale.'},
  pvc:{name:'PVC — contrazione ventricolare prematura',label:'PVC · BATTITO PREMATURO',color:'#ffc45e',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L112 54 L117 12 L128 94 L139 37 L151 54 H169 L176 48 L183 54 H190',message:'Compare una contrazione ventricolare prematura (PVC) nel tracciato illustrativo.',action:'La PVC è un evento da osservare nella simulazione; il solo disegno non permette diagnosi.'},
  vfib:{name:'Fibrillazione ventricolare (V-Fib)',label:'EVENTO CASUALE — V-FIB',color:'#ffd45e',path:'M0 54 L8 26 L16 72 L24 35 L32 82 L40 20 L48 66 L56 32 L64 78 L72 18 L80 64 L88 30 L96 82 L104 24 L112 70 L120 34 L128 78 L136 20 L144 66 L152 30 L160 82 L168 22 L176 68 L190 35',message:'La simulazione mostra fibrillazione ventricolare.',action:'Evento illustrativo. In una situazione reale segui le indicazioni della centrale e del DAE.'},
  arrest:{name:'Arresto cardiaco',label:'EVENTO CASUALE — ARRESTO CARDIACO',color:'#ff7777',path:'M0 54 H12 L18 50 L24 57 L30 54 H42 L48 42 L54 65 L60 54 H76 L82 49 L88 58 L94 54 H110 L116 45 L122 62 L128 54 H144 L150 50 L156 57 L162 54 H190',message:'Evento generico di arresto cardiaco. Non rappresenta uno specifico ritmo ECG.',action:'Evento distinto nel gioco: il tracciato è soltanto illustrativo.'},
  pea:{name:'PEA — attività elettrica senza polso',label:'EVENTO CASUALE — PEA',color:'#ff9d59',path:'M0 54 H18 L25 46 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 46 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 46 L176 54 H190',message:'Nello scenario simulato è indicata attività elettrica senza polso (PEA).',action:'Il tracciato da solo non permette di verificare la presenza del polso.'},
  flatline:{name:'Asistolia',label:'EVENTO CASUALE — ASISTOLIA',color:'#ff6666',path:'M0 54 H190',message:'La simulazione mostra un tracciato illustrativo di asistolia.',action:'La valutazione reale non si basa soltanto sull’immagine del monitor.'}
 };
 const randomEvents=['vfib','arrest','pea','flatline'];
 let current='normal',phase='ready',active=false,paused=false,daeUsed=false,compressions=0,cycle=0,timer=null;
 area.innerHTML=`
 <style>
 .ct-wrap{color:#eef3ff}.ct-banner{padding:13px;margin-bottom:14px;border:1px solid #47728d;border-left:5px solid #56c8ff;border-radius:13px;background:#142c40}.ct-banner span{display:block;color:#c5d7e8;font-size:.88rem;margin-top:4px}.ct-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.ct-monitor{margin:14px 0;padding:14px;border-radius:16px;background:#050b12;border:1px solid #24445b}.ct-monitor svg{display:block;width:100%;height:auto}.ct-grid{stroke:#173447;stroke-width:1}.ct-trace{fill:none;stroke:var(--trace);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px var(--trace))}.ct-live{stroke-dasharray:12 5;animation:ct-sweep 1.4s linear infinite}@keyframes ct-sweep{to{stroke-dashoffset:-34}}.ct-status,.ct-panel{padding:12px;border-radius:12px;background:#142236;border:1px solid #34516b;margin:12px 0}.ct-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:9px;margin:12px 0}.ct-wrap button{min-height:50px;border:1px solid #55718c;border-radius:12px;background:#1a3048;color:white;font-weight:800;padding:10px;cursor:pointer}.ct-wrap button:disabled{opacity:.45;cursor:not-allowed}.ct-main{width:100%;background:#17405a!important;border-color:#63b5db!important}.ct-compress{display:block!important;box-sizing:border-box!important;width:100%!important;height:auto!important;min-height:68px!important;margin:12px 0 8px!important;padding:14px!important;visibility:visible!important;opacity:1!important;overflow:visible!important;white-space:normal!important;color:#fff!important;background:#702b49!important;border:2px solid #ff8aab!important;border-radius:14px!important;font-size:1.05rem!important;line-height:1.35!important;font-weight:900!important;appearance:none!important;-webkit-appearance:none!important;touch-action:manipulation!important}.ct-compress:disabled{opacity:.72!important;color:#fff!important;background:#54263b!important}.ct-compress:not(:disabled){background:#a8325b!important;box-shadow:0 0 0 3px #ff8aab33!important}.ct-progress{display:block!important;width:100%!important;height:14px!important;margin:6px 0 12px!important;accent-color:#ff8aab!important}.ct-small{font-size:.88rem;color:#bac8dc;line-height:1.5}.ct-wrap button:focus-visible{outline:3px solid #8bdcff;outline-offset:3px}
 </style>
 <div class="ct-wrap">
  <div class="ct-banner"><strong>🏥 PHONE ARCADE — PER LA SALUTE</strong><span>Simulazione arcade educativa, non sostituisce un corso di primo soccorso.</span></div>
  <div class="ct-head"><strong>❤️‍🩹 CUORE IN TEMPO · ENDLESS</strong><span id="ct-event">PRONTO</span><span id="ct-clock">IN ATTESA</span></div>
  <div class="ct-monitor" id="ct-monitor" style="--trace:#5eff91">
   <svg viewBox="0 0 190 108" role="img" aria-label="Tracciato cardiaco illustrativo"><defs><pattern id="ct-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="ct-grid" fill="none"/></pattern></defs><rect width="190" height="108" fill="url(#ct-grid)"/><path id="ct-path" class="ct-trace" d="M0 54 H190"/></svg>
   <div id="ct-name" class="ct-small">In attesa di iniziare</div>
  </div>
  <div class="ct-status" id="ct-status">🟢 PRONTO</div>
  <div class="ct-panel"><strong id="ct-message">Premi INIZIA per avviare il ciclo Endless.</strong><p id="ct-action" class="ct-small">Ritmo normale → PVC → evento casuale → contatore di 150 pressioni → nuovo ciclo.</p></div>
  <div class="ct-controls"><button id="ct-dae" disabled>⚡ Analisi DAE (simulata)</button><button id="ct-pause" disabled>⏸ Pausa</button><button id="ct-reset">↻ Riavvia</button></div>
  <div class="ct-compress-wrap" style="display:block!important;width:100%!important;min-height:94px!important;margin:12px 0!important;padding:8px!important;border:1px solid #8a4962!important;border-radius:14px!important;background:#241b29!important"><button type="button" id="ct-compress" class="ct-compress" style="display:block!important;width:100%!important;min-height:68px!important;height:auto!important;visibility:visible!important;opacity:1!important;color:#fff!important;background:#702b49!important;border:2px solid #ff8aab!important;font-size:16px!important;font-weight:900!important;padding:14px!important" disabled>💗 REGISTRA PRESSIONE — <span id="ct-count">0</span>/150</button>
  <progress id="ct-progress" class="ct-progress" max="150" value="0" aria-label="Progresso del contatore di gioco"></progress></div>
  <button id="ct-start" class="ct-main">▶ INIZIA</button>
  <p class="ct-small">Il pulsante registra pressioni esclusivamente come contatore di gioco: non insegna né valuta la rianimazione. I tracciati sono illustrativi e non permettono diagnosi. In un'emergenza reale chiama il 112/118 e segui le indicazioni della centrale e del DAE.</p>
 </div>`;
 const el=id=>area.querySelector('#'+id);
 function stop(){if(timer){clearTimeout(timer);timer=null;}}
 function render(){
  const s=data[current];
  el('ct-event').textContent=active?'CICLO '+cycle+' · '+({normal:'NORMALE',pvc:'PVC',random:'EVENTO CASUALE',compressions:'CONTATORE'}[phase]||'IN CORSO'):'PRONTO';
  el('ct-name').textContent=s.name+' · tracciato illustrativo';
  el('ct-path').setAttribute('d',s.path);
  el('ct-monitor').style.setProperty('--trace',s.color);
  el('ct-path').classList.toggle('ct-live',current!=='flatline');
  el('ct-status').textContent=phase==='compressions'?'🫀 OBIETTIVO DI GIOCO: 150 PRESSIONI':s.label;
  el('ct-message').textContent=phase==='compressions'?'Fase contatore: registra 150 pressioni per ricominciare il ciclo.':s.message;
  el('ct-action').textContent=phase==='compressions'?'Premi il pulsante fino a 150. È soltanto un conteggio arcade, non una guida pratica.':s.action;
  el('ct-dae').textContent=daeUsed?'✓ Analisi registrata':'⚡ Analisi DAE (simulata)';
  el('ct-dae').disabled=!active||paused||phase!=='random'||current!=='vfib'||daeUsed;
  el('ct-compress').disabled=!active||paused||phase!=='compressions';
  el('ct-compress').textContent='💗 REGISTRA PRESSIONE — '+compressions+'/150';
  el('ct-count').textContent=compressions;
  el('ct-progress').value=compressions;
  el('ct-pause').disabled=!active;el('ct-pause').textContent=paused?'▶ Riprendi':'⏸ Pausa';
  el('ct-clock').textContent=active?(paused?'IN PAUSA':'IN CORSO'):'IN ATTESA';
 }
 function schedule(delay){stop();timer=setTimeout(advance,delay);}
 function advance(){
  stop();
  if(phase==='normal'){current='pvc';phase='pvc';schedule(8000);}
  else if(phase==='pvc'){current=randomEvents[Math.floor(Math.random()*randomEvents.length)];phase='random';daeUsed=false;schedule(10000);}
  else if(phase==='random'){phase='compressions';compressions=0;}
  render();
 }
 el('ct-start').addEventListener('click',()=>{if(active)return;current='normal';phase='normal';cycle=1;compressions=0;daeUsed=false;active=true;paused=false;el('ct-start').disabled=true;render();schedule(7000);});
 el('ct-dae').addEventListener('click',()=>{if(!active||paused||phase!=='random'||current!=='vfib'||daeUsed)return;daeUsed=true;el('ct-action').textContent='Analisi DAE registrata nella simulazione. Nella realtà segui le istruzioni vocali del dispositivo e della centrale.';el('ct-dae').textContent='✓ Analisi registrata';el('ct-dae').disabled=true;});
 el('ct-compress').addEventListener('click',()=>{if(!active||paused||phase!=='compressions')return;compressions++;if(compressions>=150){compressions=0;cycle++;current='normal';phase='normal';daeUsed=false;render();schedule(7000);return;}el('ct-count').textContent=compressions;el('ct-progress').value=compressions;el('ct-compress').textContent='💗 REGISTRA PRESSIONE — '+compressions+'/150';});
 el('ct-pause').addEventListener('click',()=>{if(!active)return;paused=!paused;if(paused)stop();else if(phase==='normal')schedule(7000);else if(phase==='pvc')schedule(5000);else if(phase==='random')schedule(10000);render();});
 function reset(){stop();current='normal';phase='ready';active=false;paused=false;daeUsed=false;compressions=0;cycle=0;el('ct-start').disabled=false;el('ct-dae').textContent='⚡ Analisi DAE (simulata)';render();}
 el('ct-reset').addEventListener('click',reset);render();
}
