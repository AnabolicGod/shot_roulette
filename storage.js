'use strict';
// An app-scoped record. An active session and the archive are committed together,
// so a completed game cannot be archived while also left active.
const RouletteStorage = (() => {
  const version=3;
  const defaults=Object.freeze({playerCount:2,glassCount:16,gameMode:'classic',mode:'adaptive',zeroDenominator:20,drinkMode:'mixed',sound:false,vibration:true});
  const isInt=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const validMode=v=>v==='adaptive'||v==='uniform';
  const validGameMode=v=>v==='classic'||v==='refill';
  const validDrinkMode=v=>['mixed','alcohol','free'].includes(v);
  const validZero=v=>v===20||v===37;
  const validNumber=v=>isInt(v,0,36);
  const validDate=v=>isInt(v,0,8640000000000000);
  const validStart=v=>v===null||validDate(v);
  const validPlayers=(players,spins)=>Array.isArray(players)&&isInt(players.length,2,6)&&players.every(p=>isObject(p)&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=30&&isInt(p.spins,0,spins)&&isInt(p.shots,0,spins)&&isInt(p.alcohol,0,p.shots)&&isInt(p.free,0,p.shots-p.alcohol))&&players.reduce((sum,p)=>sum+p.spins,0)===spins;
  function settings(raw){
    const v=isObject(raw)?raw:{};
    return {
      playerCount:isInt(v.playerCount,2,6)?v.playerCount:defaults.playerCount,
      glassCount:isInt(v.glassCount,1,16)?v.glassCount:defaults.glassCount,
      gameMode:validGameMode(v.gameMode)?v.gameMode:defaults.gameMode,
      mode:validMode(v.mode)?v.mode:defaults.mode,
      zeroDenominator:validZero(v.zeroDenominator)?v.zeroDenominator:defaults.zeroDenominator,
      drinkMode:validDrinkMode(v.drinkMode)?v.drinkMode:defaults.drinkMode,
      sound:typeof v.sound==='boolean'?v.sound:defaults.sound,
      vibration:typeof v.vibration==='boolean'?v.vibration:defaults.vibration
    };
  }
  function validSession(a){
    if(!isObject(a)||!validDate(a.savedAt)||!validStart(a.startedAt)||!validGameMode(a.gameMode)||!validMode(a.mode)||!validZero(a.zeroDenominator)||!validDrinkMode(a.drinkMode))return false;
    if(!Array.isArray(a.glasses)||!isInt(a.glasses.length,1,16)||!a.glasses.every(x=>typeof x==='boolean')||(!a.glasses.some(Boolean)&&a.gameMode==='classic'))return false;
    if(!isInt(a.spins,0,Number.MAX_SAFE_INTEGER)||!validPlayers(a.players,a.spins))return false;
    const count=a.players.length;
    if(!isInt(a.current,0,count-1)||!isInt(a.firstPlayer,0,count-1)||!isInt(a.zeros,0,a.spins)||!isInt(a.misses,0,a.spins-a.zeros))return false;
    if(!isInt(a.refills,0,a.spins)||(a.gameMode==='classic'&&a.refills!==0)||a.refills+a.glasses.filter(x=>!x).length>a.spins-a.zeros-a.misses)return false;
    if(!Array.isArray(a.history)||a.history.length!==Math.min(10,a.spins)||!a.history.every(validNumber))return false;
    if(!['ready','spinning','pending'].includes(a.phase)||!Number.isFinite(a.wheel)||a.wheel<0||a.wheel>=360)return false;
    if(a.phase==='pending'){
      if(a.spins===0||!validNumber(a.outcome)||a.history.at(-1)!==a.outcome)return false;
    }else if(a.phase==='spinning'){
      if(!validNumber(a.outcome))return false;
    }else if(a.outcome!==null)return false;
    const completed=a.spins-(a.phase==='pending'?1:0);
    if(a.current!==(a.firstPlayer+completed)%count)return false;
    if(!Array.isArray(a.choices))return false;
    if(a.phase==='pending'&&a.outcome===0){
      if(a.choices.length!==count||!a.choices.every(c=>['none','alcohol','free','unknown'].includes(c)))return false;
      if(a.drinkMode!=='mixed'&&!a.choices.every(c=>c==='none'||c===a.drinkMode))return false;
    }else if(a.choices.length!==0)return false;
    return true;
  }
  function validCompleted(g){
    return isObject(g)&&validStart(g.startedAt)&&validDate(g.endedAt)&&
      validGameMode(g.gameMode)&&validDrinkMode(g.drinkMode)&&validMode(g.mode)&&validZero(g.zeroDenominator)&&
      isInt(g.spins,0,Number.MAX_SAFE_INTEGER)&&validPlayers(g.players,g.spins)&&
      isInt(g.glassCount,1,16)&&isInt(g.zeros,0,g.spins)&&isInt(g.emptied,0,g.spins-g.zeros)&&
      isInt(g.refills,0,g.emptied)&&(g.gameMode!=='classic'||g.refills===0)&&
      g.emptied-g.refills<=g.glassCount&&typeof g.reason==='string'&&g.reason.length<=240;
  }
  function keyFor(url){return 'shot-roulette:local:'+new URL('./',url).pathname;}
  function empty(extra={}){return {settings:settings(),active:null,completed:[],unavailable:false,invalid:false,...extra};}
  function migrateActive(active,oldVersion){
    if(active===null||!isObject(active))return active;
    const a=oldVersion===1?{...active,gameMode:'classic',refills:0}:active;
    if(!Array.isArray(a.players))return a;
    const choices=a.phase==='pending'&&a.outcome===0?Array.from({length:a.players.length},(_,i)=>Array.isArray(a.selected)&&a.selected.includes(i)?'unknown':'none'):[];
    return {...a,startedAt:null,drinkMode:'mixed',players:a.players.map(p=>({...p,alcohol:0,free:0})),choices};
  }
  function load(store,key){
    let raw;
    try{raw=store.getItem(key);}catch{return empty({unavailable:true});}
    if(raw===null)return empty();
    try{
      const record=JSON.parse(raw);
      if(!isObject(record)||![1,2,version].includes(record.version))return empty({invalid:true,unsupported:true});
      const migrated=record.version!==version;
      const prefs=record.version===1?{...record.settings,gameMode:'classic'}:record.settings;
      const active=migrated?migrateActive(record.active,record.version):record.active;
      const invalid=active!==null&&!validSession(active);
      const completed=migrated?[]:Array.isArray(record.completed)?record.completed.filter(validCompleted):[];
      const invalidHistory=!migrated&&(!Array.isArray(record.completed)||completed.length!==record.completed.length);
      return {settings:settings(prefs),active:invalid?null:active,completed,unavailable:false,invalid,invalidHistory,migrated};
    }catch{return empty({invalid:true});}
  }
  function save(store,key,prefs,active,completed=[]){
    try{
      if(active!==null&&!validSession(active))throw new Error('Invalid current session');
      if(!Array.isArray(completed)||!completed.every(validCompleted))throw new Error('Invalid archive');
      store.setItem(key,JSON.stringify({version,settings:settings(prefs),active,completed}));
      return true;
    }catch{
      // Keep the last successfully written record, especially the archive.
      // Callers warn that the newest changes may not survive closing the app.
      return false;
    }
  }
  return {defaults,settings,validDrinkMode,validSession,validCompleted,keyFor,load,save};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RouletteStorage;
