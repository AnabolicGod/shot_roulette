'use strict';
(() => {
  const info=document.getElementById('pwa-info');
  const status=document.getElementById('pwa-status');
  const button=document.getElementById('pwa-update');
  const game=document.getElementById('game');
  let registration, updateReady=false, reloadReady=false, applying=false, offlineReady=false, error=false, updateTimer, updateDelayed=false;
  let hadController=Boolean(navigator.serviceWorker?.controller);
  function render(){
    // An update must never reload or interrupt a game in progress.
    const inGame=!game.hidden;
    info.hidden=inGame;
    button.hidden=inGame||(!updateReady&&!reloadReady&&!updateDelayed);
    button.disabled=applying;
    status.textContent=applying?'Oppdaterer …':updateDelayed?'Oppdateringen tok lengre tid enn ventet. Prøv igjen.':(updateReady||reloadReady)?'Ny versjon tilgjengelig.':offlineReady?(navigator.onLine?'Klar for bruk uten nett':'Bruker frakoblet modus'):error?'Frakoblet bruk er ikke tilgjengelig ennå.':'Klargjør frakoblet bruk …';
    button.textContent=reloadReady?'Åpne ny versjon':updateDelayed?'Prøv igjen':'Installer oppdatering';
  }
  if(!('serviceWorker' in navigator)||!window.isSecureContext||!/^https?:$/.test(location.protocol)){
    info.hidden=false;status.textContent='Åpne via HTTPS for å aktivere frakoblet bruk.';
    return;
  }
  function observe(worker){
    if(!worker)return;
    const inspect=()=>{
      if(worker.state==='installed'&&navigator.serviceWorker.controller){updateReady=true;updateDelayed=false;render();}
      if(worker.state==='redundant'&&!offlineReady){error=true;render();}
    };
    worker.addEventListener('statechange',inspect);inspect();
  }
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    clearTimeout(updateTimer);updateDelayed=false;
    const isUpdate=hadController;
    hadController=Boolean(navigator.serviceWorker.controller);
    if(isUpdate){updateReady=false;reloadReady=true;}
    offlineReady=hadController;
    // Reload only if this window's user explicitly asked to update, and is outside a game.
    if(applying&&game.hidden){location.reload();return;}
    applying=false;render();
  });
  button.addEventListener('click',()=>{
    if(!game.hidden||applying)return;
    if(reloadReady){location.reload();return;}
    const waiting=registration?.waiting;
    if(waiting){
      applying=true;updateDelayed=false;render();
      // Do not leave the update button stuck if activation is interrupted.
      clearTimeout(updateTimer);
      updateTimer=setTimeout(()=>{
        applying=false;updateDelayed=true;updateReady=Boolean(registration?.waiting);render();check();
      },10000);
      try{waiting.postMessage({type:'ACTIVATE_UPDATE'});}catch{
        clearTimeout(updateTimer);applying=false;updateDelayed=true;render();
      }
    }else{
      updateReady=false;updateDelayed=false;render();check();
    }
  });
  function check(){registration?.update().catch(()=>{});}
  document.addEventListener('roulette-screen-change',()=>{render();if(game.hidden)check();});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
  window.addEventListener('online',()=>{render();check();});
  window.addEventListener('offline',render);
  render();
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    registration=reg;
    if(reg.waiting&&navigator.serviceWorker.controller)updateReady=true;
    reg.addEventListener('updatefound',()=>observe(reg.installing));
    observe(reg.installing);
    return navigator.serviceWorker.ready;
  }).then(()=>{
    offlineReady=Boolean(navigator.serviceWorker.controller);
    render();
  }).catch(()=>{error=true;render();});
})();
