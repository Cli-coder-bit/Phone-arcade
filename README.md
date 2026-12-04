# Phone Arcade 0.3
## Installazione GitHub Pages
1. Crea cartella Phone-arcade con tutti i file sopra.
2. Copia i tuoi 20 file originali 0.2 in games/game-1.html ... game-20.html
3. Tieni le tue icone 0.2 in assets/icon-192.png e assets/icon-512.png
4. GitHub -> repo Phone-arcade -> carica tutto -> Settings -> Pages -> Branch main / root
5. Apri https://cli-coder-bit.github.io/Phone-arcade/
## Fix 0.3
- Snake: traccia A | Trap: traccia B
- Crash guard su Audio / localStorage / sync
- Service Worker CACHE = phone-arcade-0.3-v1
## Online reale - Supabase (5 min, non testato in questa chat)
1. supabase.com -> New project -> SQL Editor -> incolla supabase.sql -> Run
2. Settings -> API -> copia URL + anon key in config.js -> ENABLE_ONLINE:true
3. Senza questo, app = OFFLINE dichiarato, non finge.
## Kit
Carica la tua foto di Kit nel gioco 21. Non va su server.
