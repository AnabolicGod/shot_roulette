'use strict';
// European wheel order, clockwise from zero. Odd positions are red.
const WHEEL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
// Provisional mapping from the design discussion. Each number appears once.
const GLASS_NUMBERS = [[32,12,3],[15,26,35],[19,7],[4,28],[21,18],[2,29],[25,9],[17,22],[34,14],[6,31],[27,36],[13,20],[30,1],[11,24],[23,5,16],[8,10,33]];
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2, STEP = 360 / WHEEL.length;
const colorOf = n => n === 0 ? 'green' : WHEEL.indexOf(n) % 2 ? 'red' : 'black';
const colorLabel = {green:'grønn',red:'rød',black:'svart'};
const palette = {green:'#19834f',red:'#ba303b',black:'#22252a'};
let soundOn=false, audio, master, soundBank, bankPromise, soundError=false, rollSource=null;
const AUDIO_VOLUME=.80;
const activeSounds=new Set();
function renderSound(){
  const loading=Boolean(bankPromise&&!soundBank);
  $('setup-sound').checked=soundOn;
  $('sound').textContent=!soundOn?'Lyd av':soundError?'Lydfeil':loading?'Laster lyd …':'Lyd på';
  $('sound').setAttribute('aria-pressed',String(soundOn));
  const status=$('setup-sound-status');
  status.hidden=!soundOn||(!loading&&!soundError);
  status.textContent=soundError?'Kunne ikke laste lydene. Prøv å slå lyden av og på.':'Laster lyder …';
}
function stopSounds(){
  for(const source of activeSounds){try{source.stop();}catch{}}
  activeSounds.clear();rollSource=null;
}
function releaseAudio(){
  stopSounds();const previous=audio;audio=null;master=null;soundBank=null;bankPromise=null;
  if(previous&&previous.state!=='closed'){try{previous.close().catch(()=>{});}catch{}}
}
function unlockSound(){
  if(!soundOn)return Promise.resolve(false);
  try{
    if(audio?.state==='closed')releaseAudio();
    if(!audio){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)throw new Error('Web Audio is unavailable');
      audio=new Audio();master=audio.createGain();master.gain.value=AUDIO_VOLUME;master.connect(audio.destination);
    }
    const ctx=audio;
    // Resume within the current user gesture, before asynchronous file loading.
    const primer=ctx.createBufferSource();primer.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
    primer.connect(master);primer.onended=()=>primer.disconnect();primer.start();
    const resumed=ctx.state==='running'?Promise.resolve():ctx.resume();
    if(!soundBank&&!bankPromise){
      soundError=false;
      bankPromise=RouletteSound.loadBank(ctx).then(bank=>{
        if(audio!==ctx)return false;
        soundBank=bank;bankPromise=null;renderSound();return true;
      }).catch(()=>{
        if(audio===ctx){bankPromise=null;soundError=true;renderSound();}
        return false;
      });
      renderSound();
    }
    return Promise.all([resumed,bankPromise||Promise.resolve(true)]).then(([,ok])=>{
      const ready=ok&&audio===ctx&&ctx.state==='running';
      if(ready&&soundError){soundError=false;renderSound();}
      return ready;
    }).catch(()=>{
      if(audio===ctx){soundError=true;renderSound();}
      return false;
    });
  }catch{soundError=true;renderSound();return Promise.resolve(false);}
}
function setSound(value){
  soundOn=value;
  if(!value)stopSounds();
  if(master)master.gain.value=value?AUDIO_VOLUME:0;
  if(value)soundError=false;
  renderSound();
}
function canPlay(){return soundOn&&audio?.state==='running'&&soundBank&&!document.hidden;}
function playCue(cue,duration,t){
  if(!canPlay())return;
  const sample=RouletteSound.pick(soundBank,cue.kind);
  const timing=RouletteSound.playback(sample,cue,duration,t);
  if(!timing)return;
  const {rate,offset,length,fade}=timing,ctx=audio;
  try{
    const source=ctx.createBufferSource(),g=ctx.createGain(),now=ctx.currentTime;
    source.buffer=sample.buffer;source.playbackRate.value=rate;
    const attack=Math.min(.004,length/4),end=now+length;
    g.gain.setValueAtTime(0,now);
    g.gain.linearRampToValueAtTime(cue.gain,now+attack);
    g.gain.setValueAtTime(cue.gain,end-fade);
    g.gain.linearRampToValueAtTime(0,end);
    source.connect(g);g.connect(master);
    source.onended=()=>{activeSounds.delete(source);if(rollSource===source)rollSource=null;source.disconnect();g.disconnect();};
    source.start(now,offset,length*rate);
    activeSounds.add(source);
    if(cue.kind==='roll')rollSource=source;
  }catch{/* Never interrupt a spin if audio output is unavailable. */}
}
function toggleSound(){setSound(!soundOn);persistRecord();if(soundOn)unlockSound();}
function supportsVibration(){return typeof navigator!=='undefined'&&typeof navigator.vibrate==='function';}
function vibrateResult(){
  if(!$('setup-vibration').checked||document.hidden||!supportsVibration())return false;
  try{return navigator.vibrate(55)===true;}catch{return false;}
}
function renderVibration(){
  const supported=supportsVibration();
  $('vibration-setting').hidden=!supported;$('vibration-unavailable').hidden=supported;
  $('test-vibration').disabled=!supported||!$('setup-vibration').checked;
  $('vibration-test-status').hidden=true;
}
function testVibration(){
  const ok=vibrateResult(),status=$('vibration-test-status');
  status.textContent=ok?'Kort vibrasjon sendt. Hvis du ikke merker noe, sjekk enhetens vibrasjonsinnstillinger.':'Kunne ikke aktivere vibrasjon på denne enheten.';
  status.hidden=false;
}
// For smaller sets, distribute all 36 numbers as evenly as possible.
function mapping(count){if(count===16)return GLASS_NUMBERS.map(ns=>ns.slice());const groups=Array.from({length:count},()=>[]);WHEEL.slice(1).forEach((n,i)=>groups[i%count].push(n));return groups;}
function updateSetupGlasses(){const count=Number($('glass-count').value);$('mapping-label').textContent=`Tallfordeling for ${count} glass`;$('mapping-instructions').textContent=count===1?'Plasser glasset på plass 1 i det nummererte oppsettet.':`Plasser glass på plassene 1–${count} i det nummererte oppsettet.`;renderGlasses($('setup-glasses'),mapping(count));}
let state, wheelAngle = 0, ballAngle = -90, ballRadius = 178, animationFrame, refillOpen=false;
const mod = (x,m) => ((x%m)+m)%m;
// Exact integer rejection sampling avoids modulo bias, for uniform and weighted draws.
function randomBelow(max) {
  const values = new Uint32Array(1), limit = Math.floor(2**32 / max) * max;
  do { crypto.getRandomValues(values); } while (values[0] >= limit);
  return values[0] % max;
}
function fullNumbers(game){return game.groups.flatMap((ns,i)=>game.glasses[i]?ns:[]);}
function probabilityInfo(game){
  const full=fullNumbers(game),empty=game.glasses.filter(x=>!x).length;
  const zero=game.mode==='uniform'?1/37:1/game.zeroDenominator;
  const boost=game.mode==='adaptive'&&full.length?65*empty/(100*game.glasses.length):0;
  const pFull=(1-zero)*(boost+(1-boost)*full.length/36);
  return {full,empty,zero,boost,pFull,pEmpty:1-zero-pFull};
}
function randomNumber(game) {
  if(game.mode==='uniform')return randomBelow(37);
  if(randomBelow(game.zeroDenominator)===0)return 0;
  const {full,empty}=probabilityInfo(game);
  if(full.length&&randomBelow(100*game.glasses.length)<65*empty)return full[randomBelow(full.length)];
  return 1+randomBelow(36);
}
function updateOdds(){
  const p=probabilityInfo(state),fmt=n=>(Math.max(0,n)*100).toLocaleString('nb-NO',{minimumFractionDigits:1,maximumFractionDigits:1})+' %';
  $('odds-full').textContent=fmt(p.pFull);$('odds-empty').textContent=fmt(p.pEmpty);$('odds-zero').textContent=fmt(p.zero);
  $('odds-mode').textContent=state.mode==='adaptive'?' · Adaptiv':' · Klassisk';
  $('odds-note').textContent=state.mode==='adaptive'?'Alle tall kan fortsatt trekkes. Sjansen for 0 er fast; fordel til fulle glass øker etter hvert.':'Hvert tall har sannsynlighet 1 av 37.';
}
function readyMessage(){return state.mode==='adaptive'?'Adaptiv sannsynlighet · alle tall er mulige.':'Alle tall har lik sannsynlighet.';}
function modeName(value){return value==='refill'?'Refill Mode':'Classic Mode';}
function updateGameMode(){
  const gameMode=$('game-mode').value;
  $('game-mode-hint').textContent=gameMode==='refill'?'Fyll på tomme glass underveis. Når alle er tomme, kan dere fortsette med påfyll eller avslutte.':'Spillet avsluttes når alle glassene er tomme.';
  $('brand-mode').textContent='EUROPEAN ROULETTE · '+modeName(gameMode).toUpperCase();
}
function updateMode(){const adaptive=$('probability-mode').value==='adaptive';$('zero-setting').hidden=!adaptive;$('mode-hint').textContent=adaptive?'Fordelen til gjenværende glass øker gradvis.':'Alle tall har 1 av 37 i sannsynlighet, også 0.';}
function polar(r,a) { const rad=a*TAU/360; return [200+r*Math.cos(rad),200+r*Math.sin(rad)]; }
function sector(outer,inner,a,b) { const p=polar(outer,a),q=polar(outer,b),r=polar(inner,b),s=polar(inner,a); return `M${p} A${outer} ${outer} 0 0 1 ${q} L${r} A${inner} ${inner} 0 0 0 ${s} Z`; }
function buildWheel() {
  const sectors=WHEEL.map((n,i)=>{const a=i*STEP-90,p=polar(151,a),edge=a-STEP/2, q=polar(104,edge),r=polar(131,edge);return `<path d="${sector(166,131,a-STEP/2,a+STEP/2)}" fill="${palette[colorOf(n)]}" stroke="#d3b16c" stroke-width=".85"/><path d="${sector(131,102,a-STEP/2,a+STEP/2)}" fill="${palette[colorOf(n)]}" stroke="#6b512d" stroke-width=".7"/><path d="${sector(131,102,a-STEP/2,a+STEP/2)}" fill="url(#pocket-shade)"/><line x1="${q[0]}" y1="${q[1]}" x2="${r[0]}" y2="${r[1]}" stroke="#e6c889" stroke-width="1.7"/><text x="${p[0]}" y="${p[1]}" transform="rotate(${i*STEP} ${p[0]} ${p[1]})" text-anchor="middle" dominant-baseline="central" fill="white" font-family="Georgia,serif" font-size="14" font-weight="700">${n}</text>`;}).join('');
  const rings=Array.from({length:8},(_,i)=>`<circle cx="200" cy="200" r="${186+i*1.15}" fill="none" stroke="${i%2?'#ba8a52':'#332016'}" stroke-width=".7" opacity=".42"/>`).join('');
  const diamonds=Array.from({length:8},(_,i)=>{const [x,y]=polar(174,i*45+22.5);return `<rect x="${x-2.5}" y="${y-4}" width="5" height="8" rx="1" transform="rotate(${i*45+112.5} ${x} ${y})" fill="url(#metal)" stroke="#8a6638" stroke-width=".6"/>`;}).join('');
  $('wheel').innerHTML=`<defs>
  <radialGradient id="rim"><stop stop-color="#91623b"/><stop offset=".87" stop-color="#3b2116"/><stop offset=".94" stop-color="#ae7844"/><stop offset=".98" stop-color="#613720"/><stop offset="1" stop-color="#26160f"/></radialGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#805322"/><stop offset=".23" stop-color="#ffdfa0"/><stop offset=".43" stop-color="#ac7b32"/><stop offset=".68" stop-color="#f6d38c"/><stop offset="1" stop-color="#765021"/></linearGradient>
  <radialGradient id="track"><stop offset=".78" stop-color="#110e0c"/><stop offset=".88" stop-color="#2c2520"/><stop offset=".96" stop-color="#555048"/><stop offset="1" stop-color="#181612"/></radialGradient>
  <radialGradient id="hub"><stop stop-color="#b88b4e"/><stop offset=".42" stop-color="#6b4b2d"/><stop offset=".78" stop-color="#342c23"/><stop offset="1" stop-color="#171613"/></radialGradient>
  <radialGradient id="pocket-shade"><stop stop-color="#000" stop-opacity=".7"/><stop offset=".55" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></radialGradient>
  <radialGradient id="ball-fill" cx=".3" cy=".25" r=".8"><stop stop-color="#fff"/><stop offset=".45" stop-color="#f7f4e9"/><stop offset="1" stop-color="#96958e"/></radialGradient></defs>
  <circle cx="200" cy="200" r="198" fill="url(#rim)" stroke="#785232" stroke-width="1.5"/>${rings}<circle cx="200" cy="200" r="185" fill="url(#track)" stroke="url(#metal)" stroke-width="3"/><circle cx="200" cy="200" r="179" fill="none" stroke="#a4967d" stroke-width=".8" opacity=".6"/>${diamonds}
  <g id="rotor"><circle cx="200" cy="200" r="168" fill="#141414" stroke="url(#metal)" stroke-width="3"/>${sectors}<path id="winning-pocket" d="" fill="#f2d28d" fill-opacity=".17" stroke="#ffe3a3" stroke-width="2.4" visibility="hidden" pointer-events="none"/><circle cx="200" cy="200" r="131" fill="none" stroke="#e2bf7b" stroke-width="1.2"/><circle cx="200" cy="200" r="101" fill="url(#hub)" stroke="url(#metal)" stroke-width="4"/><circle cx="200" cy="200" r="83" fill="none" stroke="#a7854e" stroke-width="1"/><circle cx="200" cy="200" r="66" fill="#433021" stroke="url(#metal)" stroke-width="1.8"/>${[0,90,180,270].map(a=>{const q=polar(57,a+25);return `<line x1="201" y1="203" x2="${q[0]+1}" y2="${q[1]+3}" stroke="#15100c" stroke-width="13" stroke-linecap="round"/><line x1="200" y1="200" x2="${q[0]}" y2="${q[1]}" stroke="url(#metal)" stroke-width="10" stroke-linecap="round"/><circle cx="${q[0]}" cy="${q[1]}" r="6.5" fill="url(#metal)"/>`;}).join('')}<circle cx="200" cy="200" r="23" fill="url(#metal)" stroke="#f3d18a" stroke-width="1.5"/><circle cx="200" cy="200" r="14" fill="#765126" stroke="#e3b96e" stroke-width="2"/><circle cx="200" cy="200" r="9" fill="url(#metal)"/></g><circle id="ball-shadow" r="7.5" fill="#000" opacity=".52"/><circle id="ball" r="6.5" fill="url(#ball-fill)" stroke="#fff" stroke-width=".55"/>`;
  drawWheel();
}
function drawWheel() { $('rotor').setAttribute('transform',`rotate(${wheelAngle} 200 200)`);const [x,y]=polar(ballRadius,ballAngle);$('ball').setAttribute('cx',x);$('ball').setAttribute('cy',y);$('ball-shadow').setAttribute('cx',x+2);$('ball-shadow').setAttribute('cy',y+3); }
function showWinner(index){
 const pocket=$('winning-pocket');
 if(index===null){pocket.setAttribute('visibility','hidden');$('wheel').setAttribute('aria-label','Europeisk roulettehjul med 37 felter');return;}
 const a=index*STEP-90;pocket.setAttribute('d',sector(166,103,a-STEP/2,a+STEP/2));pocket.setAttribute('visibility','visible');
 $('wheel').setAttribute('aria-label','Roulette: kulen landet på '+WHEEL[index]+', '+colorLabel[colorOf(WHEEL[index])]);
}
function showScreen(id,focus=false) {
  document.querySelector('.app').classList.toggle('playing',id==='game');
  for(const name of ['resume','setup','game','summary','archive']) $(name).hidden=name!==id;
  window.scrollTo(0,0);
  if(focus) $(({resume:'resume-title',setup:'setup-title',game:'turn',summary:'summary-title',archive:'archive-title'})[id])?.focus({preventScroll:true});
  document.dispatchEvent(new Event('roulette-screen-change'));
}
function focusNextControl(){
  const next=$('spin').hidden?$('open-refill'):$('spin');
  if(!next.hidden&&!next.disabled){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',behavior:'auto'});}
}
function buildInputs() { const old=[...$('player-inputs').querySelectorAll('input')].map(x=>x.value); $('player-inputs').replaceChildren(); for(let i=0;i<Number($('player-count').value);i++){const label=document.createElement('label'),input=document.createElement('input');label.htmlFor=`name-${i}`;label.textContent=`Spiller ${i+1}`;input.id=label.htmlFor;input.maxLength=30;input.placeholder=`Spiller ${i+1}`;input.value=old[i]||'';input.autocomplete='off';$('player-inputs').append(label,input);} }
function renderGlasses(container, groups, glasses, target=-1) { container.replaceChildren(); groups.forEach((numbers,i)=>{const empty=glasses?.[i]===false, el=document.createElement('div');el.className=`glass${empty?' empty':''}${target===i?' target':''}`;el.innerHTML=`<span class="glass-id">GLASS ${i+1}</span><strong>${numbers.join(' / ')}</strong><span class="glass-status">${empty?'Tomt':'Klar'}</span>`;container.append(el);}); }
function renderHistory(){const el=$('history');el.replaceChildren();if(!state.history.length){const span=document.createElement('span');span.className='history-empty';span.setAttribute('role','listitem');span.textContent='Ingen spins ennå';el.append(span);return;}state.history.slice(-10).reverse().forEach((n,i)=>{const span=document.createElement('span');span.className=`history-item ${colorOf(n)}${i===0?' latest':''}`;span.textContent=n;span.setAttribute('role','listitem');span.setAttribute('aria-label',`${n}, ${colorLabel[colorOf(n)]}${i===0?', nyeste':''}`);el.append(span);});}
function updateGame() { renderHistory();updateOdds();$('game-mode-label').hidden=state.gameMode!=='refill'; $('turn').textContent=`${state.players[state.current].name} sin tur`; $('round').textContent=`SPIN ${state.spins+(state.pending?0:1)}`; $('remaining').textContent=`${state.glasses.filter(Boolean).length} / ${state.glasses.length}`;renderGlasses($('game-glasses'),state.groups,state.glasses,state.pending?.glass??-1);$('player-line').replaceChildren();state.players.forEach((p,i)=>{const el=document.createElement('span');el.className=`player-chip${i===state.current?' active':''}`;el.textContent=`${p.name} · ${p.shots} shots`;if(i===state.current)el.setAttribute('aria-current','true');$('player-line').append(el);});renderRefillControl(); }
function result(label,title,description,color='') { const box=$('result');box.className=`panel result ${color}`;box.replaceChildren();const l=document.createElement('span'),h=document.createElement('h2'),p=document.createElement('p');l.className='eyebrow';l.textContent=label;h.textContent=title;p.textContent=description;box.append(l,h,p); }
// Use localStorage only for this app's URL path. Reading/writing may fail
// in private browsing or restricted storage; gameplay remains available.
const storageKey=RouletteStorage.keyFor(location.href);
let localStore;
try{localStore=window.localStorage;}catch{}
const loaded=RouletteStorage.load(localStore,storageKey);
let savedSession=loaded.active;
let completedGames=loaded.completed;
let archiveReturn='setup',lastSummary=null,lastCommitOk=true;
function updateArchiveStatus(){
  const archived=completedGames.includes(lastSummary);
  $('archive-status').textContent=!archived?'Dette spillet er ikke lenger i spillhistorikken.':lastCommitOk?'Spillet er lagret i spillhistorikken.':'Siste endringer er ikke lagret på enheten ennå.';
  $('retry-save').hidden=lastCommitOk;
}
const drinkNames={mixed:'Variabelt innhold',alcohol:'Med alkohol',free:'Alkoholfritt'};
function updateDrinkMode(){
  $('drink-hint').textContent=$('drink-mode').value==='mixed'?'Velg typen for hvert shot når resultatet registreres.':'Typen registreres automatisk når et shot bekreftes.';
}
function showStorageWarning(message){
  $('storage-warning').textContent=message||'';
  $('storage-warning').hidden=!message;
}
function currentSettings(){
  return {playerCount:Number($('player-count').value),glassCount:Number($('glass-count').value),gameMode:$('game-mode').value,mode:$('probability-mode').value,zeroDenominator:Number($('zero-probability').value),drinkMode:$('drink-mode').value,sound:soundOn,vibration:$('setup-vibration').checked};
}
function applySettings(prefs){
  $('player-count').value=String(prefs.playerCount);$('glass-count').value=String(prefs.glassCount);
  $('game-mode').value=prefs.gameMode;
  $('drink-mode').value=prefs.drinkMode;updateDrinkMode();
  $('probability-mode').value=prefs.mode;$('zero-probability').value=String(prefs.zeroDenominator);
  $('setup-vibration').checked=prefs.vibration;setSound(prefs.sound);renderVibration();
}
function persistRecord(){
  const ok=!loaded.unsupported&&RouletteStorage.save(localStore,storageKey,currentSettings(),savedSession,completedGames);
  showStorageWarning(ok?'':'Kunne ikke lagre siste endringer. Tidligere lagring beholdes, men ny fremdrift eller historikk kan gå tapt når appen lukkes.');
  lastCommitOk=ok;if(!$('summary').hidden)updateArchiveStatus();
  return ok;
}
function persistGame(){
  savedSession={
    savedAt:Date.now(),startedAt:state.startedAt,drinkMode:state.drinkMode,gameMode:state.gameMode,refills:state.refills,mode:state.mode,zeroDenominator:state.zeroDenominator,
    players:state.players.map(p=>({name:p.name,spins:p.spins,shots:p.shots,alcohol:p.alcohol,free:p.free})),
    glasses:state.glasses.slice(),current:state.current,firstPlayer:state.firstPlayer,
    spins:state.spins,zeros:state.zeros,misses:state.misses,history:state.history.slice(-10),
    phase:state.spinning?'spinning':state.pending?'pending':'ready',
    outcome:state.spinning?state.inFlight.n:state.pending?.n??null,
    choices:state.pending?.choices?.slice()||[],
    wheel:mod(state.spinning?state.inFlight.wheel:wheelAngle,360)
  };
  persistRecord();
}
function clearSavedGame(){savedSession=null;persistRecord();}
function resetGameControls(){
  refillOpen=false;$('refill-panel').hidden=true;$('refill-status').hidden=true;
  $('resolve').hidden=true;$('zero-choices').hidden=true;$('spin').hidden=false;$('spin').disabled=false;$('end').disabled=false;
  document.querySelector('.glass-panel').open=false;document.querySelector('.odds-panel').open=false;
}
function renderReady(){
  $('resolve').hidden=true;$('zero-choices').hidden=true;$('spin').hidden=false;$('spin').disabled=false;$('end').disabled=false;
  if(state.gameMode==='refill'&&!state.glasses.some(Boolean)){
    $('spin').disabled=true;$('spin').hidden=true;result('REFILL MODE','Alle glassene er tomme','Registrer eventuelt påfyll, eller avslutt spillet.');
  }else if(state.spins===0)result('STARTSPILLER',state.players[state.current].name+' begynner',readyMessage());
  else result('KLAR','Spinn hjulet',readyMessage());
  updateGame();
}
function clearNames(){for(const input of $('player-inputs').querySelectorAll('input'))input.value='';}
function start(e){
  e.preventDefault();
  // The explicit discard confirmation is the only way past a saved game.
  if(savedSession){renderResume();showScreen('resume',true);return;}
  setSound($('setup-sound').checked);stopSounds();if(soundOn)unlockSound();
  state={startedAt:Date.now(),drinkMode:$('drink-mode').value,finished:false,gameMode:$('game-mode').value,refills:0,mode:$('probability-mode').value,zeroDenominator:Number($('zero-probability').value),players:[...$('player-inputs').querySelectorAll('input')].map((x,i)=>({name:x.value.trim().slice(0,30)||`Spiller ${i+1}`,spins:0,shots:0,alcohol:0,free:0})),groups:mapping(Number($('glass-count').value)),glasses:Array(Number($('glass-count').value)).fill(true),current:0,spins:0,zeros:0,misses:0,history:[],pending:null,spinning:false,inFlight:null};
  state.current=randomBelow(state.players.length);state.firstPlayer=state.current;
  wheelAngle=0;ballAngle=-90;ballRadius=178;showWinner(null);drawWheel();
  persistGame();resetGameControls();renderReady();showScreen('game',true);
}
function renderResume(){
  const a=savedSession;if(!a)return;
  $('saved-mode').textContent=modeName(a.gameMode)+' · '+drinkNames[a.drinkMode];
  const date=new Date(a.savedAt);
  $('saved-time').textContent='Sist lagret '+date.toLocaleString('nb-NO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  $('saved-totals').innerHTML=[[a.players.length,'Spillere'],[a.glasses.filter(Boolean).length+'/'+a.glasses.length,'Glass igjen'],[a.spins,'Spins']].map(([n,label])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('');
  $('saved-player').textContent=a.players[a.current].name+' sin tur'+(a.phase==='spinning'?' · Spinn avbrutt':a.phase==='pending'?' · Resultat venter på bekreftelse':'');
  $('discard-confirm').hidden=true;$('resume-new').hidden=false;$('resume-game').hidden=false;$('resume-history').hidden=false;
}
function resumeSavedGame(){
  const a=savedSession;if(!a||!RouletteStorage.validSession(a))return;
  stopSounds();if(soundOn)unlockSound();
  // The active game's rules always take precedence over setup defaults.
  $('player-count').value=String(a.players.length);$('glass-count').value=String(a.glasses.length);
  $('game-mode').value=a.gameMode;$('drink-mode').value=a.drinkMode;updateDrinkMode();
  $('probability-mode').value=a.mode;$('zero-probability').value=String(a.zeroDenominator);
  buildInputs();clearNames();updateSetupGlasses();updateGameMode();updateMode();
  state={startedAt:a.startedAt,drinkMode:a.drinkMode,finished:false,gameMode:a.gameMode,refills:a.refills,mode:a.mode,zeroDenominator:a.zeroDenominator,players:a.players.map(p=>({...p})),groups:mapping(a.glasses.length),glasses:a.glasses.slice(),current:a.current,firstPlayer:a.firstPlayer,spins:a.spins,zeros:a.zeros,misses:a.misses,history:a.history.slice(),pending:null,spinning:false,inFlight:null};
  const last=a.phase==='spinning'?a.outcome:state.history.at(-1)??null;
  wheelAngle=a.wheel;ballRadius=last===null?178:116;ballAngle=last===null?-90:mod(wheelAngle+WHEEL.indexOf(last)*STEP-90,360);
  showWinner(last===null?null:WHEEL.indexOf(last));drawWheel();
  resetGameControls();showScreen('game');
  if(a.phase==='spinning'){
    // The outcome was committed before animation. Resolve exactly once;
    // do not draw another number or replay stale spin sounds/vibration.
    settle(a.outcome);
  }else if(a.phase==='pending'){
    state.pending=pendingResult(a.outcome,a.choices);
    renderPending();
  }else{
    renderReady();
  }
  $('turn').focus({preventScroll:true});
}
function discardSavedGame(){
  clearSavedGame();clearNames();showScreen('setup',true);
}
function spin(){
  if(!state||state.spinning||state.pending||refillOpen||!$('end-overlay').hidden||state.gameMode==='refill'&&!state.glasses.some(Boolean))return;
  state.spinning=true;showWinner(null);stopSounds();unlockSound();$('refill-status').hidden=true;renderRefillControl();
  $('spin').disabled=true;$('end').disabled=true;result('SPINNER','Hjulet snurrer …','');
  const n=randomNumber(state),index=WHEEL.indexOf(n);
  const plan=Motion.create(wheelAngle,ballAngle,ballRadius,index);
  // Commit the selected number and exact final wheel angle BEFORE the
  // first animation frame, so closing the app cannot trigger a re-draw.
  state.inFlight={n,wheel:mod(Motion.sample(plan,1).wheel,360)};
  persistGame();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced?150:plan.duration;
  const cues=RouletteSound.timeline(plan);
  let t0, eventIndex=1,captured=false;
  function frame(now){
    t0??=now;const t=reduced?1:Math.min(1,(now-t0)/duration);
    const pos=Motion.sample(plan,t);
    wheelAngle=pos.wheel;ballAngle=pos.ball;ballRadius=pos.radius;drawWheel();
    // The roll can start at its correct offset if decoding finishes late,
    // or if sound is enabled mid-spin. No repeated loop or stale impacts.
    if(!reduced){
      if(!rollSource&&t<cues[0].end&&(cues[0].end-t)*duration>120)playCue(cues[0],duration,t);
      while(eventIndex<cues.length&&cues[eventIndex].t<=t){
        const cue=cues[eventIndex++];
        if((t-cue.t)*duration<120)playCue(cue,duration,t);
      }
    }
    if(pos.captured&&!captured){
      captured=true;showWinner(index);
    }
    if(t<1){animationFrame=requestAnimationFrame(frame);return;}
    wheelAngle=mod(pos.wheel,360);ballAngle=mod(pos.ball,360);ballRadius=116;
    drawWheel();settle(n);
    // A discrete UI notification only when the wheel is completely at rest
    // and the result is displayed. It is not a physical contact sound.
    playCue({kind:'notify',t:0,end:1,gain:.82},260,0);
    vibrateResult();
  }
  animationFrame=requestAnimationFrame(frame);
}
function pendingResult(n,choices=[]){
  const glass=state.groups.findIndex(ns=>ns.includes(n));
  return {n,glass,available:glass>=0&&state.glasses[glass],choices:n===0?(choices.length?choices.slice():state.players.map(()=> 'none')):[]};
}
function settle(n){
  state.spinning=false;state.inFlight=null;state.history.push(n);state.history=state.history.slice(-10);
  state.spins++;state.players[state.current].spins++;
  state.pending=pendingResult(n);
  if(n===0)state.zeros++;
  else if(!state.pending.available)state.misses++;
  persistGame();renderPending();
}
function renderPending(){
  const {n,glass,available,choices}=state.pending;
  const mixed=state.drinkMode==='mixed';
  const label=`${n} · ${colorLabel[colorOf(n)]}`,name=state.players[state.current].name;
  $('spin').hidden=true;$('resolve').hidden=false;$('end').disabled=false;
  $('resolve').classList.toggle('mixed-result',mixed&&available&&n!==0);
  $('confirm').hidden=false;$('confirm-free').hidden=true;$('skip').hidden=false;$('zero-choices').hidden=true;
  if(n===0){
    result(label,'Separate glass ved 0',mixed?'Velg typen for hver spiller som faktisk tok et shot.':'Ingen av spillglassene brukes. Kryss av for dem som faktisk tok et shot.','green');
    $('zero-choices').hidden=false;$('zero-players').replaceChildren();$('zero-players').classList.toggle('mixed-zero',mixed);
    state.players.forEach((p,i)=>{
      const l=document.createElement('label');
      if(mixed){
        const row=document.createElement('div'),c=document.createElement('select');
        row.className='zero-type';c.id='zero-type-'+i;l.htmlFor=c.id;l.textContent=p.name;
        const options=[['none','Står over'],['alcohol','Med alkohol'],['free','Alkoholfritt']];
        if(choices[i]==='unknown')options.push(['unknown','Ukjent type']);
        for(const [value,text] of options){const option=document.createElement('option');option.value=value;option.textContent=text;c.append(option);}
        c.value=choices[i];
        c.addEventListener('change',()=>{if(state.pending?.n!==0)return;state.pending.choices[i]=c.value;persistGame();});
        row.append(l,c);$('zero-players').append(row);
      }else{
        const c=document.createElement('input');c.type='checkbox';c.value=i;c.checked=choices[i]!=='none';
        c.addEventListener('change',()=>{if(state.pending?.n!==0)return;state.pending.choices[i]=c.checked?state.drinkMode:'none';persistGame();});
        l.append(c,document.createTextNode(p.name));$('zero-players').append(l);
      }
    });
    $('confirm').textContent='Registrer valgte og gå videre';$('skip').textContent='Ingen tok shot / neste spiller';
  }else if(available){
    result(label,`Glass ${glass+1} · ${name}`,`Tall ${state.groups[glass].join(' / ')}. ${mixed?'Registrer hva glasset inneholdt.':'Bekreft hvis glasset ble drukket.'}`,colorOf(n));
    $('confirm').textContent=mixed?'Med alkohol':'Shot tatt / neste spiller';
    $('confirm-free').hidden=!mixed;$('skip').textContent='Stå over / behold glasset';
  }else{
    result(label,`Glass ${glass+1} er tomt`,'Ingen shot. Turen går videre.',colorOf(n));$('confirm').textContent='Neste spiller';$('skip').hidden=true;
  }
  updateGame();
}
function creditShot(player,kind){
  if(!['alcohol','free','unknown'].includes(kind))return;
  player.shots++;
  if(kind==='alcohol')player.alcohol++;
  if(kind==='free')player.free++;
}
function resolve(confirmed,kind='alcohol'){
  if(!state.pending||state.finished)return;
  const {n,glass,available,choices}=state.pending;
  if(confirmed){
    if(n===0){choices.forEach((choice,i)=>creditShot(state.players[i],choice));}
    else if(available){
      const type=state.drinkMode==='mixed'?kind:state.drinkMode;
      if(!['alcohol','free'].includes(type))return;
      state.glasses[glass]=false;creditShot(state.players[state.current],type);
    }
  }
  state.pending=null;
  if(state.gameMode==='classic'&&state.glasses.every(x=>!x)){finish(state.glasses.length===1?'Det eneste glasset er tømt.':`Alle ${state.glasses.length} glassene er tømt.`);return;}
  state.current=(state.current+1)%state.players.length;
  persistGame();renderReady();focusNextControl();
}
function emptyGlasses(){return state.glasses.flatMap((full,i)=>full?[]:[i]);}
function canRefill(){
  return Boolean(state&&state.gameMode==='refill'&&!state.spinning&&!state.pending&&!$('game').hidden&&$('end-overlay').hidden&&emptyGlasses().length);
}
function renderRefillControl(){
  const enabled=state.gameMode==='refill',empty=emptyGlasses().length,button=$('open-refill');
  button.hidden=!enabled||!empty||refillOpen;
  button.disabled=state.spinning||Boolean(state.pending);
  button.textContent=empty===1?'Registrer påfyll · 1 tomt glass':`Registrer påfyll · ${empty} tomme`;
  $('refill-panel').hidden=!refillOpen;
  const allEmpty=enabled&&empty===state.glasses.length&&!state.spinning&&!state.pending;
  $('finish-empty').hidden=!allEmpty||refillOpen;
  $('end').hidden=allEmpty&&!refillOpen;
}
function refillChoices(){return [...$('refill-options').querySelectorAll('input:checked')].map(c=>Number(c.value));}
function updateRefillSelection(){
  const n=refillChoices().length;
  $('confirm-refill').disabled=n===0;
  $('confirm-refill').textContent=n===0?'Registrer påfyll':`Registrer påfyll (${n})`;
}
function openRefill(){
  if(!canRefill()||refillOpen)return;
  refillOpen=true;$('refill-status').hidden=true;$('spin').disabled=true;
  const list=$('refill-options');list.replaceChildren();
  for(const i of emptyGlasses()){
    const label=document.createElement('label'),check=document.createElement('input'),name=document.createElement('span'),numbers=document.createElement('small');
    label.className='refill-option';check.type='checkbox';check.value=i;check.addEventListener('change',updateRefillSelection);
    name.textContent='Glass '+(i+1);numbers.textContent=state.groups[i].join(' / ');
    name.append(numbers);label.append(check,name);list.append(label);
  }
  updateRefillSelection();renderRefillControl();
  list.querySelector('input')?.focus({preventScroll:true});
  $('refill-panel').scrollIntoView({block:'nearest',behavior:'auto'});
}
function closeRefill(){
  refillOpen=false;$('refill-panel').hidden=true;$('refill-options').replaceChildren();
  renderReady();focusNextControl();
}
function selectAllRefills(){
  if(!refillOpen||!canRefill())return;
  for(const c of $('refill-options').querySelectorAll('input'))c.checked=true;
  updateRefillSelection();
}
function confirmRefill(){
  if(!refillOpen||!canRefill())return;
  const chosen=[...new Set(refillChoices())].filter(i=>Number.isInteger(i)&&i>=0&&i<state.glasses.length&&!state.glasses[i]);
  if(!chosen.length)return;
  for(const i of chosen)state.glasses[i]=true;
  state.refills+=chosen.length;
  persistGame();closeRefill();
  $('refill-status').textContent=chosen.length===1?'1 glass registrert som fylt på.':`${chosen.length} glass registrert som fylt på.`;
  $('refill-status').hidden=false;
}
function durationText(g){
  if(g.startedAt===null||g.endedAt<g.startedAt)return 'Ukjent';
  const sec=Math.floor((g.endedAt-g.startedAt)/1000),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),r=sec%60;
  return [h?h+' t':'',m?m+' min':'',r||(!h&&!m)?r+' sek':''].filter(Boolean).join(' ');
}
function dateText(date){return new Date(date).toLocaleString('nb-NO',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});}
function gameTotals(g){
  const totals=[[g.spins,'Spins'],[g.emptied,'Tømte glass'],[g.zeros,'Treff på 0']];
  if(g.gameMode==='refill')totals.push([g.refills,'Glass fylt på']);
  return totals;
}
function appendTotals(container,values){
  container.replaceChildren();
  for(const [value,label] of values){
    const cell=document.createElement('div'),strong=document.createElement('strong'),span=document.createElement('span');
    strong.textContent=value;span.textContent=label;cell.append(strong,span);container.append(cell);
  }
}
function renderStats(container,g){
  container.replaceChildren();
  const total=g.players.reduce((n,p)=>n+p.shots,0),alcohol=g.players.reduce((n,p)=>n+p.alcohol,0),free=g.players.reduce((n,p)=>n+p.free,0),unknown=total-alcohol-free;
  const breakdown=document.createElement('div'),totals=document.createElement('div');
  breakdown.className='shot-breakdown';totals.className='totals'+(unknown?' has-unknown':'');
  const amounts=[[total,'Shots totalt'],[alcohol,'Med alkohol'],[free,'Alkoholfritt']];
  if(unknown)amounts.push([unknown,'Ukjent type']);
  appendTotals(totals,amounts);breakdown.append(totals);
  const title=document.createElement('h3');title.textContent='Per spiller';
  const wrap=document.createElement('div');wrap.className='table-wrap';
  const table=document.createElement('table');table.className='stats-table';table.setAttribute('aria-label','Spillerstatistikk');
  const head=document.createElement('thead'),header=document.createElement('tr');
  for(const value of ['Spiller','Spins','Totalt','Med','Uten']){
    const th=document.createElement('th');th.scope='col';th.textContent=value;header.append(th);
  }
  head.append(header);table.append(head);
  const body=document.createElement('tbody');
  for(const p of g.players){
    const row=document.createElement('tr');
    for(const value of [p.name,p.spins,p.shots,p.alcohol,p.free]){const td=document.createElement('td');td.textContent=value;row.append(td);}
    body.append(row);
  }
  table.append(body);wrap.append(table);
  const note=document.createElement('p');note.className='muted small stats-note';note.textContent='Med / uten alkohol. Bare bekreftede shots telles.';
  container.append(breakdown,title,wrap,note);
  if(unknown){
    const old=document.createElement('p');old.className='muted small stats-unknown';
    old.textContent='Ukjent type (fra før v1.1): '+g.players.filter(p=>p.shots-p.alcohol-p.free>0).map(p=>p.name+' '+(p.shots-p.alcohol-p.free)).join(', ')+'.';
    container.append(old);
  }
}
function renderSummary(g){
  $('summary-mode').textContent=g.gameMode==='refill'?'GAME OVER · REFILL MODE':'GAME OVER';
  $('summary-time').textContent='Spilletid: '+durationText(g)+' · '+dateText(g.endedAt);
  $('end-reason').textContent=g.reason;
  $('totals').classList.toggle('refill-totals',g.gameMode==='refill');appendTotals($('totals'),gameTotals(g));
  renderStats($('summary-stats'),g);
}
function finish(reason){
  if(!state||state.spinning||state.finished||$('game').hidden)return;
  state.finished=true;stopSounds();closeEnd(false);cancelAnimationFrame(animationFrame);
  refillOpen=false;$('refill-panel').hidden=true;$('refill-status').hidden=true;
  const g={startedAt:state.startedAt,endedAt:Date.now(),gameMode:state.gameMode,drinkMode:state.drinkMode,mode:state.mode,zeroDenominator:state.zeroDenominator,glassCount:state.glasses.length,spins:state.spins,zeros:state.zeros,refills:state.refills,emptied:state.glasses.filter(x=>!x).length+state.refills,players:state.players.map(p=>({...p})),reason};
  lastSummary=g;completedGames.unshift(g);
  savedSession=null;renderSummary(g);showScreen('summary',true);persistRecord();
}
function archiveOpen(from){
  archiveReturn=from;renderArchive();showScreen('archive',true);
}
function renderArchive(){
  const list=$('archive-list');list.replaceChildren();$('archive-clear').hidden=completedGames.length===0;
  if(!completedGames.length){
    const empty=document.createElement('p');empty.className='muted small';empty.textContent='Ingen avsluttede spill ennå.';list.append(empty);return;
  }
  completedGames.forEach((g,index)=>{
    const entry=document.createElement('details'),header=document.createElement('summary'),title=document.createElement('strong'),meta=document.createElement('small');
    entry.className='archive-entry';title.textContent=dateText(g.endedAt)+' · '+modeName(g.gameMode);meta.textContent=durationText(g)+' · '+g.players.map(p=>p.name).join(', ');
    header.append(title,meta);entry.append(header);
    const detail=document.createElement('div');detail.className='archive-detail';
    const mode=document.createElement('p');mode.className='mode-label';mode.textContent=drinkNames[g.drinkMode]+' · '+g.glassCount+' glass · '+(g.mode==='adaptive'?'Adaptiv':'Klassisk');
    const totals=document.createElement('div');totals.className='totals'+(g.gameMode==='refill'?' refill-totals':'');appendTotals(totals,gameTotals(g));
    const stats=document.createElement('div');renderStats(stats,g);
    const reason=document.createElement('p');reason.className='muted small';reason.textContent=g.reason;
    const del=document.createElement('button');del.type='button';del.className='secondary archive-delete';del.textContent='Slett dette spillet';
    del.addEventListener('click',()=>{if(window.confirm('Slette dette spillet fra historikken?')){const old=completedGames.slice();completedGames.splice(index,1);if(!persistRecord())completedGames=old;renderArchive();}});
    detail.append(mode,totals,stats,reason,del);entry.append(detail);list.append(entry);
  });
}
function clearArchive(){
  if(!completedGames.length||!window.confirm('Slette alle tidligere spill? Et pågående spill beholdes.'))return;
  const old=completedGames;completedGames=[];if(!persistRecord())completedGames=old;renderArchive();
}
function openEnd(){if(!state||state.spinning)return;$('end-mode').textContent=modeName(state.gameMode).toUpperCase();$('end-description').textContent=state.gameMode==='refill'&&!state.glasses.some(Boolean)&&!state.pending?'Alle glassene er tomme. Vil du avslutte uten nytt påfyll?':state.pending?'Det siste resultatet er ikke registrert. Avslutter du nå, vises kun bekreftede shots.':'Spillet avsluttes, og du får se statistikken for alle spillerne.';$('end-overlay').hidden=false;document.querySelector('main').setAttribute('inert','');$('end-no').focus();}
function closeEnd(restore=true){$('end-overlay').hidden=true;document.querySelector('main').removeAttribute('inert');if(restore)($('end').hidden?$('finish-empty'):$('end')).focus();}
$('end-overlay').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeEnd();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('end-no')?$('end-yes'):$('end-no')).focus();}});
$('game-mode').addEventListener('change',()=>{updateGameMode();persistRecord();});
$('drink-mode').addEventListener('change',()=>{updateDrinkMode();persistRecord();});
$('open-refill').addEventListener('click',openRefill);
$('finish-empty').addEventListener('click',openEnd);
$('select-all-refill').addEventListener('click',selectAllRefills);
$('confirm-refill').addEventListener('click',confirmRefill);
$('cancel-refill').addEventListener('click',()=>{if(refillOpen)closeRefill();});
$('player-count').addEventListener('change',()=>{buildInputs();persistRecord();});
$('glass-count').addEventListener('change',()=>{updateSetupGlasses();persistRecord();});
$('probability-mode').addEventListener('change',()=>{updateMode();persistRecord();});
$('zero-probability').addEventListener('change',persistRecord);
$('setup-sound').addEventListener('change',()=>{setSound($('setup-sound').checked);persistRecord();if(soundOn)unlockSound();});
$('setup-vibration').addEventListener('change',()=>{renderVibration();persistRecord();});
$('test-vibration').addEventListener('click',testVibration);
$('setup-form').addEventListener('submit',start);
$('spin').addEventListener('click',spin);$('sound').addEventListener('click',toggleSound);
$('confirm').addEventListener('click',()=>resolve(true,'alcohol'));$('confirm-free').addEventListener('click',()=>resolve(true,'free'));$('skip').addEventListener('click',()=>resolve(false));
$('end').addEventListener('click',openEnd);
$('end-yes').addEventListener('click',()=>finish(state.gameMode==='refill'&&!state.glasses.some(Boolean)&&!state.pending?'Spillet ble avsluttet uten nytt påfyll.':'Spillet ble avsluttet manuelt.'));
$('end-no').addEventListener('click',()=>closeEnd());
$('restart').addEventListener('click',()=>{stopSounds();clearNames();showScreen('setup',true);});
$('setup-history').addEventListener('click',()=>archiveOpen('setup'));
$('resume-history').addEventListener('click',()=>archiveOpen('resume'));
$('summary-history').addEventListener('click',()=>archiveOpen('summary'));
$('archive-back').addEventListener('click',()=>{showScreen(archiveReturn,true);if(archiveReturn==='summary')updateArchiveStatus();});
$('archive-clear').addEventListener('click',clearArchive);
$('retry-save').addEventListener('click',persistRecord);
$('resume-game').addEventListener('click',resumeSavedGame);
$('resume-new').addEventListener('click',()=>{$('discard-confirm').hidden=false;$('resume-new').hidden=true;$('resume-game').hidden=true;$('resume-history').hidden=true;$('discard-game').focus();});
$('keep-game').addEventListener('click',()=>{renderResume();$('resume-new').focus();});
$('discard-game').addEventListener('click',discardSavedGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSounds();});
applySettings(loaded.settings);buildInputs();buildWheel();updateSetupGlasses();updateGameMode();updateMode();
if(loaded.unavailable)showStorageWarning('Automatisk lagring er utilgjengelig i denne nettleseren. Spillet kan fortsatt brukes.');
else if(loaded.invalid||loaded.invalidHistory){showStorageWarning('Noe av den lokale lagringen kunne ikke gjenopprettes. Gyldige spill er beholdt.');}
if(loaded.migrated&&!loaded.invalid)persistRecord();
if(savedSession){renderResume();showScreen('resume');}
