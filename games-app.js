   (()=>{
 if(window.Swiper)return;
 window.Swiper=class SilkoSlider{
  constructor(selector,options={}){
   this.root=document.querySelector(selector);this.options=options;this.wrapper=this.root?.querySelector('.swiper-wrapper');
   this.slides=[...(this.wrapper?.children||[])].filter(x=>x.classList.contains('swiper-slide'));this.index=0;this.timer=0;
   this.pagination=this.root?.querySelector(options.pagination?.el||'.swiper-pagination');
   this.next=this.root?.querySelector(options.navigation?.nextEl||'.swiper-button-next');this.prev=this.root?.querySelector(options.navigation?.prevEl||'.swiper-button-prev');
   this.onNext=()=>this.slideTo(this.index+1);this.onPrev=()=>this.slideTo(this.index-1);
   this.next?.addEventListener('click',this.onNext);this.prev?.addEventListener('click',this.onPrev);this.render();
   const delay=Number(options.autoplay?.delay)||0;if(delay&&this.slides.length>1)this.timer=setInterval(()=>this.slideTo(this.index+1),delay);
  }
  slideTo(n){if(!this.slides.length)return;this.index=(n+this.slides.length)%this.slides.length;this.render()}
  render(){
   this.slides.forEach((slide,i)=>{const active=i===this.index;slide.classList.toggle('swiper-slide-active',active);slide.setAttribute('aria-hidden',String(!active));slide.style.opacity=active?'1':'0';slide.style.pointerEvents=active?'auto':'none';slide.style.zIndex=active?'2':'1'});
   if(this.pagination){this.pagination.replaceChildren(...this.slides.map((_,i)=>{const dot=document.createElement('button');dot.type='button';dot.className='silko-slide-dot'+(i===this.index?' active':'');dot.setAttribute('aria-label',`Show featured game ${i+1}`);dot.setAttribute('aria-current',String(i===this.index));dot.onclick=()=>this.slideTo(i);return dot}))}
  }
  destroy(){clearInterval(this.timer);this.next?.removeEventListener('click',this.onNext);this.prev?.removeEventListener('click',this.onPrev)}
 };
})();
  
;
   (()=>{
 const urlCache=new Map(),objectUrls=new Set(),IMAGE_ACCEPT='image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8';
 const MIME={apng:'image/apng',avif:'image/avif',bmp:'image/bmp',dib:'image/bmp',gif:'image/gif',heic:'image/heic',heif:'image/heif',ico:'image/x-icon',jfif:'image/jpeg',jpe:'image/jpeg',jpeg:'image/jpeg',jpg:'image/jpeg',jxl:'image/jxl',png:'image/png',svg:'image/svg+xml',tif:'image/tiff',tiff:'image/tiff',webp:'image/webp'};
 const extension=url=>{try{return new URL(url,location.href).pathname.split('.').pop().toLowerCase()}catch{return''}};
 function guessImageMime(url,response){const header=(response?.headers?.get('content-type')||'').split(';')[0].trim().toLowerCase();return (!header||header==='application/octet-stream'||header==='binary/octet-stream'||header==='text/plain')?(MIME[extension(url)]||header||'application/octet-stream'):header}
 async function proxied(url){
  const u=new URL(url,location.href);if(!/^https?:$/.test(u.protocol))throw Error('Unsupported media URL');
  if(u.origin===location.origin)return u.href;
  if(urlCache.has(u.href))return urlCache.get(u.href);
  const task=(async()=>{if(!parent||typeof parent.silkoProxyURL!=='function')throw Error('Silko proxy URL bridge unavailable');return parent.silkoProxyURL(u.href)})();
  urlCache.set(u.href,task);try{return await task}catch(error){urlCache.delete(u.href);throw error}
 }
 async function setImage(img,url){
  if(img.dataset.silkoProxyStarted)return;img.dataset.silkoProxyStarted='1';delete img.dataset.silkoSrc;img.removeAttribute('data-silko-src');img.removeAttribute('onerror');img.decoding='async';img.referrerPolicy='no-referrer';
  let directTried=false;
  const direct=()=>{if(directTried){img.classList.add('proxy-image-failed');img.removeAttribute('src');return}directTried=true;img.src=url};
  img.addEventListener('error',()=>direct(),{once:false});
  try{img.src=await proxied(url)}catch{direct()}
 }
 async function setMediaSource(node,url){
  if(node.dataset.silkoProxyStarted)return;node.dataset.silkoProxyStarted='1';delete node.dataset.silkoSrc;node.removeAttribute('data-silko-src');
  const media=node.matches('video,audio')?node:node.closest('video,audio');let directTried=false;
  const direct=()=>{if(directTried){node.classList.add('proxy-media-failed');return}directTried=true;node.src=url;if(media)media.load()};
  node.addEventListener('error',direct);
  try{node.src=await proxied(url);if(media)media.load()}catch{direct()}
 }
 async function setBackground(node,url){
  if(node.dataset.silkoProxyStarted)return;node.dataset.silkoProxyStarted='1';delete node.dataset.silkoBg;node.removeAttribute('data-silko-bg');
  const apply=src=>{node.style.backgroundImage=`url("${src.replace(/["\\]/g,'\\$&')}")`};
  try{const src=await proxied(url);const probe=new Image();probe.onload=()=>apply(src);probe.onerror=()=>apply(url);probe.src=src}catch{apply(url);node.classList.add('proxy-image-failed')}
 }
 function processSrcset(node){
  if(node.dataset.silkoSrcsetStarted)return;node.dataset.silkoSrcsetStarted='1';const raw=node.dataset.silkoSrcset;delete node.dataset.silkoSrcset;node.removeAttribute('data-silko-srcset');
  const parts=raw.split(/,(?![^()]*\))/).map(x=>x.trim()).filter(Boolean);
  let directTried=false;node.addEventListener('error',()=>{if(!directTried){directTried=true;node.srcset=raw}else node.classList.add('proxy-image-failed')});Promise.all(parts.map(async entry=>{const match=entry.match(/^(\S+)(\s+.+)?$/);if(!match)return'';return (await proxied(match[1]))+(match[2]||'')})).then(urls=>{node.srcset=urls.filter(Boolean).join(', ')}).catch(()=>{node.srcset=raw;node.classList.add('proxy-image-failed')});
 }
 function process(root=document){
  if(!root||root.nodeType!==1&&root.nodeType!==9)return;
  const collect=(selector)=>[...(root.matches?.(selector)?[root]:[]),...(root.querySelectorAll?.(selector)||[])];
  for(const node of collect('[data-silko-srcset]'))processSrcset(node);
  for(const img of collect('img[data-silko-src]'))setImage(img,img.dataset.silkoSrc);
  for(const node of collect('[data-silko-bg]'))setBackground(node,node.dataset.silkoBg);
  for(const node of collect('video[data-silko-src],audio[data-silko-src],source[data-silko-src],track[data-silko-src]'))setMediaSource(node,node.dataset.silkoSrc);
  for(const node of collect('video[data-silko-poster]')){const poster=node.dataset.silkoPoster;delete node.dataset.silkoPoster;let direct=false;node.addEventListener('error',()=>{if(!direct){direct=true;node.poster=poster}},{once:false});proxied(poster).then(url=>{node.poster=url}).catch(()=>{direct=true;node.poster=poster});}
 }
 const observer=new MutationObserver(records=>{
  for(const record of records){if(record.type==='attributes'){process(record.target);continue;}for(const node of record.addedNodes)if(node.nodeType===1)process(node)}
 });
 const start=()=>{process(document);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-silko-src','data-silko-bg','data-silko-srcset','data-silko-poster']})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 addEventListener('pagehide',()=>{observer.disconnect();for(const url of objectUrls)URL.revokeObjectURL(url);objectUrls.clear();urlCache.clear()},{once:true});
})();
  
;
   /* Keep unrelated site preferences; Silko owns only its namespaced settings. */const schoolList=["deledao","goguardian","lightspeed","linewize","securly",".edu/"];function isBlockedDomain(e){try{const t=new URL(e,location.origin).hostname+"/";return schoolList.some(e=>t.includes(e))}catch(e){return!1}}const originalFetch=window.fetch.bind(window);
window.fetch=async function(input,init={}){
 const request=input instanceof Request?input:null;
 const raw=request?request.url:String(input);
 let url;try{url=new URL(raw,location.href)}catch{return originalFetch(input,init)};
 if(isBlockedDomain(url.href))return Promise.reject(new Error('Blocked'));
 if(!/^https?:$/.test(url.protocol)||url.origin===location.origin)return originalFetch(input,init);
 const method=String(init.method||(request&&request.method)||'GET').toUpperCase();
 const headers=new Headers(init.headers||(request&&request.headers)||{});
 let body=init.body??null;
 if(body===null&&request&&!['GET','HEAD'].includes(method))body=await request.clone().arrayBuffer();
 const signal=init.signal||(request&&request.signal);
 if(signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
 const options={method,headers:Object.fromEntries(headers.entries()),body,credentials:'omit',signal,cache:init.cache||(request&&request.cache)||'default',mode:init.mode||(request&&request.mode)||'cors',redirect:init.redirect||(request&&request.redirect)||'follow'};
 const direct=()=>originalFetch(input,init);
 if(!parent||typeof parent.silkoFetch!=='function')return direct();
 try{
  const proxied=await parent.silkoFetch(url.href,options);
  if(proxied&&proxied.ok)return proxied;
  if(signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
  try{const local=await direct();if(local.ok)return local}catch(localError){if(!proxied)throw localError}
  return proxied;
 }catch(proxyError){
  if(signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
  try{return await direct()}catch(localError){localError.proxyError=proxyError;throw localError}
 }
};const CONFIG={zones:"https://cdn.jsdelivr.net/gh/freebuisness/assets@latest/zones.json",tagsZones:"https://cdn.jsdelivr.net/gh/sealiee11/gnmathstuff@main/zones.json",covers:"https://cdn.jsdelivr.net/gh/freebuisness/covers@main",html:"https://cdn.jsdelivr.net/gh/freebuisness/html@main"};let state={games:[],categories:[],tagGames:[]};const BLOCKLIST=["retro space","epstein","sex","porn","nsfw","boob","fuck","shit","bitch","dick","cock","pussy","hentai","stripper","naked","efn","nigga","nigger"];
function normalizeGameList(payload,brokenIds=[]){
 if(!Array.isArray(payload))throw Error('Game catalogue did not return a list.');
 const blocked=new Set((Array.isArray(brokenIds)?brokenIds:[]).map(String));
 return payload.filter(game=>{
  if(!game||!['string','number'].includes(typeof game.id))return false;
  const id=String(game.id).trim(),name=typeof game.name==='string'?game.name.trim():'';
  if(!isSafeGameId(id)||!name||!game.url)return false;
  if(typeof game.id==='number'&&!Number.isSafeInteger(game.id))return false;
  if(blocked.has(id)||BLOCKLIST.some(term=>name.toLowerCase().includes(term)))return false;
  let target;try{target=new URL(resolveUrl(String(game.url).trim()),location.href)}catch{return false}
  return target.protocol==='https:'||target.protocol==='http:';
 }).map(game=>({...game,
  name:String(game.name).trim().slice(0,120),
  url:resolveUrl(String(game.url).trim()),
  cover:resolveUrl(String(game.cover||'').trim()),
  special:Array.isArray(game.special)?game.special.filter(x=>typeof x==='string').map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,16):[]
 }));
}
const SILKO_CATALOGUE_CACHE='silko-game-catalogues-v3';
async function fetchGameCatalogue(url){
 const cacheKey=new URL(url,location.href);cacheKey.search='';cacheKey.hash='';
 let cached=null,cache=null;
 try{cache=await caches.open(SILKO_CATALOGUE_CACHE);cached=await cache.match(cacheKey.href)}catch{}
 try{
  const response=await fetch(url+(url.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
  if(!response||!response.ok)throw Error('Catalogue request failed ('+(response?response.status:'no response')+').');
  const text=await response.text();let payload;
  try{payload=JSON.parse(text)}catch{throw Error('Catalogue response was not valid JSON.')}
  if(!Array.isArray(payload))throw Error('Catalogue response was not a game list.');
  if(cache){try{await cache.put(cacheKey.href,new Response(text,{headers:{'Content-Type':'application/json; charset=utf-8','X-Silko-Cached-At':String(Date.now())}}))}catch{}}
  return payload;
 }catch(networkError){
  if(cached){try{const text=await cached.text(),payload=JSON.parse(text);if(Array.isArray(payload)){console.warn('Using the locally cached game catalogue:',networkError);return payload}}catch{}}
  throw networkError;
 }
}
async function requestPersistentGameStorage(){
 try{
  const storage=navigator.storage;
  if(!storage||typeof storage.persist!=='function')return false;
  if(typeof storage.persisted==='function'&&await storage.persisted())return true;
  return await storage.persist();
 }catch(error){console.debug('Persistent storage request was unavailable:',error);return false}
}
function flushActiveGameSession(){
 try{
  const stats=readUserStats();
  if(!stats.timeStart)return;
  stats.totalTime=(stats.totalTime||0)+Math.max(0,Date.now()-stats.timeStart);
  stats.timeStart=null;
  silkoLocalStorage.setItem('userStats',JSON.stringify(stats));
 }catch(error){console.warn('Game session could not be flushed before page exit:',error)}
}
window.addEventListener('pagehide',flushActiveGameSession,{capture:true});
function createSilkoStorageFacade(name){
 let nativeStore=null;try{nativeStore=window[name]}catch{}
 const memory=new Map();
 const keys=()=>{const result=new Set();try{if(nativeStore)for(let i=0;i<nativeStore.length;i++){const key=nativeStore.key(i);if(key!==null)result.add(key)}}catch{}for(const key of memory.keys())result.add(key);return [...result]};
 return {
  get length(){return keys().length},
  key(index){return keys()[Number(index)]??null},
  getItem(key){key=String(key);try{if(nativeStore){const value=nativeStore.getItem(key);if(value!==null&&value!==undefined)return value}}catch{}return memory.has(key)?memory.get(key):null},
  setItem(key,value){key=String(key);value=String(value);try{if(!nativeStore)throw Error('Storage is unavailable');nativeStore.setItem(key,value);memory.delete(key)}catch(error){memory.set(key,value);console.warn('Browser storage is unavailable; keeping this value for this session:',name,error)}},
  removeItem(key){key=String(key);memory.delete(key);try{nativeStore&&nativeStore.removeItem(key)}catch{}},
  clear(){memory.clear();try{nativeStore&&nativeStore.clear()}catch{}}
 };
}
const silkoLocalStorage=createSilkoStorageFacade('localStorage');
const silkoSessionStorage=createSilkoStorageFacade('sessionStorage');
function readStoredJSON(key,fallback){try{const raw=silkoLocalStorage.getItem(key);return raw===null?fallback:JSON.parse(raw)}catch(error){console.warn('Ignoring invalid saved preference:',key,error);return fallback}}
function isSafeGameId(value){const id=String(value);return /^[A-Za-z0-9_.-]{1,80}$/.test(id)&&!['__proto__','prototype','constructor'].includes(id.toLowerCase())}
function readFavorites(){const value=readStoredJSON('favorites',[]);return Array.isArray(value)?value.filter(id=>(typeof id==='string'||(typeof id==='number'&&Number.isFinite(id)))&&isSafeGameId(id)).slice(0,500):[]}
function readUserStats(){const value=readStoredJSON('userStats',{});const stats=value&&typeof value==='object'&&!Array.isArray(value)?value:{};const opens=Object.create(null);if(stats.opens&&typeof stats.opens==='object'&&!Array.isArray(stats.opens)){for(const [id,count] of Object.entries(stats.opens)){const n=Number(count);if(isSafeGameId(id)&&Number.isFinite(n)&&n>=0)opens[id]=Math.min(n,1e9)}}stats.opens=opens;stats.totalTime=Number.isFinite(Number(stats.totalTime))?Math.max(0,Math.min(Number(stats.totalTime),1e12)):0;stats.timeStart=Number.isFinite(Number(stats.timeStart))&&Number(stats.timeStart)>0?Number(stats.timeStart):null;return stats}
function gameTimeoutSignal(ms){if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);const controller=new AbortController();setTimeout(()=>controller.abort(),ms);return controller.signal}
const hasTouchDevice=('ontouchstart'in window)||(navigator.maxTouchPoints>0)||(navigator.msMaxTouchPoints>0);let inputMethod=hasTouchDevice?'touch':'mouse';let lastTouchTime=0;function updateVirtualControlsVisibility(){const controls=document.getElementById('touchControls');const viewer=document.getElementById('zoneViewer');const floatingControls=document.querySelector('.floating-controls');if(controls&&viewer){const isFocus=document.body.classList.contains('focus-mode');if(viewer.style.display==='flex'&&inputMethod==='touch'&&!isFocus){controls.style.display='block';if(floatingControls)floatingControls.style.display='flex';}else{controls.style.display='none';if(floatingControls)floatingControls.style.display='flex';}}}
const switchToMouse=(e)=>{if(Date.now()-lastTouchTime<500)return;if(inputMethod!=='mouse'){inputMethod='mouse';updateVirtualControlsVisibility();}};window.addEventListener('mousemove',switchToMouse,{passive:true,capture:true});window.addEventListener('mousedown',switchToMouse,{passive:true,capture:true});window.addEventListener('keydown',switchToMouse,{passive:true,capture:true});window.addEventListener('touchstart',(e)=>{lastTouchTime=Date.now();if(inputMethod!=='touch'){inputMethod='touch';updateVirtualControlsVisibility();}},{passive:true,capture:true});async function init(){
 try{
  requestPersistentGameStorage();
  if(silkoLocalStorage.getItem('focusMode')==='true')document.body.classList.add('focus-mode');
  if(!window.__silkoVirtualControlsBound){window.__silkoVirtualControlsBound=true;initVirtualControls()}
  let broken=[];try{broken=readStoredJSON('brokenGames',[])}catch{}
  let primaryError=null;
  try{state.games=normalizeGameList(await fetchGameCatalogue(CONFIG.zones),broken)}
  catch(error){primaryError=error}
  if(!state.games.length){try{state.games=normalizeGameList(await fetchGameCatalogue(CONFIG.tagsZones),broken)}catch(error){if(!primaryError)primaryError=error}}
  try{state.tagGames=normalizeGameList(await fetchGameCatalogue(CONFIG.tagsZones),broken)}
  catch{state.tagGames=state.games}
  if(!state.games.length)throw primaryError||Error('Both game catalogues returned no usable games.');
  if(state.games.length)state.games[0].featured=true;
  extractCategories();renderApp();
  const requestedId=new URLSearchParams(window.location.search).get('id')||window.__silkoInitialGameId||'';
  if(requestedId){const selected=state.games.find(g=>String(g.id)===String(requestedId))||state.tagGames.find(g=>String(g.id)===String(requestedId));if(selected)openGame(selected.id)}
 }catch(error){console.error('Games catalogue initialization failed:',error);showLoadError()}
}
function showLoadError(){if(document.getElementById("loadError"))return;const box=document.createElement("div");box.id="loadError";box.setAttribute("role","alert");box.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9000;display:flex;gap:14px;align-items:center;padding:12px 16px;border-radius:14px;background:var(--panel2);color:var(--text);border:1px solid var(--line)";box.textContent="The game catalogue is unavailable. Check your connection and retry.";const retry=document.createElement("button");retry.textContent="Retry";retry.style.cssText="font:inherit;color:inherit;background:var(--panel3);border:1px solid var(--line);border-radius:9px;padding:6px 14px;cursor:pointer";retry.onclick=()=>{box.remove();init()};box.append(retry);document.body.append(box)}function forwardTouchToGame(e){const frame=document.getElementById("zoneFrame");if(!frame||!frame.contentDocument||!frame.contentWindow)return;try{const doc=frame.contentDocument;const win=frame.contentWindow;const rect=frame.getBoundingClientRect();for(let i=0;i<e.changedTouches.length;i++){const t=e.changedTouches[i];const x=t.clientX-rect.left;const y=t.clientY-rect.top;const target=doc.elementFromPoint(x,y)||doc.body;if(!target)continue;const evtOpts={bubbles:true,cancelable:true,view:win,clientX:x,clientY:y,screenX:t.screenX,screenY:t.screenY,button:0};let touchObj;try{touchObj=new Touch({identifier:t.identifier||0,target:target,clientX:x,clientY:y,screenX:t.screenX,screenY:t.screenY,pageX:x,pageY:y});}catch(err){}
const dispatchT=(typeStr)=>{if(touchObj&&typeof TouchEvent!=='undefined'){target.dispatchEvent(new TouchEvent(typeStr,{bubbles:true,cancelable:true,view:win,touches:[touchObj],targetTouches:[touchObj],changedTouches:[touchObj]}));}};if(e.type==='touchstart'){evtOpts.buttons=1;dispatchT('touchstart');target.dispatchEvent(new PointerEvent('pointerdown',evtOpts));target.dispatchEvent(new MouseEvent('mousedown',evtOpts));}else if(e.type==='touchmove'){evtOpts.buttons=1;dispatchT('touchmove');target.dispatchEvent(new PointerEvent('pointermove',evtOpts));target.dispatchEvent(new MouseEvent('mousemove',evtOpts));}else if(e.type==='touchend'||e.type==='touchcancel'){evtOpts.buttons=0;dispatchT(e.type);target.dispatchEvent(new PointerEvent('pointerup',evtOpts));target.dispatchEvent(new MouseEvent('mouseup',evtOpts));if(e.type==='touchend')target.dispatchEvent(new MouseEvent('click',evtOpts));}}}catch(err){}}
let vPad={axes:[0,0,0,0],buttons:Array(20).fill(null).map(()=>({pressed:false,value:0}))};function sendGamepadState(){const frame=document.getElementById("zoneFrame");if(frame&&frame.contentWindow){frame.contentWindow.postMessage({type:'zylux_gamepad',axes:vPad.axes,buttons:vPad.buttons},'*');}}
function initVirtualControls(){let swipeStartX=null,swipeStartY=null;window.addEventListener('touchstart',(e)=>{if(document.body.classList.contains('focus-mode'))return;if(inputMethod!=='touch'||e.target.closest('.joystick-zone')||e.target.closest('.touch-btn')||e.target.closest('.floating-controls')||e.target.closest('.mobile-close'))return;if(autoClickerState.mode==="listening")return;const t=e.touches[0];swipeStartX=t.clientX;swipeStartY=t.clientY;},{passive:true});window.addEventListener('touchend',(e)=>{if(swipeStartX===null||swipeStartY===null)return;const t=e.changedTouches[0];let dx=t.clientX-swipeStartX;let dy=t.clientY-swipeStartY;swipeStartX=null;swipeStartY=null;if(Math.abs(dx)>30||Math.abs(dy)>30){let key='';if(Math.abs(dx)>Math.abs(dy)){key=dx>0?'ArrowRight':'ArrowLeft';}else{key=dy>0?'ArrowDown':'ArrowUp';}
dispatchIframeKey('keydown',key);const btnIdx=key==='ArrowUp'?12:key==='ArrowDown'?13:key==='ArrowLeft'?14:15;vPad.buttons[btnIdx]={pressed:true,value:1};sendGamepadState();setTimeout(()=>{dispatchIframeKey('keyup',key);vPad.buttons[btnIdx]={pressed:false,value:0};sendGamepadState();},100);}},{passive:true});let touchIdToBtn=new Map();const processBtnTouch=(e)=>{if(e.cancelable)e.preventDefault();for(let i=0;i<e.changedTouches.length;i++){const t=e.changedTouches[i];if(e.type==='touchend'||e.type==='touchcancel'){const oldBtn=touchIdToBtn.get(t.identifier);if(oldBtn){toggleTouchBtn(oldBtn,false);touchIdToBtn.delete(t.identifier);}}else{const overEl=document.elementFromPoint(t.clientX,t.clientY);const newBtn=overEl?overEl.closest('.touch-btn'):null;const oldBtn=touchIdToBtn.get(t.identifier);if(newBtn!==oldBtn){if(oldBtn)toggleTouchBtn(oldBtn,false);if(newBtn)toggleTouchBtn(newBtn,true);touchIdToBtn.set(t.identifier,newBtn);}}}};function toggleTouchBtn(btn,isPressed){if(isPressed)btn.classList.add('active');else btn.classList.remove('active');const type=isPressed?'keydown':'keyup';const keyStr=btn.dataset.key;dispatchIframeKey(type,keyStr);if(keyStr==='e'||keyStr==='E'){dispatchIframeKey(type,' ');vPad.buttons[0]={pressed:isPressed,value:isPressed?1:0};vPad.buttons[2]={pressed:isPressed,value:isPressed?1:0};}
if(keyStr==='ArrowUp')vPad.buttons[12]={pressed:isPressed,value:isPressed?1:0};if(keyStr==='ArrowDown')vPad.buttons[13]={pressed:isPressed,value:isPressed?1:0};if(keyStr==='ArrowLeft')vPad.buttons[14]={pressed:isPressed,value:isPressed?1:0};if(keyStr==='ArrowRight')vPad.buttons[15]={pressed:isPressed,value:isPressed?1:0};sendGamepadState();}
const touchBtns=document.querySelectorAll('.touch-btn');touchBtns.forEach(btn=>{btn.addEventListener('touchstart',processBtnTouch,{passive:false});btn.addEventListener('touchmove',processBtnTouch,{passive:false});btn.addEventListener('touchend',processBtnTouch,{passive:false});btn.addEventListener('touchcancel',processBtnTouch,{passive:false});});const jZone=document.getElementById('joystickZone');const jBase=document.getElementById('joystickBase');const jStick=document.getElementById('joystickStick');let jActive=false,startX=0,startY=0,jMax=70;jZone.addEventListener('touchstart',(e)=>{if(e.cancelable)e.preventDefault();jActive=true;const t=e.changedTouches[0];startX=t.clientX;startY=t.clientY;const rect=jZone.getBoundingClientRect();jBase.style.left=(t.clientX-rect.left)+'px';jBase.style.top=(t.clientY-rect.top)+'px';jBase.style.opacity='1';moveJoystick(t);forwardTouchToGame(e);},{passive:false});jZone.addEventListener('touchmove',(e)=>{if(!jActive)return;if(e.cancelable)e.preventDefault();const t=e.changedTouches[0];moveJoystick(t);forwardTouchToGame(e);},{passive:false});const endJoystick=(e)=>{if(!jActive)return;jActive=false;jBase.style.left='';jBase.style.top='';jBase.style.opacity='';jStick.style.transform=`translate(-50%,-50%)`;updateJoystickKeys(0,0,jMax);forwardTouchToGame(e);};jZone.addEventListener('touchend',endJoystick);jZone.addEventListener('touchcancel',endJoystick);function moveJoystick(t){let dx=t.clientX-startX;let dy=t.clientY-startY;let dist=Math.sqrt(dx*dx+dy*dy);if(dist>jMax){dx=(dx/dist)*jMax;dy=(dy/dist)*jMax;}
jStick.style.transform=`translate(calc(-50%+${dx}px),calc(-50%+${dy}px))`;updateJoystickKeys(dx,dy,jMax);}}
let activeJoyKeys=new Set();function updateJoystickKeys(dx,dy,maxR){const threshold=maxR*0.35;const newKeys=new Set();if(Math.abs(dx)>threshold||Math.abs(dy)>threshold){if(dy<-threshold)newKeys.add('w');if(dy>threshold)newKeys.add('s');if(dx<-threshold)newKeys.add('a');if(dx>threshold)newKeys.add('d');}
activeJoyKeys.forEach(k=>{if(!newKeys.has(k))dispatchIframeKey('keyup',k);});newKeys.forEach(k=>{if(!activeJoyKeys.has(k))dispatchIframeKey('keydown',k);});activeJoyKeys=newKeys;vPad.axes[0]=dx/maxR;vPad.axes[1]=dy/maxR;sendGamepadState();}
function dispatchIframeKey(type,keyStr){const frame=document.getElementById("zoneFrame");if(!frame||!frame.contentWindow)return;const win=frame.contentWindow;const doc=frame.contentDocument;let target=null;try{target=doc.activeElement||doc.body||doc.documentElement;}catch(e){}
const keyMap={'w':87,'a':65,'s':83,'d':68,'ArrowUp':38,'ArrowDown':40,'ArrowLeft':37,'ArrowRight':39,'e':69,'E':69,' ':32};const codeMap={'w':'KeyW','a':'KeyA','s':'KeyS','d':'KeyD','ArrowUp':'ArrowUp','ArrowDown':'ArrowDown','ArrowLeft':'ArrowLeft','ArrowRight':'ArrowRight','e':'KeyE','E':'KeyE',' ':'Space'};const keyCode=keyMap[keyStr]||0;const code=codeMap[keyStr]||keyStr;const createEvt=()=>new KeyboardEvent(type,{key:keyStr,code:code,keyCode:keyCode,which:keyCode,bubbles:true,cancelable:true,composed:true,view:win});try{const evt1=createEvt();Object.defineProperty(evt1,'keyCode',{get:()=>keyCode});Object.defineProperty(evt1,'which',{get:()=>keyCode});if(target)target.dispatchEvent(evt1);const evt2=createEvt();Object.defineProperty(evt2,'keyCode',{get:()=>keyCode});Object.defineProperty(evt2,'which',{get:()=>keyCode});if(win)win.dispatchEvent(evt2);const evt3=createEvt();Object.defineProperty(evt3,'keyCode',{get:()=>keyCode});Object.defineProperty(evt3,'which',{get:()=>keyCode});if(doc)doc.dispatchEvent(evt3);}catch(e){}}
function extractCategories(){const e=new Set;state.games.forEach(t=>{t.special&&Array.isArray(t.special)&&t.special.forEach(t=>e.add(t))}),state.categories=Array.from(e).sort()}function resolveUrl(e){return String(e||'').replace("{COVER_URL}",CONFIG.covers).replace("{HTML_URL}",CONFIG.html)}function toTitleCase(e){return e.replace(/\w\S*/g,e=>e.charAt(0).toUpperCase()+e.substring(1).toLowerCase())}function showGlobalToast(e,t=!1){const n=document.getElementById("globalToast");n&&(n.textContent=e,n.classList.toggle("error",Boolean(t)),n.classList.add("show"),clearTimeout(n._hideTimer),n._hideTimer=setTimeout(()=>{n.classList.remove("show")},3e3))}function playRandomGame(){0!==state.games.length&&openGame(state.games[Math.floor(Math.random()*state.games.length)].id)}function renderApp(){renderNavCategories();const e=state.games.filter(e=>(e.featured||e.special?.includes("popular"))&&!e.special?.includes("tools")),t=state.games.filter(e=>e.special?.includes("port")&&!e.special?.includes("tools")),n=[];if(state.games.length>0)for(let e=0;e<2;e++){const e=state.games[Math.floor(Math.random()*state.games.length)];e&&!e.special?.includes("tools")&&n.push(e)}const o=e.length>0?e[Math.floor(Math.random()*e.length)]:null,a=t.length>0?t[Math.floor(Math.random()*t.length)]:e[1]||e[0]||null;renderHero([o,...n,a,e[0]].filter(Boolean).slice(0,5)),renderGrid("featuredGrid",state.games.filter(e=>e.featured));const r=silkoLocalStorage.getItem("sortPreference")||"name";document.getElementById("sortOptions").value=r,sortZones(),initSwipers()}function renderNavCategories(){const e=document.getElementById("navContent"),t=e.querySelector(".nav-link");e.innerHTML="",e.appendChild(t);const n=document.createElement("div");n.className="nav-link",n.textContent="⭐ Favorites",n.onclick=e=>filterFavorites(e),e.appendChild(n);const o=document.createElement("div");o.className="nav-link",o.textContent="Popular",o.onclick=e=>filterPopular(e),e.appendChild(o),state.categories.filter(e=>"popular"!==e.toLowerCase()).forEach(t=>{const n=document.createElement("div");n.className="nav-link",n.textContent=toTitleCase(t),n.onclick=e=>filterByCategory(t,e),e.appendChild(n)})}function filterPopular(e){document.querySelectorAll(".nav-link").forEach(e=>e.classList.remove("active")),e&&e.currentTarget&&e.currentTarget.classList.add("active"),closeSearchDropdown();const t=document.getElementById("searchView");document.getElementById("modernView").classList.add("hidden"),t.classList.remove("hidden"),document.getElementById("searchBar").value="",document.getElementById("searchViewTitle").textContent="Popular";const n=readFavorites(),o=state.games.filter(e=>(e.featured||e.special&&e.special.includes("popular"))&&!(e.special&&e.special.includes("tools")));document.getElementById("searchResults").innerHTML=o.map(e=>`\n<div class="game-card"onclick="openGame(${gameIdArg(e.id)})">\n<div class="star-icon ${n.some(id=>String(id)===String(e.id))?"starred":""}"data-game-id="${escapeHtml(e.id)}"onclick="toggleFavorite(event, ${gameIdArg(e.id)})">★</div>\n<img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="card-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="card-body">\n<div class="card-title">${escapeHtml(e.name)}</div>\n<div class="card-tags">Popular</div>\n</div>\n</div>\n`).join("")}function filterFavorites(e){document.querySelectorAll(".nav-link").forEach(e=>e.classList.remove("active")),e&&e.currentTarget&&e.currentTarget.classList.add("active"),closeSearchDropdown();const t=document.getElementById("searchView");document.getElementById("modernView").classList.add("hidden"),t.classList.remove("hidden"),document.getElementById("searchBar").value="",document.getElementById("searchViewTitle").textContent="Favorites";const n=readFavorites(),o=state.games.filter(e=>n.some(id=>String(id)===String(e.id)));document.getElementById("searchResults").innerHTML=o.map(e=>`\n<div class="game-card"onclick="openGame(${gameIdArg(e.id)})">\n<div class="star-icon starred"data-game-id="${escapeHtml(e.id)}"onclick="toggleFavorite(event, ${gameIdArg(e.id)})">★</div>\n<img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="card-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="card-body">\n<div class="card-title">${escapeHtml(e.name)}</div>\n<div class="card-tags">Favorite</div>\n</div>\n</div>\n`).join("")}function toggleFavorite(event,id){event&&event.stopPropagation();const list=readFavorites(),index=list.findIndex(value=>String(value)===String(id)),adding=index<0;if(adding)list.push(id);else list.splice(index,1);silkoLocalStorage.setItem("favorites",JSON.stringify(list));document.querySelectorAll(".star-icon[data-game-id]").forEach(node=>{if(String(node.dataset.gameId)===String(id))node.classList.toggle("starred",adding)});if(!adding&&document.getElementById("searchViewTitle")?.textContent==="Favorites"&&!document.getElementById("searchView")?.classList.contains("hidden")){const card=event&&event.currentTarget?event.currentTarget.closest(".game-card"):null;card&&card.remove()}}function renderHero(e){document.getElementById("heroWrapper").innerHTML=e.map(e=>`\n<div class="swiper-slide">\n<div class="slide-bg" data-silko-bg="${escapeHtml(resolveUrl(e.cover))}"></div>\n<div class="slide-content">\n<div class="slide-image-wrapper"><img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="slide-image"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'"></div>\n<div class="slide-info">\n<h2 class="game-title-hero">${escapeHtml(e.name)}</h2>\n<div class="game-meta">${(e.special||["Popular"]).map(e=>`<span class="tag-badge">${escapeHtml(toTitleCase(e))}</span>`).join("")}</div>\n<button class="hero-btn"onclick="event.stopPropagation(); openGame(${gameIdArg(e.id)})">\n<svg xmlns="http://www.w3.org/2000/svg"width="20"height="20"viewBox="0 0 24 24"fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Play Now\n</button>\n</div>\n</div>\n</div>\n`).join("")}function renderGrid(e,t){const n=document.getElementById(e),o=readFavorites();n.innerHTML=t.map(e=>`\n<div class="game-card"onclick="openGame(${gameIdArg(e.id)})">\n<div class="star-icon ${o.some(id=>String(id)===String(e.id))?"starred":""}"data-game-id="${escapeHtml(e.id)}"onclick="toggleFavorite(event, ${gameIdArg(e.id)})">★</div>\n<img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="card-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="card-body">\n<div class="card-title">${escapeHtml(e.name)}</div>\n<div class="card-tags">${escapeHtml((e.special||[]).slice(0,2).map(toTitleCase).join(", "))}</div>\n</div>\n</div>`).join("")}function sortZones(){const select=document.getElementById("sortOptions"),sort=select?.value||"name";silkoLocalStorage.setItem("sortPreference",sort);const items=[...state.games];const pinned=items.filter(game=>["-1","596"].includes(String(game.id)));const regular=items.filter(game=>!["-1","596","0","1"].includes(String(game.id)));if(sort==="name")regular.sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:"base"}));else if(sort==="id")regular.sort((a,b)=>{const an=Number(a.id),bn=Number(b.id);return Number.isFinite(an)&&Number.isFinite(bn)?bn-an:String(b.id).localeCompare(String(a.id),undefined,{numeric:true})});renderGrid("allGamesGrid",[...pinned,...regular])}let heroSwiper;function initSwipers(){heroSwiper&&heroSwiper.destroy(!0,!0),heroSwiper=new Swiper(".featured-slider",{loop:!0,observer:!0,observeParents:!0,centeredSlides:!0,slidesPerView:"auto",autoplay:{delay:5e3,disableOnInteraction:!1},pagination:{el:".swiper-pagination",clickable:!0},navigation:{nextEl:".featured-slider .swiper-button-next",prevEl:".featured-slider .swiper-button-prev"},effect:"fade",fadeEffect:{crossFade:!0},speed:800})}let dropdownSelectedIndex=-1,currentDropdownMatches=[];function gameIdArg(value){return typeof value==='number'?String(value):"'"+String(value).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'"}function escapeHtml(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function openSearchDropdown(){const e=document.getElementById("searchBar").value.trim();e&&renderSearchDropdown(e)}function closeSearchDropdown(){const e=document.getElementById("searchDropdown");e&&(e.classList.remove("open"),e.innerHTML=""),dropdownSelectedIndex=-1,currentDropdownMatches=[]}function renderSearchDropdown(e){const t=document.getElementById("searchDropdown");if(!t)return;const n=e.trim();if(!n)return void closeSearchDropdown();const o=state.games.filter(e=>e.name.toLowerCase().includes(n.toLowerCase()));if(currentDropdownMatches=o.slice(0,7),dropdownSelectedIndex=-1,0===o.length)return t.innerHTML=`<div class="search-dropdown-empty">No games found matching"${escapeHtml(n)}"</div>`,void t.classList.add("open");const a=currentDropdownMatches.map((e,t)=>`\n<div class="search-dropdown-item"data-index="${t}"onclick="selectDropdownGame(${gameIdArg(e.id)})">\n<img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="search-dropdown-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="search-dropdown-info">\n<div class="search-dropdown-name">${escapeHtml(e.name)}</div>\n<div class="search-dropdown-tag">${escapeHtml((e.special||["Game"]).slice(0,2).map(toTitleCase).join(" • "))}</div>\n</div>\n<svg xmlns="http://www.w3.org/2000/svg"width="16"height="16"viewBox="0 0 24 24"fill="currentColor"style="color: var(--primary); flex-shrink: 0;"><path d="M8 5v14l11-7z"/></svg>\n</div>\n`).join(""),r=`<div class="search-dropdown-footer"onclick="executeSearch()">View all ${o.length}result${1===o.length?"":"s"}for"${escapeHtml(n)}"(Enter)</div>`;t.innerHTML=a+r,t.classList.add("open")}function selectDropdownGame(e){closeSearchDropdown(),openGame(e)}function updateDropdownHighlight(){document.querySelectorAll("#searchDropdown .search-dropdown-item").forEach((e,t)=>{e.classList.toggle("selected",t===dropdownSelectedIndex),t===dropdownSelectedIndex&&e.scrollIntoView({block:"nearest"})})}function handleSearchInput(e){e.trim()?renderSearchDropdown(e):closeSearchDropdown()}function handleSearchKeydown(e){const t=document.getElementById("searchDropdown"),n=t&&t.classList.contains("open");"ArrowDown"===e.key&&n&&currentDropdownMatches.length>0?(e.preventDefault(),dropdownSelectedIndex=(dropdownSelectedIndex+1)%currentDropdownMatches.length,updateDropdownHighlight()):"ArrowUp"===e.key&&n&&currentDropdownMatches.length>0?(e.preventDefault(),dropdownSelectedIndex=(dropdownSelectedIndex-1+currentDropdownMatches.length)%currentDropdownMatches.length,updateDropdownHighlight()):"Escape"===e.key?closeSearchDropdown():"Enter"===e.key&&(e.preventDefault(),n&&dropdownSelectedIndex>=0&&currentDropdownMatches[dropdownSelectedIndex]?selectDropdownGame(currentDropdownMatches[dropdownSelectedIndex].id):executeSearch())}function executeSearch(){const e=document.getElementById("searchBar").value.trim();closeSearchDropdown();const t=document.getElementById("searchView"),n=document.getElementById("modernView"),o=document.getElementById("searchResults");if(!e)return t.classList.add("hidden"),void n.classList.remove("hidden");document.querySelectorAll(".nav-link").forEach(e=>e.classList.remove("active")),n.classList.add("hidden"),t.classList.remove("hidden"),document.getElementById("searchViewTitle").textContent=`Search Results for"${e}"`;const a=readFavorites(),r=state.games.filter(t=>t.name.toLowerCase().includes(e.toLowerCase()));0!==r.length?o.innerHTML=r.map(e=>`\n<div class="game-card"onclick="openGame(${gameIdArg(e.id)})">\n<div class="star-icon ${a.some(id=>String(id)===String(e.id))?"starred":""}"data-game-id="${escapeHtml(e.id)}"onclick="toggleFavorite(event, ${gameIdArg(e.id)})">★</div>\n<img data-silko-src="${escapeHtml(resolveUrl(e.cover))}"class="card-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="card-body">\n<div class="card-title">${escapeHtml(e.name)}</div>\n<div class="card-tags">${escapeHtml((e.special||["Match"]).slice(0,2).map(toTitleCase).join(", "))}</div>\n</div>\n</div>\n`).join(""):o.innerHTML=`<div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; color: var(--text-muted);">No games found matching"${escapeHtml(e)}".</div>`}function switchView(e,t){document.querySelectorAll(".nav-link").forEach(e=>e.classList.remove("active")),t&&t.currentTarget&&t.currentTarget.classList.add("active"),closeSearchDropdown(),document.getElementById("searchBar").value="",document.getElementById("searchView").classList.add("hidden"),document.getElementById("modernView").classList.remove("hidden")}function filterByCategory(category,event){
 document.querySelectorAll(".nav-link").forEach(link=>link.classList.remove("active"));
 event&&event.currentTarget&&event.currentTarget.classList.add("active");closeSearchDropdown();
 const view=document.getElementById("searchView");
 document.getElementById("modernView").classList.add("hidden");view.classList.remove("hidden");
 document.getElementById("searchBar").value="";document.getElementById("searchViewTitle").textContent=toTitleCase(String(category));
 const favorites=readFavorites();
 const games=state.games.filter(game=>Array.isArray(game.special)&&game.special.includes(category));
 document.getElementById("searchResults").innerHTML=games.map(game=>`\n<div class="game-card" onclick="openGame(${gameIdArg(game.id)})">\n<div class="star-icon ${favorites.some(id=>String(id)===String(game.id))?"starred":""}" data-game-id="${escapeHtml(game.id)}" onclick="toggleFavorite(event, ${gameIdArg(game.id)})">★</div>\n<img data-silko-src="${escapeHtml(resolveUrl(game.cover))}" class="card-thumb" loading="lazy" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="card-body">\n<div class="card-title">${escapeHtml(game.name)}</div>\n<div class="card-tags">${escapeHtml(toTitleCase(String(category)))}</div>\n</div>\n</div>\n`).join("");
}document.addEventListener("click",function(e){const t=document.getElementById("searchWrapper");t&&!t.contains(e.target)&&closeSearchDropdown()});const autoClickerState={mode:"idle",target:null,intervalId:null,cps:100,cleanupListeners:null};function updateAutoClickerButtonUI(){const e=document.getElementById("autoClickerBtn"),t=document.getElementById("autoClickerPrompt");if(e)if(e.classList.remove("listening","running"),"listening"===autoClickerState.mode)e.classList.add("listening"),e.title="Press any key or click any spot on the game (click again to cancel)",e.innerHTML='\n            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>\n            <span>Press Button...</span>\n        ',t&&(t.style.display="flex");else if("running"===autoClickerState.mode){e.classList.add("running");const n=autoClickerState.target?autoClickerState.target.label:"Input";e.title=`Stop Autoclicker(${n}@${autoClickerState.cps}CPS)`,e.innerHTML='\n            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>\n            <span>Stop</span>\n        ',t&&(t.style.display="none")}else e.title="Autoclicker (Press any key or click any spot to auto-spam at 100 CPS)",e.innerHTML='\n            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>\n            <span>Autoclicker</span>\n        ',t&&(t.style.display="none")}function toggleAutoClicker(){if("running"!==autoClickerState.mode)return"listening"===autoClickerState.mode?(stopAutoClicker(!1),void showViewerToast("Autoclicker cancelled.")):void startAutoClickerListening();stopAutoClicker(!0)}function formatKeyLabel(e){return" "===e.key?"Spacebar":e.key&&1===e.key.length?`Key"${e.key.toUpperCase()}"`:e.key||e.code||"Key"}function startAutoClickerListening(){stopAutoClicker(!1),autoClickerState.mode="listening",updateAutoClickerButtonUI();const e=document.getElementById("zoneFrame"),t=document.querySelector(".floating-controls"),handleParentKeyDown=e=>{if("listening"===autoClickerState.mode){if(e.preventDefault(),e.stopPropagation(),"Escape"===e.key)return stopAutoClicker(!1),void showViewerToast("Autoclicker cancelled.");beginAutoSpam({type:"keyboard",key:e.key,code:e.code||"",keyCode:e.keyCode||e.which||0,which:e.which||e.keyCode||0,label:formatKeyLabel(e)})}},handleParentPointerDown=n=>{if("listening"!==autoClickerState.mode)return;if(t&&t.contains(n.target))return;n.preventDefault(),n.stopPropagation();let o=n.clientX,a=n.clientY;if(e){const t=e.getBoundingClientRect();o=Math.max(0,Math.min(t.width-1,n.clientX-t.left)),a=Math.max(0,Math.min(t.height-1,n.clientY-t.top))}beginAutoSpam({type:"mouse",x:Math.round(o),y:Math.round(a),button:n.button||0,label:`Click(${Math.round(o)},${Math.round(a)})`})},handleFrameKeyDown=e=>{if("listening"===autoClickerState.mode){if(e.preventDefault(),e.stopPropagation(),"Escape"===e.key)return stopAutoClicker(!1),void showViewerToast("Autoclicker cancelled.");beginAutoSpam({type:"keyboard",key:e.key,code:e.code||"",keyCode:e.keyCode||e.which||0,which:e.which||e.keyCode||0,label:formatKeyLabel(e)})}},handleFramePointerDown=e=>{if("listening"!==autoClickerState.mode)return;e.preventDefault(),e.stopPropagation();const t=Math.round(e.clientX),n=Math.round(e.clientY);beginAutoSpam({type:"mouse",x:t,y:n,button:e.button||0,label:`Click(${t},${n})`})};window.addEventListener("keydown",handleParentKeyDown,!0),window.addEventListener("mousedown",handleParentPointerDown,!0);let n=null,o=null;try{n=e?e.contentWindow:null,o=e?e.contentDocument:null,n&&n.addEventListener("keydown",handleFrameKeyDown,!0),o&&o.addEventListener("mousedown",handleFramePointerDown,!0)}catch(e){}autoClickerState.cleanupListeners=()=>{window.removeEventListener("keydown",handleParentKeyDown,!0),window.removeEventListener("mousedown",handleParentPointerDown,!0);try{n&&n.removeEventListener("keydown",handleFrameKeyDown,!0),o&&o.removeEventListener("mousedown",handleFramePointerDown,!0)}catch(e){}}}function createSyntheticKeyboardEvent(e,t,n){const o=new KeyboardEvent(e,{key:t.key,code:t.code,keyCode:t.keyCode,which:t.which,bubbles:!0,cancelable:!0,composed:!0,view:n||window});try{Object.defineProperty(o,"keyCode",{get:()=>t.keyCode}),Object.defineProperty(o,"which",{get:()=>t.which})}catch(e){}return o}function createSyntheticMouseEvent(e,t,n){const o="mousedown"===e||"pointerdown"===e,a={bubbles:!0,cancelable:!0,composed:!0,view:n||window,clientX:t.x,clientY:t.y,screenX:t.x,screenY:t.y,button:t.button||0,buttons:o?1:0};return e.startsWith("pointer")&&"undefined"!=typeof PointerEvent?new PointerEvent(e,Object.assign({},a,{pointerId:1,pointerType:"mouse",isPrimary:!0})):new MouseEvent(e,a)}function triggerSingleAutoAction(e){const t=document.getElementById("zoneFrame");if(t)try{const n=t.contentWindow,o=t.contentDocument;if(!n||!o)return;if("keyboard"===e.type){const t=o.activeElement||o.body||o.documentElement;if(!t)return;const a=createSyntheticKeyboardEvent("keydown",e,n),r=createSyntheticKeyboardEvent("keyup",e,n);t.dispatchEvent(a),o.dispatchEvent(createSyntheticKeyboardEvent("keydown",e,n)),n.dispatchEvent(createSyntheticKeyboardEvent("keydown",e,n)),setTimeout(()=>{try{t.dispatchEvent(r),o.dispatchEvent(createSyntheticKeyboardEvent("keyup",e,n)),n.dispatchEvent(createSyntheticKeyboardEvent("keyup",e,n))}catch(e){}},4)}else if("mouse"===e.type){const t=o.elementFromPoint(e.x,e.y)||o.body||o.documentElement;if(!t)return;t.dispatchEvent(createSyntheticMouseEvent("pointerdown",e,n)),t.dispatchEvent(createSyntheticMouseEvent("mousedown",e,n)),t.dispatchEvent(createSyntheticMouseEvent("pointerup",e,n)),t.dispatchEvent(createSyntheticMouseEvent("mouseup",e,n)),t.dispatchEvent(createSyntheticMouseEvent("click",e,n))}}catch(t){"keyboard"===e.type&&(window.dispatchEvent(createSyntheticKeyboardEvent("keydown",e,window)),setTimeout(()=>{window.dispatchEvent(createSyntheticKeyboardEvent("keyup",e,window))},4))}}function beginAutoSpam(e){autoClickerState.cleanupListeners&&(autoClickerState.cleanupListeners(),autoClickerState.cleanupListeners=null),autoClickerState.intervalId&&(clearInterval(autoClickerState.intervalId),autoClickerState.intervalId=null),autoClickerState.mode="running",autoClickerState.target=e,updateAutoClickerButtonUI(),showViewerToast(`⚡ Autoclicker ON(${autoClickerState.cps}CPS):${e.label}`),triggerSingleAutoAction(e);const t=1e3/autoClickerState.cps;let n=performance.now(),o=0;autoClickerState.intervalId=setInterval(()=>{if("running"!==autoClickerState.mode||!autoClickerState.target)return;const a=performance.now(),r=Math.min(a-n,100);for(n=a,o+=r;o>=t;)triggerSingleAutoAction(e),o-=t},5)}function stopAutoClicker(e=!1){autoClickerState.cleanupListeners&&(autoClickerState.cleanupListeners(),autoClickerState.cleanupListeners=null),autoClickerState.intervalId&&(clearInterval(autoClickerState.intervalId),autoClickerState.intervalId=null);const t="running"===autoClickerState.mode;autoClickerState.mode="idle",autoClickerState.target=null,updateAutoClickerButtonUI(),e&&t&&showViewerToast("Autoclicker stopped.")}function getGameSandboxScript(e){const t=`zylux_game_${e}_`;return`<script>\n(function(){\n const PREFIX=${JSON.stringify(t)};\n const LS_PREFIX=PREFIX+'ls_';\n const SS_PREFIX=PREFIX+'ss_';\n const COOKIE_KEY=PREFIX+'cookies';\n const IDB_PREFIX=PREFIX+'idb_';\n const IDB_LIST_KEY=PREFIX+'idb_list';\n\n const parentLS=window.parent?window.parent.localStorage:window.localStorage;\n const parentSS=window.parent?window.parent.sessionStorage:window.sessionStorage;\n\n function createScopedStorage(backingStorage,scopePrefix){\n const mem={};\n const api={\n getItem:function(key){\n key=String(key);\n try{\n return backingStorage.getItem(scopePrefix+key);\n}catch(e){\n return Object.prototype.hasOwnProperty.call(mem,key)?mem[key]:null;\n}\n},\n setItem:function(key,val){\n key=String(key);\n val=String(val);\n try{\n backingStorage.setItem(scopePrefix+key,val);\n}catch(e){\n mem[key]=val;\n}\n},\n removeItem:function(key){\n key=String(key);\n try{\n backingStorage.removeItem(scopePrefix+key);\n}catch(e){\n delete mem[key];\n}\n},\n clear:function(){\n try{\n const toRemove=[];\n for(let i=0;i<backingStorage.length;i++){\n const k=backingStorage.key(i);\n if(k&&k.indexOf(scopePrefix)===0){\n toRemove.push(k);\n}\n}\n toRemove.forEach(k=>backingStorage.removeItem(k));\n}catch(e){\n for(const k in mem)delete mem[k];\n}\n},\n key:function(index){\n try{\n const keys=[];\n for(let i=0;i<backingStorage.length;i++){\n const k=backingStorage.key(i);\n if(k&&k.indexOf(scopePrefix)===0){\n keys.push(k.slice(scopePrefix.length));\n}\n}\n return keys[index]!==undefined?keys[index]:null;\n}catch(e){\n const keys=Object.keys(mem);\n return keys[index]!==undefined?keys[index]:null;\n}\n}\n};\n Object.defineProperty(api,'length',{\n get:function(){\n try{\n let count=0;\n for(let i=0;i<backingStorage.length;i++){\n const k=backingStorage.key(i);\n if(k&&k.indexOf(scopePrefix)===0)count++;\n}\n return count;\n}catch(e){\n return Object.keys(mem).length;\n}\n}\n});\n\n return new Proxy(api,{\n get:function(target,prop){\n if(prop in target){\n const val=target[prop];\n return typeof val==='function'?val.bind(target):val;\n}\n if(typeof prop==='string'){\n const item=target.getItem(prop);\n return item===null?undefined:item;\n}\n return undefined;\n},\n set:function(target,prop,value){\n if(prop in target){\n target[prop]=value;\n return true;\n}\n if(typeof prop==='string'){\n target.setItem(prop,value);\n return true;\n}\n return false;\n},\n deleteProperty:function(target,prop){\n if(typeof prop==='string'&&!(prop in target)){\n target.removeItem(prop);\n return true;\n}\n return false;\n},\n ownKeys:function(target){\n const keys=[];\n const len=target.length;\n for(let i=0;i<len;i++){\n const k=target.key(i);\n if(k!==null)keys.push(k);\n}\n return keys;\n},\n getOwnPropertyDescriptor:function(target,prop){\n if(typeof prop==='string'&&target.getItem(prop)!==null){\n return{\n enumerable:true,\n configurable:true,\n value:target.getItem(prop)\n};\n}\n return Object.getOwnPropertyDescriptor(target,prop);\n}\n});\n}\n\n const scopedLS=createScopedStorage(parentLS,LS_PREFIX);\n const scopedSS=createScopedStorage(parentSS,SS_PREFIX);\n\n try{\n Object.defineProperty(window,'silkoLocalStorage',{value:scopedLS,configurable:true});\n}catch(e){}\n try{\n Object.defineProperty(window,'silkoSessionStorage',{value:scopedSS,configurable:true});\n}catch(e){}\n\n function getCookieStore(){\n try{\n return JSON.parse(parentLS.getItem(COOKIE_KEY)||'{}');\n}catch(e){\n return{};\n}\n}\n function setCookieStore(store){\n try{\n parentLS.setItem(COOKIE_KEY,JSON.stringify(store));\n}catch(e){}\n}\n\n try{\n Object.defineProperty(document,'cookie',{\n configurable:true,\n get:function(){\n const store=getCookieStore();\n const now=Date.now();\n let changed=false;\n const pairs=[];\n for(const name in store){\n const entry=store[name];\n if(entry&&entry.expires&&entry.expires<=now){\n delete store[name];\n changed=true;\n}else if(entry){\n pairs.push(name+'='+entry.value);\n}\n}\n if(changed)setCookieStore(store);\n return pairs.join('; ');\n},\n set:function(cookieStr){\n if(!cookieStr)return;\n const parts=String(cookieStr).split(';');\n const first=parts[0].trim();\n const eqIdx=first.indexOf('=');\n if(eqIdx===-1)return;\n const name=first.slice(0,eqIdx).trim();\n const value=first.slice(eqIdx+1).trim();\n let expires=null;\n for(let i=1;i<parts.length;i++){\n const attr=parts[i].trim();\n const lower=attr.toLowerCase();\n if(lower.startsWith('max-age=')){\n const maxAge=parseInt(attr.slice(8),10);\n if(!isNaN(maxAge))expires=Date.now()+maxAge*1000;\n}else if(lower.startsWith('expires=')){\n const parsed=Date.parse(attr.slice(8));\n if(!isNaN(parsed))expires=parsed;\n}\n}\n const store=getCookieStore();\n if(expires!==null&&expires<=Date.now()){\n delete store[name];\n}else{\n store[name]={value:value,expires:expires};\n}\n setCookieStore(store);\n}\n});\n}catch(e){}\n\n if(window.indexedDB){\n const origOpen=window.indexedDB.open.bind(window.indexedDB);\n const origDelete=window.indexedDB.deleteDatabase.bind(window.indexedDB);\n const origDatabases=window.indexedDB.databases?window.indexedDB.databases.bind(window.indexedDB):null;\n\n function trackIdbName(fullName){\n try{\n const list=JSON.parse(parentLS.getItem(IDB_LIST_KEY)||'[]');\n if(!list.includes(fullName)){\n list.push(fullName);\n parentLS.setItem(IDB_LIST_KEY,JSON.stringify(list));\n}\n}catch(e){}\n}\n\n window.indexedDB.open=function(name,version){\n const scopedName=IDB_PREFIX+String(name);\n trackIdbName(scopedName);\n return version!==undefined?origOpen(scopedName,version):origOpen(scopedName);\n};\n window.indexedDB.deleteDatabase=function(name){\n const scopedName=IDB_PREFIX+String(name);\n return origDelete(scopedName);\n};\n if(origDatabases){\n window.indexedDB.databases=async function(){\n const dbs=await origDatabases();\n return dbs\n.filter(db=>db.name&&db.name.indexOf(IDB_PREFIX)===0)\n.map(db=>({name:db.name.slice(IDB_PREFIX.length),version:db.version}));\n};\n}\n}\n})();\n<\/script>`}async function clearSingleGameData(e){const t=`zylux_game_${e}_`,n=t+"idb_",o=t+"idb_list";let a=[];try{a=readStoredJSON(o,[]).filter(name=>typeof name==="string"&&name.startsWith(n))}catch(e){}if(window.indexedDB&&"function"==typeof window.indexedDB.databases)try{(await window.indexedDB.databases()).forEach(e=>{e.name&&e.name.startsWith(n)&&!a.includes(e.name)&&a.push(e.name)})}catch(e){}window.indexedDB&&a.length>0&&await Promise.all(a.map(e=>new Promise(t=>{try{const n=window.indexedDB.deleteDatabase(e);n.onsuccess=()=>t(),n.onerror=()=>t(),n.onblocked=()=>t(),setTimeout(t,250)}catch(e){t()}})));const r=[];for(let e=0;e<silkoLocalStorage.length;e++){const n=silkoLocalStorage.key(e);n&&n.startsWith(t)&&r.push(n)}r.forEach(e=>silkoLocalStorage.removeItem(e));const s=[];for(let e=0;e<silkoSessionStorage.length;e++){const n=silkoSessionStorage.key(e);n&&n.startsWith(t)&&s.push(n)}s.forEach(e=>silkoSessionStorage.removeItem(e))}function showViewerToast(e){const t=document.getElementById("viewerToast");t&&(t.textContent=e,t.classList.add("show"),clearTimeout(t._hideTimer),t._hideTimer=setTimeout(()=>{t.classList.remove("show")},2500))}
const SILKO_GAME_CACHE='silko-game-documents-v5';
function gameDocumentKey(id){
 const pageBase=document.baseURI||location.href;
 const root=new URL('./',pageBase);
 return new URL('games/'+encodeURIComponent(String(id)),root).href;
}
async function readCachedGameDocument(id){
 try{const cache=await caches.open(SILKO_GAME_CACHE);const hit=await cache.match(gameDocumentKey(id));return hit?await hit.text():null}catch{return null}
}
async function writeCachedGameDocument(id,html,sourceURL){
 try{
  const cache=await caches.open(SILKO_GAME_CACHE);
  await cache.put(gameDocumentKey(id),new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','X-Silko-Game-Id':String(id),'X-Silko-Source':new URL(sourceURL).origin}}));
 }catch(error){console.warn('Game document could not be cached:',error)}
}

async function openGame(id,skipCount=false,force=false){
 const game=state.games.find(x=>String(x.id)===String(id))||state.tagGames.find(x=>String(x.id)===String(id));
 if(!game)return;
 closeSearchDropdown();stopAutoClicker(false);
 const viewer=document.getElementById('zoneViewer'),frame=document.getElementById('zoneFrame');
 if(!force&&window.__silkoGameCurrentId===String(id)&&viewer.style.display==='flex')return;
 const stats=readUserStats();
 if(stats.timeStart){stats.totalTime+=Math.max(0,Date.now()-stats.timeStart);stats.timeStart=null;}
 if(!skipCount)stats.opens[String(id)]=(Number(stats.opens[String(id)])||0)+1;
 stats.timeStart=Date.now();
 try{silkoLocalStorage.setItem('userStats',JSON.stringify(stats))}catch(storageError){console.warn('Play statistics could not be saved:',storageError)}
 frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-read; clipboard-write; gamepad';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 window.__silkoGameCurrentId=String(id);
 document.getElementById('zoneName').textContent=game.name;document.getElementById('zoneId').textContent=id;
 viewer.style.opacity='0';viewer.style.display='flex';requestAnimationFrame(()=>{viewer.style.opacity='1'});document.body.style.overflow='hidden';updateVirtualControlsVisibility();
 let pageURL=resolveUrl(String(game.url||''));if(pageURL.startsWith('//'))pageURL=new URL(pageURL,document.baseURI||parent.location.href).href;
 try{window.__silkoGameAbortController?.abort()}catch{}
 const loadController=new AbortController();window.__silkoGameAbortController=loadController;
 const loadTimeout=setTimeout(()=>loadController.abort(),45000);
 const token=(window.__silkoGameLoadToken||0)+1;window.__silkoGameLoadToken=token;
 try{const previousURL=new URL(location.href);previousURL.searchParams.set('id',id);history.pushState(null,'',previousURL.toString())}catch(routeError){console.debug('Game history state is unavailable in this host:',routeError)}
 try{parent.silkoSetGameRoute?.(id,window.frameElement)}catch{}
 try{
  if(!/^https?:\/\//i.test(pageURL)||pageURL.includes('{'))throw Error('Invalid game address');
  // Prefer a stored per-game document, refresh it through the configured proxy,
  // and fall back to the cached document if the network or proxy is unavailable.
  let sourceHTML=await readCachedGameDocument(id),networkError=null;
  try{
   const res=await fetch(pageURL,{cache:'no-store',signal:loadController.signal});
   if(!res.ok)throw Error('The game file returned error '+res.status);
   sourceHTML=await res.text();
   await writeCachedGameDocument(id,sourceHTML,pageURL);
  }catch(error){networkError=error;if(!sourceHTML)throw error;console.warn('Using the cached game document:',networkError)}
  const html=await gameHtml(sourceHTML,pageURL);
  if(window.__silkoGameLoadToken!==token)return;
  const fresh=frame.cloneNode();fresh.removeAttribute('src');document.getElementById('zoneFrame').replaceWith(fresh);
  const doc=fresh.contentDocument;doc.open();doc.write(injectSandboxIntoHtml(html,id));doc.close();
 }catch(error){
  if(window.__silkoGameLoadToken!==token)return;
  // Some hosts reject cross-origin fetch() but still permit direct navigation.
  // After proxy and cached-document attempts fail, let the browser run the game
  // directly in its own iframe rather than leaving the player blank.
  if(/^https?:\/\//i.test(pageURL)&&!pageURL.includes('{')){
   try{
    const oldFrame=document.getElementById('zoneFrame');
    const directFrame=oldFrame.cloneNode();directFrame.removeAttribute('srcdoc');directFrame.removeAttribute('src');
    let settled=false;
    const directTimer=setTimeout(()=>{if(settled||window.__silkoGameLoadToken!==token)return;settled=true;closeZone();showGlobalToast('The game did not load directly. Check the game link.',true)},30000);
    directFrame.onload=()=>{if(settled||window.__silkoGameLoadToken!==token)return;settled=true;clearTimeout(directTimer);showGlobalToast('Proxy unavailable. Game opened directly.',false)};
    directFrame.onerror=()=>{if(settled||window.__silkoGameLoadToken!==token)return;settled=true;clearTimeout(directTimer);closeZone();showGlobalToast('The game could not be opened.',true)};
    oldFrame.replaceWith(directFrame);directFrame.src=pageURL;
    showGlobalToast('Proxy could not load this game. Trying direct launch…',false);
    return;
   }catch(directError){console.warn('Direct game launch also failed:',directError)}
  }
  console.error('Game launch failed:',error);closeZone();showGlobalToast(error.message||'The game could not be opened.',true);
 }finally{clearTimeout(loadTimeout);if(window.__silkoGameAbortController===loadController)window.__silkoGameAbortController=null}
}
function getGamepadBridgeScript(){return `<script>(function(){const virtual={axes:[0,0,0,0],buttons:Array.from({length:20},()=>({pressed:false,value:0}))};window.addEventListener('message',function(e){if(!e.data||e.data.type!=='zylux_gamepad')return;if(Array.isArray(e.data.axes))virtual.axes=e.data.axes;if(Array.isArray(e.data.buttons))virtual.buttons=e.data.buttons;});const original=navigator.getGamepads?navigator.getGamepads.bind(navigator):null;try{Object.defineProperty(navigator,'getGamepads',{configurable:true,value:function(){let pads=[];try{pads=original?Array.from(original()||[]):[]}catch(e){}pads[0]={id:'Silko Virtual Controller',index:0,connected:true,timestamp:performance.now(),mapping:'standard',axes:virtual.axes,buttons:virtual.buttons};return pads;}});}catch(e){}})();<\/script>`}
function injectSandboxIntoHtml(html,id){const add=getGameSandboxScript(id)+getGamepadBridgeScript();return/<head[^>]*>/i.test(html)?html.replace(/<head[^>]*>/i,m=>m+add):add+html}
// Every game resource is fetched by the proxy and handed to the game as a local blob.
const gameAssets=new Map(),gameAssetObjectURLs=new Set(),assetTypes={js:'text/javascript',mjs:'text/javascript',css:'text/css',wasm:'application/wasm',svg:'image/svg+xml',html:'text/html'};
window.silkoGameFetch=async(url,options={})=>window.fetch(url,options);
async function rewriteGameCss(css,baseURL){
 const urlPattern=/url\(\s*(['"]?)(?!data:|blob:|#)([^'")]+)\1\s*\)/gi;
 for(const [all,,ref] of [...css.matchAll(urlPattern)]){
  let resolved;try{resolved=new URL(ref.trim(),baseURL)}catch{continue}
  if(!/^https?:$/.test(resolved.protocol))continue;
  const replacement=await window.silkoAsset(resolved.href).catch(()=>resolved.href);
  css=css.replace(all,`url("${replacement}")`);
 }
 const importPattern=/@import\s+(?!url\s*\()(['"])([^'"]+)\1/gi;
 for(const [all,quote,ref] of [...css.matchAll(importPattern)]){
  let resolved;try{resolved=new URL(ref.trim(),baseURL)}catch{continue}
  if(!/^https?:$/.test(resolved.protocol))continue;
  const replacement=await window.silkoAsset(resolved.href).catch(()=>resolved.href);
  css=css.replace(all,`@import ${quote}${replacement}${quote}`);
 }
 return css;
}
window.silkoAsset=url=>{url=String(url);if(!gameAssets.has(url)){const task=(async()=>{const r=await fetch(url);if(!r.ok)throw Error('Asset error '+r.status);const ext=new URL(url).pathname.split('.').pop().toLowerCase();let data=await r.blob();
  if(ext==='css'){const css=await rewriteGameCss(await data.text(),url);data=new Blob([css],{type:'text/css'})}
  const objectURL=URL.createObjectURL(new Blob([data],{type:assetTypes[ext]||data.type}));gameAssetObjectURLs.add(objectURL);return objectURL})();gameAssets.set(url,task);task.catch(()=>gameAssets.delete(url))}return gameAssets.get(url)};
function clearGameAssetURLs(){for(const url of gameAssetObjectURLs)URL.revokeObjectURL(url);gameAssetObjectURLs.clear();gameAssets.clear()}
async function gameHtml(html,pageURL){
 const doc=new DOMParser().parseFromString(html,'text/html');
 let base=doc.querySelector('base[href]');const root=base?new URL(base.getAttribute('href'),pageURL).href:pageURL;
 if(!base){base=doc.createElement('base');doc.head.prepend(base)}base.href=root;
 await Promise.all([...doc.querySelectorAll("script[src],img[src],audio[src],video[src],source[src],track[src],input[src],link[rel~=\'stylesheet\'][href],link[rel~=\'icon\'][href],link[rel~=\'preload\'][href],link[rel~=\'modulepreload\'][href]")].map(async el=>{
  const key=el.tagName==='LINK'?'href':'src';let url;try{url=new URL(el.getAttribute(key),root)}catch{return}
  if(!/^https?:$/.test(url.protocol))return;el.removeAttribute('integrity');
  if(el.tagName==='SCRIPT'&&el.type==='module')el.setAttribute(key,await parent.silkoProxyURL(url.href).catch(()=>url.href));
  else el.setAttribute(key,await window.silkoAsset(url.href).catch(()=>url.href))}));
 await Promise.all([...doc.querySelectorAll('iframe[src],object[data],embed[src],form[action],video[poster]')].map(async el=>{
  const key=el.tagName==='OBJECT'?'data':el.tagName==='FORM'?'action':el.tagName==='VIDEO'?'poster':'src';
  let url;try{url=new URL(el.getAttribute(key),root)}catch{return}
  if(!/^https?:$/.test(url.protocol))return;
  el.setAttribute(key,await parent.silkoProxyURL(url.href).catch(()=>url.href));
 }));
 await Promise.all([...doc.querySelectorAll('style,[style]')].map(async el=>{
  if(el.tagName==='STYLE')el.textContent=await rewriteGameCss(el.textContent,root);
  else el.setAttribute('style',await rewriteGameCss(el.getAttribute('style'),root));
 }));
 await Promise.all([...doc.querySelectorAll('img[srcset],source[srcset]')].map(async el=>{
  const value=el.getAttribute('srcset')||'';if(value.trim().startsWith('data:'))return;
  const entries=value.split(',').map(x=>x.trim()).filter(Boolean);
  const mapped=await Promise.all(entries.map(async entry=>{const m=entry.match(/^(\S+)(\s+.*)?$/);if(!m)return entry;let u;try{u=new URL(m[1],root)}catch{return entry}if(!/^https?:$/.test(u.protocol))return entry;return(await window.silkoAsset(u.href).catch(()=>u.href))+(m[2]||'')}));
  el.setAttribute('srcset',mapped.join(', '));
 }));
 const shim=doc.createElement('script');
 shim.textContent=`(()=>{const web=u=>{try{const a=new URL(u,document.baseURI);return/^https?:$/.test(a.protocol)?a.href:null}catch(e){return null}};
const f=window.fetch.bind(window);window.fetch=async(i,o)=>{const request=i instanceof Request?i:null,u=web(request?request.url:(i&&i.url||i));if(!u)return f(i,o);let options=o||{};if(request){options={method:request.method,headers:request.headers,body:['GET','HEAD'].includes(request.method)?undefined:await request.clone().arrayBuffer(),credentials:'omit',redirect:request.redirect,signal:request.signal,...options}}return typeof parent.silkoGameFetch==='function'?parent.silkoGameFetch(u,options):parent.fetch(u,options)};
const X=XMLHttpRequest.prototype,open=X.open,send=X.send,setHeader=X.setRequestHeader,states=new WeakMap();
X.open=function(m,u,...r){const target=web(u),asyncRequest=r.length===0||r[0]!==false;if(target&&asyncRequest&&parent.parent&&typeof parent.parent.silkoProxyURL==='function'){states.set(this,{method:m,url:target,args:r,headers:[]});return}states.delete(this);return open.call(this,m,u,...r)};
X.setRequestHeader=function(k,v){const s=states.get(this);if(s){s.headers.push([k,v]);return}return setHeader.call(this,k,v)};
X.send=function(body){const s=states.get(this);if(!s)return send.call(this,body);const xhr=this;Promise.resolve(parent.parent.silkoProxyURL(s.url)).catch(()=>s.url).then(proxyURL=>{open.call(xhr,s.method,proxyURL,...s.args);for(const [k,v] of s.headers)setHeader.call(xhr,k,v);send.call(xhr,body)}).catch(()=>xhr.dispatchEvent(new Event('error')))};
const NW=window.Worker;if(NW&&!NW.__silko){const W=function(u,o){const t=web(u);if(!t)return new NW(u,o);const m=o&&o.type==='module';const src=m?'import '+JSON.stringify(t)+';':'importScripts('+JSON.stringify(t)+');';return new NW(URL.createObjectURL(new Blob([src],{type:'text/javascript'})),o)};W.prototype=NW.prototype;W.__silko=1;window.Worker=W}
if(window.WebAssembly){for(const n of ['instantiateStreaming','compileStreaming']){const orig=WebAssembly[n];if(!orig)continue;WebAssembly[n]=async function(r,i){const res=await r;const c=res.clone();try{return await orig.call(WebAssembly,res,i)}catch(e){const buf=await c.arrayBuffer();return n==='compileStreaming'?WebAssembly.compile(buf):WebAssembly.instantiate(buf,i)}}}}
for(const C of [HTMLImageElement,HTMLScriptElement,HTMLMediaElement,HTMLSourceElement,HTMLIFrameElement]){const d=Object.getOwnPropertyDescriptor(C.prototype,'src');if(!d||!d.set)continue;Object.defineProperty(C.prototype,'src',{...d,set(v){const u=web(v);if(!u)return d.set.call(this,v);const p=this instanceof HTMLIFrameElement&&parent.parent?.silkoProxyURL?parent.parent.silkoProxyURL(u):parent.silkoAsset(u);Promise.resolve(p).then(l=>d.set.call(this,l),()=>d.set.call(this,u))}})}})()`;
 base.after(shim);
 return'<!doctype html>'+doc.documentElement.outerHTML;
}
function closeZone(){window.__silkoGameLoadToken=(window.__silkoGameLoadToken||0)+1;try{window.__silkoGameAbortController?.abort()}catch{}window.__silkoGameAbortController=null;window.__silkoGameCurrentId=null;const z=document.getElementById("zoneFrame");if(z)z.onload=null;stopAutoClicker(!1);const touchLayer=document.getElementById("touchControls");if(touchLayer)touchLayer.style.display="none";if(typeof vPad!=="undefined"){vPad.axes=[0,0,0,0];vPad.buttons=Array.from({length:20},()=>({pressed:false,value:0}));sendGamepadState();}if(typeof activeJoyKeys!=="undefined")activeJoyKeys.clear();const e=readUserStats();if(e.timeStart){const t=Math.max(0,Date.now()-e.timeStart);e.totalTime=(e.totalTime||0)+t;e.timeStart=null;try{silkoLocalStorage.setItem("userStats",JSON.stringify(e))}catch(storageError){console.warn('Play time could not be saved:',storageError)}}const t=document.getElementById("zoneViewer");t.style.opacity="0",setTimeout(()=>{t.style.display="none",document.getElementById("zoneFrame").onload=null,document.getElementById("zoneFrame").src="about:blank",clearGameAssetURLs(),document.body.style.overflow=""},300);try{const n=new URL(window.location);n.searchParams.delete("id");history.pushState(null,"",n.toString())}catch(routeError){console.debug('Game history state is unavailable in this host:',routeError)}try{parent.silkoSetGameRoute?.("",window.frameElement)}catch{}}async function restartZone(){stopAutoClicker(!1);const e=document.getElementById("zoneId").textContent;if(!e)return;const t=isNaN(Number(e))?e:Number(e),n=document.getElementById("zoneFrame"),o=document.getElementById("zoneName").textContent||"Game";n&&(n.onload=null,n.src="about:blank"),await new Promise(e=>setTimeout(e,80)),await clearSingleGameData(t),showViewerToast(`Cleared save&cookies for ${o}.Reloading...`),await openGame(t,true,true)}function openModal(e,t){document.getElementById("modalTitle").textContent=e,document.getElementById("modalContent").innerHTML=t;const n=document.getElementById("modalOverlay");n.style.display="flex",setTimeout(()=>n.classList.add("open"),10)}function closeModal(){const e=document.getElementById("modalOverlay");e.classList.remove("open"),setTimeout(()=>{e.style.display="none"},300)}function getPlayedGamesList(){
 const stats=readUserStats();
 const opens=stats.opens;
 const known=new Map();
 [...state.games,...state.tagGames].forEach(game=>{if(game&&game.id!==undefined&&game.id!==null)known.set(String(game.id),game)});
 const ids=new Set(Object.keys(opens).filter(id=>Number(opens[id])>0));
 for(const id of known.keys()){
  const prefix=`zylux_game_${id}_`;
  for(let i=0;i<silkoLocalStorage.length;i++){
   const key=silkoLocalStorage.key(i);
   if(key&&key.startsWith(prefix)){ids.add(id);break}
  }
 }
 const result=[];
 ids.forEach(id=>{
  const game=known.get(id);if(!game)return;
  const prefix=`zylux_game_${id}_`;let hasSave=false;
  for(let i=0;i<silkoLocalStorage.length;i++){const key=silkoLocalStorage.key(i);if(key&&key.startsWith(prefix)){hasSave=true;break}}
  result.push({game,plays:Number(opens[id])||1,hasSave});
 });
 return result;
}function renderPlayedGamesSaveList(){const e=document.getElementById("playedGamesSaveList");if(!e)return;const t=getPlayedGamesList();0!==t.length?e.innerHTML=t.map(e=>`\n<div class="played-save-item">\n<div class="played-save-info">\n<img data-silko-src="${escapeHtml(resolveUrl(e.game.cover))}"class="played-save-thumb"loading="lazy"onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect width=%221%22 height=%221%22 fill=%22%23333%22/%3E%3C/svg%3E'">\n<div class="played-save-meta">\n<div class="played-save-name">${escapeHtml(e.game.name)}</div>\n<div class="played-save-sub">${e.hasSave?"Save data active":"Played"}• ${e.plays}${1===e.plays?"play":"plays"}</div>\n</div>\n</div>\n<button class="played-save-reset"onclick="resetSingleGameFromSettings(${gameIdArg(e.game.id)})"title="Clear save &amp; cookies for ${escapeHtml(e.game.name)}">Reset</button>\n</div>\n`).join(""):e.innerHTML='<div style="text-align: center; padding: 0.75rem; font-size: 0.85rem; color: var(--text-dim);">No games played yet. Play a game to create save data!</div>'}async function resetSingleGameFromSettings(e){await clearSingleGameData(e),renderPlayedGamesSaveList(),showGlobalToast("Save & cookies cleared for game.")}function openSettings(){const isFocus=silkoLocalStorage.getItem("focusMode")==="true";openModal("Settings",`
<div>
<h3 style="margin-top:0;margin-bottom:.45rem;color:var(--text-main);">Save Data (Played Games)</h3>
<p class="settings-note">Game progress is saved automatically in this browser. Export copies supported save data for backup.</p>
<div id="playedGamesSaveList" class="played-saves-list"></div>
<div class="setting-row" style="display:flex;gap:.75rem;margin-bottom:0;flex-wrap:wrap;">
<button class="settings-button" onclick="saveData()">Download Current Save</button>
<button class="settings-button" onclick="document.getElementById('importFile').click()">Upload Save</button>
</div>
</div>
<div style="margin-top:1.5rem;padding-top:1.5rem;border-top:1px solid var(--border);">
<h3 style="margin-bottom:1rem;color:var(--text-main);">Appearance &amp; Behavior</h3>
<div class="setting-row">
<div style="display:flex;flex-direction:column;gap:.2rem;"><span class="setting-label">Focus Mode</span><span style="font-size:.75rem;color:var(--text-dim);">Hides the header and featured area and gives the game grid more room.</span></div>
<div class="toggle-switch ${isFocus ? "active" : ""}" onclick="toggleFocusMode(this)" role="switch" aria-checked="${isFocus}"></div>
</div>
<div class="setting-row">
<span class="setting-label">Close Prevention Popup</span>
<div class="toggle-switch ${"false"!==silkoLocalStorage.getItem("closePreventionEnabled")?"active":""}" onclick="toggleClosePrevention(this)" role="switch"></div>
</div>
</div>
`),renderPlayedGamesSaveList()}function toggleFocusMode(e){let isActive;if(e){isActive=!e.classList.contains("active");e.classList.toggle("active",isActive);}else{isActive=false;document.querySelectorAll(".toggle-switch").forEach(t=>t.classList.remove("active"));}
silkoLocalStorage.setItem("focusMode",isActive);document.body.classList.toggle("focus-mode",isActive);updateVirtualControlsVisibility();}
function openChangelog(){openModal("Changelog & Updates",`<div style="color: var(--text-muted); font-size: 0.95rem;"><h4 style="color: var(--text-main); margin-bottom: 0.5rem; font-size: 1.1rem;">v1.2-Mobile Support</h4><ul style="padding-left: 1.2rem; margin-bottom: 1.5rem; line-height: 1.6;"><li><strong>Touch Controls:</strong>Automatic Virtual Joystick&D-Pad mapping overlays for touch devices when playing games!</li></ul></div>`);}
async function saveData(){const e=getPlayedGamesList();if(0===e.length)return void showGlobalToast("No played games found! Play a game first before downloading save data.",!0);showGlobalToast("Exporting save data for your played games...");const t=e.map(e=>String(e.game.id)),n={},o={},a=readUserStats();t.forEach(e=>{o[e]=a.opens&&a.opens[e]?a.opens[e]:1;const t=`zylux_game_${e}_`,r={},s={};for(let e=0;e<silkoLocalStorage.length;e++){const n=silkoLocalStorage.key(e);n&&n.startsWith(t)&&(r[n]=silkoLocalStorage.getItem(n))}for(let e=0;e<silkoSessionStorage.length;e++){const n=silkoSessionStorage.key(e);n&&n.startsWith(t)&&(s[n]=silkoSessionStorage.getItem(n))}n[e]={localStorage:r,sessionStorage:s}});const r={version:2,playedIds:t,userStats:{opens:o},saves:n},s=document.createElement("a");s.href=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:"application/octet-stream"})),s.download=`Silko_Save_${Date.now()}.data`,document.body.appendChild(s),s.click(),document.body.removeChild(s)}async function loadData(event){
 const input=event&&event.target;
 const file=input&&input.files&&input.files[0];
 if(!file)return;
 if(file.size>25*1024*1024){showGlobalToast("Save file is too large (25 MB maximum).",true);input.value="";return}
 const loader=document.getElementById("saveUploadLoader");
 if(loader){loader.style.display="flex";setTimeout(()=>loader.classList.add("open"),10)}
 const reader=new FileReader();
 reader.onload=async function(loadEvent){
  try{
   const data=JSON.parse(loadEvent.target.result);
   const safeId=id=>isSafeGameId(id);
   const isPlainObject=value=>value&&typeof value==="object"&&!Array.isArray(value);
   let imported=0;
   const applyScopedEntries=(storage,entries,prefix)=>{
    if(!isPlainObject(entries))return;
    Object.entries(entries).forEach(([key,value])=>{
     if(key.startsWith(prefix)&&typeof value==="string"&&value.length<=5*1024*1024){storage.setItem(key,value);imported++}
    });
   };
   const storedStats=readUserStats();
   const stats=isPlainObject(storedStats)?storedStats:{opens:{}};
   stats.opens=isPlainObject(stats.opens)?stats.opens:{};
   if(data&&data.version===2&&isPlainObject(data.saves)){
    for(const [id,entry] of Object.entries(data.saves)){
     if(!safeId(id)||!isPlainObject(entry))continue;
     imported++;
     const prefix=`zylux_game_${id}_`;
     applyScopedEntries(silkoLocalStorage,entry.localStorage||entry.silkoLocalStorage,prefix);
     applyScopedEntries(silkoSessionStorage,entry.sessionStorage||entry.silkoSessionStorage,prefix);
     const count=Number(data.userStats&&data.userStats.opens&&data.userStats.opens[id]);
     if(Number.isFinite(count)&&count>=0)stats.opens[id]=Math.max(Number(stats.opens[id])||0,count);
    }
    stats.timeStart=null;
    silkoLocalStorage.setItem("userStats",JSON.stringify(stats));
   }else if(data&&isPlainObject(data)){
    if(isPlainObject(data.localStorage)){
     for(const [key,value] of Object.entries(data.localStorage)){
      const match=key.match(/^zylux_game_([A-Za-z0-9_.-]{1,80})_/);
      if(match&&typeof value==="string"&&value.length<=5*1024*1024){silkoLocalStorage.setItem(key,value);imported++}
      else if(key==="favorites"&&Array.isArray(value)){silkoLocalStorage.setItem("favorites",JSON.stringify(value.filter(id=>safeId(id)).slice(0,500)));imported++}
      else if(key==="userStats"&&typeof value==="string"){
       try{const legacyStats=JSON.parse(value);if(isPlainObject(legacyStats)&&isPlainObject(legacyStats.opens)){Object.entries(legacyStats.opens).forEach(([id,count])=>{const n=Number(count);if(safeId(id)&&Number.isFinite(n)&&n>=0)stats.opens[id]=Math.max(Number(stats.opens[id])||0,n)});imported++}}catch{}
      }
     }
    }
    if(isPlainObject(data.sessionStorage)){
     for(const [key,value] of Object.entries(data.sessionStorage))if(/^zylux_game_[A-Za-z0-9_.-]{1,80}_/.test(key)&&typeof value==="string"&&value.length<=5*1024*1024){silkoSessionStorage.setItem(key,value);imported++}
    }
    if(isPlainObject(data.userStats)&&isPlainObject(data.userStats.opens)){
     Object.entries(data.userStats.opens).forEach(([id,count])=>{const n=Number(count);if(safeId(id)&&Number.isFinite(n)&&n>=0)stats.opens[id]=Math.max(Number(stats.opens[id])||0,n)});
     stats.timeStart=null;silkoLocalStorage.setItem("userStats",JSON.stringify(stats));if(Object.keys(data.userStats.opens).some(id=>safeId(id)&&Number.isFinite(Number(data.userStats.opens[id]))&&Number(data.userStats.opens[id])>=0))imported++;
    }
   }else throw Error("Unsupported save format");
   if(imported===0)throw Error("The save file did not contain any supported game data.");
   location.reload();
  }catch(error){
   if(loader){loader.classList.remove("open");setTimeout(()=>{loader.style.display="none"},300)}
   console.warn("Save import failed:",error);
   showGlobalToast("Failed to import save file: invalid or unsupported format.",true);
  }finally{input.value=""}
 };
 reader.onerror=()=>{if(loader){loader.classList.remove("open");loader.style.display="none"}showGlobalToast("Could not read the selected save file.",true);input.value=""};
 reader.readAsText(file);
}function toggleSection(e,t){const n=document.getElementById(e),o=t.querySelector(".collapse-arrow");"none"===n.style.display?(n.style.display="grid",o.style.transform="rotate(0deg)"):(n.style.display="none",o.style.transform="rotate(-90deg)")}function toggleClosePrevention(e){const t=!e.classList.contains("active");t?silkoLocalStorage.removeItem("closePreventionEnabled"):silkoLocalStorage.setItem("closePreventionEnabled","false"),e.classList.toggle("active"),t?window.addEventListener("beforeunload",beforeUnloadHandler):window.removeEventListener("beforeunload",beforeUnloadHandler)}function beforeUnloadHandler(e){return e.preventDefault(),e.returnValue="",""}function waitForSwiper(){"undefined"!=typeof Swiper?init():setTimeout(waitForSwiper,50)}"false"!==silkoLocalStorage.getItem("closePreventionEnabled")&&window.addEventListener("beforeunload",beforeUnloadHandler),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",waitForSwiper):waitForSwiper();
  
