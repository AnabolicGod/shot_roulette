'use strict';
// Presentation-only motion: the game chooses the number before creating this plan.
// Relative angular motion slows into the selected pocket, then the locked ball
// is carried by the still-moving wheel. No physics result changes the game draw.
const Motion = (() => {
  const step=360/37, clamp=x=>Math.max(0,Math.min(1,x));
  const mod=(x,m)=>((x%m)+m)%m, smooth=x=>x*x*(3-2*x);
  // Integrated speed: ramp up, then continuously decelerate to zero.
  function progress(t, ramp, exponent){
    t=clamp(t);
    const total=ramp/2+(1-ramp)/(exponent+1);
    if(t<ramp)return (t*t/(2*ramp))/total;
    const u=(t-ramp)/(1-ramp);
    return (ramp/2+(1-ramp)*(1-(1-u)**(exponent+1))/(exponent+1))/total;
  }
  function interpolate(keys,t){
    for(let i=1;i<keys.length;i++){
      if(t<=keys[i][0]){
        const [a,x]=keys[i-1],[b,y]=keys[i];
        return x+(y-x)*smooth(clamp((t-a)/(b-a)));
      }
    }
    return keys.at(-1)[1];
  }
  function create(startWheel, startBall, startRadius, index, rng=Math.random){
    const target=index*step-90;
    const relativeStart=startBall-startWheel;
    // At least six full relative revolutions, plus exact target offset.
    const relativeTravel=-(360*(6+Math.floor(rng()*2))+mod(relativeStart-target,360));
    const wheelTravel=1050+rng()*310;
    const capture=.835+rng()*.045, drop=.53+rng()*.055;
    const contacts=[
      {t:drop+.085,kind:'deflector',strength:.92},
      {t:drop+.153,kind:'pocket',strength:1},
      {t:drop+.204,kind:'pocket',strength:.66},
      {t:drop+.243,kind:'pocket',strength:.42},
      {t:capture,kind:'land',strength:1}
    ];
    const [a,b,c,d]=contacts.map(e=>e.t);
    const radii=[
      [0,startRadius],[.11,179],[drop,179],[a,160],
      [(a+b)/2,150],[b,116],[(b+c)/2,134],
      [c,116],[(c+d)/2,125],[d,116],[(d+capture)/2,120],
      [capture,116],[1,116]
    ];
    const angularBounces=[
      {from:a,to:b,amplitude:step*.68},
      {from:b,to:c,amplitude:-step*.56},
      {from:c,to:d,amplitude:step*.3},
      {from:d,to:capture,amplitude:-step*.14}
    ];
    const plan={startWheel,startBall,startRadius,index,target,relativeStart,relativeTravel,wheelTravel,capture,drop,contacts,radii,angularBounces,duration:7400+rng()*650,events:[]};
    // Soft, irregular rail rattles depend on the ball's actual world position,
    // not passing numbered pockets on the rotating wheel. No audio loops.
    let prev=sample(plan,.11).ball, nextBoundary=Math.floor(prev/108)*108, last=-10;
    for(let t=.112;t<drop;t+=.002){
      const current=sample(plan,t).ball;
      if(current<=nextBoundary){
        if((t-last)*plan.duration>110){
          plan.events.push({t,kind:'rail',strength:.40+(1-t)*.42});
          last=t;
        }
        nextBoundary-=108;
      }
    }
    plan.events.push(...contacts);
    plan.events.sort((x,y)=>x.t-y.t);
    return plan;
  }
  function sample(plan,t){
    t=clamp(t);
    const wheel=plan.startWheel+plan.wheelTravel*progress(t,.10,1.05);
    let rel=plan.relativeStart+plan.relativeTravel*progress(t/plan.capture,.09,1.45);
    for(const bounce of plan.angularBounces){
      if(t>bounce.from&&t<bounce.to){
        const x=(t-bounce.from)/(bounce.to-bounce.from);
        rel+=bounce.amplitude*Math.sin(Math.PI*x)**2;
      }
    }
    // Keep the same unwrapped relative angle after capture; the ball travels
    // naturally together with the wheel until it comes fully to rest.
    const radius=interpolate(plan.radii,t);
    return {wheel,ball:wheel+rel,radius,captured:t>=plan.capture,phase:t>=plan.capture?'locked':t>=plan.drop?'drop':'rail'};
  }
  return {create,sample,progress};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Motion;
