function cuoreInTempo(){
  const area=document.getElementById('gameArea');
  const cases=[
    {id:'normal',name:'Ritmo regolare',kind:'Normale',tone:'good',path:'M0 54 H18 L25 48 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 48 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 48 L176 54 H190',question:'Il tracciato didattico è regolare. Quale categoria scegli?',answer:'normal',why:'Nel caso simulato il ritmo è regolare. Nella realtà, un ECG da solo non basta a valutare la persona.'},
    {id:'watch',name:'Tracciato da valutare',kind:'Da tenere sott’occhio',tone:'watch',path:'M0 54 H18 L24 45 L31 62 L38 35 L45 68 L52 54 H70 L77 44 L84 65 L91 30 L98 73 L105 54 H124 L131 43 L138 66 L145 38 L152 70 L159 54 H190',question:'Il tracciato è diverso dal precedente e richiede valutazione. Quale categoria scegli?',answer:'watch',why:'Un tracciato insolito va valutato da personale sanitario insieme alle condizioni della persona: non si formula una diagnosi da un disegno.'},
    {id:'pea',name:'Attività elettrica senza polso',kind:'Arresto cardiaco',tone:'danger',path:'M0 54 H18 L25 46 L32 54 H45 L51 60 L58 20 L65 82 L72 54 H88 L95 46 L102 54 H118 L124 60 L131 20 L138 82 L145 54 H162 L169 46 L176 54 H190',question:'Nello scenario il soccorritore ha già verificato l’assenza di polso: quale situazione descrive?',answer:'arrest',why:'La PEA è attività elettrica senza polso: è un arresto cardiaco non defibrillabile. Il tracciato da solo non può dimostrare l’assenza di polso.'},
    {id:'asystole',name:'Asistolia',kind:'Arresto cardiaco',tone:'danger',path:'M0 54 H190',question:'Nello scenario la persona è incosciente e non respira normalmente, e il team ha confermato l’asistolia. Quale categoria scegli?',answer:'arrest',why:'L’asistolia è un ritmo non defibrillabile. Nella simulazione la risposta è attivare i soccorsi e seguire il protocollo del team.'}
  ];
  let order=[],index=0,score=0,answered=false;
  area.innerHTML=`
    <style>
      .ct-wrap{color:#eef3ff}.ct-health-banner{display:flex;flex-direction:column;gap:4px;padding:13px 15px;margin-bottom:14px;border:1px solid #47728d;border-left:5px solid #56c8ff;border-radius:13px;background:linear-gradient(110deg,#142c40,#182638)}.ct-health-banner strong{letter-spacing:.04em}.ct-health-banner span{font-size:.88rem;color:#c5d7e8}.ct-compressions{margin:14px 0;padding:14px;border:1px solid #42627c;border-radius:14px;background:#111f30}.ct-compressions button{min-height:54px;width:100%;border:1px solid #63b5db;border-radius:12px;background:#17405a;color:#fff;font-size:1rem;font-weight:800;padding:12px;cursor:pointer}.ct-compressions button:active{transform:scale(.99)}.ct-head{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
      .ct-monitor{margin:14px 0;padding:12px;border-radius:16px;background:#050b12;border:1px solid #24445b;box-shadow:inset 0 0 24px #061b2b}
      .ct-monitor svg{display:block;width:100%;height:auto}.ct-grid{stroke:#173447;stroke-width:1}.ct-trace{fill:none;stroke:#5eff91;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 4px #37ff82)}
      .ct-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin:14px 0}
      .ct-options button{min-height:54px;border:1px solid #50647e;border-radius:12px;background:#182638;color:#fff;font-weight:750;padding:10px;cursor:pointer}
      .ct-options button:focus-visible,.ct-wrap button:focus-visible{outline:3px solid #8bdcff;outline-offset:3px}
      .ct-feedback{padding:13px;border-radius:12px;background:#142236;border:1px solid #3b5877;line-height:1.5}
      .ct-feedback.good{border-color:#45bd7b}.ct-feedback.bad{border-color:#df9a48}
      .ct-small{font-size:.88rem;color:#bac8dc;line-height:1.5}.ct-progress{height:8px;background:#26364b;border-radius:20px;overflow:hidden;margin:10px 0}.ct-progress span{display:block;height:100%;background:#56c8ff;width:0;transition:width .2s}
    </style>
    <div class="ct-wrap">
      <div class="ct-health-banner"><strong>🏥 PHONE ARCADE — PER LA SALUTE</strong><span>Impara a riconoscere le situazioni e a chiedere aiuto.</span></div>\n      <div class="ct-head"><strong>❤️‍🩹 CUORE IN TEMPO</strong><span id="ct-count">Caso 1/4</span><span id="ct-score">Punti: 0</span></div>
      <div class="ct-progress"><span id="ct-progress"></span></div>
      <p class="ct-small">Simulazione educativa con tracciati illustrativi: osserva il caso e scegli la categoria.</p>
      <div class="ct-monitor"><svg viewBox="0 0 190 108" role="img" aria-label="Tracciato cardiaco illustrativo"><defs><pattern id="ct-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="ct-grid" fill="none"/></pattern></defs><rect width="190" height="108" fill="url(#ct-grid)"/><path id="ct-path" class="ct-trace" d=""/></svg><div id="ct-case-name" class="ct-small"></div></div>
      <h3 id="ct-question"></h3>
      <div class="ct-options">
        <button type="button" data-answer="normal">🟢 Normale</button>
        <button type="button" data-answer="watch">🟡 Da tenere sott’occhio</button>
        <button type="button" data-answer="arrest">🔴 Arresto cardiaco</button>
      </div>
      <div class="ct-compressions"><strong>💗 Area di simulazione</strong><p class="ct-small">Premi il pulsante per registrare tocchi nel gioco: è solo un contatore interattivo, non una guida alla tecnica o al ritmo delle compressioni.</p><button id="ct-compress" type="button">💗 Compressione simulata</button><p class="ct-small" id="ct-compress-count" aria-live="polite">Tocchi registrati: 0</p></div>\n      <div id="ct-feedback" aria-live="polite"></div>
      <button id="ct-next" class="primary" type="button" disabled>Prossimo caso →</button>
      <p class="ct-small">Nota: il gioco non insegna a eseguire manovre o somministrare farmaci. In un’emergenza reale chiama il 112/118 e segui le indicazioni della centrale e del DAE. Compressioni e farmaci sono gestiti secondo formazione e protocolli; l’adrenalina è riservata al personale sanitario.</p>
    </div>`;
  const $ct=id=>area.querySelector('#'+id);\n  let simulatedPresses=0;\n  $ct('ct-compress').addEventListener('click',()=>{simulatedPresses++;$ct('ct-compress-count').textContent='Tocchi registrati: '+simulatedPresses;});
  function shuffle(){order=[...cases].sort(()=>Math.random()-.5);index=0;score=0;show();}
  function show(){
    answered=false;
    const c=order[index];
    $ct('ct-count').textContent='Caso '+(index+1)+'/'+order.length;
    $ct('ct-score').textContent='Punti: '+score;
    $ct('ct-progress').style.width=(index/order.length*100)+'%';
    $ct('ct-path').setAttribute('d',c.path);
    $ct('ct-case-name').textContent=c.name+' · Tracciato puramente illustrativo';
    $ct('ct-question').textContent=c.question;
    $ct('ct-feedback').innerHTML='';
    $ct('ct-next').disabled=true;
    $ct('ct-next').textContent=index===order.length-1?'Risultato finale':'Prossimo caso →';
    area.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=false;b.style.opacity='1';});
  }
  area.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
    if(answered)return;
    answered=true;
    const c=order[index],correct=b.dataset.answer===c.answer;
    if(correct)score++;
    area.querySelectorAll('[data-answer]').forEach(x=>{x.disabled=true;x.style.opacity=x===b?'1':'.58';});
    const feedback=$ct('ct-feedback');
    feedback.className='ct-feedback '+(correct?'good':'bad');
    const heading=document.createElement('strong');
    heading.textContent=correct?'✅ Esatto!':'ℹ️ Non proprio.';
    const detail=document.createElement('p');detail.textContent=c.why;
    const category=document.createElement('p');category.textContent='Categoria prevista: '+c.kind+'.';
    feedback.replaceChildren(heading,detail,category);
    $ct('ct-score').textContent='Punti: '+score;
    $ct('ct-next').disabled=false;
    $ct('ct-progress').style.width=((index+1)/order.length*100)+'%';
  }));
  $ct('ct-next').addEventListener('click',()=>{
    if(!answered)return;
    if(index<order.length-1){index++;show();return;}
    area.innerHTML='<div class="ct-wrap"><h3>🏁 Simulazione completata!</h3><p>Hai ottenuto <strong>'+score+'/'+order.length+'</strong> punti.</p><p class="ct-small">Ricorda: questi sono esempi semplificati. Un tracciato ECG non sostituisce la valutazione della persona né la formazione di primo soccorso.</p><button id="ct-replay" class="primary" type="button">🔄 Gioca di nuovo</button></div>';
    area.querySelector('#ct-replay').addEventListener('click',cuoreInTempo);
  });
  shuffle();
}
