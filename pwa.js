// Home Screen install and offline use. Only the hosted copy has this file.
{
const PV='3.1'; // same number as V in sw.js
const ic=p=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const lone=matchMedia('(display-mode: standalone)').matches||navigator.standalone, ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{}); // ask the browser to keep the family's recordings
// update button: fetch the newest copy now and reopen with it
const U=()=>document.documentElement.lang==='ar'?{u:'تحديث التطبيق',w:'نبحث عن تحديث…',g:'ننزّل النسخة الجديدة',l:'لديك أحدث نسخة',o:'لا يوجد إنترنت. حاول لاحقًا.',v:'النسخة '}:{u:'Update the app',w:'Checking…',g:'Downloading',l:'You have the latest version',o:'No internet. Try again later.',v:'Version '};
const have=async()=>(await caches.keys()).filter(k=>k.startsWith('nafasi-')).map(k=>k.slice(7));
async function update(b,done){const t=U();b.disabled=true;b.textContent=t.w;const end=x=>{b.textContent=x;setTimeout(()=>{if(done)return done();b.innerHTML=ic('M20,11a8,8 0 1 0 -2,6M20,5v6h-6')+U().u;b.disabled=false},3500)};
 try{const g=await navigator.serviceWorker.getRegistration();if(!g)return location.reload();await g.update();const w=g.installing||g.waiting;
  if(w){b.innerHTML=`<span style="display:grid;gap:6px;width:100%"><span>${t.g} <b dir="ltr">0%</b></span><span style="height:12px;border-radius:6px;background:var(--line);overflow:hidden;display:block"><span style="display:block;height:100%;width:0;background:var(--ok);transition:width .2s"></span></span></span>`;
   const n=b.querySelector('b'),bar=b.querySelector('span span:last-child span');navigator.serviceWorker.addEventListener('message',e=>{const p=e.data?.nafasi;if(p>=0){n.textContent=p+'%';bar.style.width=p+'%'}});await new Promise((ok,no)=>{const f=()=>w.state==='activated'?ok():w.state==='redundant'&&no();w.addEventListener('statechange',f);f()});return location.reload()}
  if(!(await have()).includes(PV))return location.reload();end(t.l)}catch{end(t.o)}}
// the same thing as a small reload button at the top of the first page
const quick=()=>{const h=document.querySelector('.home header')||document.querySelector('header:has(+.home)')||(document.querySelector('.home')&&document.querySelector('#app header'));if(!h||h.querySelector('#upq'))return;const b=document.createElement('button');b.id='upq';b.innerHTML=ic('M20,11a8,8 0 1 0 -2,6M20,5v6h-6');b.setAttribute('aria-label',U().u);b.title=U().u;b.onclick=()=>{if(document.getElementById('upm'))return;const m=document.createElement('div');m.id='upm';m.setAttribute('role','status');document.body.append(m);update(m,()=>m.remove())};h.prepend(b)};
const upd=()=>{const l=document.querySelector('.hub');if(!l||l.querySelector('#upd'))return;const t=U(),d=document.createElement('div');d.id='upd';d.style.cssText='display:grid;gap:4px;text-align:center;font-size:15px;color:var(--soft)';d.innerHTML=`<button class="ghost" style="width:100%;color:var(--ink);font-size:18px">${ic('M20,11a8,8 0 1 0 -2,6M20,5v6h-6')}${t.u}</button><span>${t.v}${PV}</span>`;d.firstChild.onclick=e=>update(e.currentTarget);l.append(d)};
// ---------- welcome page: how to install, shown to everyone who opens the link in a browser ----------
const G={share:ic('M12,15V3M8,7l4,-4 4,4M7,10H5v11h14V10h-2'),plus:ic('M5,4h14v16H5zM12,8v8M8,12h8'),dots:ic('M12,5v.01M12,12v.01M12,19v.01'),ok:ic('M5,13l5,5L20,7'),tap:'<img src="icon-192.png" alt="" width="44" height="44" style="border-radius:11px">',lines:ic('M4,6h16M4,12h16M4,18h16')};
const TX={ar:{h:'ضع نَفَسي على هاتفك',p:'ثلاث خطوات فقط، ثم يفتح كأي تطبيق، وبدون إنترنت أيضًا.',ios:'آيفون',and:'أندرويد',
  i:[[G.share,'اضغط زر المشاركة','في شريط Safari. إن لم تجده، فاضغط النقاط الثلاث أولًا.'],[G.plus,'اختر «إضافة إلى الشاشة الرئيسية»','مرّر القائمة إلى الأسفل إن لم تظهر.'],[G.ok,'اضغط «إضافة»','ستظهر أيقونة نَفَسي بين تطبيقاتك.'],[G.tap,'افتح الأيقونة الجديدة','افتحها أول مرة مع الإنترنت، ثم أدخل بيانات طفلك فيها.']],
  a:[[G.dots,'اضغط النقاط الثلاث','في أعلى Chrome. في متصفح سامسونج: الخطوط الثلاثة في الأسفل.'],[G.plus,'اختر «إضافة إلى الشاشة الرئيسية»','قد يكون اسمها «تثبيت التطبيق».'],[G.ok,'اضغط «تثبيت» أو «إضافة»','ستظهر أيقونة نَفَسي بين تطبيقاتك.'],[G.tap,'افتح الأيقونة الجديدة','افتحها أول مرة مع الإنترنت.']],
  n:'فتحت الرابط من واتساب أو إنستغرام؟ افتحه أولًا في Safari على آيفون أو Chrome على أندرويد.',b:'تثبيت الآن',c:'المتابعة بدون تثبيت',d:'تم التثبيت! افتح أيقونة نَفَسي من شاشة هاتفك.',again:'كيف أثبّت التطبيق؟'},
 en:{h:'Put Nafasi on your phone',p:'A few quick steps. Then it opens like any app, also without internet.',ios:'iPhone',and:'Android',
  i:[[G.share,'Tap the Share button','In the Safari bar. If you don’t see it, tap the three dots first.'],[G.plus,'Choose “Add to Home Screen”','Scroll down the list if it isn’t showing.'],[G.ok,'Tap “Add”','The Nafasi icon appears with your apps.'],[G.tap,'Open the new icon','Use internet the first time, then enter your child’s details there.']],
  a:[[G.dots,'Tap the three dots','At the top of Chrome. In Samsung Internet: the three lines at the bottom.'],[G.plus,'Choose “Add to Home screen”','It may be called “Install app”.'],[G.ok,'Tap “Install” or “Add”','The Nafasi icon appears with your apps.'],[G.tap,'Open the new icon','Use internet the first time.']],
  n:'Opened this from WhatsApp or Instagram? Open it in Safari on iPhone or Chrome on Android first.',b:'Install now',c:'Continue without installing',d:'Installed! Open the Nafasi icon on your phone.',again:'How do I install the app?'}};
TX.ar.p='خطوات بسيطة، ثم يفتح كأي تطبيق، وبدون إنترنت أيضًا.';
const css=document.createElement('style');css.textContent=`#land{position:fixed;inset:0;z-index:9;overflow:auto;background:#5cc0e4;color:#2a1a22}#land .in{max-width:520px;margin:auto;padding:14px 16px 32px;display:grid;gap:14px}#land .bar{display:flex;gap:8px;justify-content:center}#land .seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#ffffff80;border-radius:20px;padding:5px;flex:1}#land .seg button{min-height:46px;border-radius:16px;font-weight:700}#land .seg button[aria-pressed=true]{background:#fff;box-shadow:0 2px 0 #0000001f}#land .hd{display:grid;justify-items:center;text-align:center;gap:6px}#land .hd img{border-radius:26px;box-shadow:0 5px 0 #00000026}#land ol{list-style:none;margin:0;padding:0;display:grid;gap:10px;counter-reset:n}#land li{counter-increment:n;display:grid;grid-template-columns:36px minmax(0,1fr) 52px;gap:12px;align-items:center;background:#fff;border-radius:22px;padding:12px 14px}#land li::before{content:counter(n);width:36px;height:36px;border-radius:50%;background:#a8243a;color:#fff;font-weight:800;display:grid;place-items:center;font-size:19px}#land li b{display:block;font-size:19px;line-height:1.25}#land li span{font-size:16px;line-height:1.35;color:#5d4a54}#land li i{width:52px;height:52px;border-radius:14px;background:#fff0dc;color:#a8243a;display:grid;place-items:center}#land .note{background:#fff0b8;border-radius:18px;padding:12px 14px;font-size:16px;line-height:1.4}#land .cont{min-height:52px;font-weight:700;text-decoration:underline;text-underline-offset:4px}`;document.head.append(css);
let os=ios?'i':'a',done=false;const lang=()=>document.documentElement.lang==='en'?'en':'ar';
const land=()=>{let l=document.getElementById('land');if(!l){l=document.createElement('div');l.id='land';document.body.append(l);document.getElementById('app').inert=true;
  l.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const {l:to,o,x}=b.dataset;
   if(to&&to!==lang()){document.querySelector('#app [data-a=lang]')?.click();land()} if(o){os=o;land()}
   if(x==='go'&&ask){const a=ask;ask=null;a.prompt();await a.userChoice;land()}
   if(x==='skip'){try{sessionStorage.setItem('nafasi-skip','1')}catch{}document.getElementById('app').inert=false;l.remove()}}}
 const t=TX[lang()];l.innerHTML=`<div class="in"><div class="bar"><div class="seg">${[['ar','العربية'],['en','English']].map(([k,n])=>`<button data-l="${k}" lang="${k}" aria-pressed="${lang()===k}">${n}</button>`).join('')}</div></div>
 <div class="hd"><img src="icon-192.png" alt="" width="104" height="104"><h1>${t.h}</h1><p>${t.p}</p></div>${done?`<p class="note"><b>${t.d}</b></p>`:''}
 <div class="bar"><div class="seg">${[['i',t.ios],['a',t.and]].map(([k,n])=>`<button data-o="${k}" aria-pressed="${os===k}">${n}</button>`).join('')}</div></div>
 ${ask&&os==='a'?`<button class="go" data-x="go" style="--c:#a8243a;--d:#7c1428">${t.b}</button>`:''}<ol>${t[os].map(([g,b,s])=>`<li><div><b>${b}</b><span>${s}</span></div><i>${g}</i></li>`).join('')}</ol><p class="note">${t.n}</p><button class="cont" data-x="skip">${t.c}</button></div>`};
addEventListener('appinstalled',()=>{done=true;if(document.getElementById('land'))land()});
// after "continue", a button on the first page brings the guide back
const add=()=>{const w=document.querySelector('.hub');if(lone||!w||w.querySelector('#inst'))return;const b=document.createElement('button');b.id='inst';b.className='ghost';b.innerHTML=ic('M7,3h10v18H7zM11,18h2')+TX[lang()].again;b.onclick=()=>{land();document.getElementById('land').scrollTop=0};w.append(b)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(document.getElementById('land'))land()});
const mo=new MutationObserver(()=>{add();upd();quick()});mo.observe(document.getElementById('app'),{childList:true});add();upd();quick();
let skip=false;try{skip=!!sessionStorage.getItem('nafasi-skip')}catch{}
if(!lone&&!skip)land();
}
