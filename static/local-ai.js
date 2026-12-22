'use strict';
// Run supported text models on the connected device, never through the DisplayPi server.
const DisplayPiLocalAI = (() => {
  const calls = new Map();
  const languages = {Italiano:'it',Inglese:'en',Francese:'fr',Spagnolo:'es',Tedesco:'de'};
  const usable = status => ['available','downloadable','downloading'].includes(status);
  function android() {
    const bridge=window.DisplayPiAndroid;
    return bridge&&typeof bridge.localAIStatus==='function'&&typeof bridge.generateLocalAI==='function'?bridge:null;
  }
  function modelOptions(language) {
    return {
      expectedInputs:[{type:'text',languages:['it']}],
      expectedOutputs:[{type:'text',languages:[languages[language]||'it']}]
    };
  }
  function nativeCall(method,args,timeout,progress,signal) {
    const bridge=android();
    if(!bridge)return Promise.reject(new Error('AI locale Android non disponibile.'));
    const id=Math.random().toString(36).slice(2)+Date.now().toString(36);
    return new Promise((resolve,reject)=>{
      function finish(error,result){
        const entry=calls.get(id);
        if(!entry)return;
        calls.delete(id);clearTimeout(entry.timeout);
        signal?.removeEventListener('abort',cancel);
        if(error)reject(error);else resolve(result);
      }
      function cancel(){
        try{bridge.cancelLocalAI(id);}catch(_){}
        finish(new DOMException('Generazione interrotta.','AbortError'));
      }
      calls.set(id,{finish,progress,timeout:setTimeout(()=>{
        try{bridge.cancelLocalAI(id);}catch(_){}
        finish(new Error('Il modello del dispositivo non ha risposto in tempo.'));
      },timeout)});
      if(signal?.aborted){cancel();return;}
      signal?.addEventListener('abort',cancel,{once:true});
      try{bridge[method](id,...args);}catch(error){finish(error);}
    });
  }
  function receive(event){
    const call=calls.get(event?.id);
    if(!call)return;
    if(event.type==='progress'){call.progress?.(event.message||'Preparazione modello…');return;}
    if(event.type==='error')call.finish(new Error(event.message||'AI locale non disponibile.'));
    else call.finish(null,event);
  }
  async function check(language) {
    if(android()){
      try{
        const result=await nativeCall('localAIStatus',[],15000);
        return {status:result.status||'unavailable',source:'android',label:'Gemini Nano su Android'};
      }catch(_){return {status:'unavailable',source:'android',label:'Gemini Nano su Android'};}
    }
    const model=window.LanguageModel;
    if(model&&typeof model.availability==='function'&&typeof model.create==='function'){
      try{
        return {status:await model.availability(modelOptions(language)),source:'browser',label:'Modello locale del browser'};
      }catch(_){return {status:'unavailable',source:'browser',label:'Modello locale del browser'};}
    }
    return {status:'unavailable',source:'none',label:''};
  }
  async function generate(source,prompt,language,maxChars,progress,signal){
    if(source==='android'){
      const result=await nativeCall('generateLocalAI',[prompt,maxChars],720000,progress,signal);
      if(!result.text?.trim())throw new Error('Il modello locale non ha restituito un testo.');
      return result.text.trim();
    }
    const model=window.LanguageModel;
    if(source!=='browser'||!model)throw new Error('AI locale non disponibile.');
    let session;
    try{
      session=await model.create({...modelOptions(language),signal,
        monitor(monitor){monitor.addEventListener('downloadprogress',event=>{
          progress?.('Download modello locale '+Math.round(event.loaded*100)+'%');
        });}});
      progress?.('Generazione sul dispositivo…');
      const text=await session.prompt(prompt,{signal});
      if(!text?.trim())throw new Error('Il modello locale non ha restituito un testo.');
      return text.trim();
    }finally{session?.destroy();}
  }
  return {android,check,generate,receive,usable};
})();
// Android sends typed status/progress/result events to this fixed callback.
window.DisplayPiLocalAI=DisplayPiLocalAI;
