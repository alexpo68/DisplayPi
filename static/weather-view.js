'use strict';
const WeatherView = (() => {
  const cache = new Map(), pending = new Map();
  const fallback = {city:'Roma',latitude:41.9028,longitude:12.4964};
  function conditions(code) {
    if(!Number.isFinite(code))return ['🌡️','Non disponibile'];
    if(code===0)return ['☀️','Sereno'];
    if([1,2].includes(code))return ['🌤️','Poco nuvoloso'];
    if(code===3)return ['☁️','Nuvoloso'];
    if([45,48].includes(code))return ['🌫️','Nebbia'];
    if([51,53,55,56,57].includes(code))return ['🌦️','Pioviggine'];
    if([61,63,65,66,67,80,81,82].includes(code))return ['🌧️','Pioggia'];
    if([71,73,75,77,85,86].includes(code))return ['🌨️','Neve'];
    if([95,96,99].includes(code))return ['⛈️','Temporali'];
    return ['🌡️','Variabile'];
  }
  function text(tag,cls,value) {
    const node=document.createElement(tag);node.className=cls;node.textContent=value;return node;
  }
  function number(value,suffix='°') {return Number.isFinite(value)?Math.round(value)+suffix:'—';}
  function dateLabel(date) {
    const parts=String(date||'').split('-');
    return parts.length===3?parts[2]+'/'+parts[1]:'';
  }
  function card(label,headline,description){
    const node=document.createElement('section');node.className='weather-card';
    node.append(text('span','weather-label',label),text('strong','weather-headline',headline),
      text('span','weather-detail',description));
    return node;
  }
  function element(widget,config) {
    const location=config||fallback;
    const node=document.createElement('div');
    node.className='weather-view';
    node.dataset.weatherKey=location.latitude+','+location.longitude;
    node.dataset.city=location.city;
    node.dataset.latitude=location.latitude;
    node.dataset.longitude=location.longitude;
    node.dataset.mode=widget.weatherMode||'both';
    node.dataset.stacked=widget.w/widget.h<1.6?'yes':'no';
    node.dataset.align=widget.align;
    return node;
  }
  function paint(node,data,stamp) {
    if(node.dataset.stamp===String(stamp))return;
    node.dataset.stamp=String(stamp);
    node.replaceChildren();
    const mode=node.dataset.mode,city=node.dataset.city;
    if(data?.available){
      const current=data.current,tomorrow=data.tomorrow;
      const [nowIcon,nowLabel]=conditions(current.code),[nextIcon,nextLabel]=conditions(tomorrow.code);
      const cards=document.createElement('div');cards.className='weather-cards';
      if(mode!=='tomorrow')cards.append(card(city,nowIcon+' '+number(current.temperature),
        nowLabel+' · Umidità '+number(current.humidity,'%')));
      if(mode!=='now'){
        const date=data.stale?dateLabel(tomorrow.date):'';
        cards.append(card(date?'Previsioni '+date:'Domani',nextIcon+' '+nextLabel,
          number(tomorrow.temperatureMin)+' / '+number(tomorrow.temperatureMax)+' · Pioggia '+number(tomorrow.rain,'%')));
      }
      node.append(cards);
    }else{
      const status=data?'Meteo temporaneamente non disponibile':'Aggiornamento meteo…';
      node.append(card(city,'🌡️',status));
    }
    const updated=data?.stale&&data.updatedAt?new Date(data.updatedAt*1000).toLocaleString('it-IT',{
      day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
    node.append(text('small','weather-credit','Dati: Open-Meteo.com'+(updated?' · Ultimo aggiornamento '+updated:'')));
  }
  function load(node){
    const key=node.dataset.weatherKey;
    if(pending.has(key))return pending.get(key);
    const query=new URLSearchParams({latitude:node.dataset.latitude,longitude:node.dataset.longitude});
    const request=fetch('/api/weather?'+query,{cache:'no-store'}).then(response=>response.json()).then(data=>{
      if(!data.available&&cache.get(key)?.data?.available)data={...cache.get(key).data,stale:true};
      const entry={data,checked:Date.now()};
      cache.set(key,entry);return entry;
    }).catch(()=>{
      const previous=cache.get(key)?.data;
      const entry={data:previous?.available?{...previous,stale:true}:{available:false},checked:Date.now()};
      cache.set(key,entry);return entry;
    }).finally(()=>pending.delete(key));
    pending.set(key,request);return request;
  }
  function refresh(root) {
    const groups=new Map();
    for(const node of root.querySelectorAll('[data-weather-key]')){
      const key=node.dataset.weatherKey;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(node);
    }
    for(const [key,nodes] of groups){
      const entry=cache.get(key),age=Date.now()-(entry?.checked||0);
      nodes.forEach(node=>paint(node,entry?.data,entry?.checked||0));
      const ttl=entry?.data?.available&&!entry.data.stale?600000:60000;
      if(age>=ttl){
        load(nodes[0]).then(result=>{
          root.querySelectorAll('[data-weather-key]').forEach(node=>{
            if(node.dataset.weatherKey===key)paint(node,result.data,result.checked);
          });
        });
      }
    }
  }
  return {element,refresh,fallback};
})();
