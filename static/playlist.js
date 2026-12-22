'use strict';
const Playlist = (() => {
  function normalize(value) {
    const weather=value.weather||{city:"Roma",latitude:41.9028,longitude:12.4964};
    if (Array.isArray(value.slides)) return {...value,weather};
    return {
      name:value.name, width:value.width, height:value.height, fit:value.fit, hdmi:value.hdmi,
      defaultDuration:12, revision:0, weather, slides:[{
        id:'slide-1', name:value.name, background:value.background, enabled:true, duration:null,
        widgets:value.widgets||[]
      }]
    };
  }
  function active(state) {return state.slides.filter(slide=>slide.enabled);}
  function duration(state,slide) {return slide.duration ?? state.defaultDuration;}
  function scene(state,slide) {
    return {width:state.width,height:state.height,fit:state.fit,
      background:slide?.background||'#000000',widgets:slide?.widgets||[],weather:state.weather};
  }
  function createPlayback(onShow) {
    let state, currentId=null, startedAt=0, pausedElapsed=0, paused=false, timer;
    function current() {return state&&active(state).find(slide=>slide.id===currentId);}
    function elapsed() {return paused?pausedElapsed:Math.max(0,performance.now()-startedAt);}
    function status() {
      const slide=current();
      return {id:currentId,slide,paused,seconds:slide?duration(state,slide):0,
        elapsed:elapsed()/1000,position:slide?active(state).indexOf(slide): -1,count:state?active(state).length:0};
    }
    function schedule() {
      clearTimeout(timer);
      const slide=current();
      if(paused||!slide||active(state).length<2)return;
      timer=setTimeout(()=>move(1),Math.max(0,duration(state,slide)*1000-elapsed()));
    }
    function show(slide,keepElapsed=0) {
      currentId=slide?.id||null;
      startedAt=performance.now()-keepElapsed;
      pausedElapsed=keepElapsed;
      onShow(state,slide);
      schedule();
    }
    function move(step) {
      const slides=active(state);
      if(!slides.length)return;
      const pos=slides.findIndex(slide=>slide.id===currentId);
      show(slides[(pos+step+slides.length)%slides.length]);
    }
    function set(next,restart=false) {
      const previous=currentId;
      const since=state&&!restart?elapsed():0;
      state=next;
      if(restart)paused=false;
      const slide=restart?active(state)[0]:current()||active(state)[0];
      show(slide,slide?.id===previous&&!restart?since:0);
    }
    function toggle() {
      if(paused) {
        paused=false;startedAt=performance.now()-pausedElapsed;schedule();
      }else{
        pausedElapsed=elapsed();paused=true;clearTimeout(timer);
      }
    }
    function stop(){clearTimeout(timer);state=undefined;currentId=null;paused=false;}
    return {set,move,toggle,stop,status};
  }
  return {normalize,active,duration,scene,createPlayback};
})();
