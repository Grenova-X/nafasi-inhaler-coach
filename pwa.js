// Home Screen install and offline use. Only the hosted copy has this file.
{
const lone=matchMedia('(display-mode: standalone)').matches||navigator.standalone, ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let ask=null;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{}); // ask the browser to keep the family's recordings
const T=()=>document.documentElement.lang==='ar'?{b:'ثبّت التطبيق على الهاتف',h:'يفتح كأي تطبيق، وبدون إنترنت أيضًا.',i:['اضغط زر المشاركة في Safari.','اختر «إضافة إلى الشاشة الرئيسية».','اضغط «إضافة»، ثم افتح أيقونة نَفَسي الجديدة.'],a:['اضغط النقاط الثلاث في أعلى Chrome.','اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت».','افتح أيقونة نَفَسي الجديدة.'],n:'ثبّته قبل إدخال بيانات طفلك: على iPhone قد لا تنتقل البيانات إلى الأيقونة.'}
 :{b:'Install the app on this phone',h:'It opens like any app, also without internet.',i:['Tap the Share button in Safari.','Choose “Add to Home Screen”.','Tap “Add”, then open the new Nafasi icon.'],a:['Tap the three dots at the top of Chrome.','Choose “Add to Home screen” or “Install”.','Open the new Nafasi icon.'],n:'Install it before entering your child’s details: on iPhone they may not carry over to the icon.'};
const add=()=>{const w=document.querySelector('.home .low');if(lone||!w||w.querySelector('#inst'))return;const t=T(),d=document.createElement('details');d.id='inst';d.innerHTML=`<summary>${t.b}</summary><p>${t.h}</p><ol>${(ios?t.i:t.a).map(x=>`<li>${x}</li>`).join('')}</ol>${ios?`<p>${t.n}</p>`:''}`;
 d.firstChild.addEventListener('click',async e=>{if(ask){e.preventDefault();const a=ask;ask=null;a.prompt();if((await a.userChoice).outcome==='accepted')d.remove()}});w.append(d)};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
const mo=new MutationObserver(add);mo.observe(document.getElementById('app'),{childList:true});add();
}
