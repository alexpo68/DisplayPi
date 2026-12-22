'use strict';
const stage = document.getElementById('tv-stage');
const shell = document.getElementById('tv-shell');
let state, signature = '';
const playback = Playlist.createPlayback((playlist,slide)=>{
  DisplayRenderer.render(stage,shell,Playlist.scene(playlist,slide));
  heartbeat();
});
async function refresh() {
  try {
    const response=await fetch('/api/state',{cache:'no-store'});
    if(!response.ok)return;
    const next=await response.text();
    if(next!==signature){
      state=Playlist.normalize(JSON.parse(next));signature=next;
      playback.set(state);
    }
  } catch (_) { /* Keep the last published playlist playing while the server recovers. */ }
}
function resize() {
  if(state)DisplayRenderer.fit(stage,shell,Playlist.scene(state,playback.status().slide),state.fit);
  heartbeat();
}
function heartbeat() {
  const slide=playback.status().slide;
  fetch('/api/player',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({width:window.innerWidth,height:window.innerHeight,slideId:slide?.id||'',slideName:slide?.name||''})}).catch(()=>{});
}
window.addEventListener('resize',resize);
refresh();
setInterval(refresh,2500);
setInterval(()=>DisplayRenderer.updateClocks(stage),1000);
setInterval(heartbeat,10000);
setInterval(()=>WeatherView.refresh(stage),30000);
