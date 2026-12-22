'use strict';
const byId = id => document.getElementById(id);
const stage = byId('editor-stage'), shell = byId('editor-shell');
const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const icons = {text:'T', image:'▧', clock:'◷', weather:'☀'};
const types = {text:'Testo',image:'Immagine',clock:'Orologio',weather:'Meteo'};
const fonts = ['Arial','Georgia','Verdana','Trebuchet MS','Courier New'];
let state, published, selectedSlideId, activeId, history = [], future = [], grid = false, toastTimer, recoveryDraft;
let providers = {}, aiResult = null, references = [], aiTargetId = null, aiSlideId = null, generating = false;
let localAvailability={status:'checking',source:'none',label:''}, localCheck=0, preferredMode='device';
let generationRun=0, generationController=null, providerFieldId=null;
const measurement = document.createElement('canvas').getContext('2d');

async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, {method, headers:{'Content-Type':'application/json'},
    ...(body === undefined ? {} : {body:JSON.stringify(body)})});
  const result = await response.json();
  if (!response.ok) {const error=new Error(result.error || 'Operazione non riuscita.');error.status=response.status;throw error;}
  return result;
}
function toast(message, error = false) {
  const node = byId('toast');
  node.textContent = message;
  node.classList.toggle('error', error);
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {node.hidden = true;}, 3500);
}
function findSlide(id) {return state.slides.find(slide=>slide.id===id);}
function currentSlide(){return findSlide(selectedSlideId)||state.slides[0];}
function active() {return currentSlide().widgets.find(item => item.id === activeId);}
function makeId(){return Math.random().toString(36).slice(2)+Date.now().toString(36);}
function historyEntry(){return {state:clone(state),selectedSlideId,activeId};}
function restoreHistory(entry){
  state=entry.state;state.revision=published.revision;
  selectedSlideId=entry.selectedSlideId;activeId=entry.activeId;
  if(!findSlide(selectedSlideId))selectedSlideId=state.slides[0].id;
  if(!active())activeId=currentSlide().widgets.at(-1)?.id;
  updateScene();
}
function canonical(value){
  if(Array.isArray(value))return value.map(canonical);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])]));
  return value;
}
function equal(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));}
function snapshot() {
  history.push(historyEntry());
  if (history.length > 50) history.shift();
  future = [];
}
function persistDraft() {
  try { localStorage.setItem('displaypi-draft',JSON.stringify({base:published,state,selectedSlideId,activeId})); } catch (_) {}
}
function updateStatus() {
  const dirty = !equal(state,published);
  byId('save-status').textContent = dirty ? 'Bozza da pubblicare' : 'Tutte le modifiche pubblicate';
  byId('save-status').parentElement.classList.toggle('dirty',dirty);
  byId('undo').disabled = !history.length;
  byId('redo').disabled = !future.length;
  persistDraft();
}
function updateScene(inspect = true) {
  byId('project-name').textContent = state.name;
  byId('current-slide-title').textContent=currentSlide().name;
  byId('resolution-label').textContent = state.width + ' × ' + state.height;
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  const ratio = gcd(state.width,state.height);
  byId('aspect-label').textContent = (state.width/ratio) + ':' + (state.height/ratio);
  shell.style.aspectRatio = state.width + '/' + state.height;
  const zoom = DisplayRenderer.render(stage,shell,Playlist.scene(state,currentSlide()),{editing:true,selected:activeId});
  stage.classList.toggle('grid',grid);
  byId('zoom-label').textContent = Math.round(zoom*100) + '%';
  layers();
  if (inspect) {playlist();inspector();}
  updateStatus();
}
function layers() {
  const target = byId('layers');
  target.replaceChildren();
  byId('widget-count').textContent = currentSlide().widgets.length;
  for (const widget of [...currentSlide().widgets].reverse()) {
    const button = document.createElement('button');
    button.className = 'layer' + (widget.id === activeId ? ' active' : '');
    button.innerHTML = '<span class="layer-icon">' + icons[widget.type] + '</span><div><strong>' +
      esc(widget.name) + '</strong><small>' + types[widget.type] + ' · ' + widget.w + ' × ' + widget.h + '</small></div>';
    button.addEventListener('click',() => select(widget.id));
    target.append(button);
  }
  if (!currentSlide().widgets.length) target.innerHTML = '<p class="empty-state">Aggiungi il primo contenuto.</p>';
}
function playlist(){
  const target=byId('slide-strip'),selected=currentSlide();
  target.replaceChildren();
  const playing=Playlist.active(state);
  const total=playing.reduce((sum,slide)=>sum+Playlist.duration(state,slide),0);
  byId('playlist-summary').textContent=playing.length+' di '+state.slides.length+' attive · '+prettyDuration(total)+' per ciclo';
  for(const [index,slide] of state.slides.entries()){
    const button=document.createElement('button');
    button.className='slide-card'+(slide.id===selected.id?' active':'')+(slide.enabled?'':' inactive');
    button.setAttribute('aria-pressed',String(slide.id===selected.id));
    const swatch=document.createElement('span');
    swatch.className='slide-swatch';swatch.style.backgroundColor=slide.background;swatch.textContent=index+1;
    const labels=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('small');
    name.textContent=slide.name;meta.textContent=Playlist.duration(state,slide)+' s'+(slide.enabled?'':' · disattiva');
    labels.append(name,meta);button.append(swatch,labels);
    button.addEventListener('click',()=>selectSlide(slide.id));
    target.append(button);
  }
  byId('slide-name').value=selected.name;
  byId('slide-duration').value=selected.duration??'';
  byId('slide-duration').placeholder=state.defaultDuration;
  byId('slide-enabled').checked=selected.enabled;
  const index=state.slides.indexOf(selected);
  byId('slide-prev-order').disabled=index===0;
  byId('slide-next-order').disabled=index===state.slides.length-1;
  byId('slide-delete').disabled=state.slides.length===1;
  byId('slide-duration-hint').textContent=selected.duration===null?
    'Durata predefinita: '+state.defaultDuration+' s (modificabile in Impostazioni).':
    'Durata individuale. Lascia vuoto per tornare alla durata predefinita.';
  byId('sequence-preview').disabled=!playing.length;
  byId('draft-conflict').hidden=!recoveryDraft;
}
function prettyDuration(seconds){
  if(seconds<60)return seconds+' s';
  const minutes=Math.floor(seconds/60),remainder=seconds%60;
  return minutes+' min'+(remainder?' '+remainder+' s':'');
}
function selectSlide(id){
  const slide=findSlide(id);
  if(!slide)return;
  selectedSlideId=id;activeId=slide.widgets.at(-1)?.id;updateScene();
}
function select(id) {
  activeId = id;
  updateScene();
}
function newWidget(type) {
  const margin = 45;
  const widget={id:makeId(),type,name:types[type],
    x:margin,y:margin,w:Math.min(720,state.width-margin),h:Math.min(type === 'image' ? 450 : 210,state.height-margin),
    text:type === 'text' ? 'Scrivi il tuo testo' : '',font:'Arial',size:type === 'clock' ? 76 : 50, color:'#ffffff',
    bg:currentSlide().background,align:'left',bold:false,padding:24,radius:12,asset:'',original:'',maxChars:140,imageFit:'cover'};
  if(type==='weather'){
    Object.assign(widget,{w:Math.min(1100,state.width-margin),h:Math.min(280,state.height-margin),
      size:Math.max(20,Math.round(46*Math.min(1,state.width/1100))),color:'#173a32',bg:'#e7f2eb',
      radius:24,padding:Math.min(28,Math.round(state.width/50)),weatherMode:'both'});
  }
  return widget;
}
function add(type) {
  snapshot();
  const widget = newWidget(type);
  currentSlide().widgets.push(widget);
  activeId = widget.id;
  updateScene();
  return widget;
}
function mutateWidget(key,value,inspect = true) {
  const widget = active();
  if (!widget || widget[key] === value) return;
  snapshot();
  widget[key] = value;
  widget.w = clamp(widget.w,60,state.width);
  widget.h = clamp(widget.h,40,state.height);
  widget.x = clamp(widget.x,0,state.width-widget.w);
  widget.y = clamp(widget.y,0,state.height-widget.h);
  updateScene(inspect);
}
function options(values, selected) {
  return values.map(value => '<option '+ (value === selected ? 'selected' : '')+' value="'+esc(value)+'">'+esc(value)+'</option>').join('');
}
function field(key,label,value,type='text',extra='') {
  return '<label>'+label+'<input data-field="'+key+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
}
function measureFont(widget) {
  measurement.font = (widget.bold ? '700 ' : '400 ')+widget.size+'px "'+widget.font+'"';
}
function targetLimit(widget) {
  measureFont(widget);
  const average = measurement.measureText('Il tuo messaggio, semplice e chiaro.').width / 36;
  const cols = Math.max(1,Math.floor((widget.w-widget.padding*2)/average));
  const rows = Math.max(1,Math.floor((widget.h-widget.padding*2)/(widget.size*1.13)));
  return Math.min(widget.maxChars || 140,Math.max(1,cols*rows));
}
function textFits(widget, text) {
  measureFont(widget);
  const width = Math.max(1,widget.w-widget.padding*2);
  let lines = 0;
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      let next = line ? line+' '+word : word;
      if (measurement.measureText(next).width > width && line) {lines++; line=''; next=word;}
      if (measurement.measureText(next).width > width) {
        for (const char of next) {
          if (measurement.measureText(line+char).width > width && line) {lines++; line='';}
          line += char;
        }
      } else line=next;
    }
    lines++;
  }
  return lines*widget.size*1.13 <= widget.h-widget.padding*2+1;
}
function textCount(widget) {
  const node = byId('char-counter');
  if (!node) return;
  const used = [...widget.text].length;
  node.textContent = used+' / '+targetLimit(widget)+' caratteri stimati';
  node.classList.toggle('warning', used>targetLimit(widget) || !textFits(widget,widget.text));
}
function inspector() {
  const target = byId('inspector'), widget = active();
  byId('inspector-title').textContent=widget ? widget.name : 'Seleziona un riquadro';
  if (!widget) {
    target.innerHTML='<p class="empty-state">Seleziona un elemento nella pagina o aggiungi un nuovo riquadro.</p>';
    return;
  }
  let content = '<div class="field-group"><h3>Contenuto</h3>'+field('name','Nome',widget.name,'text','maxlength="80"');
  if (widget.type === 'text') {
    content += '<label>Testo<textarea data-field="text" rows="4" maxlength="5000">'+esc(widget.text)+'</textarea></label><div class="field-caption" id="char-counter"></div>'+
      field('maxChars','Limite caratteri AI',widget.maxChars,'number','min="1" max="1500"')+
      '<button class="button ai-button" id="widget-ai">✳ Crea testo con AI</button>';
  }
  if (widget.type === 'image') {
    if (widget.asset) content += '<img class="img-preview" src="/assets/'+esc(widget.asset)+'" alt="Anteprima immagine">';
    content += '<label>Carica fotografia<input type="file" id="widget-upload" accept="image/jpeg,image/png,image/webp"></label>'+
      '<label>Adattamento<select data-field="imageFit"><option value="cover" '+(widget.imageFit==='cover'?'selected':'')+'>Riempi riquadro</option><option value="contain" '+(widget.imageFit==='contain'?'selected':'')+'>Mostra intera</option></select></label>'+
      '<button class="button ai-button" id="widget-ai">✳ Crea o ritocca con AI</button>';
    if (widget.original) content += '<a class="text-button" target="_blank" rel="noopener" href="/assets/'+esc(widget.original)+'">Apri foto originale ↗</a>';
  }
  if (widget.type === 'clock') content += '<p class="hint">Ora locale, aggiornata automaticamente.</p>';
  if(widget.type==='weather'){
    content+='<p class="hint">Previsioni per '+esc(state.weather.city)+'.</p>'+
      '<label>Informazioni visualizzate<select data-field="weatherMode">'+
      '<option value="both" '+(widget.weatherMode==='both'?'selected':'')+'>Oggi e domani</option>'+
      '<option value="now" '+(widget.weatherMode==='now'?'selected':'')+'>Meteo attuale</option>'+
      '<option value="tomorrow" '+(widget.weatherMode==='tomorrow'?'selected':'')+'>Previsioni di domani</option>'+
      '</select></label><button class="button secondary" id="weather-configure">Cambia località</button>'+
      '<button class="button secondary" id="weather-copy">Aggiungi alle altre slide</button>'+
      '<p class="hint">Dati Open-Meteo, aggiornamento ogni 10 minuti.</p>';
  }
  content += '</div><div class="field-group"><h3>Posizione e dimensione</h3><div class="two-col">'+
    field('x','X (px)',widget.x,'number','min="0"')+field('y','Y (px)',widget.y,'number','min="0"')+
    field('w','Larghezza',widget.w,'number','min="60"')+field('h','Altezza',widget.h,'number','min="40"')+'</div>'+
    '<div class="small-actions"><button class="button secondary" id="layer-up">↑ Avanti</button><button class="button secondary" id="layer-down">↓ Indietro</button></div></div>';
  if (widget.type !== 'image') {
    content += '<div class="field-group"><h3>Tipografia</h3><label>Font<select data-field="font">'+options(fonts,widget.font)+'</select></label><div class="two-col">'+
      field('size','Grandezza (px)',widget.size,'number','min="12" max="300"')+
      '<label>Allineamento<select data-field="align"><option value="left" '+(widget.align==='left'?'selected':'')+'>Sinistra</option><option value="center" '+(widget.align==='center'?'selected':'')+'>Centro</option><option value="right" '+(widget.align==='right'?'selected':'')+'>Destra</option></select></label></div>'+
      '<label class="color-label">Colore testo<input data-field="color" type="color" value="'+esc(widget.color)+'"></label><label class="toggle-row">Grassetto<input data-field="bold" type="checkbox" '+(widget.bold?'checked':'')+'></label></div>';
  }
  content += '<div class="field-group"><h3>Aspetto</h3><label class="color-label">Sfondo riquadro<input data-field="bg" type="color" value="'+esc(widget.bg)+'"></label><div class="two-col">'+
    field('padding','Margine interno',widget.padding,'number','min="0" max="150"')+
    field('radius','Angoli (px)',widget.radius,'number','min="0" max="120"')+'</div></div>'+
    '<button class="danger" id="delete-widget">Elimina riquadro</button>';
  target.innerHTML = content;
  textCount(widget);
  target.querySelectorAll('[data-field]:not(textarea)').forEach(input => {
    input.addEventListener('change',() => {
      const field = input.dataset.field;
      let value = input.type === 'checkbox' ? input.checked : input.value;
      if (input.type === 'number') {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)||value==='') {inspector();return;}
        const min = input.min === '' ? -Infinity : Number(input.min);
        const max = input.max === '' ? Infinity : Number(input.max);
        value = Math.round(clamp(numeric,min,max));
      }
      mutateWidget(field,value);
    });
  });
  const textarea = target.querySelector('textarea[data-field="text"]');
  if (textarea) {
    let editingText = false;
    textarea.addEventListener('input', () => {
      if (widget.text === textarea.value) return;
      if (!editingText) {snapshot(); editingText = true;}
      widget.text = textarea.value;
      updateScene(false);
      textCount(widget);
    });
    textarea.addEventListener('blur', () => {editingText = false;});
  }
  byId('delete-widget').addEventListener('click',()=>{
    snapshot();currentSlide().widgets=currentSlide().widgets.filter(item=>item.id!==activeId);activeId=currentSlide().widgets.at(-1)?.id;updateScene();
  });
  for (const direction of [-1,1]) {
    const button=byId(direction===1?'layer-up':'layer-down');
    const index=currentSlide().widgets.indexOf(widget);
    button.disabled=direction===1 ? index===currentSlide().widgets.length-1 : index===0;
    button.addEventListener('click',()=>{
      snapshot();const [moved]=currentSlide().widgets.splice(index,1);currentSlide().widgets.splice(index+direction,0,moved);updateScene();
    });
  }
  if(byId('weather-configure'))byId('weather-configure').addEventListener('click',()=>{
    screenSettings();
    byId('weather-city').focus();
    byId('weather-city').scrollIntoView({block:'center'});
  });
  if(byId('weather-copy')){
    const others=state.slides.filter(slide=>slide.id!==currentSlide().id&&!slide.widgets.some(item=>item.type==='weather'));
    byId('weather-copy').disabled=!others.length;
    byId('weather-copy').addEventListener('click',()=>{
      snapshot();for(const slide of others){slide.widgets.push({...clone(widget),id:makeId()});}
      updateScene();toast('Meteo aggiunto a '+others.length+' slide.');
    });
  }
  if (byId('widget-ai')) byId('widget-ai').addEventListener('click',()=>openAI(widget.type, widget.id));
  if (byId('widget-upload')) byId('widget-upload').addEventListener('change',async event=>{
    const file=event.target.files[0]; if (!file) return;
    const originSlideId=currentSlide().id;
    try {
      event.target.disabled=true;
      const original=await dataURL(file);
      const optimized=await optimize(original,widget.w,widget.h);
      const result=await api('assets','POST',{data:optimized,original});
      const destination=findSlide(originSlideId)?.widgets.find(item=>item.id===widget.id);
      if (!destination) return;
      snapshot();destination.asset=result.asset;destination.original=result.original;updateScene();toast('Immagine salvata e ottimizzata.');
    } catch (error) {toast(error.message,true);event.target.disabled=false;}
  });
}

let drag;
stage.addEventListener('pointerdown',event=>{
  const node=event.target.closest('.editable-widget');
  if (!node) {select(undefined);return;}
  if (event.button !== 0) return;
  event.preventDefault();
  const resizing=event.target.classList.contains('resize-handle');
  const id=node.dataset.id;
  if (activeId!==id) select(id);
  const widget=active();
  const scale=stage.getBoundingClientRect().width/state.width;
  drag={id,resizing,startX:event.clientX,startY:event.clientY,x:widget.x,y:widget.y,w:widget.w,h:widget.h,scale,started:false};
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if (!drag) return;
  const widget=currentSlide().widgets.find(item=>item.id===drag.id);
  if (!widget) return;
  const dx=(event.clientX-drag.startX)/drag.scale,dy=(event.clientY-drag.startY)/drag.scale;
  if (!drag.started && (Math.abs(dx)<3 && Math.abs(dy)<3)) return;
  if (!drag.started) {snapshot();drag.started=true;}
  if (drag.resizing) {
    widget.w=Math.round(clamp(drag.w+dx,60,state.width-widget.x));
    widget.h=Math.round(clamp(drag.h+dy,40,state.height-widget.y));
  } else {
    widget.x=Math.round(clamp(drag.x+dx,0,state.width-widget.w));
    widget.y=Math.round(clamp(drag.y+dy,0,state.height-widget.h));
  }
  const node=stage.querySelector('.selected');
  Object.assign(node.style,{left:widget.x+'px',top:widget.y+'px',width:widget.w+'px',height:widget.h+'px'});
});
function finishDrag() {if (drag) {drag=null;updateScene();}}
stage.addEventListener('pointerup',finishDrag);
stage.addEventListener('pointercancel',finishDrag);
byId('canvas-area').addEventListener('click',event=>{if(event.target===byId('canvas-area')) select(undefined);});

function dataURL(file) {
  if (file.size>16*1024*1024) return Promise.reject(new Error('File troppo grande (massimo 16 MB).'));
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(new Error('Impossibile leggere la foto.'));
    reader.readAsDataURL(file);
  });
}
function optimize(source,width,height,limit=2160) {
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>{
      const scale=Math.min(1,limit/Math.max(img.width,img.height),Math.max(width/img.width,height/img.height));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      resolve(canvas.toDataURL('image/webp',.83));
    };
    img.onerror=()=>reject(new Error('Immagine non leggibile.'));
    img.src=source;
  });
}

function screenSettings() {
  byId('screen-name').value=state.name;
  byId('screen-duration').value=state.defaultDuration;
  byId('screen-width').value=state.width;byId('screen-height').value=state.height;
  const format=state.width+'x'+state.height;
  byId('screen-preset').value=[...byId('screen-preset').options].some(opt=>opt.value===format)?format:'custom';
  byId('screen-fit').value=state.fit;byId('screen-bg').value=currentSlide().background;
  byId('screen-hdmi').value=state.hdmi;
  byId('weather-city').value=state.weather.city;byId('weather-lat').value=state.weather.latitude;
  byId('weather-lon').value=state.weather.longitude;byId('weather-search-results').hidden=true;
  byId('settings-dialog').showModal();
  refreshAccessSettings();
}
const accessFields=['access-current-pin','access-pin','access-pin-confirm','access-wifi','access-wifi-confirm'];
async function refreshAccessSettings(){
  accessFields.forEach(id=>{byId(id).value='';});
  byId('access-feedback').textContent='';
  byId('access-settings').hidden=true;
  try{
    const access=await api('access');
    byId('access-settings').hidden=!access.enabled;
    byId('access-wifi-fields').hidden=!access.wifiAvailable;
    byId('access-ssid').textContent=access.ssid;
  }catch(_){/* Access settings are available only on the Raspberry. */}
}
async function saveAccess(kind){
  const currentPin=byId('access-current-pin').value;
  const value=byId(kind==='pin'?'access-pin':'access-wifi').value;
  const confirmation=byId(kind==='pin'?'access-pin-confirm':'access-wifi-confirm').value;
  const feedback=byId('access-feedback');
  if(!/^[0-9]{4,8}$/.test(currentPin)){feedback.textContent='Inserisci il PIN attuale.';return;}
  if(kind==='pin'?!/^[0-9]{4,8}$/.test(value):!/^[ -~]{8,63}$/.test(value)){
    feedback.textContent=kind==='pin'?'Inserisci un PIN di 4–8 cifre.':'Inserisci una password di 8–63 caratteri ASCII.';return;
  }
  if(value!==confirmation){feedback.textContent='Le credenziali inserite non coincidono.';return;}
  const buttons=[byId('access-save-pin'),byId('access-save-wifi')];
  buttons.forEach(button=>{button.disabled=true;});
  feedback.textContent='Salvataggio in corso…';
  try{
    await api('access/'+kind,'POST',{currentPin,[kind==='pin'?'pin':'password']:value});
    accessFields.forEach(id=>{byId(id).value='';});
    if(kind==='pin'){
      feedback.textContent='PIN aggiornato. Accedi nuovamente con il nuovo PIN.';
      // Preserve the draft before authentication is renewed.
      persistDraft();
      setTimeout(()=>window.location.reload(),1000);
      return;
    }
    feedback.textContent='Password Wi-Fi aggiornata. Ricollegati a DisplayPi con la nuova password.';
  }catch(error){feedback.textContent=error.message;}
  buttons.forEach(button=>{button.disabled=false;});
}
byId('access-save-pin').addEventListener('click',()=>saveAccess('pin'));
byId('access-save-wifi').addEventListener('click',()=>saveAccess('wifi'));
byId('settings-dialog').addEventListener('close',()=>accessFields.forEach(id=>{byId(id).value='';}));
byId('screen-preset').addEventListener('change',()=>{
  const preset=byId('screen-preset').value;
  if(preset!=='custom'){const [w,h]=preset.split('x');byId('screen-width').value=w;byId('screen-height').value=h;}
});
['screen-width','screen-height'].forEach(id=>byId(id).addEventListener('input',()=>{byId('screen-preset').value='custom';}));
byId('screen-save').addEventListener('click',()=>{
  const width=Number(byId('screen-width').value),height=Number(byId('screen-height').value);
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<320||width>3840||height<240||height>2160){toast('Inserisci dimensioni valide.',true);return;}
  const weatherCity=byId('weather-city').value.trim();
  const latitude=Number(byId('weather-lat').value),longitude=Number(byId('weather-lon').value);
  if(!weatherCity||!byId('weather-lat').value||!byId('weather-lon').value||
    !Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180){
    toast('Inserisci località e coordinate meteo valide.',true);return;
  }
  const defaultDuration=Number(byId('screen-duration').value);
  if(!Number.isInteger(defaultDuration)||defaultDuration<1||defaultDuration>3600){toast('Inserisci una durata tra 1 e 3600 secondi.',true);return;}
  snapshot();
  const scaleX=width/state.width,scaleY=height/state.height,styleScale=Math.min(scaleX,scaleY);
  for(const slide of state.slides)for(const widget of slide.widgets){
    widget.w=clamp(Math.round(widget.w*scaleX),60,width);widget.h=clamp(Math.round(widget.h*scaleY),40,height);
    widget.x=clamp(Math.round(widget.x*scaleX),0,width-widget.w);widget.y=clamp(Math.round(widget.y*scaleY),0,height-widget.h);
    widget.size=clamp(Math.round(widget.size*styleScale),12,300);
    widget.padding=clamp(Math.round(widget.padding*styleScale),0,150);widget.radius=clamp(Math.round(widget.radius*styleScale),0,120);
  }
  state.width=width;state.height=height;state.defaultDuration=defaultDuration;state.name=byId('screen-name').value.trim()||'Schermo';
  state.weather={city:weatherCity,latitude:Math.round(latitude*10000)/10000,longitude:Math.round(longitude*10000)/10000};
  currentSlide().background=byId('screen-bg').value;state.fit=byId('screen-fit').value;state.hdmi=byId('screen-hdmi').value;
  byId('settings-dialog').close();updateScene();toast('Impostazioni applicate alla bozza.');
});
byId('screen-cancel').addEventListener('click',()=>byId('settings-dialog').close());
byId('weather-search').addEventListener('click',async()=>{
  const results=byId('weather-search-results'),button=byId('weather-search');
  const query=byId('weather-city').value.trim();results.replaceChildren();results.hidden=false;button.disabled=true;
  try{
    const cities=await api('weather/search?q='+encodeURIComponent(query));
    if(!cities.length)results.textContent='Nessuna località trovata.';
    for(const city of cities){
      const option=document.createElement('button');option.type='button';
      const name=document.createElement('strong');name.textContent=city.city;
      const description=document.createElement('small');description.textContent=city.description||[city.latitude,city.longitude].join(', ');
      option.append(name,description);
      option.addEventListener('click',()=>{
        byId('weather-city').value=city.city;byId('weather-lat').value=city.latitude;
        byId('weather-lon').value=city.longitude;results.hidden=true;
      });
      results.append(option);
    }
  }catch(error){results.textContent=error.message;}finally{button.disabled=false;}
});

function aiWidget() {
  const selected=findSlide(aiSlideId)?.widgets.find(item=>item.id===aiTargetId);
  const kind=byId('ai-kind').value;
  return selected&&selected.type===kind ? selected : newWidget(kind);
}
function aiPrompt() {
  const widget=aiWidget(),kind=byId('ai-kind').value,idea=byId('ai-request').value.trim();
  let prompt;
  if(kind==='text'){
    const limit=targetLimit(widget);
    byId('ai-target').textContent=limit+' caratteri · '+widget.w+' × '+widget.h+' px';
    const operation=byId('ai-text-operation').value;
    const action=operation==='translate'?'Traduci il testo originale':operation==='rewrite'?'Correggi e migliora il testo originale':'Scrivi un nuovo testo';
    prompt=action+' in '+byId('ai-language').value.toLowerCase()+' per un riquadro digital signage. Massimo '+limit+' caratteri, spazi inclusi. Dimensioni riquadro: '+widget.w+' × '+widget.h+' px. Font '+widget.font+' '+widget.size+' px. Testo leggibile a distanza, conciso, senza Markdown o spiegazioni. Restituisci solo il testo finale.';
    if(operation!=='create'&&widget.text) prompt+='\nTesto originale: '+widget.text;
  }else{
    const operations={create:'Crea una nuova immagine.',retouch:'Ritocca e migliora la fotografia conservandone i soggetti, la composizione e i dettagli principali.',background:'Modifica lo sfondo secondo la richiesta conservando il soggetto.',cartoon:'Trasforma la fotografia di riferimento in un cartone animato, mantenendo riconoscibili soggetti e composizione.',inspire:'Crea una nuova immagine ispirata alle fotografie di riferimento.'};
    byId('ai-target').textContent=widget.w+' × '+widget.h+' px · '+references.length+' foto';
    prompt=operations[byId('ai-operation').value]+' Destinazione: riquadro digital signage di '+widget.w+' × '+widget.h+' pixel, proporzioni '+(widget.w/widget.h).toFixed(2)+':1. Composizione centrata con margini di sicurezza, leggibile a distanza. Restituisci una sola immagine.';
  }
  if(idea) prompt+='\nRichiesta: '+idea;
  else if(kind==='image'||byId('ai-text-operation').value==='create') prompt+='\nRichiesta: [inserisci la tua idea]';
  byId('ai-prompt').textContent=prompt;
  return prompt;
}
function setAIResult(result) {
  aiResult=result;
  const element=byId('ai-result');element.replaceChildren();element.hidden=!result;byId('ai-apply').disabled=!result;
  if (!result) return;
  const title=document.createElement('strong');title.textContent=result.imported?'Anteprima importata':'Anteprima generata';element.append(title,document.createElement('br'));
  if(result.kind==='text'){
    const textarea=document.createElement('textarea');textarea.value=result.text;element.append(textarea);
    const info=document.createElement('p');info.className='hint';element.append(info);
    function validate(){
      aiResult.text=textarea.value;
      const widget=aiWidget(),length=[...textarea.value].length;
      const fits=length<=targetLimit(widget)&&textFits(widget,textarea.value);
      info.textContent=length+' / '+targetLimit(widget)+' caratteri. '+(fits?'Compatibile con il riquadro.':'Riduci o modifica il testo per farlo rientrare.');
      byId('ai-apply').disabled=!fits||!textarea.value.trim();
    }
    textarea.addEventListener('input',validate);validate();
  }else{
    const image=document.createElement('img');image.src=result.data;image.alt='Anteprima immagine generata';element.append(image);
  }
}
function providerFields(force=false) {
  const local=byId('ai-mode').value==='device';
  byId('device-ai').hidden=!local;
  byId('ai-api-provider-field').hidden=local;
  byId('provider-settings').hidden=local;
  byId('device-app-link').hidden=local||!(/Android/i.test(navigator.userAgent)||hasAndroidBridge())||!!DisplayPiLocalAI.android();
  byId('ai-generate').disabled=generating||(local&&!DisplayPiLocalAI.usable(localAvailability.status));
  if(local){
    byId('provider-status').textContent='Il testo viene elaborato sul dispositivo, senza chiave API.';
    byId('device-explanation').textContent=localAvailability.status==='downloadable'?
      'Il modello è compatibile. Premi Genera per scaricarlo sul dispositivo e creare il testo.':
      localAvailability.status==='downloading'?'Il modello locale è in preparazione.':
      localAvailability.status==='checking'?'Controllo del modello locale…':
      'Il testo viene generato da '+localAvailability.label+' direttamente in DisplayPi.';
    return;
  }
  const id=byId('ai-provider').value,provider=providers[id];
  byId('provider-status').textContent=provider?
    (provider.configured?'Chiave configurata. ':'Chiave API da configurare. ')+provider.pricing+'.':
    'Le API generano testi e immagini direttamente in DisplayPi.';
  if(!provider)return;
  if(force||providerFieldId!==id){
    providerFieldId=id;byId('provider-key').value='';
    byId('provider-text-model').value=provider.text_model;byId('provider-image-model').value=provider.image_model;
    byId('provider-settings').open=!provider.configured;
  }
}
function applyLocalAvailability(){
  const option=byId('ai-mode').querySelector('[value="device"]');
  const status=localAvailability.status,available=DisplayPiLocalAI.usable(status);
  option.disabled=!available&&status!=='checking';
  const notice=byId('device-availability');
  notice.className='ai-availability'+(available?' available':status==='checking'?'':' unavailable');
  if(status==='checking')notice.textContent='Verifica compatibilità del dispositivo…';
  else if(byId('ai-kind').value==='image')notice.textContent='Per generare o ritoccare immagini è disponibile la modalità API.';
  else if(available)notice.textContent=status==='available'?'AI locale disponibile · '+localAvailability.label:
    'AI locale compatibile · il modello deve essere preparato.';
  else notice.textContent='AI locale non disponibile per questo dispositivo o lingua. Usa le API.';
  byId('ai-mode').value=preferredMode==='device'&&(available||status==='checking')?'device':'api';
  providerFields();
}
async function refreshLocalAvailability(){
  const check=++localCheck;
  if(byId('ai-kind').value==='image'){
    localAvailability={status:'unavailable',source:'none',label:''};applyLocalAvailability();return;
  }
  localAvailability={status:'checking',source:'none',label:''};applyLocalAvailability();
  const result=await DisplayPiLocalAI.check(byId('ai-language').value);
  if(check!==localCheck||!byId('ai-dialog').open)return;
  localAvailability=result;applyLocalAvailability();
}
async function loadProviders(){
  providers=await api('providers');
  const configured=Object.keys(providers).find(id=>providers[id].configured);
  if(configured&&!providers[byId('ai-provider').value]?.configured)byId('ai-provider').value=configured;
  providerFields(true);
}
function drawReferences() {
  const list=byId('reference-list');list.replaceChildren();
  references.forEach((source,index)=>{
    const item=document.createElement('div');item.className='reference-item';
    const img=document.createElement('img');img.src=source;img.alt='Foto di riferimento '+(index+1);
    const remove=document.createElement('button');remove.textContent='×';remove.title='Rimuovi foto';remove.addEventListener('click',()=>{references.splice(index,1);drawReferences();aiPrompt();updateDeviceFields();});
    item.append(img,remove);list.append(item);
  });
}
async function openAI(kind='text',id=null){
  aiTargetId=id;aiSlideId=currentSlide().id;references=[];preferredMode='device';
  byId('ai-kind').value=kind;byId('ai-operation').value='create';byId('ai-text-operation').value='create';byId('ai-language').value='Italiano';byId('ai-request').value='';
  byId('ai-error').textContent='';byId('ai-image-options').hidden=kind!=='image';byId('ai-text-options').hidden=kind!=='text';
  byId('device-text').value='';byId('device-image').value='';byId('device-feedback').textContent='';byId('device-progress').textContent='';
  byId('manual-import').open=false;
  setAIResult(null);drawReferences();aiPrompt();updateDeviceFields();
  if(!byId('ai-dialog').open) byId('ai-dialog').showModal();
  refreshLocalAvailability();
  try{await loadProviders();
    const widget=findSlide(aiSlideId)?.widgets.find(item=>item.id===id);
    if(widget?.asset&&kind==='image'){
      const response=await fetch('/assets/'+widget.asset);
      const blob=await response.blob();references=[await optimize(await dataURL(blob),1280,1280,1280)];drawReferences();
      byId('ai-operation').value='retouch';aiPrompt();updateDeviceFields();
    }
  }catch(error){byId('ai-error').textContent=error.message;}
}
for(const id of ['ai-kind','ai-operation','ai-text-operation','ai-language','ai-request']){
  byId(id).addEventListener(id==='ai-request'?'input':'change',()=>{
    byId('ai-image-options').hidden=byId('ai-kind').value!=='image';byId('ai-text-options').hidden=byId('ai-kind').value!=='text';
    setAIResult(null);byId('ai-error').textContent='';aiPrompt();updateDeviceFields();
    if(id==='ai-kind'||id==='ai-language')refreshLocalAvailability();
  });
}
byId('ai-mode').addEventListener('change',()=>{
  preferredMode=byId('ai-mode').value;providerFields();setAIResult(null);byId('ai-error').textContent='';
});
byId('ai-provider').addEventListener('change',()=>{providerFields(true);setAIResult(null);});
byId('ai-reference').addEventListener('change',async event=>{
  try{
    for(const file of [...event.target.files].slice(0,3-references.length)) references.push(await optimize(await dataURL(file),1280,1280,1280));
    drawReferences();aiPrompt();setAIResult(null);updateDeviceFields();
  }catch(error){byId('ai-error').textContent=error.message;}
  event.target.value='';
});
async function saveProvider(clear=false) {
  try {
    providers=await api('providers','POST',{provider:byId('ai-provider').value,key:clear?'':byId('provider-key').value,clear,
      text_model:byId('provider-text-model').value,image_model:byId('provider-image-model').value});
    providerFields(true);toast(clear?'Chiave salvata rimossa.':'Impostazioni AI salvate.');
  }catch(error){byId('ai-error').textContent=error.message;}
}
byId('provider-save').addEventListener('click',()=>saveProvider());
byId('provider-clear').addEventListener('click',()=>saveProvider(true));
byId('ai-copy').addEventListener('click',async()=>{
  rememberDeviceSession();
  if(await copyPrompt(aiPrompt())) toast('Prompt copiato.');
  else toast('Seleziona e copia il prompt.',true);
});
// The previous Android share target remains usable to import content explicitly shared by the user.
function hasAndroidBridge(){
  return typeof window.DisplayPiAndroid?.sharePrompt==='function';
}
function updateDeviceFields(){
  const image=byId('ai-kind').value==='image';
  byId('device-text-field').hidden=image;
  byId('device-image-field').hidden=!image;
}
function rememberDeviceSession(){
  const info={id:aiTargetId,slideId:aiSlideId,kind:byId('ai-kind').value,
    operation:byId('ai-operation').value,textOperation:byId('ai-text-operation').value,
    language:byId('ai-language').value,idea:byId('ai-request').value,createdAt:Date.now()};
  try{localStorage.setItem('displaypi-device-session',JSON.stringify(info));}catch(_){}
}
function clearDeviceSession(){
  try{localStorage.removeItem('displaypi-device-session');}catch(_){}
}
function pendingDeviceSession(){
  try{
    const info=JSON.parse(localStorage.getItem('displaypi-device-session'));
    return info&&Date.now()-info.createdAt<24*60*60*1000?info:null;
  }catch(_){return null;}
}
function legacyCopy(text){
  const field=document.createElement('textarea');
  field.value=text;field.setAttribute('readonly','');
  field.style.cssText='position:fixed;left:0;top:0;opacity:0;width:1px;height:1px';
  const parent=byId('ai-dialog').open?byId('ai-dialog'):document.body;
  parent.append(field);field.focus();field.select();
  let copied=false;
  try{copied=document.execCommand('copy');}catch(_){}
  field.remove();return copied;
}
async function copyPrompt(text){
  if(hasAndroidBridge()){
    try{window.DisplayPiAndroid.copyPrompt(text);return true;}catch(_){}
  }
  if(legacyCopy(text))return true;
  try{await navigator.clipboard.writeText(text);return true;}catch(_){return false;}
}
function validDeviceRequest(){
  const kind=byId('ai-kind').value;
  byId('ai-error').textContent='';
  if(!byId('ai-request').value.trim()&&(kind==='image'||byId('ai-text-operation').value==='create')){
    byId('ai-error').textContent='Descrivi prima cosa desideri.';return false;
  }
  if(kind==='image'&&byId('ai-operation').value!=='create'&&!references.length){
    byId('ai-error').textContent='Carica almeno una fotografia per questa operazione.';return false;
  }
  return true;
}
byId('device-text').addEventListener('input',()=>{
  const text=byId('device-text').value.trim();
  setAIResult(text?{kind:'text',text,imported:true}:null);
});
byId('device-image').addEventListener('change',async event=>{
  const file=event.target.files?.[0];
  if(!file)return;
  try{
    const data=await dataURL(file);
    await optimize(data,1920,1080);
    setAIResult({kind:'image',data,imported:true});
    byId('device-feedback').textContent='Immagine importata. Controlla l’anteprima.';
  }catch(error){byId('ai-error').textContent=error.message;}
});
async function receiveDeviceResult(result){
  if(!state||!result||!['text','image'].includes(result.kind))return;
  const pending=pendingDeviceSession();
  const target=pending&&pending.kind===result.kind?pending.id:null;
  if(pending&&findSlide(pending.slideId)&&pending.slideId!==currentSlide().id)selectSlide(pending.slideId);
  if(!byId('ai-dialog').open||byId('ai-kind').value!==result.kind){
    await openAI(result.kind,target);
  }
  if(pending&&pending.kind===result.kind){
    aiTargetId=target;aiSlideId=currentSlide().id;byId('ai-request').value=pending.idea||'';
    byId('ai-operation').value=pending.operation||'create';
    byId('ai-text-operation').value=pending.textOperation||'create';
    byId('ai-language').value=pending.language||'Italiano';
    aiPrompt();
  }
  byId('manual-import').open=true;providerFields();
  if(result.kind==='text'){
    if(typeof result.text!=='string')return;
    if(/^https?:\/\/[^\s]+$/i.test(result.text.trim())){
      byId('device-feedback').textContent='Hai condiviso un link. Copia il testo dell’AI oppure scarica e importa l’immagine.';
      return;
    }
    byId('device-text').value=result.text.slice(0,5000);
    setAIResult({kind:'text',text:byId('device-text').value,imported:true});
  }else{
    let data=result.data;
    try{
      if(hasAndroidBridge()&&typeof result.url==='string'&&/^\/__displaypi_android_image\/[a-f0-9-]+$/.test(result.url)){
        const response=await fetch(result.url);
        if(!response.ok)throw new Error('Immagine condivisa non disponibile.');
        data=await dataURL(await response.blob());
      }
      if(typeof data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(data))throw new Error('Formato immagine non supportato.');
      await optimize(data,1920,1080);
    }catch(error){byId('ai-error').textContent=error.message;return;}
    setAIResult({kind:'image',data,imported:true});
  }
  byId('device-feedback').textContent='Risultato ricevuto dall’app Android. Verifica e usa il contenuto.';
}
window.DisplayPiDevice={receive:receiveDeviceResult};
function setGenerationBusy(value) {
  generating=value;
  ['ai-kind','ai-mode','ai-provider','ai-operation','ai-text-operation','ai-language','ai-request','ai-reference',
    'device-text','device-image','provider-save','provider-clear'].forEach(id=>{byId(id).disabled=value;});
  byId('ai-generate').textContent=value?'Generazione in corso…':'✳ Genera anteprima';
  providerFields();
}
byId('ai-dialog').addEventListener('close',()=>{
  localCheck++;generationRun++;
  generationController?.abort();generationController=null;
  if(generating)setGenerationBusy(false);
});
byId('ai-generate').addEventListener('click',async()=>{
  if(generating||!validDeviceRequest())return;
  const mode=byId('ai-mode').value,provider=byId('ai-provider').value,kind=byId('ai-kind').value,widget=aiWidget();
  if(mode==='api'&&!providers[provider]?.configured){
    byId('provider-settings').open=true;
    byId('ai-error').textContent='Configura la chiave API del fornitore scelto.';return;
  }
  if(mode==='device'&&(!DisplayPiLocalAI.usable(localAvailability.status)||kind!=='text')){
    byId('ai-error').textContent='AI locale non disponibile. Seleziona le API.';return;
  }
  const run=++generationRun,prompt=aiPrompt();
  const controller=new AbortController();generationController=controller;
  setAIResult(null);byId('device-progress').textContent='';setGenerationBusy(true);
  try{
    let result;
    if(mode==='device'){
      const text=await DisplayPiLocalAI.generate(localAvailability.source,prompt,byId('ai-language').value,targetLimit(widget),
        message=>{if(run===generationRun)byId('device-progress').textContent=message;},controller.signal);
      result={kind:'text',text};
    }else{
      result=await api('generate','POST',{provider,kind,prompt,width:widget.w,height:widget.h,maxChars:targetLimit(widget),
        operation:byId('ai-operation').value,references:kind==='image'?references:[]});
    }
    if(run===generationRun&&byId('ai-dialog').open)setAIResult(result);
  }catch(error){
    if(run===generationRun&&error.name!=='AbortError')byId('ai-error').textContent=error.message;
  }finally{
    if(run===generationRun){
      generationController=null;byId('device-progress').textContent='';setGenerationBusy(false);
      if(mode==='device'&&localAvailability.status!=='available')refreshLocalAvailability();
    }
  }
});
byId('ai-apply').addEventListener('click',async()=>{
  if(!aiResult)return;
  if(findSlide(aiSlideId)&&aiSlideId!==currentSlide().id)selectSlide(aiSlideId);
  let widget=currentSlide().widgets.find(item=>item.id===aiTargetId&&item.type===aiResult.kind);
  try{
    if(aiResult.kind==='text'){
      if(!widget)widget=add('text');else snapshot();
      widget.text=aiResult.text;
    }else{
      const target=widget||newWidget('image');
      const optimized=await optimize(aiResult.data,target.w,target.h);
      const upload=await api('assets','POST',{data:optimized,original:aiResult.data});
      if(!widget)widget=add('image');else snapshot();
      widget.asset=upload.asset;widget.original=widget.original||upload.original;
    }
    activeId=widget.id;clearDeviceSession();byId('ai-dialog').close();updateScene();toast('Contenuto inserito nella bozza.');
  }catch(error){byId('ai-error').textContent=error.message;}
});
async function playerStatus(){
  try{
    const player=await api('player');
    const online=player.updated&&Date.now()/1000-player.updated<25;
    byId('player-state').textContent=online?'Vista TV attiva · '+(player.slideName?player.slideName+' · ':'')+player.width+' × '+player.height+' px':'La pagina TV si adatta alla risoluzione disponibile.';
  }catch(_){}
}

function saveRecovery(){
  try{
    if(recoveryDraft)localStorage.setItem('displaypi-recovery',JSON.stringify(recoveryDraft));
    else localStorage.removeItem('displaypi-recovery');
  }catch(_){}
}
byId('restore-draft').addEventListener('click',()=>{
  if(!recoveryDraft)return;
  snapshot();
  const entry=recoveryDraft;
  recoveryDraft=null;saveRecovery();restoreHistory(entry);toast('Bozza recuperata. Controllala prima di pubblicare.');
});
byId('discard-draft').addEventListener('click',()=>{recoveryDraft=null;saveRecovery();playlist();});
byId('slide-add').addEventListener('click',()=>{
  snapshot();
  const slide={id:makeId(),name:'Slide '+(state.slides.length+1),background:currentSlide().background,
    enabled:true,duration:null,widgets:[]};
  const index=state.slides.indexOf(currentSlide());
  state.slides.splice(index+1,0,slide);selectSlide(slide.id);
});
byId('slide-name').addEventListener('change',()=>{
  const slide=currentSlide(),name=byId('slide-name').value.trim()||'Slide';
  if(name!==slide.name){snapshot();slide.name=name;updateScene();}
});
byId('slide-duration').addEventListener('change',()=>{
  const slide=currentSlide(),raw=byId('slide-duration').value.trim();
  const duration=raw===''?null:Number(raw);
  if(duration!==null&&(!Number.isInteger(duration)||duration<1||duration>3600)){
    toast('La durata deve essere tra 1 e 3600 secondi.',true);playlist();return;
  }
  if(duration!==slide.duration){snapshot();slide.duration=duration;updateScene();}
});
byId('slide-enabled').addEventListener('change',()=>{
  snapshot();currentSlide().enabled=byId('slide-enabled').checked;updateScene();
});
for(const direction of [-1,1]){
  byId(direction===1?'slide-next-order':'slide-prev-order').addEventListener('click',()=>{
    const index=state.slides.indexOf(currentSlide()),destination=index+direction;
    if(destination<0||destination>=state.slides.length)return;
    snapshot();const [slide]=state.slides.splice(index,1);state.slides.splice(destination,0,slide);updateScene();
  });
}
byId('slide-duplicate').addEventListener('click',()=>{
  const original=currentSlide(),duplicate=clone(original);
  snapshot();duplicate.id=makeId();duplicate.name=(original.name+' (copia)').slice(0,100);
  duplicate.widgets.forEach(widget=>{widget.id=makeId();});
  state.slides.splice(state.slides.indexOf(original)+1,0,duplicate);selectSlide(duplicate.id);
});
byId('slide-delete').addEventListener('click',()=>{
  if(state.slides.length<=1)return;
  const index=state.slides.indexOf(currentSlide());
  snapshot();state.slides.splice(index,1);
  selectSlide(state.slides[Math.min(index,state.slides.length-1)].id);toast('Slide eliminata dalla bozza. Puoi annullare.');
});
const previewDialog=byId('playlist-preview-dialog'), previewStage=byId('preview-stage'),previewShell=byId('preview-shell');
const previewPlayer=Playlist.createPlayback((project,slide)=>{
  DisplayRenderer.render(previewStage,previewShell,Playlist.scene(project,slide));
  previewStatus();
});
function previewStatus(){
  if(!previewDialog.open)return;
  const status=previewPlayer.status();
  byId('preview-status').textContent=status.slide?
    (status.position+1)+' / '+status.count+' · '+status.slide.name+' · '+Math.max(0,Math.ceil(status.seconds-status.elapsed))+' s':
    'Nessuna slide attiva';
  byId('preview-toggle').textContent=status.paused?'Riprendi':'Pausa';
}
byId('sequence-preview').addEventListener('click',()=>{
  previewDialog.showModal();previewShell.style.aspectRatio=state.width+'/'+state.height;previewPlayer.set(clone(state),true);
});
byId('preview-prev').addEventListener('click',()=>previewPlayer.move(-1));
byId('preview-next').addEventListener('click',()=>previewPlayer.move(1));
byId('preview-toggle').addEventListener('click',()=>{previewPlayer.toggle();previewStatus();});
previewDialog.addEventListener('close',()=>previewPlayer.stop());
new ResizeObserver(()=>{
  if(previewDialog.open&&state)DisplayRenderer.fit(previewStage,previewShell,Playlist.scene(state,previewPlayer.status().slide),state.fit);
}).observe(previewShell);
setInterval(()=>{if(previewDialog.open){previewStatus();DisplayRenderer.updateClocks(previewStage);}},250);
byId('settings-open').addEventListener('click',screenSettings);
byId('screen-settings').addEventListener('click',screenSettings);
byId('left-ai').addEventListener('click',()=>openAI(active()?.type==='image'?'image':'text',activeId));
document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>add(button.dataset.add)));
byId('view-grid').addEventListener('click',()=>{grid=!grid;byId('view-grid').classList.toggle('active',grid);stage.classList.toggle('grid',grid);});
byId('view-auto').addEventListener('click',()=>updateScene(false));
byId('undo').addEventListener('click',()=>{if(history.length){future.push(historyEntry());restoreHistory(history.pop());}});
byId('redo').addEventListener('click',()=>{if(future.length){history.push(historyEntry());restoreHistory(future.pop());}});
byId('publish').addEventListener('click',async()=>{
  byId('publish').disabled=true;
  try {state=Playlist.normalize(await api('state','PUT',state));published=clone(state);updateScene();toast('Sequenza pubblicata.');}
  catch(error){
    if(error.status===409){
      recoveryDraft=historyEntry();saveRecovery();
      try{
        published=Playlist.normalize(await api('state'));state=clone(published);
        selectedSlideId=state.slides[0].id;activeId=currentSlide().widgets[0]?.id;
        history=[];future=[];updateScene();
      }catch(_){}
    }
    toast(error.message,true);
  }
  finally{byId('publish').disabled=false;}
});
new ResizeObserver(()=>{if(state){const zoom=DisplayRenderer.fit(stage,shell,Playlist.scene(state,currentSlide()),'contain');byId('zoom-label').textContent=Math.round(zoom*100)+'%';}}).observe(shell);
setInterval(()=>DisplayRenderer.updateClocks(stage),1000);
setInterval(()=>{WeatherView.refresh(stage);if(previewDialog.open)WeatherView.refresh(previewStage);},30000);
setInterval(playerStatus,10000);
(async()=>{
  try{
    published=Playlist.normalize(await api('state'));state=clone(published);
    try{
      const draft=JSON.parse(localStorage.getItem('displaypi-draft'));
      recoveryDraft=JSON.parse(localStorage.getItem('displaypi-recovery'));
      if(draft?.state&&draft?.base){
        const previous=Playlist.normalize(draft.base),local=Playlist.normalize(draft.state);
        if(equal(previous,published)){
          state=local;selectedSlideId=draft.selectedSlideId;activeId=draft.activeId;
        }else if(!equal(previous,local)){
          recoveryDraft={state:local,selectedSlideId:draft.selectedSlideId,activeId:draft.activeId};saveRecovery();
        }
      }
    }catch(_){}
    if(!findSlide(selectedSlideId))selectedSlideId=state.slides[0].id;
    if(!active())activeId=currentSlide().widgets[0]?.id;
    updateScene();playerStatus();
    if(hasAndroidBridge())window.DisplayPiAndroid.ready();
  }catch(error){toast(error.message,true);}
})();
