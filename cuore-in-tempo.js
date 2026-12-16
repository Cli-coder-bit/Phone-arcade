function cuoreInTempo(){
  const area=document.getElementById('gameArea');
  const stages=[
    {id:'normal',name:'Battito cardiaco',label:'RITMO REGOLARE',color:'#5eff91',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 48 L176 54 H190',message:'Il monitor mostra un tracciato regolare nella simulazione.',action:'In attesa del prossimo evento.',button:'Attendi evento',buttonType:'wait'},
    {id:'vfib',name:'Fibrillazione ventricolare (V-Fib)',label:'EMERGENZA — DAE',color:'#ffd45e',path:'M0 54 L8 26 L16 72 L24 35 L32 82 L40 20 L48 66 L56 32 L64 78 L72 18 L80 64 L88 30 L96 82 L104 24 L112 70 L120 34 L128 78 L136 20 L144 66 L152 30 L160 82 L168 22 L176 68 L190 35',message:'Nello scenario si verifica una fibrillazione ventricolare: è un arresto cardiaco e il DAE simulato segnala un ritmo defibrillabile.',action:'Usa il comando DAE della simulazione e segui le sue indicazioni. Nella realtà, chiama subito i soccorsi e segui la voce del DAE.',button:'⚡ Analisi DAE simulata',buttonType:'dae'},
    {id:'pea',name:'PEA — il coso bugiardo',label:'ARRESTO CARDIACO — PEA',color:'#ff9d59',path:'M0 54 H18 L25 46 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 46 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 46 L176 54 H190',message:'Il tracciato mostra attività elettrica, ma nello scenario è stata verificata l’assenza di polso: questa è PEA.',action:'La PEA non si tratta con scarica. La simulazione registra l’allerta al team e l’assistenza prevista dal protocollo sanitario.',button:'💗 Compressioni simulate',buttonType:'compress'},
    {id:'flatline',name:'Flatline — asistolia',label:'ARRESTO CARDIACO — ASISTOLIA',color:'#ff6666',path:'M0 54 H190',message:'Nello scenario il team ha confermato l’asistolia. Il monitor mostra una linea piatta.',action:'L’asistolia non è defibrillabile. La simulazione registra l’allerta al team e l’assistenza prevista dal protocollo sanitario.',button:'💗 Compressioni simulate',buttonType:'compress'}
  ];
  let index=0,active=false,paused=false,daeUsed=false,compressions=0,timer=null;
  area.innerHTML=`
    <style>
      .ct-wrap{color:#eef3ff}.ct-health-banner{display:flex;flex-direction:column;gap:4px;padding:13px 15px;margin-bottom:14px;border:1px solid #47728d;border-left:5px solid #56c8ff;border-radius:13px;background:linear-gradient(110deg,#142c40,#182638)}.ct-health-banner strong{letter-spacing:.04em}.ct-health-banner span{font-size:.88rem;color:#c5d7e8}
      .ct-head{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}.ct-monitor{margin:14px 0;padding:14px;border-radius:16px;background:#050b12;border:1px solid #24445b;box-shadow:inset 0 0 24px #061b2b}.ct-monitor svg{display:block;width:100%;height:auto}.ct-grid{stroke:#173447;stroke-width:1}.ct-trace{fill:none;stroke:var(--trace,#5eff91);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px var(--trace,#5eff91))}.ct-live{stroke-dasharray:12 5;animation:ct-sweep 1.4s linear infinite}@keyframes ct-sweep{to{stroke-dashoffset:-34}}
      .ct-status{padding:10px 12px;border-radius:10px;background:#132236;border:1px solid #34516b;font-weight:800;letter-spacing:.04em}.ct-panel{padding:14px;margin:12px 0;border-radius:14px;background:#142236;border:1px solid #34516b;line-height:1.5}.ct-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:14px 0}.ct-controls button,.ct-mainbtn{min-height:52px;border:1px solid #55718c;border-radius:12px;background:#1a3048;color:#fff;font-weight:800;padding:11px;cursor:pointer}.ct-controls button:disabled{opacity:.45;cursor:not-allowed}.ct-mainbtn{width:100%;background:#17405a;border-color:#63b5db}.ct-small{font-size:.88rem;color:#bac8dc;line-height:1.5}.ct-count{font-variant-numeric:tabular-nums;font-weight:800}.ct-wrap button:focus-visible{outline:3px solid #8bdcff;outline-offset:3px}
    </style>
    <div class="ct-wrap">
      <div class="ct-health-banner"><strong>🏥 PHONE ARCADE — PER LA SALUTE</strong><span>Una simulazione interattiva per imparare a riconoscere le emergenze e chiedere aiuto.</span></div>
      <div class="ct-head"><strong>❤️‍🩹 CUORE IN TEMPO</strong><span id="ct-stage">Scenario 1/4</span><span class="ct-count" id="ct-clock">IN ATTESA</span></div>
      <div class="ct-monitor" id="ct-monitor" style="--trace:#5eff91">
        <svg viewBox="0 0 190 108" role="img" aria-label="Tracciato cardiaco illustrativo"><defs><pattern id="ct-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="ct-grid" fill="none"/></pattern></defs><rect width="190" height="108" fill="url(#ct-grid)"/><path id="ct-path" class="ct-trace" d="M0 54 H190"/></svg>
        <div id="ct-case-name" class="ct-small">In attesa di avviare la simulazione</div>
      </div>
      <div class="ct-status" id="ct-status">🟢 PRONTO</div>
      <div class="ct-panel"><strong id="ct-message">Premi Avvia per iniziare la sequenza di scenari.</strong><p class="ct-small" id="ct-action">Il monitor cambierà automaticamente scenario. Puoi anche mettere in pausa o passare all'evento successivo.</p></div>
      <div class="ct-controls">
        <button id="ct-action-btn" type="button" disabled>Intervento simulato</button>
        <button id="ct-next" type="button" disabled>Evento successivo →</button>
        <button id="ct-pause" type="button" disabled>⏸ Pausa</button>
        <button id="ct-reset" type="button">↻ Riavvia</button>
      </div>
      <button id="ct-start" class="ct-mainbtn" type="button">▶ Avvia simulazione</button>
      <p class="ct-small">Azioni e tracciati sono semplificati e non insegnano manovre o somministrazione di farmaci. Il pulsante delle compressioni è solo un contatore di gioco, senza istruzioni su tecnica o ritmo. In un'emergenza reale chiama il 112/118 e segui le indicazioni della centrale e del DAE. Farmaci e procedure avanzate sono riservati a personale formato.</p>
    </div>`;
  const el=id=>area.querySelector('#'+id);
  function stopTimer(){if(timer){clearTimeout(timer);timer=null;}}
  function render(){
    const s=stages[index];
    el('ct-stage').textContent='Scenario '+(index+1)+'/4';
    el('ct-case-name').textContent=s.name+' · tracciato illustrativo';
    el('ct-path').setAttribute('d',s.path);
    el('ct-monitor').style.setProperty('--trace',s.color);
    el('ct-path').classList.toggle('ct-live',s.id!=='flatline');
    el('ct-status').textContent=s.label;
    el('ct-message').textContent=s.message;
    el('ct-action').textContent=s.action;
    el('ct-action-btn').textContent=s.button;
    el('ct-action-btn').disabled=!active||paused||s.buttonType==='wait'||(s.buttonType==='dae'&&daeUsed);
    el('ct-next').disabled=!active||paused||index===stages.length-1;
    el('ct-pause').disabled=!active;
    el('ct-pause').textContent=paused?'▶ Riprendi':'⏸ Pausa';
    el('ct-clock').textContent=active?(paused?'IN PAUSA':'SIMULAZIONE ATTIVA'):'IN ATTESA';
  }
  function advance(){
    stopTimer();
    if(index<stages.length-1){index++;render();if(active&&!paused)schedule();}
    else{active=false;el('ct-clock').textContent='FINE SIMULAZIONE';el('ct-message').textContent='Sequenza completata. Puoi riavviare per ripetere la simulazione.';el('ct-action').textContent='Hai attraversato tutti e quattro gli scenari.';el('ct-action-btn').disabled=true;el('ct-next').disabled=true;el('ct-pause').disabled=true;el('ct-start').textContent='↻ Ripeti simulazione';el('ct-start').disabled=false;}
  }
  function schedule(){stopTimer();timer=setTimeout(advance,12000);}
  el('ct-start').addEventListener('click',()=>{
    if(!active&&index===stages.length-1){reset();}
    active=true;paused=false;el('ct-start').disabled=true;el('ct-start').textContent='Simulazione in corso…';render();schedule();
  });
  el('ct-action-btn').addEventListener('click',()=>{
    const s=stages[index];
    if(s.id==='vfib'){
      daeUsed=true;
      el('ct-action').textContent='DAE simulato: il ritmo è indicato come defibrillabile. Nella realtà segui sempre le istruzioni vocali del dispositivo e della centrale di emergenza.';
      el('ct-action-btn').textContent='✓ Analisi DAE registrata';
      el('ct-action-btn').disabled=true;
    }else if(s.id==='pea'||s.id==='flatline'){
      compressions++;
      el('ct-action').textContent='Compressione registrata nella simulazione. Contatore: '+compressions+'. Nessuna tecnica o frequenza viene simulata.';
    }
  });
  el('ct-next').addEventListener('click',()=>{if(active&&!paused)advance();});
  el('ct-pause').addEventListener('click',()=>{
    if(!active)return;
    paused=!paused;
    if(paused)stopTimer();else schedule();
    render();
  });
  function reset(){
    stopTimer();index=0;active=false;paused=false;daeUsed=false;compressions=0;
    el('ct-start').disabled=false;el('ct-start').textContent='▶ Avvia simulazione';
    render();
  }
  el('ct-reset').addEventListener('click',reset);
  render();
}
