/* Shared Games startup overlay. It consumes the same session welcome gate as the shell. */
(()=>{
 const html=document.documentElement,app=html.dataset.silkoApp||'games';
 const overlay=document.getElementById('appStartup');if(!overlay)return;
 const word=overlay.querySelector('[data-startup-word]');
 const validEffects=new Set(['type','fade','glow','glitch','ember','orbital']);
 let hideTimer=null,finishTimer=null;
 function getPrefs(){let p={};try{p=JSON.parse(localStorage.getItem('silko_prefs')||'{}')||{}}catch{}
  const global=p.startup||{},apps=p.apps||p.appStartup||{},appPrefs=apps[app]||{};
  const enabled=global.enabled!==false&&appPrefs.enabled!==false;
  const effect=[...validEffects][Math.floor(Math.random()*validEffects.size)];
  const duration=2600;
  return{enabled,effect:validEffects.has(effect)?effect:'type',duration:Math.max(700,Math.min(5000,duration))};
 }
 function hide(){clearTimeout(hideTimer);clearTimeout(finishTimer);overlay.hidden=true;overlay.classList.remove('hidden');overlay.setAttribute('aria-hidden','true')}
 function run(){
  const firstTab=window.__silkoFirstTab===true||new URLSearchParams(location.search).get('firstTab')==='1';
  const p=getPrefs();
  if(!firstTab||!p.enabled){hide();return}
  try{if(sessionStorage.getItem('silko_welcome_seen')==='1'){hide();return}sessionStorage.setItem('silko_welcome_seen','1')}catch{}
  clearTimeout(hideTimer);clearTimeout(finishTimer);
  overlay.setAttribute('aria-hidden','false');
  word.replaceChildren(...[...(html.dataset.silko==='zylux'?'zylux':'silko')].map((c)=>{const span=document.createElement('span');span.textContent=c;if(p.effect!=='type')span.style.opacity='1';return span}));
  overlay.hidden=false;overlay.classList.remove('hidden','fx-type','fx-fade','fx-glow','fx-glitch','fx-ember','fx-orbital');
  void overlay.offsetWidth;overlay.classList.add('fx-'+p.effect);
  const duration=Math.max(p.duration,p.effect==='type'?1150:700);
  hideTimer=setTimeout(()=>{overlay.classList.add('hidden');finishTimer=setTimeout(()=>{overlay.hidden=true;overlay.setAttribute('aria-hidden','true')},360)},duration);
 }
 run();
})();
