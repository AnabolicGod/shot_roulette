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
let soundOn=false, audio, master;
function releaseAudio(){
  const previous=audio;audio=null;master=null;
  if(previous&&previous.state!=='closed'){try{previous.close().catch(()=>{});}catch{}}
}
function unlockSound(fresh=false){
  if(!soundOn)return Promise.resolve(false);
  try{
    if(fresh||audio?.state==='closed')releaseAudio();
    if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return Promise.resolve(false);audio=new Audio();master=audio.createGain();master.gain.value=.35;master.connect(audio.destination);}
    const ctx=audio;
    // Prime the context synchronously from the user gesture, including on iOS.
    const primer=ctx.createBufferSource();primer.buffer=ctx.createBuffer(1,1,ctx.sampleRate);primer.connect(master);primer.start();
    primer.onended=()=>primer.disconnect();
    const resumed=ctx.state==='running'?Promise.resolve():ctx.resume();
    return Promise.resolve(resumed).then(()=>audio===ctx&&ctx.state==='running').catch(()=>false);
  }catch{return Promise.resolve(false);}
}
function setSound(value){soundOn=value;$('setup-sound').checked=value;$('sound').textContent=value?'Lyd på':'Lyd av';$('sound').setAttribute('aria-pressed',String(value));if(master)master.gain.value=value ? .35 : 0;}
function tone(freq,length,volume,type='sine',endFreq=freq,delay=0){
  if(!soundOn||!audio||audio.state!=='running')return;
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(endFreq,t+length);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(g);g.connect(master);o.start(t);o.stop(t+length+.01);
}
function mechanicalClick(volume=.12,hard=false){
 if(!soundOn||!audio||audio.state!=='running')return;
 const ctx=audio,seconds=hard?.085:.038,length=Math.ceil(ctx.sampleRate*seconds),buf=ctx.createBuffer(1,length,ctx.sampleRate),d=buf.getChannelData(0),base=hard?760+Math.random()*400:1800+Math.random()*900;
 for(let i=0;i<length;i++){const t=i/ctx.sampleRate,env=Math.exp(-t*(hard?65:130));d[i]=env*(.58*(Math.random()*2-1)+.26*Math.sin(2*Math.PI*base*t)+.16*Math.sin(2*Math.PI*base*1.67*t));}
 const source=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();source.buffer=buf;f.type='highpass';f.frequency.value=hard?350:850;g.gain.value=volume;source.connect(f);f.connect(g);g.connect(master);source.onended=()=>{source.disconnect();f.disconnect();g.disconnect();};source.start();
}
function toggleSound(){setSound(!soundOn);if(soundOn)unlockSound().then(ok=>{if(ok&&soundOn)mechanicalClick(.12);});}
// For smaller sets, distribute all 36 numbers as evenly as possible.
function mapping(count){if(count===16)return GLASS_NUMBERS.map(ns=>ns.slice());const groups=Array.from({length:count},()=>[]);WHEEL.slice(1).forEach((n,i)=>groups[i%count].push(n));return groups;}
function updateSetupGlasses(){const count=Number($('glass-count').value);$('mapping-label').textContent=`Tallfordeling for ${count} glass` ;renderGlasses($('setup-glasses'),mapping(count));}
let state, wheelAngle = 0, ballAngle = -90, ballRadius = 178, animationFrame;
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
  <g id="rotor"><circle cx="200" cy="200" r="168" fill="#141414" stroke="url(#metal)" stroke-width="3"/>${sectors}<circle cx="200" cy="200" r="131" fill="none" stroke="#e2bf7b" stroke-width="1.2"/><circle cx="200" cy="200" r="101" fill="url(#hub)" stroke="url(#metal)" stroke-width="4"/><circle cx="200" cy="200" r="83" fill="none" stroke="#a7854e" stroke-width="1"/><circle cx="200" cy="200" r="66" fill="#433021" stroke="url(#metal)" stroke-width="1.8"/>${[0,90,180,270].map(a=>{const q=polar(57,a+25);return `<line x1="201" y1="203" x2="${q[0]+1}" y2="${q[1]+3}" stroke="#15100c" stroke-width="13" stroke-linecap="round"/><line x1="200" y1="200" x2="${q[0]}" y2="${q[1]}" stroke="url(#metal)" stroke-width="10" stroke-linecap="round"/><circle cx="${q[0]}" cy="${q[1]}" r="6.5" fill="url(#metal)"/>`;}).join('')}<circle cx="200" cy="200" r="23" fill="url(#metal)" stroke="#f3d18a" stroke-width="1.5"/><circle cx="200" cy="200" r="14" fill="#765126" stroke="#e3b96e" stroke-width="2"/><circle cx="200" cy="200" r="9" fill="url(#metal)"/></g><circle id="ball-shadow" r="7.5" fill="#000" opacity=".52"/><circle id="ball" r="6.5" fill="url(#ball-fill)" stroke="#fff" stroke-width=".55"/>`;
  drawWheel();
}
function drawWheel() { $('rotor').setAttribute('transform',`rotate(${wheelAngle} 200 200)`);const [x,y]=polar(ballRadius,ballAngle);$('ball').setAttribute('cx',x);$('ball').setAttribute('cy',y);$('ball-shadow').setAttribute('cx',x+2);$('ball-shadow').setAttribute('cy',y+3); }
function showScreen(id) { document.querySelector('.app').classList.toggle('playing',id==='game'); for(const name of ['setup','game','summary']) $(name).hidden=name!==id; window.scrollTo(0,0); document.dispatchEvent(new Event('roulette-screen-change')); }
function buildInputs() { const old=[...$('player-inputs').querySelectorAll('input')].map(x=>x.value); $('player-inputs').replaceChildren(); for(let i=0;i<Number($('player-count').value);i++){const label=document.createElement('label'),input=document.createElement('input');label.htmlFor=`name-${i}`;label.textContent=`Spiller ${i+1}`;input.id=label.htmlFor;input.maxLength=30;input.placeholder=`Spiller ${i+1}`;input.value=old[i]||'';input.autocomplete='off';$('player-inputs').append(label,input);} }
function renderGlasses(container, groups, glasses, target=-1) { container.replaceChildren(); groups.forEach((numbers,i)=>{const empty=glasses?.[i]===false, el=document.createElement('div');el.className=`glass${empty?' empty':''}${target===i?' target':''}`;el.innerHTML=`<span class="glass-id">GLASS ${i+1}</span><strong>${numbers.join(' / ')}</strong><span class="glass-status">${empty?'Tomt':'Klar'}</span>`;container.append(el);}); }
function renderHistory(){const el=$('history');el.replaceChildren();if(!state.history.length){const span=document.createElement('span');span.className='history-empty';span.textContent='Ingen spins ennå';el.append(span);return;}state.history.slice(-10).reverse().forEach((n,i)=>{const span=document.createElement('span');span.className=`history-item ${colorOf(n)}${i===0?' latest':''}`;span.textContent=n;span.setAttribute('aria-label',`${n}, ${colorLabel[colorOf(n)]}${i===0?', nyeste':''}`);el.append(span);});}
function updateGame() { renderHistory();updateOdds(); $('turn').textContent=`${state.players[state.current].name} sin tur`; $('round').textContent=`SPIN ${state.spins+(state.pending?0:1)}`; $('remaining').textContent=`${state.glasses.filter(Boolean).length} / ${state.glasses.length}`;renderGlasses($('game-glasses'),state.groups,state.glasses,state.pending?.glass??-1);$('player-line').replaceChildren();state.players.forEach((p,i)=>{const el=document.createElement('span');el.className=`player-chip${i===state.current?' active':''}`;el.textContent=`${p.name} · ${p.shots} shots`;if(i===state.current)el.setAttribute('aria-current','true');$('player-line').append(el);}); }
function result(label,title,description,color='') { const box=$('result');box.className=`panel result ${color}`;box.replaceChildren();const l=document.createElement('span'),h=document.createElement('h2'),p=document.createElement('p');l.className='eyebrow';l.textContent=label;h.textContent=title;p.textContent=description;box.append(l,h,p); }
function start(e) { e.preventDefault();setSound($('setup-sound').checked);if(soundOn)unlockSound(true);else releaseAudio();state={mode:$('probability-mode').value,zeroDenominator:Number($('zero-probability').value),players:[...$('player-inputs').querySelectorAll('input')].map((x,i)=>({name:x.value.trim()||`Spiller ${i+1}`,spins:0,shots:0})),groups:mapping(Number($('glass-count').value)),glasses:Array(Number($('glass-count').value)).fill(true),current:0,spins:0,zeros:0,misses:0,history:[],pending:null,spinning:false};state.current=randomBelow(state.players.length);state.firstPlayer=state.current;wheelAngle=0;ballAngle=-90;ballRadius=178;drawWheel();$('resolve').hidden=true;$('zero-choices').hidden=true;$('spin').hidden=false;$('spin').disabled=false;$('end').disabled=false;document.querySelector('.glass-panel').open=false;document.querySelector('.odds-panel').open=false;result('STARTSPILLER',state.players[state.current].name+' begynner',readyMessage());updateGame();showScreen('game'); }
function spin(){
  if(state.spinning||state.pending||!$('end-overlay').hidden)return;
  state.spinning=true;unlockSound();$('spin').disabled=true;$('end').disabled=true;result('SPINNER','Hjulet snurrer …','');
  const n=randomNumber(state),index=WHEEL.indexOf(n),startWheel=wheelAngle,startBall=ballAngle,startRadius=ballRadius;
  const travel=1440+Math.random()*360,finalWheel=startWheel+travel,target=finalWheel+index*STEP-90,ballTravel=-(2160+mod(startBall-target,360));
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?150:7200;
  let t0,lastPocket=null,lastClick=-1000;const ease=t=>1-(1-t)**3;const smooth=x=>x*x*(3-2*x);
  function frame(now){
    t0??=now;const t=Math.min(1,(now-t0)/duration),drop=Math.max(0,(t-.60)/.40),bounce=Math.sin(drop*9*Math.PI)*(1-drop)**1.4*Math.sin(Math.PI*drop);
    wheelAngle=startWheel+travel*(1-(1-t)**2.45);ballAngle=startBall+ballTravel*(1-(1-t)**2.7)+bounce*16;
    ballRadius=t<.10?startRadius+(178-startRadius)*(t/.10):178-62*smooth(drop)+bounce*12;
    drawWheel();
    const pocket=Math.floor((ballAngle-wheelAngle)/STEP);if(soundOn&&audio?.state==='running'){
      if(lastPocket!==null&&pocket!==lastPocket&&now-lastClick>52){mechanicalClick(t>.60?.23:.10,t>.60);lastClick=now;}
    }lastPocket=pocket;
    if(t<1){animationFrame=requestAnimationFrame(frame);return;}
    wheelAngle=mod(finalWheel,360);ballAngle=mod(target,360);ballRadius=116;drawWheel();mechanicalClick(.32,true);settle(n);
  }animationFrame=requestAnimationFrame(frame);
}
function settle(n) { state.spinning=false;state.history.push(n);state.spins++;state.players[state.current].spins++;const glass=state.groups.findIndex(ns=>ns.includes(n));const available=glass>=0&&state.glasses[glass];state.pending={n,glass,available};const label=`${n} · ${colorLabel[colorOf(n)]}`;const name=state.players[state.current].name;$('spin').hidden=true;$('resolve').hidden=false;$('end').disabled=false;$('confirm').hidden=false;$('skip').hidden=false;$('zero-choices').hidden=true;
  if(n===0){state.zeros++;result(label,'Alle får et separat shot','Ingen av spillglassene brukes. Kryss av for dem som faktisk tok et shot.','green');$('zero-choices').hidden=false;$('zero-players').replaceChildren();state.players.forEach((p,i)=>{const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;l.append(c,document.createTextNode(p.name));$('zero-players').append(l);});$('confirm').textContent='Registrer valgte og gå videre';$('skip').textContent='Ingen tok shot / neste spiller';}
  else if(available){result(label,`Glass ${glass+1} · ${name}`,`Tall ${state.groups[glass].join(' / ')}. Bekreft hvis glasset ble drukket.`,colorOf(n));$('confirm').textContent='Shot tatt / neste spiller';$('skip').textContent='Stå over / behold glasset';}
  else{state.misses++;result(label,`Glass ${glass+1} er tomt`,'Ingen shot. Turen går videre.',colorOf(n));$('confirm').textContent='Neste spiller';$('skip').hidden=true;}
  updateGame();
}
function resolve(confirmed) { if(!state.pending)return;const {n,glass,available}=state.pending;if(confirmed){if(n===0){for(const c of $('zero-players').querySelectorAll('input:checked'))state.players[Number(c.value)].shots++;}else if(available){state.glasses[glass]=false;state.players[state.current].shots++;}}state.pending=null;if(state.glasses.every(x=>!x)){finish(`Alle ${state.glasses.length} glassene er tømt.`);return;}state.current=(state.current+1)%state.players.length;$('resolve').hidden=true;$('zero-choices').hidden=true;$('spin').hidden=false;$('spin').disabled=false;result('KLAR','Spinn hjulet',readyMessage());updateGame(); }
function finish(reason) { if(state.spinning)return;closeEnd(false);cancelAnimationFrame(animationFrame);$('end-reason').textContent=reason;const empty=state.glasses.filter(x=>!x).length;$('totals').innerHTML=[[state.spins,'Spins'],[empty,'Tømte glass'],[state.zeros,'Treff på 0']].map(([n,l])=>`<div><strong>${n}</strong><span>${l}</span></div>`).join('');$('stats').replaceChildren();for(const p of state.players){const row=document.createElement('tr');for(const value of [p.name,p.spins,p.shots]){const td=document.createElement('td');td.textContent=value;row.append(td);}$('stats').append(row);}showScreen('summary'); }
function openEnd(){if(!state||state.spinning)return;$('end-description').textContent=state.pending?'Det siste resultatet er ikke registrert. Avslutter du nå, vises kun bekreftede shots.':'Spillet avsluttes, og du får se statistikken for alle spillerne.';$('end-overlay').hidden=false;document.querySelector('main').setAttribute('inert','');$('end-no').focus();}
function closeEnd(restore=true){$('end-overlay').hidden=true;document.querySelector('main').removeAttribute('inert');if(restore)$('end').focus();}
$('end-overlay').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeEnd();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('end-no')?$('end-yes'):$('end-no')).focus();}});
$('player-count').addEventListener('change',buildInputs);$('glass-count').addEventListener('change',updateSetupGlasses);$('setup-form').addEventListener('submit',start);$('spin').addEventListener('click',spin);$('sound').addEventListener('click',toggleSound);$('confirm').addEventListener('click',()=>resolve(true));$('skip').addEventListener('click',()=>resolve(false));$('end').addEventListener('click',openEnd);$('end-yes').addEventListener('click',()=>finish('Spillet ble avsluttet manuelt.'));$('end-no').addEventListener('click',()=>closeEnd());$('restart').addEventListener('click',()=>{releaseAudio();showScreen('setup');});$('setup-sound').addEventListener('change',()=>{setSound($('setup-sound').checked);if(soundOn)unlockSound();});$('probability-mode').addEventListener('change',updateMode);buildInputs();buildWheel();updateSetupGlasses();updateMode();
