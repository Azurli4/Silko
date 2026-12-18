const WISPS=['ws://127.0.0.1:8080/'];
const $=id=>document.getElementById(id),base=new URL('./',location.href).pathname;
// The engine copies these functions into proxied pages, so each must be self-contained.
const codec={encode:function(s){if(!s)return s;const k=[122,107,51,57,49,51,120,111,114];return[...new TextEncoder().encode(s)].map((b,i)=>(b^k[i%9]).toString(16).padStart(2,'0')).join('')},
 decode:function(s){if(!s)return s;const k=[122,107,51,57,49,51,120,111,114];return new TextDecoder().decode(Uint8Array.from(s.match(/../g)||[],(h,i)=>parseInt(h,16)^k[i%9]))}};
let engine,transport,starting,registration,routeSetup,tabs=[],at=0;
const tab=()=>tabs[at];
function status(t,retry){$('status').hidden=!t;$('msg').textContent=t;$('retry').hidden=!retry}
const limit=(p,ms,what)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms,Error(what+' timed out')))]);
const ENGINE_ASSET_CDN='https://cdn.jsdelivr.net/gh/zaka13alt/assets2026@9a503c9fa698772dbaf4ce1432c888953cb8f9d6/';
const ENGINE_ASSET_MIRRORS=[ENGINE_ASSET_CDN,'https://gcore.jsdelivr.net/gh/zaka13alt/assets2026@9a503c9fa698772dbaf4ce1432c888953cb8f9d6/','https://rawcdn.githack.com/zaka13alt/assets2026/9a503c9fa698772dbaf4ce1432c888953cb8f9d6/','https://raw.githubusercontent.com/zaka13alt/assets2026/9a503c9fa698772dbaf4ce1432c888953cb8f9d6/'];
const ENGINE_ASSET_SRI={
 'assets2026/3euG74Zc.js':'sha384-5f3eztXfU+IgsiKbLKxKYHBPaHu5MpAyxOW4nxnxwCYt7WDsUqMXrj3ImIIaxDaT',
 'assets2026/xNHsqV3x.js':'sha384-ShnMWkdFrAMx3j/mHo8HT981dwrlSv7BxFYBu9zOJF7F7a17cS3XvPg+/qcSklI+',
 'assets2026/C22VhTU9.js':'sha384-0pVsn708rHcUE0epDviKaiO9ZXGBYpJivY0PmyLCpTIiGTFITRpoZ0XJpOP1TAzS'
};
const engineAsset=src=>ENGINE_ASSET_CDN+src;
const engineScriptLoads=new Map();
const script=src=>{
 if(engineScriptLoads.has(src))return engineScriptLoads.get(src);
 const task=(async()=>{let lastError;for(const mirror of ENGINE_ASSET_MIRRORS){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=mirror+src;s.async=false;s.crossOrigin='anonymous';if(ENGINE_ASSET_SRI[src])s.integrity=ENGINE_ASSET_SRI[src];s.onload=()=>ok();s.onerror=()=>{s.remove();no(Error('Engine source unavailable: '+mirror+src))};document.head.append(s)});return}catch(error){lastError=error}}throw lastError||Error('An engine file failed to download: '+src)})();
 engineScriptLoads.set(src,task);task.catch(()=>engineScriptLoads.delete(src));return task;
};
const probe=u=>new Promise((ok,no)=>{const w=new WebSocket(u),t=setTimeout(()=>{w.close();no()},6000);w.onopen=()=>{clearTimeout(t);w.close();ok(u)};w.onerror=()=>{clearTimeout(t);no()}});
async function ensureRoutes(){
 if(!navigator.serviceWorker)throw Error('Open Silko from an HTTPS address in a normal browser window');
 if(!routeSetup){const sw=navigator.serviceWorker;routeSetup=(async()=>{await sw.register(base+'sw.js?v=20261218-4',{scope:base,type:'module',updateViaCache:'none'});registration=await limit(sw.ready,12000,'Service worker');if(!sw.controller)await limit(new Promise(r=>sw.addEventListener('controllerchange',r,{once:true})),7000,'Service worker control');return registration})().catch(error=>{routeSetup=null;throw error})}
 return routeSetup;
}
async function start(){
 status('Starting browser engine…');
 const probing=Promise.all(WISPS.map(async endpoint=>{const t=performance.now();try{await probe(endpoint);return{endpoint,ms:performance.now()-t}}catch{return null}}));
 const reg=await ensureRoutes();
 for(const f of ['3euG74Zc','xNHsqV3x','C22VhTU9'])await limit(script('assets2026/'+f+'.js'),120000,'Engine download');
 status('Connecting to a proxy server…');
 const {Ep082Transport}=await limit((async()=>{let error;for(const mirror of ENGINE_ASSET_MIRRORS){try{return await import(mirror+'assets2026/Oab32X7.js')}catch(e){error=e}}throw error||Error('Transport module unavailable')})(),150000,'Engine download');
 let last='';try{last=localStorage.silko_wisp||''}catch{}
 const candidates=(await probing).filter(Boolean).sort((a,b)=>(b.endpoint===last)-(a.endpoint===last)||a.ms-b.ms).map(x=>x.endpoint);
 if(!candidates.length)throw Error('No proxy server is reachable');
 let lastProxyError=null;
 // Two passes: first only servers that prove they can fetch a page, then (if none do)
 // any server whose tunnel connects, so a flaky test URL can never block startup.
 for(const strict of [true,false]){
 if(engine)break;
 for(const endpoint of candidates){
  try{
   const candidate=new Ep082Transport({w:endpoint});
   await limit(candidate.init(),20000,'Proxy connection');
   if(strict){
    // Any real HTTP answer (even 404 or 204) proves the tunnel reaches the internet.
    // Only network failures and 5xx gateway errors count as unhealthy.
    let health=null;
    for(const testURL of ['https://example.com/','https://www.gstatic.com/generate_204','https://example.org/']){
     try{const check=await limit(candidate.client.fetch(testURL,{method:'GET',headers:{},redirect:'follow'}),10000,'Proxy test');if(check&&Number(check.status)>0&&Number(check.status)<500){health=check;break}try{await check?.body?.cancel()}catch{}}
     catch{}
    }
    if(!health)throw Error('This proxy server cannot retrieve external pages');
    try{await health.body?.cancel()}catch{}
   }
   const controller=new $__476557Controller.Controller({serviceworker:reg.active||(await navigator.serviceWorker.ready).active,transport:candidate,config:{prefix:base+'TxRQenir/',__476557Path:engineAsset('assets2026/3euG74Zc.js'),injectPath:engineAsset('assets2026/tgD2nbJS.js'),wasmPath:engineAsset('assets2026/jCC9IUDB.wasm'),codec}});
   await limit(controller.wait(),30000,'Engine');
   transport=candidate;engine=controller;try{localStorage.silko_wisp=endpoint}catch{}break;
  }catch(error){lastProxyError=error;}
 }
 }
 if(!engine)throw lastProxyError||Error('No working proxy server is reachable');
 status('');
}
function ready(){starting||=start().catch(e=>{starting=0;status(e.message,true);throw e});return starting}
function show(){
 const t=tab();
 for(const [id,active] of [['sHome',t.view==='home'||(t.view==='web'&&!t.localName)],['sGames',t.localName==='g'],['sSet',t.view==='settings'],['sApps',t.view==='apps']]){$(id).classList.toggle('active',active);if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current')}
 for(const x of tabs)if(x.el)x.el.hidden=x!==t||t.view!=='web'||!!t.error;
 $('home').hidden=t.view!=='home';$('settings').hidden=t.view!=='settings';$('apps').hidden=t.view!=='apps';$('error').hidden=t.view!=='web'||!t.error;$('why').textContent=t.error;
 if(document.activeElement!==$('address'))$('address').value=t.view==='web'?t.url:'';
 $('back').disabled=t.view==='home';$('forward').disabled=t.view!=='web';
 $('tabs').replaceChildren(...tabs.map((x,i)=>{const s=document.createElement('span');s.className='tab'+(i===at?' on':'');s.setAttribute('role','presentation');const pick=button(x.title,()=>{at=i;show()});pick.setAttribute('role','tab');pick.setAttribute('aria-selected',String(i===at));pick.setAttribute('aria-controls','main');pick.title=x.title;s.append(pick,button('×',()=>close(i),'Close tab'));return s}),button('+',add,'New tab'));
 $('tabs').setAttribute('role','tablist');
}
function button(text,fn,label){const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(label)b.setAttribute('aria-label',label);return b}
function add(){if(tabs.length>=12){status('You can have up to 12 tabs open.');return}tabs.push({view:'home',url:'',title:'New tab',error:''});at=tabs.length-1;show()}
function stop(t){clearTimeout(t.timer);clearTimeout(t.loadDebounce);t.el?.remove();t.el=t.frame=null;t.error=t.url='';t.localName=''}
function close(i){stop(tabs[i]);tabs.splice(i,1);if(i<at||at===tabs.length)at--;if(!tabs.length){at=0;add()}else show()}
function routeHref(route){const entry=base+'index.html';return route==='g'?entry+'?p=g':route==='settings'?entry+'?p=settings':entry}
function writeRoute(route,mode='push'){if(mode==='none')return;const target=routeHref(route),current=location.pathname+location.search+location.hash;if(current!==target){const state={...(history.state||{}),silkoRoute:route||'home'};history[mode==='replace'?'replaceState':'pushState'](state,'',target)}}
function routeFromLocation(){const p=new URLSearchParams(location.search).get('p');if(['g','settings','ai'].includes(p))return p;let part=location.pathname.startsWith(base)?location.pathname.slice(base.length):location.pathname;part=part.replace(/^\/+|\/+$/g,'').replace(/\/index\.html$/,'');if(part==='g'||/^games\/[A-Za-z0-9_.-]+$/.test(part))return 'g';return 'home'}
function gameIdFromLocation(){const q=new URLSearchParams(location.search).get('id');if(q)return q;const part=location.pathname.startsWith(base)?location.pathname.slice(base.length):location.pathname;const m=part.replace(/^\/+|\/+$/g,'').match(/^games\/([A-Za-z0-9_.-]+)$/);return m?m[1]:''}
function view(v,historyMode='push'){writeRoute(v==='settings'?'settings':'home',historyMode);const t=tab();stop(t);t.view=v;t.title=v==='settings'?'Settings':v==='apps'?'Apps':'New tab';status(engine?'':$('msg').textContent,!engine&&!starting);show()}
function fail(t,why){clearTimeout(t.timer);t.error=why;t.title='Not loaded';if(t===tab())status('');if(t.game){broken.add(t.game);filter()}show()}
async function open(url,game,force=false){
 writeRoute('home','push');const t=tab();
 if(!force&&t.view==='web'&&t.url===url&&t.el&&!t.error){show();return}
 stop(t);Object.assign(t,{view:'web',url,title:'Loading…',game,from:game?'games':'home'});show();
 const el=t.el=document.createElement('iframe');el.title='Web page';el.hidden=true;el.sandbox='allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-pointer-lock allow-popups';el.allow='autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-read; clipboard-write; gamepad';el.allowFullscreen=true;el.referrerPolicy='strict-origin-when-cross-origin';$('main').prepend(el);
 try{await ready();if(t.el!==el)return;
  t.frame=engine.createFrame(el,{plugins:[]});el.onload=()=>{clearTimeout(t.loadDebounce);t.loadDebounce=setTimeout(()=>{if(t.el===el)loaded(t,el)},140)};
  t.timer=setTimeout(fail,30000,t,'The page did not respond in 30 seconds.');show();t.frame.go(url)}
 catch(e){if(t.el===el)fail(t,e.message+'.')}
}
function loaded(t,el){
 let w,code,d;try{w=el.contentWindow;if(!w.location.pathname.startsWith(base+'TxRQenir/'))return;d=el.contentDocument;code=w.performance.getEntriesByType('navigation')[0]?.responseStatus}catch{return fail(t,'This page could not be displayed.')}
 if(code>=400)return fail(t,'The page was not loaded (error '+code+').');
 if(!d.body||(!d.body.childElementCount&&!d.body.textContent.trim()))return fail(t,'The page came back empty.');
 clearTimeout(t.timer);t.error='';d.addEventListener('click',e=>{const a=e.target.closest?.('a[target=_blank]');if(a)a.target='_self'},true);
 t.title=d.title||new URL(t.url).hostname;show();
}
function go(v){v=v.trim();if(!v)return;if(/^\/g\/?$/.test(v))return local('g');if(badText(v)||badUrl(v))return silkoAlarm();
 open(/^https?:\/\//i.test(v)?v:/^\S+\.\S{2,}$/.test(v)?'https://'+v:'https://duckduckgo.com/?q='+encodeURIComponent(v))}
setInterval(()=>{for(const t of tabs){try{const p=t.el?.contentWindow.location.pathname;if(!t.frame||t.error||!p?.startsWith(base+'TxRQenir/'))continue;
 const url=codec.decode(p.slice(new URL(t.frame.prefix,location.href).pathname.length))+t.el.contentWindow.location.search;
 if(!/^https?:/.test(url)||url===t.url)continue;if(badUrl(url)){stop(t);t.view='home';silkoAlarm()}else t.url=url;show()}catch{}}},500);
window.silkoOnBlock=()=>view('home');
$('address').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();go(e.target.value)}};
$('homeBtn').onclick=()=>view('home');
$('back').onclick=()=>{const t=tab(),n=t.el?.contentWindow.navigation;if(!t.error&&n?.canGoBack)n.back();else view(t.view==='web'?t.from:'home')};
$('forward').onclick=()=>{const n=tab().el?.contentWindow.navigation;if(n?.canGoForward)n.forward()};
$('reload').onclick=()=>{const t=tab();if(t.url.startsWith('/'))local(t.url.slice(1),true);else if(t.view==='web')open(t.url,t.game,true)};
$('again').onclick=()=>open(tab().url,tab().game,true);
$('retry').onclick=()=>ready().catch(()=>{});
for(const[name,url,icon]of [["YouTube", "https://youtube.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>YouTube</title><path d=\"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z\"/></svg>"], ["GitHub", "https://github.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>GitHub</title><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>"], ["Discord", "https://discord.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Discord</title><path d=\"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z\"/></svg>"], ["Twitter", "https://twitter.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>X</title><path d=\"M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z\"/></svg>"], ["GeForce", "https://play.geforcenow.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>NVIDIA</title><path d=\"M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z\"/></svg>"], ["Netflix", "https://netflix.com", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Netflix</title><path d=\"M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z\"/></svg>"], ["Twitch", "https://twitch.tv", "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Twitch</title><path d=\"M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z\"/></svg>"]]){const b=button('',()=>go(url));b.innerHTML=icon;b.append(name);$('tiles').append(b)}
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function clearParticles(root) {
  root.querySelectorAll(":scope > i").forEach(node => node.remove());
}

function createEffectParticles(root, effect) {
  clearParticles(root);
  if (effect !== "ember" && effect !== "orbital") return;

  const preview = root.classList.contains("prev");
  const rect = root.getBoundingClientRect();
  // Hidden settings panels have zero-size geometry. Their previews are built
  // now, then their particles are created after the panel becomes visible.
  if (!rect.width || !rect.height) return;

  const height = rect.height;
  const count = preview ? 16 : 38;

  if (effect === "ember") {
    const colors = ["#ffb347", "#ff8a3d", "#ffd27a", "#ff6338"];
    for (let index = 0; index < count; index++) {
      const particle = document.createElement("i");
      const duration = randomBetween(preview ? 1.05 : 1.7, preview ? 1.55 : 2.45);
      particle.style.cssText = [
        `--x:${randomBetween(2, 98)}%`,
        `--bottom:${randomBetween(0, preview ? 8 : 5)}%`,
        `--drift:${randomBetween(-42, 42) * (preview ? .45 : 1)}px`,
        `--rise:${-randomBetween(preview ? 22 : 90, preview ? 64 : Math.max(180, height * .48))}px`,
        `--duration:${duration.toFixed(2)}s`,
        `--delay:${randomBetween(0, preview ? .28 : .55).toFixed(2)}s`,
        `--size:${randomBetween(preview ? 1.5 : 2, preview ? 3 : 5.5).toFixed(1)}px`,
        `--ember-color:${colors[Math.floor(Math.random() * colors.length)]}`
      ].join(";");
      root.append(particle);
    }
    return;
  }

  const mark = root.querySelector(".brand-mark");
  if (!mark) return;
  const markRect = mark.getBoundingClientRect();
  const centerX = markRect.left + markRect.width / 2 - rect.left;
  const centerY = markRect.top + markRect.height / 2 - rect.top;
  const width = rect.width;
  const maxRadius = Math.max(40, Math.min(Math.hypot(width, height) * .56, preview ? 82 : 900));
  const orbitalColors = ["#bcd0ff", "#e5edff", "#8eb4ff", "#9ee7ff", "#c8b5ff"];

  for (let index = 0; index < count; index++) {
    const particle = document.createElement("i");
    const size = randomBetween(preview ? 1.8 : 2.2, preview ? 3.5 : 5.2);
    const radius = randomBetween(maxRadius * .58, maxRadius * 1.08);
    const duration = randomBetween(preview ? 1.35 : 2.0, preview ? 1.85 : 2.75);
    particle.style.cssText = [
      `left:${(centerX - size / 2).toFixed(1)}px`,
      `top:${(centerY - size / 2).toFixed(1)}px`,
      `--angle:${randomBetween(0, 360).toFixed(1)}deg`,
      `--spin:${randomBetween(390, 680).toFixed(1)}deg`,
      `--radius:${radius.toFixed(1)}px`,
      `--inner-radius:${(radius * .14).toFixed(1)}px`,
      `--duration:${duration.toFixed(2)}s`,
      `--delay:${randomBetween(0, preview ? .22 : .48).toFixed(2)}s`,
      `--size:${size.toFixed(1)}px`,
      `--orbital-color:${orbitalColors[Math.floor(Math.random() * orbitalColors.length)]}`
    ].join(";");
    root.append(particle);
  }
}

let timer;
function readStoredPrefs(){let old={};try{old=JSON.parse(localStorage.silko_prefs||'{}')||{}}catch{}
 const theme=old.theme==='default'?'silko':old.theme;
 const startup=old.startup||{};
 const apps=old.apps||old.appStartup||{};
 return {theme:['silko','christmas','zylux'].includes(theme)?theme:'silko',snow:true,
  startup:{enabled:startup.enabled!==false,effect:(['type','fade','glow','glitch','ember','orbital'].includes(startup.effect||old.boot)?(startup.effect||old.boot):'type'),duration:Number(startup.duration)||1800},
  apps:{games:{enabled:apps.games?.enabled!==false,effect:apps.games?.effect||'inherit',duration:Number(apps.games?.duration)||0}},os:old.os===true};}
let prefs=readStoredPrefs();
function syncSettingsControls(){
 $('theme').value=prefs.theme;$('osMode').checked=prefs.os;$('startupOn').checked=!!prefs.startup.enabled;
 $('gamesStartupOn').checked=!!prefs.apps.games.enabled;

}
function setFavicon(){
 const christmas='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#10271b"/><circle cx="32" cy="32" r="22" fill="none" stroke="#e4eee7" stroke-width="4"/><path d="M32 12v40M15 22l34 20M49 22L15 42M26 15l6 7 6-7M26 49l6-7 6 7M12 27l9 5-9 5M52 27l-9 5 9 5" stroke="#d64e5d" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`);
 $('fav').href=base+'silko-planet.svg';
}
function apply(){
 try{localStorage.silko_prefs=JSON.stringify(prefs)}catch{}
 document.documentElement.dataset.theme=prefs.theme;document.documentElement.dataset.mode=prefs.os?'os':'';window.silkoReadPreferences?.();$('osClock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});setFavicon();syncSettingsControls();updateSnow();
 for(const t of tabs){try{t.el?.contentWindow.postMessage({type:'silko-settings-updated'},location.origin)}catch{}}
}
const BOOT_EFFECTS=['type','fade','glow','glitch','ember','orbital'],BOOT_MS=2600;let lastBootFx='';
const FX_LABELS={type:'Typewriter',fade:'Soft fade',glow:'Soft glow',glitch:'Chromatic glitch',ember:'Ember ignite',orbital:'Orbital converge'};
// The animation is always random (never the same one twice in a row) and always lasts BOOT_MS.
function pickEffect(){const pool=BOOT_EFFECTS.filter(x=>x!==lastBootFx);return lastBootFx=pool[Math.floor(Math.random()*pool.length)]}
function buildFxGallery(){const g=$('fxGrid');if(!g)return;g.replaceChildren(...BOOT_EFFECTS.map(fx=>{const b=document.createElement('button');b.type='button';b.className='fxtile';b.setAttribute('aria-label','Preview '+FX_LABELS[fx]);const s=document.createElement('span');s.className='fxscreen fx-'+fx;const w=document.createElement('span');w.className='fxword';w.textContent='silko';s.append(w);if(fx==='ember'||fx==='orbital')for(let i=0;i<6;i++)s.append(document.createElement('i'));const l=document.createElement('small');l.textContent=FX_LABELS[fx];b.append(s,l);b.onclick=()=>boot({manual:true,effect:fx});return b}))}
function boot(options={}){
 const b=$('boot');clearTimeout(timer);
 const firstTab=at===0&&tabs[0]===tab();
 if(!options.manual&&(!firstTab||!prefs.startup.enabled)){b.hidden=true;b.className='';b.setAttribute('aria-hidden','true');return}
 if(!options.manual&&!options.themeSwitch){try{if(sessionStorage.getItem('silko_welcome_seen')==='1'){b.hidden=true;return}sessionStorage.setItem('silko_welcome_seen','1')}catch{}}
 b.setAttribute('aria-hidden','false');
 const fx=options.effect||pickEffect(),duration=BOOT_MS;
 $('hello').replaceChildren(...[...(prefs.theme==='zylux'?'zylux':'silko')].map((c,i)=>{const span=document.createElement('span');span.textContent=c;if(fx==='type')span.style.animationDelay=(.16+i*.17)+'s';else span.style.opacity='1';return span}));
 b.querySelectorAll(':scope>i').forEach(n=>n.remove());b.hidden=false;b.className='';void b.offsetWidth;b.classList.add(fx);
 if(fx==='ember'||fx==='orbital')createEffectParticles(b,fx);
 timer=setTimeout(()=>{b.classList.add('done');timer=setTimeout(()=>{b.hidden=true;b.className=''},520)},duration);
}
$('theme').onchange=e=>{const previous=prefs.theme;prefs.theme=e.target.value;apply();if(previous!=='zylux'&&prefs.theme==='zylux'&&at===0)boot({themeSwitch:true})};
$('startupOn').onchange=e=>{prefs.startup.enabled=e.target.checked;apply();if(!prefs.startup.enabled){$('boot').hidden=true;$('boot').setAttribute('aria-hidden','true')}};
$('osMode').onchange=e=>{prefs.os=e.target.checked;apply()};
$('gamesPreview').onclick=()=>local('g',true);
$('gamesStartupOn').onchange=e=>{prefs.apps.games.enabled=e.target.checked;apply()};
$('replay').onclick=()=>boot({manual:true});
buildFxGallery();
const mark=document.querySelector('.sidebar-mark');mark.onclick=()=>view('home');mark.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();view('home')}};
$('updates').onclick=()=>{$('news').hidden=!$('news').hidden;$('updates').setAttribute('aria-expanded',String(!$('news').hidden))};
$('sCollapse').onclick=()=>{const side=$('sidebar'),collapsed=side.dataset.collapsed!=='true';side.dataset.collapsed=String(collapsed);try{localStorage.silko_sidebar_collapsed=String(collapsed)}catch{}$('sCollapse').title=collapsed?'Expand navigation':'Collapse navigation';$('sCollapse').setAttribute('aria-label',$('sCollapse').title)};
try{$('sidebar').dataset.collapsed=localStorage.silko_sidebar_collapsed==='true'?'true':'false'}catch{$('sidebar').dataset.collapsed='false'}
const cv=$('snow'),cx=cv.getContext('2d'),flakes=Array.from({length:76},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.7+.7,s:Math.random()*.55+.35,drift:Math.random()*1.4-.7}));
let snowFrame=0,lastSnowDraw=0,snowDpr=1,snowW=0,snowH=0;
function resizeSnow(){snowDpr=Math.min(window.devicePixelRatio||1,1.5);snowW=innerWidth;snowH=innerHeight;cv.width=Math.round(snowW*snowDpr);cv.height=Math.round(snowH*snowDpr);cx.setTransform(snowDpr,0,0,snowDpr,0,0)}
function snow(ts=0){snowFrame=0;snowFrame=requestAnimationFrame(snow);if(ts-lastSnowDraw<32)return;lastSnowDraw=ts;if(!snowW||!snowH)resizeSnow();cx.clearRect(0,0,snowW,snowH);cx.fillStyle='rgba(246,249,247,.78)';for(const f of flakes){f.y+=f.s*.0015;f.x+=f.drift*.00008;if(f.y>1.02){f.y=-.02;f.x=Math.random()}if(f.x<-.02)f.x=1.02;if(f.x>1.02)f.x=-.02;cx.beginPath();cx.arc(f.x*snowW,f.y*snowH,f.r,0,Math.PI*2);cx.fill()}}
function updateSnow(){if(!snowFrame){resizeSnow();snowFrame=requestAnimationFrame(snow)}}
addEventListener('resize',resizeSnow);
// Embedded pages (/g and /ai) send their requests through the proxy.
const proxyFetchInflight=new Map();
window.silkoFetch=async(url,o={})=>{
 const u=new URL(url);if(!/^https?:$/.test(u.protocol))throw Error('Unsupported proxy URL');
 const method=String(o.method||'GET').toUpperCase(),headers=new Headers(o.headers||{});
 const hasRange=headers.has('range')||headers.has('if-range');
 const bypassCache=['no-store','reload'].includes(String(o.cache||'').toLowerCase());
 const cacheable=method==='GET'&&!hasRange&&!headers.has('authorization')&&!bypassCache;
 let assetCache=null,staleCache=null;
 if(cacheable&&('caches' in window)){
  try{
   assetCache=await caches.open('silko-proxy-assets-v4');
   const hit=await assetCache.match(u.href);
   if(hit){
    const storedAt=Number(hit.headers.get('X-Silko-Cached-At'))||0;
    if(storedAt&&Date.now()-storedAt<24*60*60*1000)return hit.clone();
    staleCache=hit;
   }
  }catch{assetCache=null}
 }
 if(o.signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
 const body=['GET','HEAD'].includes(method)?undefined:o.body??undefined;
 const headerObject=Object.fromEntries(headers.entries());
 const key=method+' '+u.href+' '+JSON.stringify(headerObject),shareable=method==='GET'&&!hasRange&&!bypassCache;
 if(shareable&&proxyFetchInflight.has(key))return (await proxyFetchInflight.get(key)).clone();
 const requestOptions={method,body,headers:headerObject,redirect:o.redirect||'follow'};
 if(o.signal)requestOptions.signal=o.signal;
 const saveResponse=async response=>{
  if(cacheable&&assetCache&&response?.ok&&response.status===200){
   try{
    const cacheHeaders=new Headers(response.headers);cacheHeaders.set('X-Silko-Cached-At',String(Date.now()));
    await assetCache.put(u.href,new Response(response.clone().body,{status:response.status,statusText:response.statusText,headers:cacheHeaders}));
    const keys=await assetCache.keys();while(keys.length>800){await assetCache.delete(keys.shift())}
   }catch{}
  }
  return response?.clone?response.clone():response;
 };
 const directFallback=async(proxyResponse,proxyError)=>{
  if(o.signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
  try{
   const directOptions={method,headers,redirect:o.redirect||'follow',credentials:'omit',cache:'no-store'};
   if(body!==undefined)directOptions.body=body;
   if(o.signal)directOptions.signal=o.signal;
   const direct=await fetch(u.href,directOptions);
   if(direct?.ok)return saveResponse(direct);
   if(staleCache)return staleCache.clone();
   if(proxyResponse)return proxyResponse.clone?proxyResponse.clone():proxyResponse;
   return direct;
  }catch(directError){
   if(o.signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
   if(staleCache)return staleCache.clone();
   if(proxyResponse)return proxyResponse.clone?proxyResponse.clone():proxyResponse;
   directError.proxyError=proxyError;throw directError;
  }
 };
 const task=(async()=>{
  let proxyResponse=null,proxyError=null;
  try{
   await ready();
   if(o.signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
   proxyResponse=await limit(transport.client.fetch(u.href,requestOptions),hasRange?60000:45000,'Request');
   if(proxyResponse?.ok)return saveResponse(proxyResponse);
   proxyError=Error('Proxy returned HTTP '+(proxyResponse?.status||'error'));
  }catch(error){
   if(o.signal?.aborted)throw new DOMException('The operation was aborted.','AbortError');
   proxyError=error;
  }
  return directFallback(proxyResponse,proxyError);
 })();
 if(shareable)proxyFetchInflight.set(key,task);
 try{return await task}
 finally{if(shareable&&proxyFetchInflight.get(key)===task)proxyFetchInflight.delete(key)}
};
// The Games player uses the same configured proxy engine as the browser, so the
// game document and its parser-loaded assets/scripts/styles all travel through it.
let silkoMediaProxyFrame=null;
const SILKO_DIRECT_HOSTS=/(^|\.)(jsdelivr\.net|githack\.com|githubusercontent\.com|github\.io|cdnjs\.cloudflare\.com|unpkg\.com|googleapis\.com|gstatic\.com)$/i;
window.silkoProxyURL=async(url)=>{const target=new URL(String(url),location.href);if(!/^https?:$/.test(target.protocol))throw Error('Unsupported media URL');
 // CORS-friendly CDNs (game files, scripts, images, wasm) never need the tunnel, so they load
 // immediately instead of waiting for the proxy engine to start. HTML pages still go through it.
 if(SILKO_DIRECT_HOSTS.test(target.hostname)&&!/\.html?$/i.test(target.pathname))return target.href;
 // Never let a slow or broken proxy hang a game: callers fall back to the direct URL on error.
 await limit(ready(),12000,'Proxy startup');if(!silkoMediaProxyFrame){const holder=document.createElement('iframe');holder.setAttribute('aria-hidden','true');silkoMediaProxyFrame=engine.createFrame(holder,{plugins:[]});}if(!silkoMediaProxyFrame||typeof silkoMediaProxyFrame.prefix!=='string'||!silkoMediaProxyFrame.prefix)throw Error('Proxy media route is unavailable');const prefix=new URL(silkoMediaProxyFrame.prefix,location.href);if(!prefix.pathname.endsWith('/'))prefix.pathname+='/';return new URL(codec.encode(target.href),prefix).href};
function local(name,force=false,historyMode='push',gameId=''){writeRoute(name,historyMode);const t=tab(),route='/'+name,requestedGameId=String(gameId||'');
 if(!force&&t.view==='web'&&t.url===route&&t.localName===name&&String(t.gameId||'')===requestedGameId&&t.el){show();return}
 stop(t);Object.assign(t,{view:'web',url:route,title:'Silko Games',from:'home',localName:name,gameId:requestedGameId});
 const el=t.el=document.createElement('iframe');el.title=t.title;$('main').prepend(el);
 const frameURL=base+'g?embed=1&firstTab='+(at===0&&tabs[0]===t?'1':'0')+(gameId?'&id='+encodeURIComponent(gameId):'');
 ensureRoutes().then(()=>{if(t.el===el)el.src=frameURL}).catch(async error=>{if(t.el!==el)return;try{const response=await fetch(base+'games-app.html?__silko_direct=1',{cache:'no-store'});if(!response.ok)throw Error('Game Stash document returned '+response.status);let markup=await response.text();const baseTag='<base href="'+new URL('./',location.href).href+'">';const firstTab=at===0&&tabs[0]===t;const initTag='window.__silkoFirstTab='+JSON.stringify(firstTab)+';'+(gameId?'window.__silkoInitialGameId='+JSON.stringify(String(gameId))+';':'');const inject='<script>'+initTag+'<\/script>';if(/<head[^>]*>/i.test(markup))markup=markup.replace(/<head([^>]*)>/i,(m)=>m+baseTag+inject);else markup=baseTag+inject+markup;el.srcdoc=markup;status('Game Stash is running in direct mode because service-worker routing is unavailable.')}catch(fallbackError){t.error='Game Stash could not start: '+fallbackError.message;t.title='Games unavailable';if(tab()===t)show();console.warn('Game Stash fallback failed:',error,fallbackError)}});
 ready().then(show,()=>{});show()}
window.silkoSetGameRoute=(id,frame)=>{const owner=tabs.find(x=>x.el===frame);if(!owner||owner!==tab())return;const value=String(id||'');owner.gameId=value;const target=base+'index.html?p=g'+(value?'&id='+encodeURIComponent(value):'');if(location.pathname+location.search!==target)history.pushState({...(history.state||{}),silkoRoute:'g'},'',target)};
function buildAppCard(label,description,iconSource,action,tone=''){
 const card=document.createElement('button');card.type='button';card.className='app-card brand-'+String(label).toLowerCase().replace(/[^a-z0-9]+/g,'-')+(tone?' '+tone:'');card.setAttribute('aria-label','Open '+label);
 const logo=document.createElement('span');logo.className='app-card-logo';logo.setAttribute('aria-hidden','true');
 if(iconSource){const icon=iconSource.cloneNode(true);icon.removeAttribute('role');icon.removeAttribute('aria-label');icon.classList.add('app-card-svg');logo.append(icon)}
 const copy=document.createElement('span');copy.className='app-card-copy';
 const name=document.createElement('strong');name.className='app-card-name';name.textContent=label;
 const detail=document.createElement('small');detail.className='app-card-description';detail.textContent=description;
 copy.append(name,detail);
 const launch=document.createElement('span');launch.className='app-card-launch';launch.setAttribute('aria-hidden','true');launch.textContent='↗';
 card.append(logo,copy,launch);card.addEventListener('click',action);return card;
}
$('sApps').onclick=()=>{
 view('apps');const grid=$('appGrid');grid.replaceChildren();
 const navIcon=id=>$(id).querySelector('svg');
 const cards=[
  ['Home','Your new-tab dashboard',navIcon('sHome'),()=>view('home')],
  ['Games','Browse and play games',navIcon('sGames'),()=>local('g')],
  ['Settings','Personalize your workspace',navIcon('sSet'),()=>view('settings')]
 ];
 for(const tile of $('tiles').children){
  const label=tile.lastChild?.textContent?.trim();if(!label)continue;
  cards.push([label,'Open '+label,tile.querySelector('svg'),()=>{view('home','none');tile.click()}]);
 }
 for(const [label,description,icon,action] of cards)grid.append(buildAppCard(label,description,icon,action));
 $('appCount').textContent=cards.length+' APPS';
};
setInterval(()=>{if(prefs.os)$('osClock').textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})},2000);
$('sHome').onclick=()=>view('home');$('sGames').onclick=()=>local('g');$('sSet').onclick=()=>view('settings');

$('settingsSearch').addEventListener('input',()=>{const query=$('settingsSearch').value.trim().toLowerCase();let shown=0;for(const card of $('settings').querySelectorAll('.settings-card')){const match=!query||card.textContent.toLowerCase().includes(query);card.hidden=!match;if(match)shown++}$('settingsNoResults').hidden=shown!==0});
document.addEventListener('keydown',e=>{const mac=/Mac|iPhone|iPad/.test(navigator.platform),mod=mac?e.metaKey:e.ctrlKey;if(mod&&e.key.toLowerCase()==='t'){e.preventDefault();add();return}if(mod&&e.key.toLowerCase()==='w'){e.preventDefault();close(at);return}if(mod&&e.key==='Tab'&&tabs.length>1){e.preventDefault();at=(at+(e.shiftKey?-1:1)+tabs.length)%tabs.length;show();return}if(mod&&/^[1-9]$/.test(e.key)){const i=Number(e.key)-1;if(tabs[i]){e.preventDefault();at=i;show()}}});

const FAV='silko-planet.svg';
function restoreRoute(){const route=routeFromLocation();if(route==='g')local(route,false,'none',gameIdFromLocation());else view(route==='settings'?'settings':'home','none')}
addEventListener('popstate',restoreRoute);
add();apply();const initialRoute=routeFromLocation();if(initialRoute==='g')$('boot').hidden=true;else boot();if(initialRoute==='g')local(initialRoute,false,'replace',gameIdFromLocation());else if(initialRoute==='settings')view('settings','replace');else writeRoute('home','replace');ready().catch(()=>{});
window.__SILKO_SHELL_INITIALIZED__=true;window.dispatchEvent(new Event('silko:initialized'));
