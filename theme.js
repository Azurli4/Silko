/* Shared theme, favicon and lightweight standalone-app decoration. */
(()=>{
 const valid=new Set(['silko','christmas','zylux']);
 const app=document.documentElement.dataset.silkoApp||'games';
 const topLevel=(()=>{try{return window.top===window.self}catch{return true}})();
 let snowCanvas=null,snowContext=null,snowFrame=0,lastDraw=0,width=0,height=0,dpr=1;
 const flakes=Array.from({length:42},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.6,s:Math.random()*.55+.25,drift:Math.random()*.8-.4}));
 function prefs(){try{return JSON.parse(localStorage.getItem('silko_prefs')||'{}')||{}}catch{return{}}}
 function setIcon(theme){
  let icon=document.querySelector('link[rel~="icon"]');
  if(!icon){icon=document.createElement('link');icon.rel='icon';document.head.append(icon)}
  const snow="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#10271b'/><circle cx='32' cy='32' r='22' fill='none' stroke='#e4eee7' stroke-width='4'/><path d='M32 12v40M15 22l34 20M49 22L15 42M26 15l6 7 6-7M26 49l6-7 6 7M12 27l9 5-9 5M52 27l-9 5 9 5' stroke='#d64e5d' stroke-width='3' stroke-linecap='round' fill='none'/></svg>";
  icon.href='silko-planet.svg';
 }
 function sizeSnow(){if(!snowCanvas)return;dpr=Math.min(devicePixelRatio||1,1.5);width=innerWidth;height=innerHeight;snowCanvas.width=Math.round(width*dpr);snowCanvas.height=Math.round(height*dpr);snowContext.setTransform(dpr,0,0,dpr,0,0)}
 function drawSnow(ts=0){snowFrame=0;snowFrame=requestAnimationFrame(drawSnow);if(ts-lastDraw<32)return;lastDraw=ts;if(!width||!height)sizeSnow();snowContext.clearRect(0,0,width,height);snowContext.fillStyle='rgba(246,249,247,.78)';for(const f of flakes){f.y+=f.s*.00135;f.x+=f.drift*.00007;if(f.y>1.02){f.y=-.02;f.x=Math.random()}if(f.x<-.02)f.x=1.02;if(f.x>1.02)f.x=-.02;snowContext.beginPath();snowContext.arc(f.x*width,f.y*height,f.r,0,Math.PI*2);snowContext.fill()}}
 function updateSnow(){if(!topLevel||app==='browser')return;if(!snowCanvas){snowCanvas=document.createElement('canvas');snowCanvas.id='silko-app-snow';snowCanvas.setAttribute('aria-hidden','true');snowCanvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647';document.documentElement.append(snowCanvas);snowContext=snowCanvas.getContext('2d',{alpha:true});sizeSnow()}if(!snowFrame)snowFrame=requestAnimationFrame(drawSnow)}
 function read(){const p=prefs();const theme=p.theme==='default'?'silko':p.theme;document.documentElement.dataset.silko=valid.has(theme)?theme:'silko';document.documentElement.dataset.silkoApp=document.documentElement.dataset.silkoApp||app;setIcon(document.documentElement.dataset.silko);updateSnow();return p}
 const skip=new Set(['SCRIPT','STYLE','OPTION','TEXTAREA']);
 // Theme names in pickers and the rename notice must keep their real names.
 const keep='.silko-select,select,#news,[data-no-rebrand]';
 const swap=(text,to)=>text.replace(/silko|zylux/gi,m=>{const w=to==='zylux'?'zylux':'silko';return m===m.toUpperCase()?w.toUpperCase():m[0]===m[0].toUpperCase()?w[0].toUpperCase()+w.slice(1):w});
 function rebrand(root=document.documentElement){const to=document.documentElement.dataset.silko==='zylux'?'zylux':'silko';
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>(skip.has(n.parentNode?.nodeName)||n.parentElement?.closest(keep))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let n=walk.nextNode();n;n=walk.nextNode()){const v=swap(n.nodeValue,to);if(v!==n.nodeValue)n.nodeValue=v}
  if(root.querySelectorAll)for(const el of root.querySelectorAll('[title],[aria-label],[placeholder]'))if(!el.closest(keep))for(const a of ['title','aria-label','placeholder']){const v=el.getAttribute(a);if(v&&/silko|zylux/i.test(v)&&swap(v,to)!==v)el.setAttribute(a,swap(v,to))}
  const t=swap(document.title,to);if(t!==document.title)document.title=t}
 let queued=0;new MutationObserver(()=>{if(!queued)queued=setTimeout(()=>{queued=0;rebrand()},50)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 const readTheme=read;read=function(){const p=readTheme();rebrand();return p};
 window.silkoReadPreferences=read;read();addEventListener('DOMContentLoaded',()=>rebrand());
 addEventListener('storage',e=>{if(!e.key||e.key==='silko_prefs')read()});
 addEventListener('message',e=>{if(e.source===parent&&e.data&&e.data.type==='silko-settings-updated')read()});
 addEventListener('resize',()=>{if(snowCanvas)sizeSnow()});
})();
