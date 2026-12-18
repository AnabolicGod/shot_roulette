'use strict';
// Original procedural Foley samples. Short, finite resonances model hard
// ceramic/plastic contacts with wood and metal; no running oscillator or loop.
const RouletteSound = (() => {
  const profiles={
    rail:{length:.039,modes:[610,1350,2860],decay:[110,145,185],weights:[.12,.16,.08],noise:.27,noiseDecay:230,peak:.25},
    deflector:{length:.105,modes:[1050,2490,4760],decay:[88,100,125],weights:[.30,.23,.12],noise:.52,noiseDecay:310,peak:.69},
    pocket:{length:.095,modes:[680,1640,3410],decay:[95,120,190],weights:[.34,.22,.11],noise:.48,noiseDecay:260,peak:.65},
    land:{length:.14,modes:[470,1030,2280,3570],decay:[55,80,115,180],weights:[.40,.24,.13,.07],noise:.45,noiseDecay:240,peak:.72}
  };
  function createBank(ctx,rng=Math.random){
    const out={};
    for(const [kind,s] of Object.entries(profiles)){
      out[kind]=Array.from({length:3},()=>{
        const len=Math.round(ctx.sampleRate*s.length),buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
        const pitch=.91+rng()*.18;
        let oldNoise=0, peak=0;
        for(let i=0;i<len;i++){
          const t=i/ctx.sampleRate, white=rng()*2-1;
          const filtered=white-.65*oldNoise; oldNoise=white;
          const attack=Math.min(1,t/.00065),tail=Math.min(1,(s.length-t)/.009);
          let val=s.noise*filtered*Math.exp(-s.noiseDecay*t);
          for(let m=0;m<s.modes.length;m++){
            val+=s.weights[m]*Math.sin(2*Math.PI*s.modes[m]*pitch*t)*Math.exp(-s.decay[m]*t);
          }
          data[i]=val*attack*tail;
          peak=Math.max(peak,Math.abs(data[i]));
        }
        if(peak>0)for(let i=0;i<len;i++)data[i]*=s.peak/peak;
        return buf;
      });
    }
    return out;
  }
  return {createBank};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RouletteSound;
