const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function showScreen(id){$$('.screen').forEach(s=>s.classList.toggle('active',s.id===id));window.scrollTo(0,0)}
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.open)));
$('#homeBtn').addEventListener('click',()=>showScreen('homeScreen'));
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>showScreen(({snake:'snakeScreen',greek:'greekScreen',craft:'craftScreen'})[b.dataset.game])));

// SNAKE
const canvas=$('#snakeCanvas'),ctx=canvas.getContext('2d'),N=18,CELL=20;
let snake=[],food={x:9,y:9},dir={x:1,y:0},nextDir={x:1,y:0},score=0,timer=null,paused=false,dead=false,style='classic';
function snakeInit(){snake=[{x:5,y:9},{x:4,y:9},{x:3,y:9}];dir={x:1,y:0};nextDir={x:1,y:0};score=0;paused=false;dead=false;placeFood();$('#snakeScore').textContent=score;$('#snakeMessage').textContent='Scorri sul campo per cambiare direzione.';$('#snakePause').textContent='Pausa';drawSnake();startSnake()}
function placeFood(){do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(snake.some(p=>p.x===food.x&&p.y===food.y))}
function startSnake(){clearInterval(timer);timer=setInterval(stepSnake,135)}
function drawSnake(){let neon=style==='neon';ctx.fillStyle=neon?'#090d1c':'#101a14';ctx.fillRect(0,0,360,360);ctx.strokeStyle=neon?'#25204a':'#26392c';for(let i=0;i<=N;i++){ctx.beginPath();ctx.moveTo(i*20,0);ctx.lineTo(i*20,360);ctx.moveTo(0,i*20);ctx.lineTo(360,i*20);ctx.stroke()}ctx.fillStyle=neon?'#ff5ad9':'#ff4e4e';ctx.font='18px sans-serif';ctx.fillText('●',food.x*20+2,food.y*20+17);snake.forEach((p,i)=>{ctx.fillStyle=neon?(i===0?'#7df9ff':'#8c54ff'):(i===0?'#b8ff65':'#45c66b');ctx.fillRect(p.x*20+1,p.y*20+1,18,18);if(neon){ctx.shadowColor='#65f7ff';ctx.shadowBlur=8}else ctx.shadowBlur=0});ctx.shadowBlur=0;if(dead||paused){ctx.fillStyle='#0009';ctx.fillRect(0,0,360,360);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 25px sans-serif';ctx.fillText(dead?'PARTITA FINITA':'PAUSA',180,175);ctx.textAlign='start'}}
function stepSnake(){if(paused||dead)return;dir=nextDir;let head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.y<0||head.x>=N||head.y>=N||snake.some(p=>p.x===head.x&&p.y===head.y)){dead=true;$('#snakeMessage').textContent='Partita finita! Premi Ricomincia per riprovare.';drawSnake();return}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score+=10;$('#snakeScore').textContent=score;placeFood()}else snake.pop();drawSnake()}
function setDirection(x,y){if(x===-dir.x&&y===-dir.y)return;nextDir={x,y}}
let touchStart=null;canvas.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY}},{passive:true});canvas.addEventListener('touchend',e=>{if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;if(Math.max(Math.abs(dx),Math.abs(dy))>18){if(Math.abs(dx)>Math.abs(dy))setDirection(dx>0?1:-1,0);else setDirection(0,dy>0?1:-1)}touchStart=null},{passive:true});
document.addEventListener('keydown',e=>{if(!$('#snakeScreen').classList.contains('active'))return;const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(m[e.key]){e.preventDefault();setDirection(...m[e.key])}});
function chooseStyle(s){style=s;$('#snakeChooser').classList.add('hidden');$('#snakeGame').classList.remove('hidden');$('#snakeMode').textContent=s==='classic'?'Classico Pixel':'Moderno Neon';$('#snakeCredit').textContent=s==='neon'?'Silicon Moon — Pika music (Suno).':'Colonna sonora di Trap Adventure 2: credito e traccia esatta da completare.';$('#snakeMusicLink').classList.toggle('hidden',s!=='neon');snakeInit()}
$$('[data-style]').forEach(b=>b.addEventListener('click',()=>chooseStyle(b.dataset.style)));
$('#snakePause').addEventListener('click',()=>{paused=!paused;$('#snakePause').textContent=paused?'Riprendi':'Pausa';$('#snakeMessage').textContent=paused?'Partita in pausa.':'Scorri sul campo per cambiare direzione.';drawSnake()});
$('#snakeRestart').addEventListener('click',snakeInit);
$('#snakeStyle').addEventListener('click',()=>{clearInterval(timer);$('#snakeGame').classList.add('hidden');$('#snakeChooser').classList.remove('hidden')});

// GREEK CHAOS
const greekLines={say:['Un cittadino urla “SIX SEVEN!” Il guardiano si gira confuso: “Per Zeus, che numero è?”','Il guardiano alza il cartello VIETATO. Il filosofo prende appunti: “Interessante fenomeno matematico.”','Un coro di cittadini sussurra SIX… SEVEN… e poi finge di parlare del meteo.'],talk:['Il filosofo dice: “Se il sei incontra il sette, nasce una domanda… e forse una multa.”','Socrate domanda: “So di non sapere perché SIX SEVEN sia proibito.”','Il filosofo propone un dibattito. Il guardiano lo vieta per eccesso di filosofia.'],event:['Una pioggia di olive interrompe la pattuglia. Tutti cercano di capire se sia un presagio.','Un gallo entra nell’agorà con una corona. Per cinque minuti è imperatore.','Parte una gara di statue immobili. Vince il guardiano, perché era già di pietra.'],explore:['Trovi il mercato delle olive, un tempio e un cartello con scritto: “Non chiedere del SIX SEVEN”.','Un cittadino ti indica una scorciatoia per l’anfiteatro. È chiusa per prove teatrali.','Scopri che i piccioni dell’agorà conoscono tutti i pettegolezzi.']};
$$('[data-greek]').forEach(b=>b.addEventListener('click',()=>{const a=greekLines[b.dataset.greek];$('#greekStory').textContent=a[Math.floor(Math.random()*a.length)]}));

// MINA E CREA
let selectedBlock='grass';const world=Array(64).fill('empty');const symbols={grass:'🌱',stone:'🪨',wood:'🪵',water:'💧',empty:''};
const grid=$('#worldGrid');
function renderWorld(){grid.innerHTML='';world.forEach((block,i)=>{const cell=document.createElement('button');cell.className='world-cell '+block;cell.type='button';cell.textContent=symbols[block];cell.setAttribute('aria-label','Casella '+(i+1)+': '+block);cell.addEventListener('click',()=>{world[i]=selectedBlock==='erase'?'empty':selectedBlock;renderWorld()});grid.appendChild(cell)});$('#blockCount').textContent='Blocchi: '+world.filter(x=>x!=='empty').length}
$$('[data-block]').forEach(b=>b.addEventListener('click',()=>{selectedBlock=b.dataset.block;$$('[data-block]').forEach(x=>x.classList.toggle('selected',x===b))}));
$('#clearWorld').addEventListener('click',()=>{world.fill('empty');renderWorld()});renderWorld();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
