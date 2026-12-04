const TABS = ['Tutti','Offline','Online','Profilo','Classifiche','Amici'];
let tab = 'Tutti';
let state = JSON.parse(localStorage.getItem('pa03') || '{}');
state.profiles = state.profiles || [];
state.friends = state.friends || [];
state.scores = state.scores || {};
state.brawlers = state.brawlers || [];
state.kit = state.kit || { aff: 0, level: 1, total: 0 };
function save(){ localStorage.setItem('pa03', JSON.stringify(state)); renderProfileLine(); }
function uid(){ return 'PA-' + Math.random().toString(36).slice(2,7).toUpperCase() + '-' + Date.now().toString().slice(-4); }
function myProfile(){ return state.profiles[0] || null; }
function renderProfileLine(){
  const el = document.getElementById('profileLine');
  if(el) el.textContent = myProfile() ? myProfile().name + ' • ID ' + myProfile().id + ' • Liv Kit ' + state.kit.level : 'Ospite • Nessun profilo';
}

// --- AUDIO FIX 0.3: Snake vs Trap SEPARATI ---
let audioCtx = null, musicTimer = null, currentTrack = null;
function stopMusic(){ if(musicTimer) clearInterval(musicTimer); musicTimer = null; currentTrack = null; }
function playTrack(name){
  stopMusic(); currentTrack = name;
  try{ audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ return; }
  // Snake = allegra maggiore | Trap = oscura minore - MAI uguali
  const seq = name === 'snake' ? [523,659,784,659,523,440] : [220,262,330,392,330,262,196,220];
  let i = 0;
  musicTimer = setInterval(() => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = seq[i % seq.length]; o.type = 'square'; g.gain.value = 0.04;
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.18); i++;
  }, 220);
}
function showNowPlaying(name){ const el = document.getElementById('nowPlaying'); if(el) el.textContent = '🎵 Ora: ' + name; }

const GAMES = [];
// 20 giochi 0.2 PRESERVATI - non modificati dalla 0.3
for(let i = 1; i <= 20; i++){
  GAMES.push({ id:i, title:'Gioco 0.2 #' + i, mode: i <= 14 ? 'Offline' : 'Online', desc:'Gioco originale 0.2 preservato. File: games/game-' + i + '.html', img:'', legacy:true });
}
GAMES.push({ id:21, title:'Accarezza Kit! 🐱', mode:'Offline', desc:'Barra affezione 0-100. A 100 Kit sale di livello!', img:'', kit:true });
GAMES.push({ id:22, title:'Crea un nuovo brawler! 🥊', mode:'Offline', desc:'Personalizza voice line o chiedi a Super AI. Salvataggio locale + export.', img:'', brawler:true });
// 23 e 24 - Link VERIFICATI, esattamente come forniti dall'utente
GAMES.push({ id:23, title:'Plane Crashable ✈️', mode:'Online', desc:'Esperienza Roblox esterna. Scheda con link ufficiale.', img:'https://via.placeholder.com/600x300/00c2ff/fff?text=Plane+Crashable', roblox:'https://www.roblox.com/share?code=0867f18002a4794cbc57da4f4a569af1&type=ExperienceDetails&stamp=1796404797850' });
GAMES.push({ id:24, title:'Luuynix Animations 🎬', mode:'Online', desc:'Esperienza Roblox esterna. Scheda con link ufficiale.', img:'https://via.placeholder.com/600x300/ff2d78/fff?text=Luuynix+Animations', roblox:'https://www.roblox.com/share?code=e9e64fa12c7183458569a5f8a7323cdb&type=ExperienceDetails&stamp=1796405016237' });

function renderTabs(){ document.getElementById('tabs').innerHTML = TABS.map(t => `<button class="${tab===t?'on':''}" onclick="setTab('${t}')">${t}</button>`).join(''); }
function setTab(t){ tab = t; renderTabs(); renderGrid(); }
function renderGrid(){
  let list = GAMES.filter(g => tab === 'Tutti' || (tab === 'Offline' && g.mode === 'Offline') || (tab === 'Online' && g.mode === 'Online'));
  if(tab === 'Profilo') return openProfile();
  if(tab === 'Classifiche') return openLeader();
  if(tab === 'Amici') return openFriends();
  document.getElementById('grid').innerHTML = list.map(g => `<div class="card" onclick="openGame(${g.id})"><img src="${g.img || 'https://via.placeholder.com/600x300/1a1a30/fff?text=Phone+Arcade'}"><div><span class="badge ${g.mode==='Online'?'online':''}">${g.mode} ${g.id}</span><h3>${g.title}</h3><p>${g.desc}</p></div></div>`).join('');
}
function openModal(html){ document.getElementById('mbody').innerHTML = html; document.getElementById('modal').classList.add('open'); }
function closeModal(){ stopMusic(); document.getElementById('modal').classList.remove('open'); }

function openGame(id){
  const g = GAMES.find(x => x.id === id);
  if(g.legacy){
    openModal(`<h2>${g.title}</h2><p>Gioco 0.2 preservato. File originale: <b>games/game-${id}.html</b></p><div class="row"><button class="btn" onclick="playTrack('snake');showNowPlaying('Snake Classico - traccia A')">▶ Snake Classico</button><button class="btn btn2" onclick="playTrack('trap');showNowPlaying('Trap Adventure 2 - traccia B')">▶ Trap Adventure 2</button></div><p id="nowPlaying">🎵 Nessuna traccia</p><button class="btn" onclick="window.open('games/game-${id}.html','_blank')">Apri gioco 0.2 originale</button><p class="notice">Copia i tuoi file 0.2 in games/. La 0.3 non li sovrascrive.</p>`);
    return;
  }
  if(g.kit) return openKit();
  if(g.brawler) return openBrawler();
  if(g.roblox){
    openModal(`<img src="${g.img}" style="width:100%;border-radius:12px"><h2>${g.title}</h2><p>${g.desc}</p><p>⚠️ Link esterno a Roblox. Si apre nell'app/browser Roblox, non dentro Phone Arcade.</p><a href="${g.roblox}" target="_blank" rel="noopener"><button class="btn">▶ Apri su Roblox ↗</button></a><p style="font-size:12px;color:#aaa">URL ufficiale fornito dall'utente, verificabile.</p>`);
    return;
  }
}

// --- 21 KIT - OFFLINE ---
function openKit(){
  openModal(`<h2>Accarezza Kit! 🐱</h2><p>Carica la foto di Kit (quella che hai tu) o usa l'emoji. La foto resta solo sul tuo telefono.</p><input type="file" accept="image/*" onchange="loadKitImg(event)"><div id="kitImg"><div class="kit" id="kitFace">🐱</div></div><p id="kitReact" style="text-align:center;font-weight:800">Tocca Kit per accarezzarlo!</p><p>Affezione: <b id="kitAff">${state.kit.aff}</b> / 100 • Livello: <b id="kitLvl">${state.kit.level}</b> • Totale carezze: <b id="kitTot">${state.kit.total}</b></p><div class="bar"><i id="kitBar" style="width:${state.kit.aff}%"></i></div><button class="btn" onclick="petKit()">🤲 Accarezza Kit</button><button class="btn btn2" onclick="document.getElementById('kitFace').textContent='😴';document.getElementById('kitReact').textContent='Zzz... Kit dorme'">😴 Fai dormire Kit</button>`);
}
function loadKitImg(e){ const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { document.getElementById('kitImg').innerHTML = `<img src="${r.result}" style="width:100%;border-radius:14px">`; }; r.readAsDataURL(f); }
function petKit(){
  state.kit.aff += 5 + Math.floor(Math.random()*6); state.kit.total++;
  const el = document.getElementById('kitFace');
  if(el){ el.classList.add('pet'); setTimeout(()=>el.classList.remove('pet'),200); el.textContent = ['😻','😸','🥰','😹'][Math.floor(Math.random()*4)]; }
  if(state.kit.aff >= 100){ state.kit.aff = 0; state.kit.level++; document.getElementById('kitReact').textContent = '⭐⭐ LEVEL UP! Kit è ora livello ' + state.kit.level + '! ⭐⭐'; }
  else document.getElementById('kitReact').textContent = ['😺 Miao!','😻 Ancora!','😸 Purrrr...','🥰 Mi piace!'][Math.floor(Math.random()*4)];
  document.getElementById('kitAff').textContent = state.kit.aff;
  document.getElementById('kitLvl').textContent = state.kit.level;
  document.getElementById('kitTot').textContent = state.kit.total;
  document.getElementById('kitBar').style.width = state.kit.aff + '%';
  save(); addScore(21, 5);
}
function addScore(gameId, pts){ state.scores[gameId] = (state.scores[gameId] || 0) + pts; save(); if(window.PA_CONFIG.ENABLE_ONLINE) syncOnline(); }

// --- 22 BRAWLER - OFFLINE ---
const BASE_BRAWLERS = ['Shelly','Colt','Bull','Jessie','Brock','Nita','Dynamike','Bo','Tick','Emz','Stu','Edgar'];
const AI_NAMES = ['Vortex','Nebula','Blitz','Pixel','Turbo','Luna','Rex','Zero'];
const AI_LINES = ['Pronto per il caos!','Nessuno mi ferma!','Questa è la mia arena!','Boom! Hai visto?','Ancora una vittoria!'];
function openBrawler(){
  openModal(`<h2>Crea un nuovo brawler! 🥊</h2><label>Brawler esistente</label><select id="baseBrawler">${BASE_BRAWLERS.map(b=>`<option>${b}</option>`).join('')}</select><label>Voice line personalizzata</label><input id="customLine" placeholder="Scrivi la tua voice line..."><button class="btn" onclick="saveCustomBrawler()">💾 Salva voice line personalizzata</button><hr><h3>🤖 Super AI - Genera nuovo brawler</h3><button class="btn" onclick="genBrawler()">✨ Genera con Super AI (offline: generatore locale)</button><div id="aiOut"></div><h3>I tuoi brawler salvati</h3><div id="savedBrawlers"></div><p class="notice">Super AI in questa build è un generatore locale con nomi/linee originali, non un server AI. Se vuoi AI vera, collega un'API in config.js (vedi README).</p>`);
  renderSavedBrawlers();
}
function saveCustomBrawler(){ const b = document.getElementById('baseBrawler').value, l = document.getElementById('customLine').value.trim(); if(!l) return alert('Scrivi una voice line'); state.brawlers.push({ name:b, line:l, ai:false, at:new Date().toISOString() }); save(); renderSavedBrawlers(); alert('Salvato!'); }
function genBrawler(){ const n = AI_NAMES[Math.floor(Math.random()*AI_NAMES.length)] + '-' + Math.floor(100+Math.random()*900); const line = AI_LINES[Math.floor(Math.random()*AI_LINES.length)]; const b = { name:n, line, ai:true, at:new Date().toISOString() }; state.brawlers.push(b); save(); document.getElementById('aiOut').innerHTML = `<div class="notice">✨ <b>${n}</b><br>🎤 "${line}"<br>Classe: ${['Tiratore','Assassino','Tank','Supporto'][Math.floor(Math.random()*4)]} • Rarità: Epico</div>`; renderSavedBrawlers(); }
function renderSavedBrawlers(){ const el = document.getElementById('savedBrawlers'); if(!el) return; el.innerHTML = state.brawlers.length ? state.brawlers.map((b,i) => `<div style="background:#0f0f1f;padding:10px;border-radius:10px;margin:6px 0"><b>${b.name}</b> ${b.ai?'🤖 AI':''}<br>🎤 "${b.line}" <button onclick="delBrawler(${i})" style="float:right;background:#ff2d78;color:#fff;border:0;border-radius:8px;padding:4px 8px">Elimina</button></div>`).join('') : '<p>Nessun brawler ancora.</p>'; }
function delBrawler(i){ state.brawlers.splice(i,1); save(); renderSavedBrawlers(); }

// --- PROFILI / CLASSIFICHE / AMICI ---
function openProfile(){
  const p = myProfile();
  openModal(`<h2>👤 Profilo Giocatore</h2>${p ? `<p><b>${p.name}</b><br>ID: <b>${p.id}</b><br>Creato: ${p.created}</p><p>Stato online: <b>${window.PA_CONFIG.ENABLE_ONLINE ? '🟢 Online (Supabase)' : '🔴 Locale - online non configurato'}</b></p>` : '<p>Nessun profilo. Creane uno: nome + ID univoco automatico.</p>'}<label>Nome giocatore</label><input id="pName" placeholder="Es. Luca" value="${p ? p.name : ''}"><button class="btn" onclick="createProfile()">✅ Crea / Aggiorna profilo</button><button class="btn btn2" onclick="exportProfile()">📤 Esporta profilo (per nuovo telefono)</button><label>Importa profilo (codice / JSON)</label><textarea id="pImport" placeholder="Incolla qui il codice esportato"></textarea><button class="btn btn2" onclick="importProfile()">📥 Importa / Recupera account</button><div id="exportOut"></div><p class="notice"><b>Recupero account sicuro:</b> esporta il codice e conservalo. Su nuovo telefono: Installa 0.3 → Profilo → Incolla codice → Importa. Nessuna password inviata a server sconosciuti.</p>`);
}
function createProfile(){ const n = document.getElementById('pName').value.trim(); if(!n) return alert('Inserisci un nome'); const p = myProfile() || { id: uid(), created: new Date().toLocaleString() }; p.name = n; state.profiles = [p]; save(); alert('Profilo salvato! ID: ' + p.id); openProfile(); if(window.PA_CONFIG.ENABLE_ONLINE) syncOnline(); }
function exportProfile(){ const p = myProfile(); if(!p) return alert('Crea prima un profilo'); const code = btoa(unescape(encodeURIComponent(JSON.stringify({ profile:p, kit:state.kit, brawlers:state.brawlers, scores:state.scores })))); document.getElementById('exportOut').innerHTML = `<p>Il tuo codice (copialo e salvalo):</p><textarea readonly>${code}</textarea><button class="btn" onclick="navigator.clipboard.writeText(document.querySelector('#exportOut textarea').value)">📋 Copia codice</button>`; }
function importProfile(){ try{ const raw = document.getElementById('pImport').value.trim(); const data = JSON.parse(decodeURIComponent(escape(atob(raw)))); state.profiles = [data.profile]; state.kit = data.kit || state.kit; state.brawlers = data.brawlers || []; state.scores = data.scores || {}; save(); alert('Profilo recuperato! Benvenuto ' + data.profile.name); closeModal(); }catch(e){ alert('Codice non valido. Controlla di aver copiato tutto.'); } }
function openLeader(){
  const rows = Object.entries(state.scores).map(([g,s]) => ({ g: GAMES.find(x => x.id == g)?.title || ('Gioco ' + g), s })).sort((a,b) => b.s - a.s);
  openModal(`<h2>🏆 Classifiche</h2><p><b>Record personali</b> ${window.PA_CONFIG.ENABLE_ONLINE ? '• Classifica globale Supabase (se attiva)' : '• Solo locale - la classifica globale richiede Supabase (vedi README)'}</p>${rows.length ? rows.map(r => `<div style="display:flex;justify-content:space-between;background:#0f0f1f;padding:10px;border-radius:10px;margin:6px 0"><span>${r.g}</span><b>${r.s} pt</b></div>`).join('') : '<p>Gioca per creare record!</p>'}`);
}
function openFriends(){
  openModal(`<h2>👥 Amici</h2><label>Cerca amico tramite ID (es. PA-XXXXX)</label><input id="fId" placeholder="PA-..."><button class="btn" onclick="addFriend()">➕ Aggiungi amico</button><button class="btn btn2" onclick="showQR()">📷 Mostra il mio QR / ID</button><div id="qrOut"></div><h3>I tuoi amici</h3><div>${state.friends.length ? state.friends.map((f,i) => `<div style="background:#0f0f1f;padding:10px;border-radius:10px;margin:6px 0"><b>${f.name}</b><br>ID: ${f.id} <button onclick="delFriend(${i})" style="float:right;background:#ff2d78;color:#fff;border:0;border-radius:8px;padding:4px 8px">Rimuovi</button></div>`).join('') : '<p>Nessun amico ancora.</p>'}</div><p class="notice">Amici locali in 0.3. Con Supabase, gli ID si verificano sul server. Senza backend, l'amico viene salvato solo sul tuo telefono e viene dichiarato come locale.</p>`);
}
function addFriend(){ const id = document.getElementById('fId').value.trim(); if(!id) return alert('Inserisci un ID'); const name = prompt('Nome da mostrare per questo amico?') || id; state.friends.push({ id, name }); save(); openFriends(); }
function delFriend(i){ state.friends.splice(i,1); save(); openFriends(); }
function showQR(){ const p = myProfile(); if(!p) return alert('Crea prima un profilo'); const url = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent('PHONEARCADE:' + p.id + ':' + p.name); document.getElementById('qrOut').innerHTML = `<p>Fai scansionare questo QR al tuo amico:</p><img src="${url}" style="background:#fff;padding:10px;border-radius:12px"><p>ID: <b>${p.id}</b> • ${p.name}</p>`; }
async function syncOnline(){
  if(!window.PA_CONFIG.ENABLE_ONLINE) return;
  try{
    await fetch(window.PA_CONFIG.SUPABASE_URL + '/rest/v1/profiles', { method:'POST', headers:{ 'apikey': window.PA_CONFIG.SUPABASE_ANON_KEY, 'Authorization':'Bearer ' + window.PA_CONFIG.SUPABASE_ANON_KEY, 'Content-Type':'application/json', 'Prefer':'resolution=merge-duplicates' }, body: JSON.stringify(myProfile()) });
  }catch(e){ console.warn('Sync offline, dati tenuti in locale', e); }
}
renderTabs(); renderGrid(); renderProfileLine();
// --- NOTIFICA RICHIESTE AMICIZIA ---
let lastReqCount = 0;

async function checkFriendRequests(firstLoad = false){
  const me = myProfile();
  const badge = document.getElementById('friendBadge');
  if(!me || !badge) return;

  // Se offline, nessuna notifica vera
  if(!window.PA_CONFIG.ENABLE_ONLINE || !window.PA_CONFIG.SUPABASE_URL){
    badge.style.display = 'none';
    return;
  }

  try{
    const res = await fetch(window.PA_CONFIG.SUPABASE_URL + `/rest/v1/friend_requests?to_id=eq.${me.id}&status=eq.pending&select=id`, {
      headers:{ 'apikey': window.PA_CONFIG.SUPABASE_ANON_KEY, 'Authorization':'Bearer '+window.PA_CONFIG.SUPABASE_ANON_KEY }
    });
    const data = await res.json();
    const count = data.length;

    if(count > 0){
      badge.style.display = 'inline-block';
      badge.textContent = '🔔 ' + count + (count === 1 ? ' richiesta!' : ' richieste!');
      badge.onclick = () => setTab('Amici');

      // Notifica solo se è una richiesta NUOVA e non è il primo caricamento
      if(!firstLoad && count > lastReqCount){
        // Banner in alto
        let banner = document.getElementById('reqBanner');
        if(!banner){
          banner = document.createElement('div');
          banner.id = 'reqBanner';
          banner.style.cssText = 'position:fixed;top:60px;left:12px;right:12px;background:#ff2d78;color:#fff;padding:14px;border-radius:16px;z-index:99;text-align:center;font-weight:800;box-shadow:0 10px 30px rgba(0,0,0,.5)';
          document.body.appendChild(banner);
        }
        banner.innerHTML = `🔔 Hai una nuova richiesta d'amicizia! <button onclick="setTab('Amici');document.getElementById('reqBanner').remove()" style="background:#fff;color:#ff2d78;border:0;padding:8px 14px;border-radius:999px;font-weight:800;margin-left:8px;cursor:pointer">Vedi 👀</button> <button onclick="document.getElementById('reqBanner').remove()" style="background:transparent;color:#fff;border:1px solid #fff;padding:8px 10px;border-radius:999px;cursor:pointer">✕</button>`;
        banner.style.display = 'block';

        // Vibrazione su Android se disponibile
        if(navigator.vibrate) navigator.vibrate([100, 50, 100]);

        // Notifica di sistema se hai dato il permesso
        if(Notification && Notification.permission === 'granted'){
          new Notification('Phone Arcade', { body: 'Hai una nuova richiesta d\'amicizia!' });
        }
      }
    } else {
      badge.style.display = 'none';
      const b = document.getElementById('reqBanner');
      if(b) b.remove();
    }
    lastReqCount = count;
  }catch(e){
    console.warn('Controllo richieste fallito', e);
  }
}

// Chiedi permesso notifiche al primo avvio
if(Notification && Notification.permission === 'default'){
  Notification.requestPermission().catch(()=>{});
}

// Controlla all'apertura + ogni 30 secondi
checkFriendRequests(true);
setInterval(() => checkFriendRequests(false), 30000);
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
