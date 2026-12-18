'use strict';
// One app-scoped local record. Only the current, unfinished session and
// anonymous preferences are retained. There is no completed-game archive.
const RouletteStorage = (() => {
  const version=2;
  const defaults=Object.freeze({playerCount:2,glassCount:16,gameMode:'classic',mode:'adaptive',zeroDenominator:20,sound:false,vibration:true});
  const isInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const validMode=v=>v==='adaptive'||v==='uniform';
  const validGameMode=v=>v==='classic'||v==='refill';
  const validZero=v=>v===20||v===37;
  const validNumber=v=>isInt(v,0,36);
  function settings(raw){
    const v=isObject(raw)?raw:{};
    return {
      playerCount:isInt(v.playerCount,2,6)?v.playerCount:defaults.playerCount,
      glassCount:isInt(v.glassCount,1,16)?v.glassCount:defaults.glassCount,
      gameMode:validGameMode(v.gameMode)?v.gameMode:defaults.gameMode,
      mode:validMode(v.mode)?v.mode:defaults.mode,
      zeroDenominator:validZero(v.zeroDenominator)?v.zeroDenominator:defaults.zeroDenominator,
      sound:typeof v.sound==='boolean'?v.sound:defaults.sound,
      vibration:typeof v.vibration==='boolean'?v.vibration:defaults.vibration
    };
  }
  function validSession(a){
    if(!isObject(a)||!Number.isFinite(a.savedAt)||!validGameMode(a.gameMode)||!validMode(a.mode)||!validZero(a.zeroDenominator))return false;
    if(!Array.isArray(a.players)||!isInt(a.players.length,2,6)||!Array.isArray(a.glasses)||!isInt(a.glasses.length,1,16)||!a.glasses.every(x=>typeof x==='boolean')||(!a.glasses.some(Boolean)&&a.gameMode==='classic'))return false;
    const count=a.players.length;
    if(!isInt(a.current,0,count-1)||!isInt(a.firstPlayer,0,count-1)||!isInt(a.spins,0,Number.MAX_SAFE_INTEGER)||!isInt(a.zeros,0,a.spins)||!isInt(a.misses,0,a.spins-a.zeros))return false;
    if(!isInt(a.refills,0,a.spins)||a.gameMode==='classic'&&a.refills!==0||a.refills+a.glasses.filter(x=>!x).length>a.spins-a.zeros-a.misses)return false;
    if(!a.players.every(p=>isObject(p)&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=30&&isInt(p.spins,0,a.spins)&&isInt(p.shots,0,a.spins)))return false;
    if(a.players.reduce((sum,p)=>sum+p.spins,0)!==a.spins)return false;
    if(!Array.isArray(a.history)||a.history.length!==Math.min(10,a.spins)||!a.history.every(validNumber))return false;
    if(!['ready','spinning','pending'].includes(a.phase)||!Number.isFinite(a.wheel)||a.wheel<0||a.wheel>=360)return false;
    if(a.phase==='pending'){
      if(a.spins===0||!validNumber(a.outcome)||a.history.at(-1)!==a.outcome)return false;
    }else if(a.phase==='spinning'){
      if(!validNumber(a.outcome))return false;
    }else if(a.outcome!==null)return false;
    const completed=a.spins-(a.phase==='pending'?1:0);
    if(a.current!==(a.firstPlayer+completed)%count)return false;
    if(!Array.isArray(a.selected)||new Set(a.selected).size!==a.selected.length||!a.selected.every(i=>isInt(i,0,count-1)))return false;
    if(a.selected.length&&(a.phase!=='pending'||a.outcome!==0))return false;
    return true;
  }
  function keyFor(url){return 'shot-roulette:local:'+new URL('./',url).pathname;}
  function load(store,key){
    let raw;
    try{raw=store.getItem(key);}catch{return {settings:settings(),active:null,unavailable:true,invalid:false};}
    if(raw===null)return {settings:settings(),active:null,unavailable:false,invalid:false};
    try{
      const record=JSON.parse(raw);
      if(!isObject(record)||![1,version].includes(record.version))throw new Error('Unsupported record');
      const migrated=record.version===1;
      // v0.9 had only Classic Mode. Preserve every saved counter,
      // pending outcome and player when promoting the old record.
      const prefs=migrated?{...record.settings,gameMode:'classic'}:record.settings;
      const active=migrated&&isObject(record.active)?{...record.active,gameMode:'classic',refills:0}:record.active;
      const invalid=active!==null&&!validSession(active);
      return {settings:settings(prefs),active:invalid?null:active,unavailable:false,invalid,migrated};
    }catch{return {settings:settings(),active:null,unavailable:false,invalid:true};}
  }
  function save(store,key,prefs,active){
    try{
      if(active!==null&&!validSession(active))throw new Error('Invalid current session');
      store.setItem(key,JSON.stringify({version,settings:settings(prefs),active}));
      return true;
    }catch{
      // A stale game is worse than no saved game: avoid restoring old
      // glass/turn counts if a write was rejected but deletion is possible.
      try{store.removeItem(key);}catch{}
      return false;
    }
  }
  return {defaults,settings,validSession,keyFor,load,save};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RouletteStorage;
