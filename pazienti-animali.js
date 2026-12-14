/* PAZIENTI-ANIMALI · gioco interno Phone Arcade */
function pazientiAnimali(){
 const area=document.getElementById('gameArea');
 area.innerHTML='<div class="pa-hospital"><div class="pa-hospital-top"><span>🏥 ACCETTAZIONE OSPEDALE</span><span id="pa-shift">TURNO 1</span></div><p class="pa-intro">La campanellina suona quando arriva un paziente. Controlla occhi, bocca e movimenti prima di decidere.</p><div class="pa-hud"><span>❤️ Possibilità: <b id="pa-lives">❤️❤️❤️</b></span><span>⭐ Punti: <b id="pa-score">0</b></span><span>👮 Arresti: <b id="pa-arrests">0</b></span></div><div class="pa-bell-row"><span id="pa-bell" aria-hidden="true">🔔</span><b id="pa-arrival">In attesa del paziente…</b></div><div class="pa-patient-card"><div class="pa-patient-art" id="pa-patient-art">🐾</div><h3 id="pa-patient-name">Pronto per iniziare?</h3><p id="pa-patient-desc">Premi “Inizia turno” per aprire l’accettazione.</p><div class="pa-signs" id="pa-signs"></div></div><p class="pa-feedback" id="pa-feedback" role="status">Bocca spalancata, tre occhi o movimento continuo indicano pericolo.</p><div class="pa-actions"><button id="pa-admit" class="primary" type="button" disabled>✅ AMMETTI</button><button id="pa-police" class="btn pa-police" type="button" disabled>🚨 CHIAMA LA POLIZIA</button></div><button id="pa-start" class="primary pa-start" type="button">▶️ Inizia turno</button><div id="pa-end" class="pa-end" hidden></div><p class="pa-rules">Un animale pericoloso ammesso fa perdere una possibilità. Hai 3 possibilità. Se chiami la polizia per errore su un animale normale, ricevi solo un avviso e puoi ancora decidere.</p></div>';
 const el=id=>document.getElementById(id);
 const patients=[
  {name:'Peluche infermiera rosa',emoji:'🧸',eyes:2,mouth:false,moves:false,desc:'È arrivata con passo tranquillo e sembra pronta per la visita.',safe:true},
  {name:'Mummia verde',emoji:'🧟',eyes:2,mouth:false,moves:false,desc:'Le bende si muovono un pochino mentre cammina, poi si ferma.',safe:true},
  {name:'Coniglietta infermiera bianca',emoji:'🐰',eyes:2,mouth:false,moves:false,desc:'Tiene in mano il suo stetoscopio e aspetta pazientemente.',safe:true},
  {name:'Gattino assonnato',emoji:'🐱',eyes:2,mouth:false,moves:false,desc:'Sbadiglia e inclina la testa. Poi resta fermo.',safe:true},
  {name:'Cagnolino saltellante',emoji:'🐶',eyes:2,mouth:false,moves:false,desc:'Fa qualche saltello buffo all’arrivo, poi si calma.',safe:true,arrivalWiggle:true},
  {name:'Mostro giallo',emoji:'👹',eyes:2,mouth:true,moves:true,desc:'Ha la bocca spalancata e continua a muoversi.',safe:false},
  {name:'Coniglio rosa dai tre occhi',emoji:'🐰',eyes:3,mouth:true,moves:true,desc:'Ha tre occhi e la bocca spalancata. Non smette di muoversi.',safe:false},
  {name:'Coniglio blu a tre occhi',emoji:'🐰',eyes:3,mouth:true,moves:true,desc:'Corre senza fermarsi. I suoi tre occhi rossi brillano.',safe:false},
  {name:'Pappagallo sospetto',emoji:'🦜',eyes:2,mouth:true,moves:false,desc:'Ha la bocca spalancata, ma resta immobile.',safe:false},
  {name:'Gatto con tre occhi',emoji:'🐱',eyes:3,mouth:false,moves:false,desc:'Sembra tranquillo, ma ha un occhio in più.',safe:false},
  {name:'Riccio irrequieto',emoji:'🦔',eyes:2,mouth:false,moves:true,desc:'Ha due occhi e la bocca chiusa, ma non smette mai di muoversi.',safe:false}
 ];
 let lives=3,score=0,arrests=0,turn=0,current=null,locked=true,ended=false,arrivalTimer=null;
 function bell(){
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC(),now=ctx.currentTime;
   [0,.22].forEach((delay,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(i?1046:880,now+delay);gain.gain.setValueAtTime(.0001,now+delay);gain.gain.exponentialRampToValueAtTime(.18,now+delay+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+delay+.28);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+delay);osc.stop(now+delay+.3);});
   setTimeout(()=>ctx.close(),700);
  }catch(_){}
 }
 function hud(){el('pa-lives').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);el('pa-score').textContent=score;el('pa-arrests').textContent=arrests;el('pa-shift').textContent='TURNO '+turn;}
 function nextPatient(){
  if(ended)return;locked=false;turn++;hud();current=patients[Math.floor(Math.random()*patients.length)];
  el('pa-arrival').textContent='NUOVO PAZIENTE!';el('pa-bell').classList.remove('ringing');void el('pa-bell').offsetWidth;el('pa-bell').classList.add('ringing');bell();
  el('pa-patient-name').textContent=current.name;el('pa-patient-desc').textContent=current.desc;el('pa-patient-art').textContent=current.emoji;
  el('pa-patient-art').className='pa-patient-art'+(current.moves?' pa-constant-move':current.arrivalWiggle?' pa-arrival-move':'');
  const signs=['👁️ Occhi: '+current.eyes,'👄 Bocca: '+(current.mouth?'spalancata':'chiusa'),'🏃 Movimento: '+(current.moves?'continuo':'si ferma')];
  el('pa-signs').replaceChildren(...signs.map(label=>{const s=document.createElement('span');s.textContent=label;return s;}));
  el('pa-feedback').textContent='Osserva il paziente e scegli cosa fare.';el('pa-admit').disabled=false;el('pa-police').disabled=false;el('pa-start').hidden=true;el('pa-end').hidden=true;
  clearTimeout(arrivalTimer);arrivalTimer=setTimeout(()=>{const art=el('pa-patient-art');if(art)art.classList.remove('pa-arrival-move');},1500);
 }
 function gameOver(){
  ended=true;locked=true;el('pa-admit').disabled=true;el('pa-police').disabled=true;el('pa-end').hidden=false;
  el('pa-end').innerHTML='<h3>💀 GAME OVER</h3><p>Hai esaurito tutte e 3 le possibilità.</p><button id="pa-retry" class="primary" type="button">🔄 Riprova</button>';
  el('pa-retry').addEventListener('click',reset);el('pa-feedback').textContent='Il turno è terminato. Puoi riprovare!';
 }
 function advance(message){
  locked=true;el('pa-admit').disabled=true;el('pa-police').disabled=true;el('pa-feedback').textContent=message;
  setTimeout(()=>{if(!ended&&document.getElementById('game')?.classList.contains('active')&&document.getElementById('gameTitle')?.textContent.includes('Pazienti-Animali'))nextPatient();},1250);
 }
 function admit(){
  if(!current||locked||ended)return;
  if(current.safe){score++;hud();advance('✅ Paziente ammesso correttamente! Preparati al prossimo arrivo.');}
  else{lives--;hud();if(lives<=0)gameOver();else advance('❌ ERRORE! Hai ammesso un paziente pericoloso. Hai perso una possibilità.');}
 }
 function police(){
  if(!current||locked||ended)return;
  if(current.safe){el('pa-feedback').textContent='👮 “Hai sbagliato a distinguere un animale normale da uno pericoloso!” Nessuna possibilità persa. Riprova la decisione.';return;}
  arrests++;score+=2;hud();advance('🚨 Segnalazione corretta! La polizia prende in custodia il soggetto. +2 punti.');
 }
 function reset(){
  lives=3;score=0;arrests=0;turn=0;current=null;ended=false;locked=true;hud();el('pa-end').hidden=true;el('pa-start').hidden=false;
  el('pa-patient-name').textContent='Pronto per iniziare?';el('pa-patient-desc').textContent='Premi “Inizia turno” per aprire l’accettazione.';el('pa-patient-art').textContent='🐾';el('pa-patient-art').className='pa-patient-art';el('pa-signs').replaceChildren();el('pa-arrival').textContent='In attesa del paziente…';el('pa-feedback').textContent='Bocca spalancata, tre occhi o movimento continuo indicano pericolo.';el('pa-admit').disabled=true;el('pa-police').disabled=true;
 }
 el('pa-admit').addEventListener('click',admit);el('pa-police').addEventListener('click',police);el('pa-start').addEventListener('click',()=>{if(!ended)nextPatient();});hud();
}