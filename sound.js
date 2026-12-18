'use strict';
// Five supplied physical recordings and one original, short result signal.
// Decode once per AudioContext; no repeated hits or continuous audio loops.
const RouletteSound = (() => {
  const files = {
    roll: [{name:'roulette-roll.wav', lead:.065}],
    deflector: [{name:'roulette-deflector-1.wav', lead:0}, {name:'roulette-deflector-2.wav', lead:0}],
    bounce: [{name:'roulette-bounce-1.wav', lead:.048}, {name:'roulette-bounce-2.wav', lead:0}],
    notify: [{name:'result-pling.wav', lead:0}]
  };
  function decode(ctx, bytes) {
    // Callback form also works in older WebKit builds.
    return new Promise((resolve,reject)=>{
      const pending=ctx.decodeAudioData(bytes,resolve,reject);
      if(pending?.then)pending.then(resolve,reject);
    });
  }
  async function loadBank(ctx) {
    const entries=await Promise.all(Object.entries(files).map(async ([kind,variants])=>{
      const samples=await Promise.all(variants.map(async variant=>{
        const response=await fetch('./audio/'+variant.name);
        if(!response.ok)throw new Error('Audio: '+variant.name+' ('+response.status+')');
        const buffer=await decode(ctx,await response.arrayBuffer());
        return {...variant,buffer};
      }));
      return [kind,samples];
    }));
    return Object.fromEntries(entries);
  }
  function pick(bank, kind, rng=Math.random) {
    const list=bank[kind];
    return list[Math.floor(rng()*list.length)];
  }
  // Each impact recording already contains multiple small hits. Use one
  // recording per phase instead of replaying it at each animated contact.
  function timeline(plan) {
    const deflector=plan.contacts.find(e=>e.kind==='deflector').t;
    const bounce=plan.contacts.find(e=>e.kind==='pocket').t;
    return [
      {kind:'roll',t:0,end:deflector,gain:.92},
      {kind:'deflector',t:deflector,end:bounce,gain:.93},
      // The last recorded bounces fade out at or before capture.
      // A ball that is already locked into a pocket produces no new contact.
      {kind:'bounce',t:bounce,end:plan.capture,gain:.90}
    ];
  }
  function playback(sample,cue,duration,t) {
    const slot=(cue.end-cue.t)*duration/1000;
    const elapsed=Math.max(0,(t-cue.t)*duration/1000);
    const available=sample.buffer.duration-sample.lead;
    // Fit the rolling recording to the actual length of the outer track
    // and drop. Keep all impact recordings at their original pitch.
    const rate=cue.kind==='roll'?available/slot:1;
    const offset=sample.lead+elapsed*rate;
    const length=Math.min(slot-elapsed,(sample.buffer.duration-offset)/rate);
    if(!Number.isFinite(length)||length<.025)return null;
    return {rate,offset,length,fade:Math.min(length/3,cue.kind==='roll'?.14:cue.kind==='bounce'?.15:.065)};
  }
  return {files,loadBank,pick,timeline,playback};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RouletteSound;
