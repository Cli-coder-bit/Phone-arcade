function cuoreInTempo(){
 const area=document.getElementById('gameArea');
 if(!area){console.error('Cuore in Tempo: #gameArea non trovato.');return;}
 const data={
  normal:{name:'Battito normale',label:'FASE 1/6 — NORMALE',color:'#5eff91',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L118 54 L124 60 L131 20 L138 82 L145 54 H190',message:'Battito regolare nella simulazione.',action:'La sequenza inizia con il ritmo normale.'},
  tachy180:{name:'Tachicardia sinusale · 180 BPM',label:'FASE 2/6 — 180 BPM',color:'#ffb45e',path:'M0 54 H7 L10 48 L13 54 H19 L22 60 L27 20 L32 82 L37 54 H44 L47 48 L50 54 H56 L59 60 L64 20 L69 82 L74 54 H81 L84 48 L87 54 H93 L96 60 L101 20 L106 82 L111 54 H118 L121 48 L124 54 H130 L133 60 L138 20 L143 82 L148 54 H155 L158 48 L161 54 H167 L170 60 L175 20 L180 82 L190 54',message:'La simulazione mostra una tachicardia sinusale a 180 BPM.',action:'Tracciato didattico illustrativo: il numero di BPM da solo non determina una diagnosi.'},
  normal88:{name:'Ritmo sinusale · 88 BPM',label:'FASE 5/6 — 88 BPM',color:'#5eff91',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L118 54 L124 60 L131 20 L138 82 L145 54 H162 L169 48 L176 54 H190',message:'La simulazione mostra un ritmo organizzato a 88 BPM.',action:'Un ritmo organizzato non conferma da solo il ritorno della circolazione: nella realtà serve una valutazione clinica.'},
  afib:{name:'Fibrillazione atriale (AFib)',label:'AFIB · RITMO IRREGOLARE',color:'#f0a7ff',path:'M0 54 L8 49 L15 56 L22 51 L29 58 L36 52 L43 55 L49 60 L56 20 L63 82 L70 54 L77 49 L84 57 L91 52 L98 55 L105 48 L112 56 L119 54 L125 60 L132 20 L139 82 L146 54 L153 50 L160 57 L167 52 L174 56 L181 49 L190 54',message:'La simulazione mostra un esempio di fibrillazione atriale (AFib), con intervalli irregolari.',action:'Tracciato schematico a scopo educativo; non usare un’immagine isolata per formulare diagnosi.'},
  flutter:{name:'Flutter atriale · conduzione 4:1',label:'FLUTTER ATRIALE · 4:1',color:'#72d9ff',path:'M0 54 L5 46 L10 54 L15 46 L20 54 L25 46 L30 54 L35 46 L40 54 L45 60 L52 20 L59 82 L66 54 L71 46 L76 54 L81 46 L86 54 L91 46 L96 54 L101 46 L106 54 L111 60 L118 20 L125 82 L132 54 L137 46 L142 54 L147 46 L152 54 L157 46 L162 54 L167 46 L172 54 L177 60 L184 20 L190 82',message:'La simulazione mostra un esempio schematico di flutter atriale con conduzione 4:1.',action:'Tracciato illustrativo: la conduzione e la frequenza vanno interpretate nel contesto clinico.'},
  pvc:{name:'PVC — contrazione ventricolare prematura',label:'PVC · BATTITO PREMATURO',color:'#ffc45e',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 L112 54 L117 12 L128 94 L139 37 L151 54 H169 L176 48 L183 54 H190',message:'Compare una contrazione ventricolare prematura (PVC) nel tracciato illustrativo.',action:'La PVC è un evento da osservare nella simulazione; il solo disegno non permette diagnosi.'},
  vfib:{name:'Fibrillazione ventricolare (V-Fib)',label:'RITMO EXTRA — V-FIB',color:'#ffd45e',path:'M0 54 L8 26 L16 72 L24 35 L32 82 L40 20 L48 66 L56 32 L64 78 L72 18 L80 64 L88 30 L96 82 L104 24 L112 70 L120 34 L128 78 L136 20 L144 66 L152 30 L160 82 L168 22 L176 68 L190 35',message:'La simulazione mostra fibrillazione ventricolare.',action:'Evento illustrativo. In una situazione reale segui le indicazioni della centrale e del DAE.'},
  arrest:{name:'Arresto cardiaco',label:'FASE 3/6 — ARRESTO CARDIACO',color:'#ff7777',path:'M0 54 H12 L18 50 L24 57 L30 54 H42 L48 42 L54 65 L60 54 H76 L82 49 L88 58 L94 54 H110 L116 45 L122 62 L128 54 H144 L150 50 L156 57 L162 54 H190',message:'Evento generico di arresto cardiaco. Non rappresenta uno specifico ritmo ECG.',action:'Evento distinto nel gioco: il tracciato è soltanto illustrativo.'},
  pea:{name:'PEA — attività elettrica senza polso · esempio ~50 BPM',label:'FASE 4/6 — PEA · ~50 BPM',color:'#ff9d59',path:'M0 54 H18 L25 46 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 46 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 46 L176 54 H190',message:'Nello scenario simulato è indicata attività elettrica senza polso (PEA).',action:'Il tracciato da solo non permette di verificare la presenza del polso.'},
  flatline:{name:'Asistolia',label:'FASE 6/6 — ASISTOLIA',color:'#ff6666',path:'M0 54 H190',message:'La simulazione mostra un tracciato illustrativo di asistolia.',action:'La valutazione reale non si basa soltanto sull’immagine del monitor.'}
 };
 const hiddenTarget=110; // obiettivo di conteggio del ciclo (simulazione)
 const stageSequence=['normal','tachy180','arrest','pea','normal88','flatline'];
 let stageIndex=0,current='normal',phase='ready',active=false,paused=false,daeUsed=false,compressions=0,cycle=0,timer=null,compressionTimes=[],compressionUnlocked=false,unlockTimer=null,unlockDeadline=0,unlockRemaining=15000,intervalTimer=null;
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
  <div class="ct-status" id="ct-status">🟢 PRONTO</div><div class="ct-panel" id="ct-rate" aria-live="polite">🎯 Ritmo obiettivo della simulazione: 110 compressioni/minuto (intervallo didattico: 100–120/min).</div>
  <div class="ct-panel"><strong id="ct-message">Premi INIZIA per avviare il ciclo Endless.</strong><p id="ct-action" class="ct-small">Normale → 180 BPM → arresto cardiaco → PEA → 88 BPM → asistolia → contatore di gioco → nuovo ciclo.</p></div>
  <div class="ct-controls"><button id="ct-dae" disabled>⚡ Analisi DAE (simulata)</button><button id="ct-pause" disabled>⏸ Pausa</button><button id="ct-reset">↻ Riavvia</button></div>
  <div class="ct-compress-wrap" style="display:block!important;width:100%!important;min-height:94px!important;margin:12px 0!important;padding:8px!important;border:1px solid #8a4962!important;border-radius:14px!important;background:#241b29!important"><button type="button" id="ct-compress" class="ct-compress" style="display:block!important;width:100%!important;min-height:68px!important;height:auto!important;visibility:visible!important;opacity:1!important;color:#fff!important;background:#702b49!important;border:2px solid #ff8aab!important;font-size:16px!important;font-weight:900!important;padding:14px!important" disabled>💗 REGISTRA PRESSIONE — <span id="ct-count">0</span></button>
  <progress id="ct-progress" class="ct-progress" max="${hiddenTarget}" value="0" aria-label="Progresso del contatore di gioco"></progress></div>
  <button id="ct-start" class="ct-main">▶ INIZIA</button>
  <p class="ct-small">Il pulsante registra pressioni esclusivamente come contatore di gioco: non insegna né valuta la rianimazione. I tracciati sono illustrativi e non permettono diagnosi. In un'emergenza reale chiama il 112/118 e segui le indicazioni della centrale e del DAE.</p>
 </div>`;
 const el=id=>area.querySelector('#'+id);
 const setText=(id,value)=>{const node=el(id);if(node)node.textContent=value;};
 function stop(){if(timer){clearTimeout(timer);timer=null;}}
 function render(){
  const s=data[current];
  setText('ct-event',active?'CICLO '+cycle+' · '+({normal:'NORMALE',stage:'STAGE IN SEQUENZA',compressions:'SEQUENZA COMPLETATA'}[phase]||'IN CORSO'):'PRONTO');
  setText('ct-name',s.name+' · tracciato illustrativo');
  el('ct-path').setAttribute('d',s.path);
  el('ct-monitor').style.setProperty('--trace',s.color);
  el('ct-path').classList.toggle('ct-live',current!=='flatline');
  setText('ct-status',phase==='compressions'?'🫀 OBIETTIVO SEGRETO':s.label);
  setText('ct-message',phase==='compressions'?s.message+' Il contatore è attivo: raggiungi l obiettivo segreto per ricominciare il ciclo.':s.message);
  setText('ct-action',phase==='compressions'?s.action+" Premi il pulsante fino all'obiettivo segreto: è soltanto un conteggio arcade, non una guida pratica.":s.action);
  setText('ct-dae','⏱ Intervallo 2:00');
  el('ct-dae').disabled=true;
  el('ct-compress').disabled=!active||paused||!compressionUnlocked;
  setText('ct-count',compressions);
  el('ct-progress').value=compressions;
  el('ct-pause').disabled=!active;setText('ct-pause',paused?'▶ Riprendi':'⏸ Pausa');
  setText('ct-clock',active?(paused?'IN PAUSA':'IN CORSO'):'IN ATTESA');
 }
 function schedule(delay){stop();timer=setTimeout(advance,delay);}
 function stopUnlock(){if(unlockTimer){clearTimeout(unlockTimer);unlockTimer=null;unlockRemaining=Math.max(0,unlockDeadline-Date.now());}}
 function scheduleUnlock(delay){if(unlockTimer)clearTimeout(unlockTimer);unlockRemaining=delay;unlockDeadline=Date.now()+delay;unlockTimer=setTimeout(()=>{unlockTimer=null;compressionUnlocked=true;render();},delay);}
 function startCompressionInterval(){if(intervalTimer)clearInterval(intervalTimer);intervalTimer=setInterval(()=>{if(!active||paused||phase!=='compressions')return;setText('ct-message','⏱ Intervallo di 2 minuti completato nella simulazione. Prosegui con il conteggio arcade.');setText('ct-action','Promemoria temporale di gioco: non rappresenta un’indicazione a erogare uno shock.');},120000);}
 function updateRate(){const now=Date.now();compressionTimes=compressionTimes.filter(t=>now-t<=10000);const rate=compressionTimes.length>1?Math.round((compressionTimes.length-1)*60000/(compressionTimes[compressionTimes.length-1]-compressionTimes[0])):null;const node=el('ct-rate');if(!node)return;node.textContent=rate===null?'🎯 Obiettivo: 110 compressioni/minuto · Registra alcune pressioni per visualizzare il ritmo della simulazione.':`🎯 Obiettivo: 110/min · Ritmo rilevato: ${rate}/min · ${rate>=100&&rate<=120?'Nel riferimento didattico 100–120/min':'Fuori dal riferimento didattico 100–120/min'}.`;}
 function advance(){
  stop();
  if(phase==='normal'||phase==='stage'){
   stageIndex++;
   if(stageIndex<stageSequence.length){current=stageSequence[stageIndex];phase='stage';schedule(7000);}
   else{phase='compressions';compressions=0;compressionTimes=[];daeUsed=false;startCompressionInterval();}
  }
  render();
 }
 el('ct-start').addEventListener('click',()=>{if(active)return;stageIndex=0;current=stageSequence[stageIndex];phase='normal';cycle=1;compressions=0;daeUsed=false;active=true;paused=false;compressionUnlocked=false;unlockRemaining=15000;el('ct-start').disabled=true;compressionTimes=[];render();scheduleUnlock(15000);schedule(7000);});
 
 el('ct-compress').addEventListener('pointerdown',event=>{event.preventDefault();const button=el('ct-compress');if(button.disabled||!active||paused||!compressionUnlocked)return;compressions+=1;el('ct-count').textContent=String(compressions);el('ct-progress').value=compressions;compressionTimes.push(Date.now());updateRate();if(compressions>=hiddenTarget){compressions=0;compressionTimes=[];cycle++;stageIndex=0;current=stageSequence[stageIndex];phase='normal';daeUsed=false;if(intervalTimer){clearInterval(intervalTimer);intervalTimer=null;}render();schedule(7000);}});
 el('ct-pause').addEventListener('click',()=>{if(!active)return;paused=!paused;if(paused){stop();stopUnlock();}else{if(phase==='normal'||phase==='stage')schedule(7000);if(!compressionUnlocked)scheduleUnlock(unlockRemaining); }render();});
 function reset(){stop();stopUnlock();if(intervalTimer){clearInterval(intervalTimer);intervalTimer=null;}compressionUnlocked=false;unlockRemaining=15000;current='normal';phase='ready';active=false;paused=false;daeUsed=false;compressions=0;compressionTimes=[];cycle=0;el('ct-start').disabled=false;setText('ct-dae','⏱ Intervallo 2:00');render();}
 el('ct-reset').addEventListener('click',reset);render();
}
