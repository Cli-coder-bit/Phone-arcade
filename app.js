const $=s=>document.querySelector(s);
let activeGame='',loops=[];
const PA_ERRORS={
  SER:{code:'PA-SER-001',title:'Connessione al server non riuscita',detail:'Phone Arcade non riesce a raggiungere un servizio online.',solution:'Controlla la connessione e riprova. I giochi offline restano disponibili.'},
  TEL:{code:'PA-TEL-002',title:'Errore di teletrasporto',detail:'Hai selezionato un gioco entro 650 ms dal clic precedente.',solution:'Attendi un momento e ripeti la selezione.'},
  ONL:{code:'PA-ONL-003',title:'Avvio del gioco online non riuscito',detail:'Il collegamento esterno non può essere aperto dal browser.',solution:'Consenti le finestre aperte dal sito oppure riprova.'},
  ROT:{code:'PA-ROT-004',title:'Code Rot',detail:'Il gioco selezionato non esiste oppure il suo codice ha generato un errore durante l’avvio.',solution:'Ricarica Phone Arcade. Se il problema continua, segnala il gioco.'}
};
let paLastGameOpen=0;
function showPAError(type,technicalError=''){
  const item=PA_ERRORS[type]; if(!item)return;
  const target=document.body;
  let box=document.getElementById('pa-error-banner');
  if(!box){
    box=document.createElement('section');
    box.id='pa-error-banner';
    box.className='pa-error';
    box.setAttribute('role','alert');
    box.setAttribute('aria-live','assertive');
    box.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:99999;max-width:680px;margin:0 auto;padding:16px 18px;border:2px solid #ff6b78;border-left-width:7px;border-radius:14px;background:#351f27;color:#fff;line-height:1.45;box-shadow:0 10px 32px #0008;box-sizing:border-box;text-align:left';
    target.append(box);
  }
  box.replaceChildren();
  const heading=document.createElement('strong');
  heading.textContent=item.code+' · '+item.title;
  heading.style.cssText='display:block;font-size:1rem;font-weight:800;margin-bottom:6px';
  const detail=document.createElement('p');
  detail.textContent=item.detail;
  detail.style.cssText='margin:0 0 8px';
  const solution=document.createElement('small');
  solution.textContent='Soluzione: '+item.solution;
  solution.style.cssText='display:block;color:#ffd9dd';
  box.append(heading,detail,solution); if(technicalError){const diagnostic=document.createElement('small');diagnostic.textContent='Dettaglio tecnico: '+String(technicalError).slice(0,180);diagnostic.style.cssText='display:block;margin-top:8px;color:#ffd9dd;overflow-wrap:anywhere';box.append(diagnostic);}
}
function isNetworkFailure(error){
  const message=String(error&&error.message||error||'').toLowerCase();
  return !navigator.onLine || /fetch|network|offline|connection|timeout|failed to|load failed/.test(message);
}
function clearLoops(){loops.forEach(clearInterval);loops=[]}
let snakeMusicFrame=null;
let snakeClassicAudio=null;
function stopSnakeMusic(){if(snakeMusicFrame){snakeMusicFrame.src='about:blank';snakeMusicFrame.remove();snakeMusicFrame=null;}}
function stopSnakeClassicMusic(){if(snakeClassicAudio){snakeClassicAudio.pause();snakeClassicAudio.currentTime=0;snakeClassicAudio=null;}}
function screen(id){if(id!=='game'||activeGame!=='snake'){stopSnakeMusic();stopSnakeClassicMusic();}if(id==='profile'){showProfile();loadFriendRequests();}else{stopFriendQRScanner();}clearLoops();document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===id));window.scrollTo(0,0)}
document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>screen(b.dataset.screen)));
function startGame(id){const now=Date.now();if(now-paLastGameOpen<650){showPAError('TEL');return;}paLastGameOpen=now;activeGame=id;screen('game');const names={snake:'🐍 Snake',greek:'🏛️ SIX SEVEN: Greek Chaos',craft:'🧱 Mina e Crea',penalty:'⚽ Para o tira!',kaboom:'⭐ KABOOM Stars',orchestra:'🎻 Fai fare una brutta figura alla tua orchestra!',photo:'📸 Rovina le foto!',mc:'🍔 Ordina al MC spendendo i soldi di Elon Musk!',paper:'📄 Ah... Non lo so. Inventa tu.',car:'🚗 Investi i soldi!',kit:'😽 Accarezza Kit',brawler:'🥊 Brawler Creator',pazienti:'🏥 Pazienti-Animali',cuore:'❤️‍🩹 Cuore in Tempo'};$('#gameTitle').textContent=names[id];const f={snake:snake,greek:greek,craft:craft,penalty:penalty,kaboom:kaboom,orchestra:orchestra,photo:photo,mc:mc,paper:paper,car:car,kit:kit,brawler:brawler,pazienti:pazientiAnimali,cuore:cuoreInTempo};$('#gameArea').innerHTML='';try{if(typeof f[id]!=='function')throw new Error('Codice gioco non disponibile');f[id]();}catch(error){console.error('Errore caricamento gioco:',error);showPAError('ROT',error&&error.message?error.message:String(error));}}
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>startGame(b.dataset.game)));
document.querySelectorAll('.external-card').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  if(!navigator.onLine){showPAError('ONL');return;}
  const href=link.getAttribute('href');
  try{const parsed=new URL(href,location.href);if(!/^https?:$/.test(parsed.protocol))throw new Error('Link non valido');}
  catch(error){event.preventDefault();showPAError('ONL');return;}
  const opened=window.open(href,'_blank');
  if(!opened){showPAError('ONL');}else{opened.opener=null;}
}));
function button(text,fn,cls='btn'){const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;return b}
function p(text,cls='muted'){const e=document.createElement('p');e.textContent=text;e.className=cls;return e}
function snake(){const a=$('#gameArea');a.innerHTML='<div class="row"><button id="classic" class="btn">🟩 Classico Pixel</button><button id="neon" class="btn">💜 Moderno Neon</button></div><div id="snakeplay" class="hidden"><div class="stats"><span>Punti: <b id="ss">0</b></span><span id="smode"></span></div><div id="snakeMusic" class="hidden" style="margin:12px 0;padding:10px;border:1px solid #554b91;border-radius:14px;background:#11152b"><p class="muted center"></p></div><canvas id="sc" width="360" height="360" style="touch-action:none"></canvas><p class="muted center">Usa le frecce, i pulsanti o scorri sul campo.</p><div id="snakePad" style="display:grid;grid-template-columns:repeat(3,56px);gap:7px;justify-content:center;margin:12px auto;touch-action:manipulation"><span></span><button id="sUp" class="btn" type="button" aria-label="Su">⬆️</button><span></span><button id="sLeft" class="btn" type="button" aria-label="Sinistra">⬅️</button><button id="sDown" class="btn" type="button" aria-label="Giù">⬇️</button><button id="sRight" class="btn" type="button" aria-label="Destra">➡️</button></div><div class="row"><button id="spause" class="btn">Pausa</button><button id="srestart" class="primary">Ricomincia</button></div><p class="muted"></p></div>';
let mode='classic',s=[],d={x:1,y:0},nd={x:1,y:0},food,score=0,dead=false,paused=false,iv,cv,ct;
function init(m){mode=m;$('#snakeplay').classList.remove('hidden');$('#smode').textContent=m==='classic'?'Classico Pixel':'Moderno Neon';const musicBox=$('#snakeMusic');if(m==='neon'){stopSnakeClassicMusic();musicBox.classList.remove('hidden');if(!snakeMusicFrame){snakeMusicFrame=document.createElement('iframe');snakeMusicFrame.src='https://suno.com/embed/b13695bb-0b44-40b6-a015-57badc695d06';snakeMusicFrame.title='Silicon Moon - Pika music';snakeMusicFrame.width='100%';snakeMusicFrame.height='240';snakeMusicFrame.style.cssText='border:0;border-radius:12px;max-width:760px;display:block';snakeMusicFrame.allow='autoplay; encrypted-media';snakeMusicFrame.loading='lazy';musicBox.appendChild(snakeMusicFrame);}}else{stopSnakeMusic();musicBox.classList.add('hidden');stopSnakeClassicMusic();snakeClassicAudio=new Audio('https://www.myinstants.com/media/sounds/nokia-kick-ringtone.mp3');snakeClassicAudio.loop=true;snakeClassicAudio.volume=0.65;const classicPlayback=snakeClassicAudio.play();if(classicPlayback&&typeof classicPlayback.catch==='function')classicPlayback.catch(()=>{});}cv=$('#sc');ct=cv.getContext('2d');s=[{x:5,y:9},{x:4,y:9},{x:3,y:9}];d={x:1,y:0};nd={x:1,y:0};score=0;dead=false;paused=false;place();$('#ss').textContent='0';draw();clearInterval(iv);iv=setInterval(step,145);loops.push(iv)}
function place(){do{food={x:Math.random()*18|0,y:Math.random()*18|0}}while(s.some(q=>q.x===food.x&&q.y===food.y))}
function draw(){ct.fillStyle=mode==='classic'?'#102017':'#090d1c';ct.fillRect(0,0,360,360);ct.fillStyle=mode==='classic'?'#4ed66c':'#69efff';s.forEach((q,i)=>ct.fillRect(q.x*20+1,q.y*20+1,18,18));ct.fillStyle='#ff5577';ct.fillRect(food.x*20+4,food.y*20+4,12,12);if(dead||paused){ct.fillStyle='#0009';ct.fillRect(0,0,360,360);ct.fillStyle='white';ct.font='bold 24px sans-serif';ct.textAlign='center';ct.fillText(dead?'GAME OVER':'PAUSA',180,185)}}
function step(){if(dead||paused)return;d=nd;let h={x:s[0].x+d.x,y:s[0].y+d.y};if(h.x<0||h.y<0||h.x>17||h.y>17||s.some(q=>q.x===h.x&&q.y===h.y)){dead=true;draw();return}s.unshift(h);if(h.x===food.x&&h.y===food.y){score+=10;$('#ss').textContent=score;place()}else s.pop();draw()}
function dir(x,y){if(x===-d.x&&y===-d.y)return;nd={x,y}}
$('#classic').onclick=()=>init('classic');$('#neon').onclick=()=>init('neon');$('#srestart').onclick=()=>init(mode);$('#spause').onclick=()=>{paused=!paused;$('#spause').textContent=paused?'Riprendi':'Pausa';draw()};[['sUp',0,-1],['sDown',0,1],['sLeft',-1,0],['sRight',1,0]].forEach(([id,x,y])=>{const control=$('#'+id);control?.addEventListener('pointerdown',event=>{event.preventDefault();dir(x,y)});});
document.onkeydown=e=>{if(activeGame!=='snake')return;const key=e.key.toLowerCase();const m={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};if(m[key]){e.preventDefault();dir(...m[key]);}};
let swipeStart=null;
const swipeSurface=$('#snakeplay');
if(swipeSurface){
  swipeSurface.style.touchAction='none';
  swipeSurface.addEventListener('pointerdown',e=>{
    if(activeGame!=='snake'||e.target.closest('button'))return;
    swipeStart={x:e.clientX,y:e.clientY};
    try{swipeSurface.setPointerCapture(e.pointerId)}catch(_){}
  });
  swipeSurface.addEventListener('pointerup',e=>{
    if(activeGame!=='snake'||!swipeStart)return;
    const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;
    swipeStart=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))>18){
      if(Math.abs(dx)>Math.abs(dy))dir(dx>0?1:-1,0);
      else dir(0,dy>0?1:-1);
    }
  });
  swipeSurface.addEventListener('pointercancel',()=>{swipeStart=null;});
}}
function greek(){let a=$('#gameArea');a.innerHTML='<div class="goal"><div style="font-size:54px">🏛️ 🛡️ 🧔</div><b>🚫 SIX SEVEN VIETATO!</b></div><p id="gs">Sei nell’agorà. I guardiani hanno vietato SIX SEVEN. Che cosa succede?</p><div id="gc"></div>';let lines={say:['Un cittadino urla SIX SEVEN! Il guardiano cerca il regolamento.','Il filosofo prende appunti: “Un fenomeno numerico senza precedenti”.'],talk:['Il filosofo dice: “So di non sapere perché sia proibito”.','Il guardiano vieta il dibattito per eccesso di filosofia.'],event:['Una pioggia di olive interrompe la pattuglia.','Un gallo con una corona viene nominato imperatore.'],explore:['Scopri che i piccioni conoscono tutti i pettegolezzi.','Trovi un mercato di olive e una statua misteriosa.']};Object.keys(lines).forEach(k=>$('#gc').append(button(({say:'🙌 Prova SIX SEVEN',talk:'💬 Parla col filosofo',event:'🎉 Evento assurdo',explore:'🚶 Esplora'}[k]),()=>$('#gs').textContent=lines[k][Math.random()*lines[k].length|0],'choice')))}
function craft(){let a=$('#gameArea');a.innerHTML='<p class="muted">Scegli un blocco e tocca le caselle. Il mondo viene salvato in questa sessione.</p><div class="row" id="blocks"></div><div id="world" class="grid8"></div><p id="bc" class="muted"></p><button id="clear" class="btn">Svuota mondo</button>';let pick='grass',world=Array(64).fill('empty'),symbols={grass:'🌱',stone:'🪨',wood:'🪵',water:'💧',erase:'·'};Object.keys(symbols).forEach(k=>$('#blocks').append(button(symbols[k]+' '+k,()=>pick=k)));function render(){$('#world').innerHTML='';world.forEach((v,i)=>{let b=button(symbols[v]||'',()=>{world[i]=pick==='erase'?'empty':pick;render()});b.className='cell '+v;$('#world').append(b)});$('#bc').textContent='Blocchi: '+world.filter(x=>x!=='empty').length}$('#clear').onclick=()=>{world.fill('empty');render()};render()}
function penalty(){
let a=$('#gameArea');
a.innerHTML='<div id="pstart"><h3>Scegli il ruolo</h3><div class="row"><button id="keeper" class="primary">🧤 Portiere</button><button id="shooter" class="primary">⚽ Giocatore</button></div><h3>Modalità</h3><div class="row"><button id="five" class="btn">5 tiri</button><button id="infinite" class="btn">Infinita</button></div><p class="muted">Colonna sonora: <a href="https://suno.com/s/QIPGqgIo6zwBjtKw" target="_blank" rel="noopener">ascolta su Suno</a>.</p></div><div id="pgame" class="hidden"><div class="stats"><span id="prole"></span><span id="pcount"></span></div><div class="goal"><div style="font-size:30px">🥅</div><div id="pzones" class="row"></div><p id="pmsg">Scegli una zona!</p></div><button id="pnext" class="primary">Prossimo tiro</button><button id="pback" class="btn">Menu</button></div>';
let role='keeper',mode=5,n=0,score=0,answered=false;
$('#keeper').onclick=()=>role='keeper'; $('#shooter').onclick=()=>role='shooter';
function begin(m){mode=m;n=0;score=0;$('#pstart').classList.add('hidden');$('#pgame').classList.remove('hidden');$('#prole').textContent=role==='keeper'?'🧤 Portiere':'⚽ Giocatore';$('#pnext').textContent='Prossimo tiro';$('#pnext').onclick=next;turn();}
$('#five').onclick=()=>begin(5); $('#infinite').onclick=()=>begin(Infinity);
function turn(){n++;answered=false;$('#pcount').textContent='Tiro '+n+(mode===Infinity?'':' / 5');$('#pmsg').textContent=role==='keeper'?'Clicca la zona in cui pensi che arrivi il tiro!':'Scegli dove tirare!';$('#pzones').innerHTML='';
['Sinistra','Centro','Destra'].forEach((z,i)=>{const b=button(['⬅️','⬆️','➡️'][i]+' '+z,()=>{if(answered)return;answered=true;const target=Math.random()*3|0;const ok=role==='keeper'?i===target:i!==target;score+=ok?1:0;$('#pmsg').textContent=ok?(role==='keeper'?'PARATA! 🧤':'GOOOOL! ⚽'):(role==='keeper'?'GOL! 😅':'FUORI! 😵');$('#pcount').textContent='Punti: '+score+' · Tiro '+n;},'btn');$('#pzones').append(b);});}
function next(){if(!answered){$('#pmsg').textContent='Prima scegli una zona!';return;}if(mode===5&&n>=5){$('#pmsg').textContent='PARTITA FINITA! Punti: '+score+'/5';$('#pnext').textContent='Rigioca';$('#pnext').onclick=()=>begin(5);}else turn();}
$('#pnext').onclick=next;$('#pback').onclick=()=>screen('internal');
}
function kaboom(){let a=$('#gameArea');a.innerHTML='<div id="kmenu"><h3>Scegli la mappa</h3><div class="row"><button class="btn" data-map="prato">🌳 Prato</button><button class="btn" data-map="rovine">🏛️ Rovine</button><button class="btn" data-map="neon">🌌 Neon</button></div><p class="muted">Arena arcade dall’alto, contro bot colorati. Spara sfere di vernice!</p></div><div id="karena" class="hidden"><div class="stats"><span id="khp">Energia: 5</span><span id="kscore">Punti: 0</span></div><canvas id="kc" width="360" height="360"></canvas><div class="controls"><button id="kl">⬅️</button><button id="ku">⬆️</button><button id="kd">⬇️</button><button id="kr">➡️</button><button id="kfire" class="primary">✨</button></div><button id="krestart" class="btn">Ricomincia</button></div>';
let map='prato',x=180,y=300,hp=5,pts=0,bot=[],shots=[],tick=0,iv,cv,ct,playing=false;
document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{map=b.dataset.map;$('#kmenu').classList.add('hidden');$('#karena').classList.remove('hidden');init()});
function init(){x=180;y=300;hp=5;pts=0;tick=0;bot=[{x:70,y:70},{x:280,y:80},{x:180,y:140}];shots=[];playing=true;cv=$('#kc');ct=cv.getContext('2d');$('#krestart').onclick=init;clearInterval(iv);iv=setInterval(step,65);loops.push(iv);draw()}
function draw(){ct.fillStyle=map==='prato'?'#28543d':map==='rovine'?'#75654c':'#161b3a';ct.fillRect(0,0,360,360);ct.fillStyle=map==='neon'?'#5951a4':'#68705a';for(let i=0;i<7;i++)ct.fillRect(35+i*47,115+(i%2)*80,28,28);ct.fillStyle='#5ce9ff';ct.beginPath();ct.arc(x,y,11,0,7);ct.fill();ct.fillStyle='#ff8d8d';bot.forEach(b=>{ct.beginPath();ct.arc(b.x,b.y,10,0,7);ct.fill()});ct.fillStyle='#ffe66d';shots.forEach(s=>{ct.beginPath();ct.arc(s.x,s.y,4,0,7);ct.fill()});$('#khp').textContent='Energia: '+hp;$('#kscore').textContent='Punti: '+pts}
function step(){if(!playing)return;tick++;bot.forEach(b=>{b.x+=Math.sign(x-b.x)*.5;b.y+=Math.sign(y-b.y)*.5;if(tick%90===0&&Math.hypot(x-b.x,y-b.y)<25){hp--;if(hp<=0){playing=false;$('#khp').textContent='Fine partita!'} }});shots.forEach(s=>{s.y-=5;bot.forEach((b,i)=>{if(Math.hypot(s.x-b.x,s.y-b.y)<14){pts++;bot.splice(i,1);bot.push({x:Math.random()*300+30,y:Math.random()*120+30});s.dead=true}})});shots=shots.filter(s=>!s.dead&&s.y>0);draw()}
function move(dx,dy){x=Math.max(15,Math.min(345,x+dx));y=Math.max(15,Math.min(345,y+dy));draw()}$('#kl').onclick=()=>move(-15,0);$('#kr').onclick=()=>move(15,0);$('#ku').onclick=()=>move(0,-15);$('#kd').onclick=()=>move(0,15);$('#kfire').onclick=()=>{shots.push({x,y});draw()};}
function orchestra(){let a=$('#gameArea');a.innerHTML='<p>Sei a un concerto. Ti annoi e suoni note a caso: il pubblico lancia pomodori agli altri violinisti! 🍅</p><div class="violin"><div style="font-size:65px;text-align:center">🎻</div><div class="keys" id="notes"></div></div><div class="stats"><span>Caos: <b id="chaos">0</b>%</span><span>Pomodori: <b id="tom">0</b></span></div><div id="crowd" style="font-size:25px;text-align:center">🎼 🎻 🎻 🎻 🎼</div><div id="orchestraEgg" role="status" aria-live="polite" hidden style="margin-top:14px;padding:18px;border:2px solid #ff6464;border-radius:14px;background:#351f27;color:#fff;text-align:center;box-shadow:0 0 18px #ff646455"><b style="display:block;color:#ff7777;font-size:22px;letter-spacing:1px">ERRORE.</b><span style="display:block;margin:8px 0">Hai suonato il suono</span><b style="font-size:24px;letter-spacing:2px">Codice musicale: PA-SON-006</b></div><p class="muted">Clicca i tasti del violino per suonare note casuali.</p>';let chaos=0,tom=0,secret=['DO','DO','SI','SOL','SI','FA'],progress=0,eggFound=false;['DO','RE','MI','FA','SOL','LA','SI'].forEach(n=>$('#notes').append(button(n,()=>{chaos+=7+Math.random()*9|0;if(chaos>20&&Math.random()>.4)tom++;$('#chaos').textContent=chaos;$('#tom').textContent=tom;$('#crowd').textContent=chaos>70?'🍅🍅🍅 🎻 😵 🍅🍅🍅':'🎼 🎻 🎻 🍅 🎻';if(!eggFound){if(n===secret[progress]){progress++;if(progress===secret.length){eggFound=true;$('#orchestraEgg').hidden=false;}}else{progress=n===secret[0]?1:0;}}},'key')))}
function photo(){let a=$('#gameArea');a.innerHTML='<p class="muted">Carica una foto e divertiti a modificarla. L’immagine resta sul tuo dispositivo.</p><input id="photoFile" type="file" accept="image/*"><canvas id="pc" width="640" height="420" class="photo-preview"></canvas><div class="photo-tools"><button id="swirl" class="btn">🌀 Swirl</button><button id="extend" class="btn">↔️ Estendi</button><button id="draw" class="btn">✏️ Scarabocchio: OFF</button><button id="addtext" class="btn">🔤 Aggiungi scritta</button><button id="savephoto" class="primary">Salva foto</button></div><button id="resetphoto" class="btn">Ripristina</button>';let c=$('#pc'),ctx=c.getContext('2d'),img=null,draw=false,orig=null;function fit(){ctx.clearRect(0,0,c.width,c.height);if(img){let r=Math.min(c.width/img.width,c.height/img.height);ctx.drawImage(img,(c.width-img.width*r)/2,(c.height-img.height*r)/2,img.width*r,img.height*r);orig=c.toDataURL()}}$('#photoFile').onchange=e=>{let f=e.target.files[0];if(!f)return;img=new Image();img.onload=fit;img.src=URL.createObjectURL(f)};$('#swirl').onclick=()=>{if(!img)return;let im=ctx.getImageData(0,0,c.width,c.height),d=im.data,cx=c.width/2,cy=c.height/2;for(let y=0;y<c.height;y+=1)for(let x=0;x<c.width;x+=1){let dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)+Math.max(0,1-r/300)*2.5,sx=Math.round(cx+r*Math.cos(ang)),sy=Math.round(cy+r*Math.sin(ang));let si=(sy*c.width+sx)*4,di=(y*c.width+x)*4;if(sx>=0&&sx<c.width&&sy>=0&&sy<c.height)for(let k=0;k<4;k++)im.data[di+k]=d[si+k]}ctx.putImageData(im,0,0)};$('#extend').onclick=()=>{let temp=document.createElement('canvas');temp.width=c.width;temp.height=c.height;temp.getContext('2d').drawImage(c,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(temp,0,0,c.width,c.height*1.35)};$('#draw').onclick=()=>{draw=!draw;$('#draw').textContent='✏️ Scarabocchio: '+(draw?'ON':'OFF')};let down=false;c.onpointerdown=e=>{if(!draw)return;down=true;let r=c.getBoundingClientRect();ctx.beginPath();ctx.moveTo((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height)};c.onpointermove=e=>{if(!down)return;let r=c.getBoundingClientRect();ctx.lineTo((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height);ctx.strokeStyle='#ff3e80';ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke()};window.addEventListener('pointerup',()=>down=false);$('#addtext').onclick=()=>{let t=prompt('Che scritta vuoi aggiungere?');if(t){ctx.font='bold 36px sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#111';ctx.fillStyle='#ffe45e';ctx.strokeText(t,25,55);ctx.fillText(t,25,55)}};$('#resetphoto').onclick=()=>{if(orig){let im=new Image();im.onload=()=>{ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(im,0,0)};im.src=orig}else ctx.clearRect(0,0,c.width,c.height)};$('#savephoto').onclick=()=>{let link=document.createElement('a');link.download='foto-rovinata.png';link.href=c.toDataURL('image/png');link.click()}}
function mc(){let a=$('#gameArea');let budget=1000000000000,spent=0,items=[['🍔 Big Burger',12],['🍟🥓🧀 Patatine Cheddar E Bacon',10],['🍟 Patatine',5],['🥤 Bibita',3],['🍦 Gelato',4],['🍗 Nuggets',8],['🍪 McCookie',2],['🥪 Panino',7]];a.innerHTML='<p>Hai a disposizione un budget virtuale gigantesco. Ordina finché non finisce!</p><div class="stats"><span>Budget: <b id="mb"></b></span><span>Speso: <b id="ms">0</b></span></div><div id="menu"></div><h3>🛒 Carrello</h3><div id="cart" class="muted">Ancora vuoto.</div><button id="resetmc" class="primary">Ricomincia</button>';function fmt(n){return n.toLocaleString('it-IT')+' $'}function render(){ $('#mb').textContent=fmt(budget-spent);$('#ms').textContent=fmt(spent);$('#menu').innerHTML='';items.forEach(([name,cost],i)=>{let row=document.createElement('div');row.className='menuitem';let label=document.createElement('span');label.textContent=name+' · '+cost+' $';let b=button('+',()=>{if(spent+cost>budget){alert('HAI FINITO I SOLDI! GAME OVER!');return}spent+=cost;counts[i]=(counts[i]||0)+1;render();if(spent>=budget){alert('HAI FINITO I SOLDI! GAME OVER!');}},'primary');row.append(label,b);$('#menu').append(row)});$('#cart').textContent=items.map(([n],i)=>counts[i]?n+' × '+counts[i]:null).filter(Boolean).join(' · ')||'Ancora vuoto.'}let counts=[];$('#resetmc').onclick=()=>{spent=0;counts=[];render()};render()}
function paper(){
  const area=$('#gameArea');
  area.innerHTML=`
    <p>✂️ Dividi il foglio in parti sempre più piccole. Non c'è un limite: quanto riuscirai ad arrivare lontano?</p>
    <div class="paper">
      <b>📄 FOGLIO</b>
      <div id="pieces" class="paperpieces"></div>
      <small id="paperPreview" class="muted"></small>
    </div>
    <div class="stats">
      <span>🧩 Pezzi: <b id="pn">1</b></span>
      <span>🏆 Record: <b id="pr">1</b></span>
    </div>
    <p id="paperMessage" class="muted" aria-live="polite">Pronto? Fai il primo taglio!</p>
    <button id="split" class="primary">✂️ Dividi il foglio</button>
    <button id="paperreset" class="btn">↻ Nuovo foglio</button>
  `;
  const recordKey='pa_paper_record';
  const visualLimit=64;
  let pieces=1n;
  let record=1n;
  try{
    const saved=localStorage.getItem(recordKey);
    if(saved){const parsed=BigInt(saved);if(parsed>0n)record=parsed;}
  }catch(e){}

  function format(value){return value.toLocaleString('it-IT');}

  function render(){
    $('#pn').textContent=format(pieces);
    $('#pr').textContent=format(record);
    const board=$('#pieces');
    board.innerHTML='';
    const shown=Number(pieces>BigInt(visualLimit)?BigInt(visualLimit):pieces);
    for(let i=0;i<shown;i++){
      const piece=document.createElement('span');
      piece.textContent='✂️';
      piece.title='Pezzo '+(i+1);
      board.append(piece);
    }
    $('#paperPreview').textContent=pieces>BigInt(visualLimit)
      ? 'Anteprima: '+visualLimit+' dei '+format(pieces)+' pezzi'
      : '';
  }

  function restart(){
    pieces=1n;
    $('#paperMessage').textContent='Nuovo foglio pronto: continua finché vuoi!';
    render();
  }

  $('#split').onclick=()=>{
    pieces*=2n;
    if(pieces>record){
      record=pieces;
      try{localStorage.setItem(recordKey,record.toString());}catch(e){}
    }
    if(pieces===64n){
      $('#paperMessage').textContent='🎉 64 pezzi! Primo traguardo raggiunto: ma il gioco continua!';
    }else if(pieces>64n && pieces%64n===0n){
      $('#paperMessage').textContent='🚀 Nuovo traguardo: '+format(pieces)+' pezzi! Non c’è limite!';
    }else{
      $('#paperMessage').textContent='Bel taglio! Ora hai '+format(pieces)+' pezzi. Continua!';
    }
    render();
  };

  $('#paperreset').onclick=restart;
  render();
}
function car(){let a=$('#gameArea');a.innerHTML='<p>Griff lancia banconote dalla strada! Guida e raccoglile passando sopra.</p><div class="stats"><span>💰 Soldi: <b id="cash">0</b></span><span class="badge">Modalità infinita</span></div><div class="drive"><div class="lane" id="lane"><div class="car" id="mycar">🚗</div></div><div class="row"><button id="left" class="btn">⬅️</button><button id="right" class="btn">➡️</button></div></div><button id="carreset" class="btn">Ricomincia</button>';let pos=45,money=0,items=[],iv,frame=0;const lane=$('#lane');function move(d){pos=Math.max(5,Math.min(85,pos+d));$('#mycar').style.left=pos+'%'}$('#left').onpointerdown=()=>move(-9);$('#right').onpointerdown=()=>move(9);lane.onpointerdown=e=>{let r=lane.getBoundingClientRect();pos=Math.max(5,Math.min(85,(e.clientX-r.left)/r.width*100));$('#mycar').style.left=pos+'%'};function tick(){frame++;if(frame%14===0){let m=document.createElement('span');m.className='money';m.textContent='💵';m.style.left=(5+Math.random()*85)+'%';m.style.top='-25px';lane.append(m);items.push({el:m,y:-25,x:parseFloat(m.style.left)})}items.forEach(o=>{o.y+=4;o.el.style.top=o.y+'px';if(o.y>155&&o.y<205&&Math.abs(o.x-pos)<13){money+=100;$('#cash').textContent=money;o.y=300;o.el.remove()}else if(o.y>220)o.el.remove()});items=items.filter(o=>o.y<250)}iv=setInterval(tick,55);loops.push(iv);$('#carreset').onclick=()=>{money=0;$('#cash').textContent='0';pos=45;$('#mycar').style.left='45%';items.forEach(o=>o.el.remove());items=[]}}
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
function kit(){
  let carezze = 0;
  let audio = null;

  $('#gameArea').innerHTML = `
    <div id="kitGame" style="text-align:center;padding:20px">
      <style>
        #kitGame .kit-cat {
  width:180px;
  height:180px;
  object-fit:contain;
  border-radius:20px;
  display:inline-block;
  cursor:pointer;
  user-select:none;
  animation:kitBreath 1.8s infinite ease-in-out;
}
        @keyframes kitBreath {
          0%,100% { transform:scale(1); }
          50% { transform:scale(1.07); }
        }
        #kitGame .kit-heart {
          font-size:28px;
          animation:kitFloat .8s forwards;
        }
        @keyframes kitFloat {
          from {opacity:1;transform:translateY(0)}
          to {opacity:0;transform:translateY(-65px)}
        }
      </style>

      <h2>🐱 Accarezza Kit!</h2>
      <p class="muted">Fai tante coccole a Kit!</p>

      <div>
        <img
  src="./kit.png"
  id="kitCat"
  class="kit-cat"
  alt="Kit"
>
      </div>

      <h3 id="kitReaction">Miao! 🥺</h3>
      <p>Carezze: <b id="kitCount">0</b></p>
      <div id="kitEffects" style="min-height:40px"></div>
      <p class="muted">Tocca Kit o cliccalo per accarezzarlo!</p>
    </div>
  `;

  const cat = $('#kitCat');

  function purr(){
    if (localStorage.getItem('pa_sound_enabled') === 'false') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!audio) audio = new AudioCtx();
      if (audio.state === 'suspended') audio.resume();

      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = 'triangle';
      osc.frequency.value = 58;
      gain.gain.setValueAtTime(0.001,audio.currentTime);
      gain.gain.linearRampToValueAtTime(0.055,audio.currentTime+0.04);
      gain.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+0.32);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime+0.33);
    } catch(e) {}
  }

  cat.addEventListener('click',()=>{
    carezze++;

    $('#kitCount').textContent = carezze;

    const reactions = [
      'Mrrrrr... ❤️',
      'Ancora! 🥺',
      'Prrrrrrrr! 😻',
      'Kit è felicissimo!',
      'Miao! 💗',
      'Sei il mio umano preferito!💗'
    ];
    $('#kitReaction').textContent =
      reactions[Math.floor(Math.random()*reactions.length)];

    $('#kitEffects').innerHTML =
      '<span class="kit-heart">💗</span> ' +
      '<span class="kit-heart">❤️</span>';

    purr();
  });
}  


function brawler(){
 const a=$('#gameArea'),KEY='pa_brawler_creator_v1';
 const roster=['Shelly','Colt','Nita','Bull','Jessie','Brock','Dynamike','Bo','Tick','8-Bit','Emz','Stu','Poco','El Primo','Piper','Frank','Bibi','Bea','Max','Surge','Colette','Edgar','Griff','Kit'];
 const rarities=['Comune','Raro','Super raro','Epico','Mitico','Leggendario'],roles=['Attaccante','Tank','Supporto','Controllo'];
 const attacks=['Colpo rapido','Raffica a ventaglio','Proiettile rimbalzante','Onda sonora','Esplosione di energia','Lancio a distanza'];
 const supers=['Tempesta energetica','Scudo protettivo','Salto fulmineo','Onda gigante','Clone temporaneo','Ricarica della squadra'];
 const personalities=['Energico','Sarcastico','Misterioso','Comico','Tranquillo','Competitivo'];
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{"lines":{},"creations":[]}')}catch(e){return {lines:{},creations:[]}}};
 const save=d=>localStorage.setItem(KEY,JSON.stringify(d));
 const speak=t=>{if(!('speechSynthesis' in window)){alert('La sintesi vocale non è disponibile.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';u.rate=1.02;u.pitch=1.08;const v=speechSynthesis.getVoices().find(x=>x.lang==='it-IT')||speechSynthesis.getVoices().find(x=>x.lang.startsWith('it'));if(v)u.voice=v;speechSynthesis.speak(u)};
 a.innerHTML=[
 '<p class="muted">Due laboratori, un solo obiettivo: dare voce ai Brawler e inventarne di nuovi. I dati restano salvati su questo dispositivo.</p>',
 '<div class="row"><button id="bcExisting" class="primary">🎙️ Brawler esistente</button><button id="bcOriginal" class="btn">✨ Super AI</button></div>',
 '<section id="bcExistingPanel" class="bc-panel"><h3>🎙️ Modifica le battute</h3><label for="bcPick">Scegli un Brawler</label><select id="bcPick" class="bc-select"></select><label for="bcLine">Scrivi una battuta personalizzata</label><textarea id="bcLine" rows="3" maxlength="160" placeholder="Es. Questa arena è mia!"></textarea><div class="row"><button id="bcAddLine" class="primary">＋ Salva battuta</button><button id="bcPreviewLine" class="btn">▶ Ascolta</button></div><div id="bcExistingLines"></div></section>',
 '<section id="bcOriginalPanel" class="bc-panel hidden"><h3>✨ Super AI — crea un Brawler originale</h3><label for="bcName">Nome</label><input id="bcName" maxlength="22" placeholder="Es. Nova"><div class="row"><div><label for="bcRarity">Rarità</label><select id="bcRarity" class="bc-select"></select></div><div><label for="bcRole">Ruolo</label><select id="bcRole" class="bc-select"></select></div></div><label for="bcAttack">Attacco</label><select id="bcAttack" class="bc-select"></select><label for="bcSuper">Super</label><select id="bcSuper" class="bc-select"></select><label for="bcPersonality">Personalità</label><select id="bcPersonality" class="bc-select"></select><label for="bcBio">Descrizione (facoltativa)</label><textarea id="bcBio" rows="2" maxlength="180" placeholder="Chi è? Da dove arriva?"></textarea><button id="bcGenerate" class="primary">⚡ Genera il Brawler</button><div id="bcResult" class="bc-result" aria-live="polite"></div><div id="bcSavedList"></div></section>'
 ].join('');
 const fill=(id,items)=>items.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;$('#'+id).append(o)});
 fill('bcPick',roster);fill('bcRarity',rarities);fill('bcRole',roles);fill('bcAttack',attacks);fill('bcSuper',supers);fill('bcPersonality',personalities);
 const existing=$('#bcExistingPanel'),original=$('#bcOriginalPanel');
 $('#bcExisting').onclick=()=>{existing.classList.remove('hidden');original.classList.add('hidden');$('#bcExisting').className='primary';$('#bcOriginal').className='btn';renderLines()};
 $('#bcOriginal').onclick=()=>{original.classList.remove('hidden');existing.classList.add('hidden');$('#bcOriginal').className='primary';$('#bcExisting').className='btn';renderCreations()};
 function renderLines(){const d=read(),name=$('#bcPick').value,items=d.lines[name]||[],box=$('#bcExistingLines');box.innerHTML='<h4>Le tue battute</h4>';if(!items.length){box.append(p('Nessuna battuta salvata per '+name+'.'));return}items.forEach((line,i)=>{const row=document.createElement('div');row.className='bc-line';const t=document.createElement('span');t.textContent='“'+line+'”';row.append(t,button('▶',()=>speak(line)),button('✕',()=>{const x=read();x.lines[name].splice(i,1);save(x);renderLines()}));box.append(row)})}
 $('#bcPick').onchange=renderLines;
 $('#bcPreviewLine').onclick=()=>{const t=$('#bcLine').value.trim();if(t)speak(t);else alert('Scrivi prima una battuta!')};
 $('#bcAddLine').onclick=()=>{const t=$('#bcLine').value.trim();if(!t){alert('Scrivi una battuta prima di salvarla.');return}const d=read();d.lines[$('#bcPick').value]??=[];d.lines[$('#bcPick').value].push(t);save(d);$('#bcLine').value='';renderLines()};
 function makeLines(n,personality,superName){const q={'Energico':['Andiamo! Non mi ferma nessuno!','È il momento di brillare!'],'Sarcastico':['Bel tentativo. Vuoi riprovare?','Era questo il tuo piano?'],'Misterioso':['Il destino ha già scelto.','Ci incontriamo nell’ombra.'],'Comico':['Ops! Era parte dello spettacolo!','Qualcuno ha visto il mio snack?'],'Tranquillo':['Respira. Ci penso io.','Tutto sotto controllo.'],'Competitivo':['Non sono qui per arrivare secondo!','La vittoria è già mia!']}[personality];return [n+'! '+q[0],q[1],'Super attivata: '+superName+'!','Questa arena non è pronta per me!']}
 $('#bcGenerate').onclick=()=>{const name=$('#bcName').value.trim();if(!name){alert('Dai un nome al tuo Brawler!');$('#bcName').focus();return}const b={id:'PA-BR-'+Date.now().toString(36).toUpperCase(),name,rarity:$('#bcRarity').value,role:$('#bcRole').value,attack:$('#bcAttack').value,super:$('#bcSuper').value,personality:$('#bcPersonality').value,bio:$('#bcBio').value.trim(),emoji:['⚡','🌟','🦊','🤖','🐉','🎭','🛸'][Math.random()*7|0]};b.lines=makeLines(b.name,b.personality,b.super);const d=read();d.creations.unshift(b);save(d);renderCreations(b.id)};
 function renderCreations(focusId){const box=$('#bcSavedList');box.innerHTML='<h4>📚 I tuoi Brawler creati</h4>';const list=read().creations;if(!list.length){box.append(p('Non hai ancora creato Brawler originali.'));return}list.forEach(b=>{const card=document.createElement('article');card.className='bc-created';const h=document.createElement('h3');h.textContent=b.emoji+' '+b.name+' · '+b.rarity;const d=document.createElement('p');d.textContent=b.role+' | Attacco: '+b.attack+' | Super: '+b.super+' | Personalità: '+b.personality;const bio=document.createElement('p');bio.textContent=b.bio||'Un nuovo sfidante è arrivato nell’arena!';card.append(h,d,bio);b.lines.forEach(line=>card.append(button('▶ '+line,()=>speak(line),'btn bc-voice')));card.append(button('Elimina',()=>{const x=read();x.creations=x.creations.filter(v=>v.id!==b.id);save(x);renderCreations()},'btn'));box.append(card)});if(focusId){const b=list.find(x=>x.id===focusId),r=$('#bcResult');r.innerHTML='';const h=document.createElement('h3');h.textContent='🎉 '+b.emoji+' '+b.name+' è pronto!';const d=document.createElement('p');d.textContent='La Super è '+b.super+'. Le battute originali sono qui sotto: premi ▶ per ascoltarle.';r.append(h,d);b.lines.forEach(line=>r.append(button('▶ '+line,()=>speak(line),'btn bc-voice')))}}
 renderLines();renderCreations();
}

// ===== SUPABASE + PROFILI PHONE ARCADE =====

const PROFILE_KEY = 'phone_arcade_profile';
const SUPABASE_CONFIG = window.PHONE_ARCADE_SUPABASE;

let supabaseClient = null;

if (
  window.supabase &&
  window.supabase.createClient &&
  SUPABASE_CONFIG &&
  SUPABASE_CONFIG.url &&
  SUPABASE_CONFIG.publishableKey
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_CONFIG.url,
    SUPABASE_CONFIG.publishableKey
  );
}

async function ensureSupabaseUser() {
  if (!supabaseClient) {
    throw new Error('Configurazione Supabase non trovata.');
  }
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) throw error;
  if (!data.session || !data.session.user) {
    throw new Error('Devi prima creare un account con email e password oppure accedere.');
  }
  if (data.session.user.is_anonymous) {
    throw new Error('Gli account anonimi non sono ammessi. Esci e crea un account registrato.');
  }
  return data.session.user;
}

function renderProfile(profile) {
  const result = document.getElementById('profileResult');
  const box = document.getElementById('playerIDBox');
  const idText = document.getElementById('playerID');

  if (!result || !box || !idText) return;

  result.textContent = '👤 ' + profile.name;
  idText.textContent = profile.id;
  box.hidden = false;

  generateFriendQR();
  loadFriendRequests();
}

async function showProfile() {
  const result = document.getElementById('profileResult');
  const box = document.getElementById('playerIDBox');
  const idText = document.getElementById('playerID');

  if (!result || !box || !idText) return;

  const saved = localStorage.getItem(PROFILE_KEY);

  if (!saved) {
    box.hidden = true;
    return;
  }

  let oldProfile;

  try {
    oldProfile = JSON.parse(saved);
  } catch (error) {
    result.textContent = 'Profilo locale non valido.';
    return;
  }

  if (!oldProfile || !oldProfile.name) {
    result.textContent = 'Profilo locale non valido.';
    return;
  }

  result.textContent = '🔄 Verifica del profilo online...';

  try {
    const user = await ensureSupabaseUser();

    const { data: player, error } = await supabaseClient
      .from('players')
      .select('player_code, display_name')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;

    let profile;

    if (player) {
      profile = {
        name: player.display_name,
        id: player.player_code,
        createdAt: oldProfile.createdAt || new Date().toISOString()
      };
    } else {
      const { data: newCode, error: registerError } =
        await supabaseClient.rpc('register_player', {
          p_display_name: oldProfile.name
        });

      if (registerError) throw registerError;
      if (typeof newCode !== 'string' || !newCode.startsWith('PA-')) {
        throw new Error('Il server non ha restituito un ID valido.');
      }

      profile = {
        name: oldProfile.name,
        id: newCode,
        createdAt: oldProfile.createdAt || new Date().toISOString()
      };
    }

    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    renderProfile(profile);

  } catch (error) {
    console.error('Errore profilo Supabase:', error);
    if (isNetworkFailure(error)) showPAError('SER');
    result.textContent =
      '⚠️ Problema di collegamento: ' + error.message;
  }
}

const createProfileButton =
  document.getElementById('createProfile');

if (createProfileButton) {
  createProfileButton.addEventListener('click', async () => {
    const nameInput = document.getElementById('profileName');
    const name = nameInput.value.trim();
    const result = document.getElementById('profileResult');

    if (!name) {
      result.textContent = 'Scrivi prima un nome!';
      return;
    }

    if (localStorage.getItem(PROFILE_KEY)) {
      result.textContent = 'Hai già un profilo!';
      return;
    }

    createProfileButton.disabled = true;
    result.textContent = '🔄 Creazione del profilo online...';

    try {
      await ensureSupabaseUser();

      const { data: newCode, error } =
        await supabaseClient.rpc('register_player', {
          p_display_name: name
        });

      if (error) throw error;

      if (typeof newCode !== 'string' || !newCode.startsWith('PA-')) {
        throw new Error('Il server non ha restituito un ID valido.');
      }

      const profile = {
        name: name,
        id: newCode,
        createdAt: new Date().toISOString()
      };

      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      renderProfile(profile);

      result.textContent =
        '🎉 Profilo online creato! Nome: ' +
        profile.name +
        ' · ID: ' +
        profile.id;

    } catch (error) {
      console.error('Errore creazione profilo:', error);
      if (isNetworkFailure(error)) showPAError('SER');
      result.textContent =
        '❌ Creazione non riuscita: ' + error.message;
    } finally {
      createProfileButton.disabled = false;
    }
  });

  showProfile();
}
// ===== CREAZIONE ACCOUNT REGISTRATO =====
const ACCOUNT_REDIRECT_URL = 'https://phonearcade.pages.dev/';

function accountMessage(message, isError=false) {
  const result = document.getElementById('accountLinkResult');
  if (!result) return;
  result.textContent = message;
  result.style.color = isError ? '#ff8b96' : '';
}

function accountInputs() {
  return {
    email: document.getElementById('accountEmail')?.value.trim().toLowerCase() || '',
    password: document.getElementById('accountPassword')?.value || ''
  };
}

function explainAuthError(error) {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return '📩 Devi prima confermare la tua email. Apri il messaggio ricevuto e clicca sul link; poi accedi.';
  }
  if (code === 'email_address_not_authorized' || message.includes('email address not authorized')) {
    return '📨 Supabase sta usando il servizio email di prova: può inviare solo agli indirizzi del team. Per tutti gli utenti serve configurare SMTP personalizzato nel progetto.';
  }
  if (code === 'over_email_send_rate_limit' || message.includes('email rate limit')) {
    return '⏳ Limite email raggiunto. Attendi prima di riprovare oppure configura SMTP personalizzato.';
  }
  if (code === 'user_already_exists' || message.includes('already registered')) {
    return 'Questo indirizzo risulta già registrato. Prova ad accedere oppure reinvia la conferma.';
  }
  return error?.message || 'Si è verificato un errore imprevisto.';
}

const linkAccountButton = document.getElementById('linkAccountButton');
if (linkAccountButton) {
  linkAccountButton.addEventListener('click', async () => {
    const {email, password} = accountInputs();
    if (!email || !password) {
      accountMessage('Inserisci email e password.', true);
      return;
    }
    if (password.length < 8) {
      accountMessage('La password deve contenere almeno 8 caratteri.', true);
      return;
    }
    if (!supabaseClient) {
      accountMessage('Connessione al servizio account non disponibile. Ricarica la pagina.', true);
      return;
    }
    linkAccountButton.disabled = true;
    accountMessage('🔄 Creazione account in corso...');
    try {
      const {data: currentSession, error: sessionError} = await supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;
      if (currentSession.session?.user?.is_anonymous) {
        const {error: signOutError} = await supabaseClient.auth.signOut();
        if (signOutError) throw signOutError;
      }
      const {data, error} = await supabaseClient.auth.signUp({
        email,
        password,
        options: {emailRedirectTo: ACCOUNT_REDIRECT_URL}
      });
      if (error) throw error;
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        accountMessage('Questo indirizzo risulta già registrato. Se non hai confermato l’email, usa “Reinvia conferma”; altrimenti accedi.', true);
        return;
      }
      if (data.session && data.user?.email_confirmed_at) {
        accountMessage('✅ Account creato e email già verificata. Ora puoi creare il profilo giocatore.');
      } else {
        accountMessage('📩 Richiesta di registrazione ricevuta per ' + email + '. Controlla Posta in arrivo e Spam e clicca il link di conferma prima di accedere. Se non arriva, premi “Reinvia email di conferma”.');
      }
    } catch (error) {
      console.error('Errore creazione account:', error);
      if (isNetworkFailure(error)) showPAError('SER');
      accountMessage('❌ ' + explainAuthError(error), true);
    } finally {
      linkAccountButton.disabled = false;
    }
  });
}

// ===== REINVIO EMAIL DI CONFERMA =====
const resendConfirmationButton = document.getElementById('resendConfirmationButton');
if (resendConfirmationButton) {
  resendConfirmationButton.addEventListener('click', async () => {
    const {email} = accountInputs();
    if (!email) {
      accountMessage('Inserisci prima l’indirizzo email usato per registrarti.', true);
      return;
    }
    if (!supabaseClient) {
      accountMessage('Connessione al servizio account non disponibile. Ricarica la pagina.', true);
      return;
    }
    resendConfirmationButton.disabled = true;
    accountMessage('📨 Invio della nuova email di conferma...');
    try {
      const {error} = await supabaseClient.auth.resend({
        type: 'signup',
        email,
        options: {emailRedirectTo: ACCOUNT_REDIRECT_URL}
      });
      if (error) throw error;
      accountMessage('📩 Richiesta di reinvio completata. Controlla Posta in arrivo e Spam; se non arriva, il provider email potrebbe averla rifiutata o limitata.');
    } catch (error) {
      console.error('Errore reinvio conferma:', error);
      accountMessage('❌ ' + explainAuthError(error), true);
    } finally {
      resendConfirmationButton.disabled = false;
    }
  });
}

// ===== ACCESSO DA ALTRO DISPOSITIVO =====
const loginAccountButton = document.getElementById('loginAccountButton');
if (loginAccountButton) {
  loginAccountButton.addEventListener('click', async () => {
    const {email, password} = accountInputs();
    if (!email || !password) {
      accountMessage('Inserisci email e password.', true);
      return;
    }
    if (!supabaseClient) {
      accountMessage('Connessione al servizio account non disponibile. Ricarica la pagina.', true);
      return;
    }
    loginAccountButton.disabled = true;
    accountMessage('🔄 Accesso in corso...');
    try {
      const {data, error} = await supabaseClient.auth.signInWithPassword({email, password});
      if (error) throw error;
      if (!data.user?.email_confirmed_at) {
        await supabaseClient.auth.signOut();
        accountMessage('📩 Conferma prima il tuo indirizzo email, poi riprova ad accedere.', true);
        return;
      }
      const {data: player, error: playerError} = await supabaseClient
        .from('players')
        .select('player_code, display_name')
        .eq('id', data.user.id)
        .maybeSingle();
      if (playerError) throw playerError;
      if (!player) {
        accountMessage('✅ Account verificato! Ora inserisci il nome qui sopra e premi “Crea profilo” per creare il tuo giocatore.');
        return;
      }
      const profile = {
        name: player.display_name,
        id: player.player_code,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      renderProfile(profile);
      accountMessage('✅ Accesso riuscito! Bentornato, ' + profile.name + '!');
    } catch (error) {
      console.error('Errore accesso:', error);
      if (isNetworkFailure(error)) showPAError('SER');
      accountMessage('❌ ' + explainAuthError(error), true);
    } finally {
      loginAccountButton.disabled = false;
    }
  });
}

// ===== COPIA ID GIOCATORE =====

const copyIDButton = document.getElementById('copyPlayerID');

if (copyIDButton) {
  copyIDButton.addEventListener('click', async () => {
    const id = document.getElementById('playerID').textContent;

    try {
      await navigator.clipboard.writeText(id);
      copyIDButton.textContent = '✅ ID copiato!';
    } catch (error) {
      copyIDButton.textContent = '❌ Copia non riuscita';
    }
  });
}

// ===== GENERAZIONE PA FRIENDSHIP QR =====

function generateFriendQR() {
  const saved = localStorage.getItem(PROFILE_KEY);
  const qrBox = document.getElementById('friendQRBox');
  const qrContainer = document.getElementById('friendQRCode');

  if (!saved || !qrBox || !qrContainer) return;

  const profile = JSON.parse(saved);

  qrContainer.innerHTML = '';

  if (typeof QRCode === 'undefined') {
    qrBox.hidden = true;
    return;
  }

  new QRCode(qrContainer, {
    text: profile.id,
    width: 220,
    height: 220,
    correctLevel: QRCode.CorrectLevel.H
  });

  qrBox.hidden = false;
}

// ===== PA FRIEND REQUESTS =====
let friendQRStream = null;
let friendQRScanTimer = null;
let friendQRDetector = null;

async function sendFriendRequestByCode(rawCode) {
  const result = document.getElementById('friendRequestResult');
  const input = document.getElementById('friendPlayerCode');
  const code = String(rawCode || '').trim().toUpperCase();
  if (!result || !input) return;
  if (!localStorage.getItem(PROFILE_KEY)) {
    result.textContent = 'Crea prima il tuo profilo Phone Arcade.';
    return;
  }
  if (!/^PA-[A-Z0-9]{8}$/.test(code)) {
    result.textContent = 'ID non valido. Deve avere il formato PA-XXXXXXXX.';
    return;
  }
  const ownProfile = JSON.parse(localStorage.getItem(PROFILE_KEY));
  if (ownProfile.id === code) {
    result.textContent = 'Non puoi inviare una richiesta a te stesso!';
    return;
  }
  const button = document.getElementById('sendFriendRequest');
  if (button) button.disabled = true;
  result.textContent = '🔄 Invio richiesta...';
  try {
    await ensureSupabaseUser();
    const { error } = await supabaseClient.rpc('send_friend_request', {
      p_player_code: code
    });
    if (error) throw error;
    result.textContent = '✅ Richiesta inviata a ' + code + '!';
    input.value = '';
  } catch (error) {
    console.error('Invio richiesta amicizia:', error);
    result.textContent = '❌ ' + (error.message || 'Invio non riuscito.');
  } finally {
    if (button) button.disabled = false;
  }
}

async function loadFriendRequests() {
  const list = document.getElementById('incomingFriendRequests');
  if (!list) return;
  if (!localStorage.getItem(PROFILE_KEY)) {
    list.textContent = 'Crea un profilo per ricevere richieste.';
    return;
  }
  list.textContent = '🔄 Caricamento richieste...';
  try {
    await ensureSupabaseUser();
    const { data, error } = await supabaseClient.rpc('list_pending_friend_requests');
    if (error) throw error;
    list.replaceChildren();
    if (!data || !data.length) {
      list.textContent = 'Nessuna nuova richiesta.';
      return;
    }
    data.forEach(request => {
      const row = document.createElement('div');
      row.className = 'friend-request-row';
      const info = document.createElement('p');
      info.textContent = '👤 ' + request.display_name + ' · ' + request.player_code;
      const accept = document.createElement('button');
      accept.type = 'button';
      accept.className = 'primary';
      accept.textContent = 'Accetta';
      accept.addEventListener('click', () => updateFriendRequest(request.request_id, 'accept'));
      const decline = document.createElement('button');
      decline.type = 'button';
      decline.className = 'btn';
      decline.textContent = 'Rifiuta';
      decline.addEventListener('click', () => updateFriendRequest(request.request_id, 'decline'));
      row.append(info, accept, decline);
      list.append(row);
    });
  } catch (error) {
    console.error('Caricamento richieste amicizia:', error);
    list.textContent = '❌ Impossibile caricare le richieste: ' + (error.message || 'errore');
  }
}

async function updateFriendRequest(requestId, action) {
  const list = document.getElementById('incomingFriendRequests');
  if (list) list.textContent = '🔄 Aggiornamento...';
  const rpcName = action === 'accept' ? 'accept_friend_request' : 'decline_friend_request';
  try {
    const { error } = await supabaseClient.rpc(rpcName, { p_request_id: requestId });
    if (error) throw error;
    if (list) list.textContent = action === 'accept' ? '✅ Amicizia confermata!' : 'Richiesta rifiutata.';
    await loadFriendRequests();
  } catch (error) {
    console.error('Aggiornamento richiesta amicizia:', error);
    if (list) list.textContent = '❌ ' + (error.message || 'Operazione non riuscita.');
  }
}

async function startFriendQRScanner() {
  const status = document.getElementById('friendQRScanStatus');
  const video = document.getElementById('friendQRVideo');
  if (!status || !video) return;
  if (!('BarcodeDetector' in window)) {
    status.textContent = 'La scansione QR non è supportata da questo browser. Inserisci manualmente l’ID PA.';
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    status.textContent = 'Fotocamera non disponibile. Inserisci manualmente l’ID PA.';
    return;
  }
  try {
    friendQRDetector = new BarcodeDetector({ formats: ['qr_code'] });
    friendQRStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    });
    video.srcObject = friendQRStream;
    video.hidden = false;
    await video.play();
    status.textContent = 'Inquadra il PA Friendship QR dell’altra persona.';
    let scanning = false;
    friendQRScanTimer = setInterval(async () => {
      if (scanning || !friendQRDetector || video.readyState < 2) return;
      scanning = true;
      try {
        const codes = await friendQRDetector.detect(video);
        if (codes && codes.length) {
          const value = String(codes[0].rawValue || '').trim().toUpperCase();
          if (/^PA-[A-Z0-9]{8}$/.test(value)) {
            document.getElementById('friendPlayerCode').value = value;
            status.textContent = '✅ ID letto: ' + value + '. Premi “Invia richiesta” per confermare.';
            stopFriendQRScanner();
          } else {
            status.textContent = 'QR non riconosciuto come PA Friendship QR.';
          }
        }
      } catch (error) {
        console.warn('Lettura QR:', error);
      } finally {
        scanning = false;
      }
    }, 300);
  } catch (error) {
    console.error('Fotocamera QR:', error);
    status.textContent = 'Non riesco ad aprire la fotocamera. Controlla il permesso oppure inserisci l’ID PA.';
    stopFriendQRScanner();
  }
}

function stopFriendQRScanner() {
  if (friendQRScanTimer) {
    clearInterval(friendQRScanTimer);
    friendQRScanTimer = null;
  }
  if (friendQRStream) {
    friendQRStream.getTracks().forEach(track => track.stop());
    friendQRStream = null;
  }
  const video = document.getElementById('friendQRVideo');
  if (video) {
    video.pause();
    video.srcObject = null;
    video.hidden = true;
  }
  friendQRDetector = null;
}

document.getElementById('sendFriendRequest')?.addEventListener('click', () => {
  sendFriendRequestByCode(document.getElementById('friendPlayerCode')?.value);
});
document.getElementById('scanFriendQR')?.addEventListener('click', startFriendQRScanner);
document.getElementById('stopFriendQR')?.addEventListener('click', stopFriendQRScanner);

// ===== NOTIZIE E IMPOSTAZIONI =====
(function initNewsSettings(){
  const sound = document.getElementById('settingSound');
  const motion = document.getElementById('settingMotion');
  const volume = document.getElementById('settingClickVolume');
  const volumeValue = document.getElementById('clickVolumeValue');
  const preview = document.getElementById('previewClickSound');
  if (!sound || !motion || !volume) return;

  const clickSoundUrl = 'https://www.myinstants.com/media/sounds/mouse-click-sound-effect.mp3';
  const clickAudio = new Audio(clickSoundUrl);
  clickAudio.preload = 'auto';

  const savedVolume = Number(localStorage.getItem('pa_click_volume'));
  volume.value = String(Number.isFinite(savedVolume) && localStorage.getItem('pa_click_volume') !== null
    ? Math.max(0, Math.min(100, savedVolume)) : 60);
  sound.checked = localStorage.getItem('pa_sound_enabled') !== 'false';
  motion.checked = localStorage.getItem('pa_reduce_motion') === 'true';
  document.body.classList.toggle('reduce-motion', motion.checked);

  function syncVolume(){
    const value = Number(volume.value);
    if (volumeValue) volumeValue.textContent = value + '%';
  }
  function playClick(){
    if (!sound.checked || Number(volume.value) === 0) return;
    try {
      const audio = clickAudio.cloneNode();
      audio.volume = Math.max(0, Math.min(1, Number(volume.value) / 100));
      const playback = audio.play();
      if (playback && typeof playback.catch === 'function') {
        playback.catch(error => console.warn('Suono click MyInstants non disponibile:', error));
      }
    } catch(error) {
      console.warn('Suono click MyInstants non disponibile:', error);
    }
  }
  syncVolume();
  volume.addEventListener('input',()=>{
    syncVolume();
    localStorage.setItem('pa_click_volume',volume.value);
    const status=document.getElementById('settingsSaved');
    if(status) status.textContent='Volume click: '+volume.value+'% · salvato su questo dispositivo.';
  });
  if(preview) preview.addEventListener('click',playClick);
  sound.addEventListener('change', () => {
    localStorage.setItem('pa_sound_enabled', String(sound.checked));
    const status = document.getElementById('settingsSaved');
    if (status) status.textContent = sound.checked ? 'Effetti sonori attivati.' : 'Effetti sonori disattivati.';
  });
  motion.addEventListener('change', () => {
    localStorage.setItem('pa_reduce_motion', String(motion.checked));
    document.body.classList.toggle('reduce-motion', motion.checked);
    const status = document.getElementById('settingsSaved');
    if (status) status.textContent = 'Preferenza animazioni salvata su questo dispositivo.';
  });

  document.addEventListener('click',event=>{
    const target=event.target;
    if (!(target instanceof Element)) return;
    const clickable=target.closest('button, a.external-card, .game-card, .category, .brand, .homebtn, .back');
    if (!clickable || clickable===preview) return;
    playClick();
  },true);
})();


// ===== NOTIZIE RSS AUTOMATICHE =====
(function initLiveNews() {
  const feedBox = document.getElementById('newsFeed');
  const refreshButton = document.getElementById('refreshNews');
  if (!feedBox) return;

  let loading = false;

  function showMessage(message) {
    feedBox.replaceChildren();
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = message;
    feedBox.appendChild(p);
  }

  async function loadNews() {
    if (loading) return;
    loading = true;
    if (refreshButton) refreshButton.disabled = true;
    showMessage('Caricamento delle ultime notizie...');

    try {
      const response = await fetch('./api/news', { cache: 'no-store' });
      if (!response.ok) throw new Error('Servizio notizie non disponibile');
      const data = await response.json();
      const articles = Array.isArray(data.articles) ? data.articles : [];

      feedBox.replaceChildren();
      if (!articles.length) {
        showMessage('Al momento non riesco a recuperare notizie. Riprova tra poco.');
        return;
      }

      articles.forEach(article => {
        const card = document.createElement('article');
        card.className = 'news-item';

        const source = document.createElement('small');
        source.className = 'news-tag';
        source.textContent = article.source || 'Fonte RSS';

        const title = document.createElement('h4');
        title.textContent = article.title || 'Notizia';

        const description = document.createElement('p');
        const summary = (article.description || '').trim();
        description.textContent = summary.length > 240 ? summary.slice(0, 237) + '...' : (summary || 'Apri l’articolo per leggere tutti i dettagli.');

        const meta = document.createElement('small');
        const date = article.date ? new Date(article.date) : null;
        meta.textContent = date && !Number.isNaN(date.getTime())
          ? date.toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })
          : 'Data non disponibile';

        const link = document.createElement('a');
        link.href = article.link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Leggi l’articolo ↗';

        card.append(source, title, description, meta, link);
        feedBox.appendChild(card);
      });
    } catch (error) {
      console.error('Errore caricamento notizie RSS:', error);
      showMessage('Non riesco a caricare le notizie in questo momento. Controlla la connessione e riprova.');
    } finally {
      loading = false;
      if (refreshButton) refreshButton.disabled = false;
    }
  }

  if (refreshButton) refreshButton.addEventListener('click', loadNews);
  document.querySelectorAll('[data-screen="news"]').forEach(button => {
    button.addEventListener('click', loadNews);
  });
})();

// ===== EASTER EGG DI KIT NEL FOOTER =====
(function initKitFooterEgg(){
  const trigger=document.getElementById('kitEggTrigger');
  const reveal=document.getElementById('kitEggReveal');
  const phraseBox=document.getElementById('kitEggPhrase');
  if(!trigger||!reveal||!phraseBox)return;
  const phrases=[
    'Mrrp! Hai trovato il mio nascondiglio!',
    'Miagolooo! 🐾',
    'Una coccola per favore?',
    'Kit approva questo gioco!',
    'Prrrr... tutto sotto controllo!',
    'GAME NOT OVER!',
    'Player 2? No, sono Kit!',
    'Achievement sbloccato: hai trovato Kit!',
    'Sistema operativo: MIAO 2.0',
    'Attenzione: livello di tenerezza critico!',
    'CHI HA SPOSTATO IL MIO CUSCINO?!',
    'MARS SERVER ONLINE!',
    '404: croccantini non trovati.',
    'Sono il vero amministratore di Phone Arcade.',
    'CHATGPT, ho preso il controllo della tastiera!'
  ];
  phrases.push('Il Creatore è stato scelto dal Consiglio dei Gatti.');
  const rarePhrase='La Perla di Phone Arcade: Non arrenderti nei tuoi sogni e se ti prendono in giro, fregatene e pensa al tuo meraviglioso futuro!';
  let lastPhrase='';
  trigger.addEventListener('click',()=>{
    let next;
    if(Math.random()<0.5){
      next=rarePhrase;
    }else{
      const available=phrases.filter(item=>item!==lastPhrase);
      next=available[Math.floor(Math.random()*available.length)];
    }
    lastPhrase=next;
    phraseBox.textContent=next;
    reveal.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    trigger.setAttribute('aria-label','Easter egg di Kit: '+next);
  });
})();


// ===== PA MAZE · EASTER EGG SEGRETO (7 TOCCHI SULLA VERSIONE) =====
(function initPAMazeEgg(){
  const triggers=document.querySelectorAll('.version-egg-trigger');
  if(!triggers.length)return;
  let taps=0;
  let resetTapTimer;
  function countTap(trigger){
    taps++;
    triggers.forEach(item=>item.classList.add('egg-tap'));
    if(taps>=7){
      clearTimeout(resetTapTimer);
      taps=0;
      triggers.forEach(item=>item.classList.remove('egg-tap'));
      screen('game');
      document.getElementById('gameTitle').textContent='🍒 PA MAZE — LEVI ARCADE EDITION';
      document.getElementById('gameArea').innerHTML='';
      paMaze();
      return;
    }
    clearTimeout(resetTapTimer);
    resetTapTimer=setTimeout(()=>{taps=0;triggers.forEach(item=>item.classList.remove('egg-tap'))},2200);
  }
  triggers.forEach(trigger=>trigger.addEventListener('click',()=>countTap(trigger)));
})();

function paMaze(){
  const area=document.getElementById('gameArea');
  area.innerHTML=
    '<div class="pa-maze-head"><span>🕹️ WII × PAC-MAN × PHONE ARCADE</span><b id="paMazeCount">🟡 0/0</b></div>'+
    '<p class="pa-maze-help" id="paMazeStatus">Raccogli tutti i puntini nel labirinto. Usa le frecce o i pulsanti touch. 👻</p>'+
    '<div id="paMazeBoard" class="pa-maze-board" role="grid" aria-label="Labirinto PA Maze"></div>'+
    '<div class="pa-maze-controls" aria-label="Comandi del labirinto">'+
      '<button type="button" data-pa-dir="up" aria-label="Su">▲</button>'+
      '<div><button type="button" data-pa-dir="left" aria-label="Sinistra">◀</button><button type="button" data-pa-dir="down" aria-label="Giù">▼</button><button type="button" data-pa-dir="right" aria-label="Destra">▶</button></div>'+
    '</div>'+
    '<p class="pa-maze-foot">PA SYSTEM · SECRET ARCADE CHANNEL · 001</p>'+
    '<div id="paPacError" class="pa-pac-error" role="alert" aria-live="assertive" hidden>'+
      '<strong>ERRORE.</strong><p>Hai giocato il gioco. Troppo.</p><b>Codice errore: PA-PAC-007</b>'+
      '<button type="button" id="paPacClose">HO GIOCATO</button>'+
    '</div>';
  const rows=[
    '#############',
    '#P..#....C..#',
    '#.#.#.###.#.#',
    '#.#...#G..#.#',
    '#.###.#.###.#',
    '#.....G.....#',
    '###.#.###.#.#',
    '#C..#G..#...#',
    '#.#.###.#.#.#',
    '#...G....C..#',
    '#############'
  ];
  const board=document.getElementById('paMazeBoard');
  const count=document.getElementById('paMazeCount');
  const status=document.getElementById('paMazeStatus');
  const errorBox=document.getElementById('paPacError');
  let map=rows.map(row=>row.split(''));
  let player={x:1,y:1};
  let collected=0;
  let chasing=false;
  let ended=false;
  let chaseTimer=null;
  const ghosts=[];
  map.forEach((row,y)=>row.forEach((cell,x)=>{
    if(cell==='P'){map[y][x]=' ';player={x,y};}
    if(cell==='G'){ghosts.push({x,y});map[y][x]='.';}
  }));
  const total=map.flat().filter(cell=>cell==='.'||cell==='C').length;
  count.textContent='🟡 '+collected+'/'+total;
  function render(){
    board.replaceChildren();
    map.forEach((row,y)=>row.forEach((cell,x)=>{
      const tile=document.createElement('span');
      tile.className='pa-maze-tile '+(cell==='#'?'wall':'path');
      tile.setAttribute('role','gridcell');
      if(player.x===x&&player.y===y)tile.textContent='🟡';
      else if(ghosts.some(g=>g.x===x&&g.y===y)){tile.classList.add('ghost');tile.textContent='👻';}
      else if(cell==='C')tile.textContent='🍒';
      else if(cell==='.')tile.textContent='·';
      board.appendChild(tile);
    }));
  }
  function finishGame(){
    if(ended)return;
    ended=true;
    clearInterval(chaseTimer);
    status.textContent='I fantasmi ti hanno raggiunto!';
    render();
    errorBox.hidden=false;
    document.getElementById('paPacClose').focus();
  }
  function startChase(){
    if(chasing||ended)return;
    chasing=true;
    status.textContent='HAI MANGIATO TUTTI I PUNTINI. E ADESSO? SCAPPA! 👻';
    render();
    chaseTimer=setInterval(()=>{
      if(ended)return;
      ghosts.forEach(g=>{
        const options=[[0,-1],[0,1],[-1,0],[1,0]]
          .map(([dx,dy])=>({x:g.x+dx,y:g.y+dy}))
          .filter(p=>map[p.y]&&map[p.y][p.x]&&map[p.y][p.x]!=='#');
        options.sort((a,b)=>(Math.abs(a.x-player.x)+Math.abs(a.y-player.y))-(Math.abs(b.x-player.x)+Math.abs(b.y-player.y)));
        if(options.length){
          const best=options[0];
          g.x=best.x;g.y=best.y;
        }
      });
      render();
      if(ghosts.some(g=>g.x===player.x&&g.y===player.y))finishGame();
    },420);
  }
  function move(dx,dy){
    if(ended||chasing)return;
    const nx=player.x+dx,ny=player.y+dy;
    if(!map[ny]||map[ny][nx]==='#')return;
    player={x:nx,y:ny};
    if(map[ny][nx]==='.'||map[ny][nx]==='C'){
      map[ny][nx]=' ';
      collected++;
      count.textContent='🟡 '+collected+'/'+total;
      if(collected>=total){
        render();
        status.textContent='Hai mangiato tutti i puntini. E adesso?';
        setTimeout(startChase,1600);
        return;
      }
    }
    render();
  }
  const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  function onKey(event){
    if(!document.getElementById('game').classList.contains('active')||ended||chasing)return;
    const direction=directions[event.key];
    if(direction){event.preventDefault();move(direction[0],direction[1]);}
  }
  document.addEventListener('keydown',onKey);
  area.querySelectorAll('[data-pa-dir]').forEach(button=>{
    button.addEventListener('click',()=>{
      const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      const d=dirs[button.dataset.paDir];move(d[0],d[1]);
    });
  });
  document.getElementById('paPacClose').addEventListener('click',()=>{
    errorBox.hidden=true;
    clearInterval(chaseTimer);
    document.removeEventListener('keydown',onKey);
    const note=document.createElement('p');
    note.className='pa-maze-foot';
    note.textContent='PA-PAC-007 registrato. Il labirinto ti aspetta…';
    area.appendChild(note);
  });
  render();
}
