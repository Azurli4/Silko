(()=>{
self.FILTER=["pornhub","xvideos","xnxx","xhamster","redtube","youporn","thisvid","nigger","furry","femboy","dick","nudes","manporn","erome","thegay","icegay","tube8","spankbang","eporner","tnaflix","txxx","pornone","beeg","4tube","drtuber","brazzers","tits","nude","boobies","naughtyamerica","realitykings","bangbros","mofos","babes.com","onlyfans","fansly","chaturbate","livejasmin","myfreecams","cam4","stripchat","bongacams","streamate","jerkmate","camsoda","sexier","imlive","porn","xxx","hentai","nsfw","naked","erotic","fetish","milf","camgirl","sexcam","liveshow","escort","callgirl","yapchat","yap.chat","vidizzy","blowjob","handjob","rimjob","deepthroat","creampie","bukkake","gangbang","cumshot","titfuck","titjob","footjob","titty","titties","busty","upskirt","cameltoe","cunnilingus","fellatio","gloryhole","threesome","swingers","dildo","buttplug","fleshlight","sexdoll","sextoy","sextoys","sextape","sexvideo","sexchat","camsex","livesex","camwhore","shemale","ladyboy","tranny","masturbat","ejaculat","orgasm","clitoris","sodomy","pegging","coomer","fuckbook","fuckbuddy","adultfriend","bdsm","bondage","femdom","brothel","nutaku","youjizz","motherless","fapello","faphouse","javhd","hanime","rule34","hclips","nuvid","daftsex","sxyprn","perfectgirls","keezmovies","extremetube","spankwire","twistys","evilangel","digitalplayground","manyvids","clips4sale","flirt4free","xlovecam","xmoviesforyou","metart.com","vixen.com","deeper.com","blacked.com","kink.com","cherry.tv","nigga","faggot","kike","chink","spic","wetback","retard","beaner","gook","porno"];
const STRONG=['porn','xvideos','xnxx','xhamster','hentai','nigger','nigga','faggot','onlyfans','chaturbate','rule34','blowjob'];
const LEET={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a','$':'s','!':'i'};
const norm=t=>String(t).toLowerCase().replace(/(?<=[a-z])[013457@$!](?=[a-z])/g,c=>LEET[c]).replace(/\b(?:[a-z][ ._*-]){2,}[a-z]\b/g,m=>m.replace(/[^a-z]/g,''));
self.strong=t=>STRONG.some(w=>norm(t).includes(w));
self.badText=t=>strong(t)||norm(t).split(/[^a-z0-9]+/).some(x=>FILTER.includes(x)||FILTER.includes(x.replace(/s$/,'')));
self.badUrl=u=>{try{const x=new URL(u);let s=x.pathname+' '+x.search.replace(/\+/g,' ');try{s=decodeURIComponent(s)}catch{}return FILTER.some(w=>x.hostname.includes(w))||badText(s)}catch{return badText(u)}};

(()=>{if(window.silkoAlarm)return;let ac,nodes,box;
const wake=()=>{try{ac||=new AudioContext();ac.resume()}catch{}};
const alarm=window.silkoAlarm=window.__silkoAlarm=()=>{window.silkoOnBlock?.();if(box)return;wake();
 const el=(t,s,x)=>{const e=document.createElementNS('http://www.w3.org/1999/xhtml',t);e.style.cssText=s;if(x)e.textContent=x;return e};
 box=el('div','position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;gap:18px;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 38%,rgba(132,18,30,.72),rgba(8,9,14,.94) 64%);color:#fff;font:700 18px/1.5 system-ui,sans-serif;text-align:center;backdrop-filter:blur(22px) saturate(1.4);-webkit-backdrop-filter:blur(22px) saturate(1.4);border:1px solid rgba(255,255,255,.12);box-sizing:border-box');
 box.setAttribute('role','alertdialog');box.setAttribute('aria-modal','true');
 const card=el('div','width:min(520px,92vw);padding:clamp(24px,5vw,42px);border:1px solid rgba(255,115,128,.48);border-radius:26px;background:linear-gradient(145deg,rgba(95,14,25,.68),rgba(15,17,24,.82));box-shadow:0 28px 100px rgba(0,0,0,.62),0 0 42px rgba(240,25,52,.22),inset 0 1px rgba(255,255,255,.13);');
 const mark=el('div','font-size:48px;line-height:1;margin-bottom:18px;filter:drop-shadow(0 0 20px rgba(255,40,65,.8))','🚨');
 const title=el('div','font-size:clamp(27px,5vw,40px);font-weight:900;letter-spacing:.075em;text-transform:uppercase;color:#fff;text-shadow:0 0 26px rgba(255,35,60,.55)','GOONER DETECTED');
 const detail=el('div','margin:15px 0 25px;color:#f2cbd0;font-size:15px;font-weight:600','Inappropriate content detected. Leave this page now.');
 const b=el('button','font:800 15px system-ui,sans-serif;min-height:48px;padding:12px 24px;border:1px solid rgba(255,255,255,.6);border-radius:999px;background:linear-gradient(135deg,#fff,#e5e8ed);color:#4c0711;box-shadow:0 8px 24px rgba(0,0,0,.3);cursor:pointer','Stop and go back');
 b.onclick=()=>{nodes?.forEach(n=>{try{if(typeof n.stop==='function')n.stop()}catch{}});nodes=null;try{speechSynthesis?.cancel()}catch{};box.remove();box=null};
 card.append(mark,title,detail,b);box.append(card);document.documentElement.append(box);
 box.animate([{filter:'brightness(.86)'},{filter:'brightness(1.12)'}],{duration:720,iterations:Infinity,direction:'alternate'});
 try{
  const master=ac.createGain(),limiter=ac.createDynamicsCompressor(),lfo=ac.createOscillator(),depth=ac.createGain();
  master.gain.setValueAtTime(1.12,ac.currentTime);
  limiter.threshold.setValueAtTime(-3,ac.currentTime);limiter.knee.setValueAtTime(3,ac.currentTime);
  limiter.ratio.setValueAtTime(18,ac.currentTime);limiter.attack.setValueAtTime(.002,ac.currentTime);limiter.release.setValueAtTime(.075,ac.currentTime);
  master.connect(limiter);limiter.connect(ac.destination);
  lfo.frequency.setValueAtTime(1.65,ac.currentTime);depth.gain.setValueAtTime(430,ac.currentTime);lfo.connect(depth);
  const tones=[690,930].map((frequency,index)=>{const osc=ac.createOscillator(),level=ac.createGain();osc.type='sawtooth';osc.frequency.setValueAtTime(frequency,ac.currentTime);level.gain.setValueAtTime(index ? .82 : .9,ac.currentTime);depth.connect(osc.frequency);osc.connect(level);level.connect(master);osc.start();return osc});
  lfo.start();nodes=[lfo,depth,master,limiter,...tones];
  const speech=new SpeechSynthesisUtterance('Warning. Gooner detected. Leave this page.');speech.volume=1;speech.rate=.96;speechSynthesis.speak(speech);
 }catch{};
}
const text=t=>t&&(t.isContentEditable?t.textContent:/^(INPUT|TEXTAREA)$/.test(t.tagName)&&t.type!=='password'?t.value:'');
function check(e){wake();const t=e.target;let v=text(t);if(!v)return;
 const done=e.type==='keydown'?e.key==='Enter':/[\s.,!?]$/.test(v);if(e.type==='keydown'&&!done)return;
 if(done?badText(v):strong(v)){e.preventDefault();e.stopImmediatePropagation();if(t.isContentEditable)t.textContent='';else t.value='';alarm()}}
const seen=new WeakSet();
function arm(w){try{if(seen.has(w.document))return;seen.add(w.document);for(const n of['input','keydown'])w.addEventListener(n,check,true);w.addEventListener('pointerdown',wake,true)}catch{}}
const scan=w=>{arm(w);try{for(const f of w.document.querySelectorAll('iframe'))f.contentWindow&&scan(f.contentWindow)}catch{}};
scan(window);setInterval(()=>scan(window),700)})();

})();
