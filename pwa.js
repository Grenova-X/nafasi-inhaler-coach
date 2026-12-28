// Home Screen install and offline use. Only the hosted copy has this file.
{
const PV='1.6'; // same number as V in sw.js
const lone=matchMedia('(display-mode: standalone)').matches||navigator.standalone, ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{}); // ask the browser to keep the family's recordings
const T=()=>document.documentElement.lang==='ar'?{b:'ثبّت التطبيق على الهاتف',h:'يفتح كأي تطبيق، وبدون إنترنت أيضًا.',i:['اضغط زر المشاركة في Safari.','اختر «إضافة إلى الشاشة الرئيسية».','اضغط «إضافة»، ثم افتح أيقونة نَفَسي الجديدة.'],a:['اضغط النقاط الثلاث في أعلى Chrome.','اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت».','افتح أيقونة نَفَسي الجديدة.'],n:'ثبّته قبل إدخال بيانات طفلك: على iPhone قد لا تنتقل البيانات إلى الأيقونة.'}
 :{b:'Install the app on this phone',h:'It opens like any app, also without internet.',i:['Tap the Share button in Safari.','Choose “Add to Home Screen”.','Tap “Add”, then open the new Nafasi icon.'],a:['Tap the three dots at the top of Chrome.','Choose “Add to Home screen” or “Install”.','Open the new Nafasi icon.'],n:'Install it before entering your child’s details: on iPhone they may not carry over to the icon.'};
// update button: fetch the newest copy now and reopen with it
const U=()=>document.documentElement.lang==='ar'?{u:'تحديث التطبيق',w:'نبحث عن تحديث…',g:'ننزّل النسخة الجديدة…',l:'لديك أحدث نسخة',o:'لا يوجد إنترنت. حاول لاحقًا.',v:'النسخة '}:{u:'Update the app',w:'Checking…',g:'Downloading the new version…',l:'You have the latest version',o:'No internet. Try again later.',v:'Version '};
const have=async()=>(await caches.keys()).filter(k=>k.startsWith('nafasi-')).map(k=>k.slice(7));
async function update(b){const t=U();b.disabled=true;b.textContent=t.w;const end=x=>{b.textContent=x;setTimeout(()=>{b.textContent=U().u;b.disabled=false},3500)};
 try{const g=await navigator.serviceWorker.getRegistration();if(!g)return location.reload();await g.update();const w=g.installing||g.waiting;
  if(w){b.textContent=t.g;await new Promise((ok,no)=>{const f=()=>w.state==='activated'?ok():w.state==='redundant'&&no();w.addEventListener('statechange',f);f()});return location.reload()}
  if(!(await have()).includes(PV))return location.reload();end(t.l)}catch{end(t.o)}}
const upd=()=>{const l=document.querySelector('.home .low')||document.querySelector('.adult');if(!l||l.querySelector('#upd'))return;const t=U(),d=document.createElement('div');d.id='upd';d.style.cssText='display:grid;gap:4px;text-align:center;font-size:15px;color:var(--soft)';d.innerHTML=`<button class="ghost" style="width:100%;color:var(--ink);font-size:18px">${t.u}</button><span>${t.v}${PV}</span>`;d.firstChild.onclick=e=>update(e.currentTarget);l.append(d)};
// both phones are always listed, with this phone's steps first
const X=()=>document.documentElement.lang==='ar'?{i:'آيفون وآيباد (Safari)',a:'أندرويد (Chrome)',s:'في متصفح سامسونج: اضغط الخطوط الثلاثة في الأسفل، ثم «إضافة الصفحة إلى» ثم «الشاشة الرئيسية».',b:'تثبيت الآن'}:{i:'iPhone and iPad (Safari)',a:'Android (Chrome)',s:'In Samsung Internet: tap the three lines at the bottom, then “Add page to”, then “Home screen”.',b:'Install now'};
const add=()=>{const w=document.querySelector('.home .low');if(lone||!w||w.querySelector('#inst'))return;const t=T(),x=X(),d=document.createElement('details');d.id='inst';
 const ol=l=>`<ol>${l.map(y=>`<li>${y}</li>`).join('')}</ol>`,h=y=>`<p style="padding-bottom:4px"><b>${y}</b></p>`,I=h(x.i)+ol(t.i)+`<p>${t.n}</p>`,A=h(x.a)+`<p id="ask" hidden><button class="go" style="width:100%">${x.b}</button></p>`+ol(t.a)+`<p>${x.s}</p>`;
 d.innerHTML=`<summary>${t.b}</summary><p>${t.h}</p>${ios?I+A:A+I}`;d.querySelector('#ask').hidden=!ask;
 d.querySelector('#ask button').onclick=async()=>{if(!ask)return;const a=ask;ask=null;a.prompt();if((await a.userChoice).outcome==='accepted')d.remove();else d.querySelector('#ask').hidden=true};w.append(d)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;const q=document.querySelector('#ask');if(q)q.hidden=false});
const mo=new MutationObserver(()=>{add();upd()});mo.observe(document.getElementById('app'),{childList:true});add();upd();
}
