{
const $=s=>document.querySelector(s), app=$('#app');
/* ---------- saved on this device only ---------- */
const load=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch{return d}};
const save=()=>{C.kids[C.cur]=pickKid();try{localStorage.setItem('nafasi',JSON.stringify(C));localStorage.setItem('nafasi-log',JSON.stringify({l:LOG.l.slice(-400)}))}catch{}};
// clinical defaults: breaths 6 and wait 30 s come from the reference video. Change them here or on the grown-ups page.
const DEF={breaths:6,pace:4,hold:10,wait:30,tech:'tidal'};
const DEFC={rel:'#1d74d8',pre:'#ef6a1f',com:'#c62a5c'};
const BLANK=()=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:'',who:'boy',look:{},coach:'f',inh:[],...DEF,cName:'',cTel:'',dName:'',dTel:'',plan:'',trig:[]});
const KF=Object.keys(BLANK()), pickKid=()=>Object.fromEntries(KF.map(k=>[k,C[k]]));
// C holds the shared settings plus everything about the child being shown; the other children wait in C.kids
const C=load('nafasi',{lang:'ar',voice:true,speed:1,family:true,practice:false,med:null,dev:null,puffs:1,inhId:null,cur:0,kids:null,...BLANK()});
const LOG=load('nafasi-log',{l:[]});
if(!C.kids){ // first run of this version: carry over what an earlier version saved
  if(C.used&&C.med&&C.dev&&!C.inh.length){C.inhId='i1';C.inh=[{id:'i1',med:C.med,dev:C.dev,puffs:C.puffs,col:DEFC[C.med],am:false,pm:false,label:''}]}
  LOG.l.forEach(x=>{x.k??=C.id;if(x.m===C.med)x.i??=C.inhId}); C.kids=[pickKid()];C.cur=0}
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const inh=()=>C.inh.find(x=>x.id===C.inhId), look=()=>{setLook(C.look);DEVC=inh()?.col||(C.med?DEFC[C.med]:null)};
let D=null; // the inhaler being added or edited
let scr='home', back='home', i=0, puff=1, steps=[], pressed={}, S=null, waitT=null, sos={n:0,until:0,t:null};
const girl=()=>C.who==='girl', hero=()=>esc(C.name.trim())||L('بطل[|ة]','champion'), slot=t=>(t||clock())<'14:00'?'am':'pm', mine=()=>LOG.l.filter(x=>x.k===C.id), relDays=()=>{const d=new Date();d.setDate(d.getDate()-6);return new Set(mine().filter(x=>x.m==='rel'&&x.d>=day(d)).map(x=>x.d)).size}, L=(ar,en)=>gen(C.lang==='ar'?ar:en,girl());
const tx=o=>{const x=o[C.lang],r={};for(const k in x)r[k]=gen(x[k],girl());return r};
const pad=n=>String(n).padStart(2,'0'), day=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`, clock=(d=new Date())=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
const puffWord=n=>C.lang==='ar'?(n===1?'بخة واحدة':n===2?'بختان':n+' بخات'):n===1?'1 puff':n+' puffs';
const secWord=n=>C.lang==='ar'?`${n} ثوانٍ`:`${n} seconds`;
const steroid=()=>C.med!=='rel', dry=()=>C.dev==='twist'||C.dev==='disc';
const maxP=()=>dry()?2:C.med==='rel'?10:4;
const mode=()=>dry()?'dry':C.dev==='solo'?'solo':C.dev==='mask'?'tidal':C.tech;

/* ---------- sound ---------- */
let ac=null, bufs={}, src=null, loading={};
const set=()=>C.lang==='en'?'en':girl()?'ar-f':'ar-m';
function wake(){ if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A()} if(ac.state!=='running')ac.resume().catch(()=>{}); const k=C.coach+'-'+set(); if(!bufs[k]&&!loading[k])loading[k]=fetch(`voice-${k}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>bufs[k]=b).catch(()=>{delete loading[k]}); return loading[k]}
let tok=0;
function hush(){tok++;try{src&&src.stop()}catch{}src=null}
// coach speed: stretches a line without changing the voice's pitch (overlap-add with best-match search)
const SLOW={}, rate=id=>!S&&(id in TEXT.steps||/^(name|c_done|c_finish)$/.test(id))?C.speed:1; // breathing cues and counting stay in time
function stretch(b,a,d,v,key){if(SLOW[key])return SLOW[key];const sr=b.sampleRate,x=b.getChannelData(0).subarray(a*sr|0,Math.min(b.length,(a+d)*sr|0)),N=(sr*.04|0)&~1,H=N/2,K=sr*.01|0,L=Math.ceil(x.length/v)+N,y=new Float32Array(L),w=Float32Array.from({length:N},(_,n)=>.5-.5*Math.cos(2*Math.PI*n/N));let p=0;
  for(let k=0;k*H+N<L;k++){let q=Math.round(k*H*v);if(k){let top=-1e9,at=q;for(let c=Math.max(0,q-K);c<=q+K&&c+N<x.length;c+=3){let m=0;for(let n=0;n<H;n+=4)m+=x[c+n]*(x[p+H+n]||0);if(m>top){top=m;at=c}}q=at}if(q+N>x.length)break;for(let n=0;n<N;n++)y[k*H+n]+=x[q+n]*w[n];p=q}
  const o=ac.createBuffer(1,L,sr);o.copyToChannel(y,0);return SLOW[key]=o}
const speak=(b,a,d,id,key)=>{const v=rate(id);if(v===1)return play(b,a,d);const o=stretch(b,a,d,v,key+v);play(o,0,o.duration)};
const play=(b,a,d)=>{src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start(0,a,d)};
/* family recordings: kept in this browser, one per line, child and language */
let FAM={};
const fk=id=>`${C.id}|${C.lang}|${id}`, idb=(m,f)=>new Promise((ok,no)=>{const q=indexedDB.open('nafasi-voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onerror=no;q.onsuccess=()=>{const t=q.result.transaction('v',m),o=f(t.objectStore('v'));t.oncomplete=()=>ok(o.result);t.onerror=no}});
const famLoad=async()=>{try{const [k,v]=[await idb('readonly',s=>s.getAllKeys()),await idb('readonly',s=>s.getAll())];k.forEach((x,n)=>FAM[x]=v[n])}catch{}};famLoad().then(()=>{if((scr==='studio'||scr==='recs')&&!REC)V[scr]()});
const fam=id=>{const f=C.family&&FAM[fk(id)];if(!f||!ac)return null;if(!f.buf){f.buf=ac.createBuffer(1,f.d.length,f.r);const c=f.buf.getChannelData(0);for(let n=0;n<c.length;n++)c[n]=f.d[n]/32768}return f.buf};
async function famAdd(id,file){await wake();const b=await ac.decodeAudioData(await file.arrayBuffer());let x=b.getChannelData(0),pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk<.01)throw 0;
  let a=0,z=x.length-1;while(a<z&&Math.abs(x[a])<pk*.06)a++;while(z>a&&Math.abs(x[z])<pk*.05)z--;const pad=b.sampleRate*.06|0;a=Math.max(0,a-pad);z=Math.min(x.length,z+pad*2,a+b.sampleRate*15);
  const d=new Int16Array(z-a);for(let n=0;n<d.length;n++)d[n]=x[a+n]/pk*29000;const v={d,r:b.sampleRate};FAM[fk(id)]=v;await idb('readwrite',s=>s.put({d,r:v.r},fk(id)))}
const plainName=t=>t.trim().toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/عبد\s+ال/g,'عبدال');
const nameKey=()=>{const n=plainName(C.name);if(typeof VNAMES==='undefined'||!n)return null;for(const k of[n,n.split(/\s+/)[0]])if(VNAMES[C.coach]?.[k])return k;return null};
const nbuf={},nload={};const names=()=>{const c=C.coach;return nload[c]??=fetch(`voice-${c}-names.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>nbuf[c]=b).catch(()=>{delete nload[c]})};
const clip=id=>VOICE[C.coach]?.[set()]?.[id], dur=id=>(C.family&&FAM[fk(id)]?FAM[fk(id)].d.length/FAM[fk(id)].r:clip(id)?.[1])||0;
async function say(id){ hush(); if(!C.voice)return; const my=tok,k=C.coach+'-'+set(),p=wake(); if(!ac)return; const f=fam(id); if(f)return play(f,0,f.duration);
  const nk=id==='name'&&C.lang==='ar'&&nameKey(); if(nk){if(!nbuf[C.coach])await names();if(my!==tok)return;const q=VNAMES[C.coach][nk];if(nbuf[C.coach])return speak(nbuf[C.coach],Math.max(0,q[0]-.04),q[1]+.12,'name',C.coach+nk)}
  if(id==='name')id='c_done'; if(!bufs[k])await p; if(my!==tok||!bufs[k]||!clip(id))return; const [a,d]=clip(id); speak(bufs[k],Math.max(0,a-.04),d+.12,id,k+id)}
function tone(f,t=.18,v=.12,w=0){if(!ac||!C.voice)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.02);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t+.05)}
const chime=()=>[660,880,1100].forEach((f,k)=>tone(f,.3,.12,k*.12));
let lock=null; const awake=async on=>{try{if(on&&!lock)lock=await navigator.wakeLock.request('screen');if(!on&&lock){lock.release();lock=null}}catch{}};

/* ---------- icons ---------- */
const I={alert:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12,4L2.5,20h19zM12,10v4M12,17v.01"/></svg>',inh:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14,3h5v5M14,3v9H5v7h11a3,3 0 0 0 3,-3V8h-5"/></svg>',star:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12,3l2.7,5.7 6.2,.8 -4.5,4.3 1.1,6.2L12,17l-5.5,3 1.1,-6.2L3.1,9.5l6.2,-.8z"/></svg>',call:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6,3h4l2,5 -3,2c1,2 3,4 5,5l2,-3 5,2v4c0,2 -2,3 -4,3C10,20 4,13 4,6c0,-2 1,-3 2,-3z"/></svg>',time:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12,7v5l3.5,2"/></svg>',q:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5,9.5a2.5,2.5 0 1 1 3.5,2.3c-1,.4 -1,1 -1,1.7M12,16.8v.01"/></svg>',lock:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6,11h12v9H6zM8.5,11V8a3.5,3.5 0 0 1 7,0v3"/></svg>',play:'<svg class="ic flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M8,5l11,7 -11,7z"/></svg>',both:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="9" r="3"/><path d="M8,3v1M8,14v1M2,9h1M13,9h1M22,17a5,5 0 1 1 -5,-6a4,4 0 0 0 5,6z"/></svg>',family:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="7" r="3.4"/><path d="M2,20c0,-5 2.6,-7 6,-7s6,2 6,7"/><circle cx="18" cy="11.5" r="2.4"/><path d="M17,20h5c0,-3 -1.4,-4.3 -4,-4.3"/></svg>',clean:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9,3C6,8 4,10 4,14.5a5,5 0 0 0 10,0C14,10 12,8 9,3zM18,3v5M15.5,5.5h5M19,13v4M17,15h4"/></svg>',plus:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12,5v14M5,12h14"/></svg>',reset:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,11a8,8 0 1 1 2,6M4,5v6h6"/></svg>',bin:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5,7h14M10,7V4h4v3M7,7l1,13h8l1,-13"/></svg>',next:'<svg class="ic flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M5,12H19M13,6l6,6-6,6"/></svg>',prev:'<svg class="ic flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M19,12H5M11,6l-6,6 6,6"/></svg>',pen:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,20l1-5L16,4l4,4L9,19zM13,7l4,4"/></svg>',sun:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12,2v2M12,20v2M2,12h2M20,12h2M5,5l1.4,1.4M17.6,17.600l1.4,1.4M19,5l-1.4,1.4M6.4,17.6L5,19"/></svg>',moon:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20,14A8.5,8.5 0 1 1 10,4A7,7 0 0 0 20,14Z"/></svg>',home:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,11L12,4l8,7M6,10v10h12V10"/></svg>',von:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,9.500v5h4l5,4v-13l-5,4zM16.5,9q2,3 0,6M19.5,6.500q4,5.5 0,11"/></svg>',voff:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,9.500v5h4l5,4v-13l-5,4zM17,9.500l5,5M22,9.500l-5,5"/></svg>',mic:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5,11a7,7 0 0 0 14,0M12,18v3"/></svg>',again:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4,9.500v5h4l5,4v-13l-5,4zM16.5,9q2,3 0,6"/></svg>',ok:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5,13l5,5L20,7"/></svg>'};
const mini=(d,m,box='-44 -118 262 184',col)=>`<svg viewBox="${box}" direction="ltr" aria-hidden="true">${DEFS}${rig(d,col||DEFC[m])}</svg>`;
const BOX={mask:'-50 -122 285 178',mouth:'-6 -122 246 178',big:'-6 -122 286 190',solo:'-60 -124 200 150',twist:'-14 -50 168 100',disc:'-10 -66 154 132'};
const face=g=>`<svg viewBox="-104 -122 208 208" aria-hidden="true">${DEFS}${head(g,{mouth:'grin'})}</svg>`;

/* ---------- building the steps for this medicine and device ---------- */
function plan(){
  const load=C.dev==='twist'?['twload']:C.dev==='disc'?['dopen','dload']:[], out=dry()?'outdry':'out', seal=C.dev==='mask'?'mask':'lips', p=[];
  const add=(id,n)=>p.push({id,n});
  add('sit');
  if(C.dev==='twist')add('twopen'); if(!dry()){add('cap');add('shake',1)}
  if(LEN[C.dev])add(C.dev==='big'?'joinbig':'join');
  for(let n=1;n<=C.puffs;n++){ if(n>1){add('wait',n);if(!dry())add('shake',n)} if(dry())load.forEach(x=>add(x,n)); add(out,n);add(seal,n);add('go',n) }
  if(steroid())add('rinse'); if(C.dev==='mask')add('wipe'); if(C.med==='rel'&&!C.practice)add('feel');
  add('close'); return p}

/* ---------- screens ---------- */
const top=(o={})=>`<header>${o.home===0?'':o.back?`<button data-a="nav" data-v="${o.back}" aria-label="${L('رجوع','Back')}">${I.prev}</button>`:`<button data-a="home" aria-label="${L('الرئيسية','Home')}">${I.home}</button>`}${o.mid||'<span class="sp"></span>'}${o.lang?`<button data-a="lang" lang="${C.lang==='ar'?'en':'ar'}">${C.lang==='ar'?'English':'العربية'}</button>`:''}<button data-a="voice" aria-pressed="${C.voice}" aria-label="${L('الصوت','Voice')}">${C.voice?I.von:I.voff}</button>${o.sos===0?'':`<button class="sos" data-a="sos">${I.alert}${L('ضيق نفس؟','Can’t breathe?')}</button>`}</header>`;
const draw=(h,cls='',fix=false)=>{app.className=cls+(fix?' fix':'');app.innerHTML=h;scrollTo(0,0);document.documentElement.lang=C.lang;document.documentElement.dir=C.lang==='ar'?'rtl':'ltr'};
let open=false,gateTo='hub',qi=0; // open: a grown-up has held the lock
const PAR=new Set(['hub','inhs','alert','studio','recs','clean','time','faq']), KID=new Set(['home','self','coach','dose','step','finish']);
const IQ=()=>D.med==='rel'?['col','puffs']:['col','puffs','when'];
const bar=(n,m)=>`<div class="pr" role="img" aria-label="${n} / ${m}"><i style="width:${n/m*100}%"></i></div>`;
const tabs=n=>`<nav class="tabs">${[['home',I.inh,L('بخاخي','My inhaler')],['self',I.star,L('أنا','Me')],['hub',I.family,L('للأهل','Parents')]].map(([a,g,t],k)=>`<button data-a="nav" data-v="${a}" ${k===n?'aria-current="page"':''}>${g}${t}</button>`).join('')}</nav>`;
const tile=(v,g,t,u,c)=>`<button class="tile" data-a="nav" data-v="${v}" style="background:${c}">${g}<b>${t}</b>${u?`<small>${u}</small>`:''}</button>`;
const V={
home(){
  look(); const my=mine();
  const cards=C.inh.map(x=>{const t=tx(TEXT.meds[x.med]),td=my.filter(y=>y.i===x.id&&y.d===day()),tick=(k,l)=>{const on=td.some(y=>slot(y.t)===k);return `<em class="${on?'on':''}">${on?I.ok:k==='am'?I.sun:I.moon}${l}</em>`};
    const sub=x.med==='rel'?(td.length?L('آخر مرة اليوم ','Last used today ')+td.at(-1).t:L('عند الحاجة','When needed')):(x.am||x.pm)?`${x.am?tick('am',L('الصباح','Morning')):''}${x.pm?tick('pm',L('المساء','Evening')):''}`:`<em class="${td.length?'on':''}">${td.length?I.ok:''}${L('كل يوم','Every day')}</em>`;
    const due=x.med!=='rel'&&!((x.am||x.pm)?(!x[slot()]||td.some(y=>slot(y.t)===slot())):td.length), pic=mini(x.dev,x.med,BOX[x.dev],x.col), txt=`<b>${esc(x.label)||t.n}</b>${x.label?t.n+L('، ',', '):''}${puffWord(x.puffs)}<span class="tk">${sub}</span>`;
    return [due,due?`<div class="due ${x.med}"><div class="dt">${pic}<span>${txt}</span></div><button class="go" data-a="now" data-v="${x.id}">${I.play}${L('ابدأ[|ي]','Start')}</button></div>`:`<button class="last ${x.med}" data-a="use" data-v="${x.id}">${pic}<span>${txt}</span></button>`]}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');
  const kids=C.kids.length>1?`<div class="kids">${C.kids.map((k,n)=>`<button data-a="kid" data-v="${n}" aria-pressed="${n===C.cur}">${esc((n===C.cur?C:k).name)||L('طفل ','Child ')+(n+1)}</button>`).join('')}</div>`:'';
  draw(`${top({home:0,lang:1})}<div class="homebody"><div class="pic">${homeArt(C.who)}</div><div class="low">${kids}<div><h1>${C.name.trim()?L('أهلًا يا ','Hello, ')+hero():L('نَفَسي','Nafasi')}</h1><p>${cards?L('أي بخاخ حان وقته؟','Which inhaler is it time for?'):L('تعلّم[|ي] استخدام بخاخك خطوة خطوة.','Learn to use your inhaler, step by step.')}</p></div>
  ${cards||`<div class="row" style="margin:0"><button class="go" data-a="first">${L('هيا نبدأ','Let’s start')}${I.next}</button></div>`}</div></div>${tabs(0)}`,'home')},
me(){
  look(); const sw=(k,arr,cur,lab)=>`<div><h2>${lab}</h2><div class="sws">${arr.map((c,n)=>`<button data-a="lk" data-k="${k}" data-v="${n}" aria-pressed="${n===cur}" aria-label="${lab} ${n+1}" style="background:${c}"></button>`).join('')}</div></div>`, tg=(k,on,l)=>`<button class="sw" role="switch" aria-checked="${on}" data-a="lk" data-k="${k}"><b>${l}</b><i></i></button>`;
  draw(`${top({back:C.inh.length?'self':'home'})}<div class="two"><div class="stage" style="background:#5cc0e4"><svg viewBox="-150 -130 300 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${DEFS}${body(C.who)}${head(C.who,{mouth:'grin'})}</svg></div><div class="panel"><h1>${L('شخصيتي','My character')}</h1>
  <label class="fld">${L('ما اسمك؟','What’s your name?')}<input id="name" data-f="name" maxlength="24" autocomplete="off" value="${esc(C.name)}" placeholder="${L('اكتب[|ي] اسمك هنا','Type your name')}"></label>
  <div class="who">${['boy','girl'].map(g=>`<button data-a="who" data-v="${g}" aria-pressed="${C.who===g}">${face(g)}${g==='boy'?L('ولد','Boy'):L('بنت','Girl')}</button>`).join('')}</div>
  ${sw('fav',FAVS.map(f=>f[1]),C.look.fav??(girl()?1:0),L('لوني المفضل','My favourite colour'))}${sw('skin',SKINS.map(f=>f[0]),C.look.skin??1,L('لون البشرة','Skin colour'))}
  ${tg('glasses',!!C.look.glasses,L('ألبس نظارة','I wear glasses'))}${girl()?tg('scarf',C.look.scarf!==false,L('ألبس حجابًا','I wear a headscarf')):''}
  <div class="row"><button class="go" data-a="medone">${C.inh.length?L('حفظ','Save'):L('التالي','Next')}${I.next}</button></div></div></div>`)},
inh(){ // everything about one inhaler, each line opens its own question
  const x=D,t=tx(TEXT.meds[x.med]),old=C.inh.some(y=>y.id===x.id),when=x.med==='rel'?L('عند الحاجة','When needed'):x.am&&x.pm?L('صباحًا ومساءً','Morning and evening'):x.am?L('في الصباح','In the morning'):x.pm?L('في المساء','In the evening'):L('كل يوم، بلا وقت محدد','Every day, any time');
  const li=(k,l,v)=>`<button class="li" data-a="${k?'iq1':''}" data-v="${k}" ${k?'':'disabled'}><span>${l}</span><b>${v}</b>${k?I.pen:''}</button>`;
  draw(`${top({back:old?(open?'inhs':'home'):'iq'})}<div class="two"><div class="stage"><svg viewBox="-70 -150 330 250" preserveAspectRatio="xMidYMid meet" direction="ltr" aria-hidden="true">${DEFS}<circle cx="95" cy="-25" r="125" fill="${COL[x.med].w2}"/>${rig(x.dev,x.col)}</svg></div><div class="panel"><h1>${old?t.n:L('هل هذا صحيح؟','Is this right?')}</h1>
  ${li('',L('النوع','Type'),t.n+L('، ',', ')+tx(TEXT.devs[x.dev]).n)}${li('col',L('اللون','Colour'),`<i class="sq" style="background:${x.col}"></i>`)}${li('puffs',L('كل مرة','Each time'),puffWord(x.puffs))}${x.med==='rel'?li('',L('الوقت','When'),when):li('when',L('الوقت','When'),when)}
  <label class="fld">${L('الاسم المكتوب عليه (اختياري)','Name on the label (optional)')}<input id="label" data-d="label" maxlength="40" autocomplete="off" value="${esc(x.label)}"></label>
  <div class="row"><button class="go" data-a="dsave">${I.ok}${L('حفظ','Save')}</button></div>${old?`<button class="ghost" data-a="ddel">${I.bin}${confirmW?L('اضغط مرة أخرى للحذف','Tap again to delete'):L('حذف هذا البخاخ','Delete this inhaler')}</button>`:''}</div></div>`,x.med)},
iq(){ // adding an inhaler: one question on each screen
  const x=D,ks=IQ(),k=x.one||ks[qi],mx=x.dev==='twist'||x.dev==='disc'?2:x.med==='rel'?10:4;x.puffs=Math.min(x.puffs,mx);
  const opt=(v,ic,l,on)=>`<button class="op" data-a="iw" data-v="${v}" aria-pressed="${!!on}">${ic}${l}</button>`;
  const Q={col:[L('ما لون البخاخ؟','What colour is the inhaler?'),`<div class="sws big5">${INH.map(c=>`<button data-a="dc" data-v="${c}" aria-pressed="${c===x.col}" aria-label="${c}" style="background:${c}"></button>`).join('')}</div>`],
   puffs:[L('كم بخة كتب الطبيب كل مرة؟','How many puffs each time did the doctor write?'),`<div class="step bigstep"><button data-a="dp" data-v="-1" aria-label="−" ${x.puffs<=1?'disabled':''}>−</button><output>${x.puffs}</output><button data-a="dp" data-v="1" aria-label="+" ${x.puffs>=mx?'disabled':''}>+</button></div><p class="warn">${L('العدد مكتوب على وصفة الطبيب أو على علبة البخاخ.','The number is on the prescription or the inhaler box.')}</p>`],
   when:[L('متى يأخذه طفلك؟','When does your child take it?'),`<div class="ops">${opt('am',I.sun,L('في الصباح','In the morning'),x.am&&!x.pm)}${opt('pm',I.moon,L('في المساء','In the evening'),x.pm&&!x.am)}${opt('both',I.both,L('صباحًا ومساءً','Morning and evening'),x.am&&x.pm)}${opt('any',I.time,L('كل يوم، بلا وقت محدد','Every day, any time'),x.any)}</div>`]}[k];
  draw(`${top({back:x.one?'inh':qi?'iqback':'dev'})}<div class="ask">${x.one?'':bar(3+qi,3+ks.length)}<svg class="rg" viewBox="${BOX[x.dev]}" direction="ltr" aria-hidden="true">${DEFS}${rig(x.dev,x.col)}</svg><h1>${Q[0]}</h1>${Q[1]}<div class="row" style="margin-top:auto"><button class="go" data-a="iqn" ${k==='when'&&!x.am&&!x.pm&&!x.any?'disabled':''}>${x.one?L('تم','Done'):L('التالي','Next')}${I.next}</button></div></div>`,x.med)},
med(){draw(`${top({back:open?'inhs':C.name||C.inh.length?'home':'me'})}<div class="pick wide">${bar(1,5)}<h1>${L('أي بخاخ ستستخدم[|ين] الآن؟','Which inhaler are you taking?')}</h1><div class="meds">${['rel','pre','com'].map(m=>{const t=tx(TEXT.meds[m]);return `<button class="med ${m}" data-a="setmed" data-v="${m}"><span style="margin:0"><b>${t.n}</b><span>${t.k}</span><em>${t.c}</em></span>${mini('solo',m,'-34 -122 124 152')}</button>`}).join('')}</div>
  <p class="warn">${L('الألوان تختلف من شركة إلى أخرى. اطلب[|ي] من شخص كبير أن يقرأ الاسم المكتوب على البخاخ.','Colours differ between brands. Ask a grown-up to read the name on the label.')}</p></div>`,C.med||'')},
dev(){draw(`${top({back:'med'})}<div class="pick wide">${bar(2,5)}<h1>${L('كيف يبدو جهازك؟','What does yours look like?')}</h1><div class="devs">${['mask','mouth','big','solo','twist','disc'].map(d=>{const t=tx(TEXT.devs[d]);return `<button data-a="setdev" data-v="${d}">${mini(d,C.med,BOX[d])}${t.n}<span>${t.a}</span></button>`}).join('')}</div>
  ${steroid()?`<p class="warn">${L('مع بخاخ الكورتيزون المضغوط، الأنبوبة مهمة: توصل الدواء إلى الرئة ولا تتركه في الفم.','With a steroid puffer, a spacer matters: it sends the medicine to the lungs and not the mouth.')}</p>`:''}</div>`,C.med)},
dose(){
  look(); C.puffs=Math.min(C.puffs,maxP()); const t=tx(TEXT.meds[C.med]), x0=inh(), today=mine().filter(x=>x.d===day()&&(x.i===C.inhId)&&(C.med==='rel'||slot(x.t)===slot()||!(x0?.am&&x0?.pm))), lab=[L('العضلات','Muscle'),L('البطانة','Lining'),L('الهواء','Air')];
  draw(`${top()}<div class="two"><div class="stage">${airway(C.med,lab)}</div><div class="panel"><h1>${esc(x0?.label)||t.n}</h1><p>${t.how}</p><p><b>${L('متى؟','When?')}</b> ${t.when}</p>
  ${t.no?`<p class="warn">${t.no}</p>`:''}${today.length?`<p class="warn">${L('سُجّل هذا البخاخ اليوم الساعة','Already recorded today at')} ${today.map(x=>x.t).join(L('، ',', '))}. ${L('تأكد[|ي] من شخص كبير قبل أخذه مرة أخرى.','Check with a grown-up before taking it again.')}</p>`:''}
  <div class="dose"><b>${puffWord(C.puffs)}${L('، كما كتب الطبيب',', as your doctor wrote')}</b><button class="ghost" style="background:var(--bg)" data-a="edit">${I.pen}${L('تعديل','Edit')}</button></div>
  ${C.med==='rel'&&C.puffs>4?`<p class="warn">${L('تحتاج[|ين] كل هذه البخات بسبب ضيق النفس؟ اضغط[|ي] الزر الأحمر «ضيق نفس؟» في الأعلى.','Need this many because it is hard to breathe? Tap the red “Can’t breathe?” button at the top.')}</p>`:''}
  <button class="sw" role="switch" aria-checked="${C.practice}" data-a="prac"><span><b>${L('تدريب بدون دواء','Practise without medicine')}</b><small>${L('نتظاهر بالضغط، ولا تُسجَّل الجرعة.','We pretend to press, and no dose is recorded.')}</small></span><i></i></button>
  <div class="row"><button class="ghost" data-a="home" aria-label="${L('رجوع','Back')}">${I.prev}</button><button class="go" data-a="begin">${L('ابدأ[|ي]','Start')}${I.next}</button></div></div></div>`,C.med)},
step(){
  const s=steps[i], id=s.id, g=C.who, m=C.med, md=mode();
  const t=tx(TEXT.steps[id==='go'?'go'+md:id]); for(const k of['b','tip'])t[k]=t[k]&&t[k].replace('{n}',C.breaths).replace('{h}',secWord(C.hold));
  const isGo=id==='go', done=isGo&&pressed[s.n]==='done', dots=`<div class="dots ${steps.length>22?'many':''}" role="img" aria-label="${L('الخطوة','Step')} ${i+1} / ${steps.length}">${steps.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>`;
  if(id==='wait'&&C.practice)t.b=L('في التدريب الانتظار 5 ثوانٍ فقط. مع الدواء ','In practice we wait only 5 seconds. With medicine it is ')+secWord2(C.wait)+'.';
  if(C.practice&&(id==='twload'||id==='dload'))t.b=L('في التدريب نتظاهر فقط، حتى لا نُهدر جرعة.','When practising, just pretend, so no dose is wasted.');
  if(isGo&&C.practice)t.b=L('تدريب فقط: تظاهر[|ي] بالضغط. ','Practice only: pretend to press. ')+t.b;
  if(done){t.t=L('هذه البخة انتهت','This puff is finished');t.b=L('أكمل[|ي] أنفاسك ببطء. لا تضغط[|ي] البخاخ مرة أخرى الآن.','Finish your slow breaths. Don’t press the inhaler again now.')}
  const canBack=i>0&&!(i>0&&steps[i-1].id==='go')&&!done;
  const foot=id==='feel'?`<div class="row"><button class="go" data-a="next" style="background:var(--ok);box-shadow:0 5px 0 #086239">${L('أفضل','Better')}</button><button class="go" data-a="sos" style="background:var(--red);box-shadow:0 5px 0 #8e0f1b">${L('ما زال صعبًا','Still hard')}</button></div>`
   :`<div class="row">${canBack?`<button class="ghost" data-a="prev" aria-label="${L('رجوع','Back')}">${I.prev}</button>`:''}${isGo&&!done?`<button class="go" data-a="run">${L('أنا جاهز[|ة]، ابدأ','I’m ready, start')}</button>`:`<button class="go" id="nx" data-a="next" ${id==='wait'?'disabled':''}>${i===steps.length-1?L('انتهيت','I’m done'):L('التالي','Next')}${I.next}</button>`}</div>`;
  draw(`${top({mid:dots})}<div class="two"><div class="stage">${scene(isGo?'go':id,{m,g,dev:C.dev})}${s.n&&C.puffs>1?`<span class="badge">${L('البخة','Puff')} ${s.n} / ${C.puffs}</span>`:''}${id==='shake'?'<span class="big" id="cnt" aria-hidden="true"></span>':''}</div>
  <div class="panel" id="panel"><div style="display:flex;gap:10px;align-items:start"><h1 style="flex:1">${t.t}</h1><button class="ghost" style="min-height:48px;min-width:48px;padding:6px;border-radius:50%" data-a="say" aria-label="${L('أعد القراءة','Read it again')}">${I.again}</button></div><p>${t.b}</p>${t.tip?`<details><summary>${I.family}${L('للأهل','For grown-ups')}</summary><p>${t.tip}</p></details>`:''}${foot}</div></div>`,m,true);
  if(!done)say(isGo?'go'+md:id); if(id==='shake')shakeCount(); if(id==='wait')waiting();},
finish(){
  look(); const rd=relDays(), ster=steroid(), t=ster?L('مهم: خذ[|ي]ه كل يوم حتى لو شعرت أنك بخير، ولا توقفه[|يه] إلا إذا قال الطبيب.','Keep taking it every day, even when you feel well. Only stop if your doctor says so.'):L('ضع[|ي] البخاخ المُسعِف في مكان قريب منك دائمًا.','Always keep your reliever close to you.');
  draw(`${top()}<div class="fin"><div class="stk duo"><svg viewBox="-110 -122 220 214" aria-hidden="true">${DEFS}${head(C.who,{mouth:'grin',eyes:'closed'})}</svg>${sticker(new Date().getDate()%4,130)}</div><h1>${L('أحسنت يا','Well done,')} ${hero()}!</h1><p>${C.practice?L('تدريب ممتاز! أنت جاهز[|ة] للبخاخ الحقيقي مع شخص كبير.','Great practice! You are ready for the real one with a grown-up.'):t}</p>
  ${C.practice?'':`<p><b>${puffWord(C.puffs)}</b>، ${clock()}</p>`.replace('،',C.lang==='ar'?'،':',')}<div class="row"><button class="go" data-a="home">${L('إلى البداية','Back to start')}</button></div>
  ${!C.practice&&C.med==='rel'&&rd>2?`<p class="warn">${L('استُخدم البخاخ المُسعِف في ','The reliever was used on ')}${rd}${L(' أيام من آخر 7 أيام. أخبروا الطبيب، فقد يحتاج العلاج إلى تعديل.',' of the last 7 days. Tell the doctor: the treatment may need changing.')}</p>`:''}${!C.practice&&C.med==='rel'&&C.inh.some(x=>x.med!=='rel')?`<button class="ghost" style="background:#fff" data-a="both">${L('عندي بخاخ واقٍ أيضًا','I have a preventer to take too')}</button><p style="font-size:16px">${L('تنصح إرشادات كثيرة بالانتظار نحو 5 دقائق قبل البخاخ الواقي. اتبع[|ي] خطة طبيبك.','Many leaflets say to wait about 5 minutes before the preventer. Follow your doctor’s plan.')}</p>`:''}</div>`,C.med); chime(); setTimeout(()=>say(nameKey()||FAM[fk('name')]?'name':'c_finish'),450)},
sos(){draw(`${top({sos:0,lang:1})}<div class="sosp"><div class="in"><h1>${L('ضيق نفس شديد','Hard to breathe')}</h1>
  <a class="call" href="tel:9999"><span>${L('الإسعاف في عُمان','Ambulance in Oman')}</span><b>9999</b></a>
  ${telBtn(C.cName||L('الأهل','Family'),C.cTel)}${telBtn(C.dName||L('الطبيب','Doctor'),C.dTel)}
  <p><b>${L('اتصل فورًا إذا:','Call straight away if:')}</b> ${L('لا يستطيع الكلام أو الشرب، أو شفتاه زرقاوان، أو هو نعسان أو مرهق جدًا، أو لا يوجد معكم البخاخ المُسعِف، أو كنت قلقًا.','your child can’t talk or drink, has blue lips, is drowsy or exhausted, you don’t have the reliever, or you are worried.')}</p>
  <ol><li>${L('أجلسه مستقيمًا ولا تدعه يستلقي. ابقَ هادئًا معه.','Sit them up. Don’t let them lie down. Stay calm and stay with them.')}</li><li>${L('أعطه بخة واحدة من البخاخ المُسعِف (الأزرق غالبًا) كل 30 إلى 60 ثانية، مع الأنبوبة إن وجدت، وحتى 10 بخات.','Give one puff of the reliever (usually blue) every 30 to 60 seconds, with the spacer if you have it, up to 10 puffs.')}</li><li>${L('لم يتحسن بعد 10 بخات، أو ساء في أي وقت؟ اتصل بالإسعاف 9999.','No better after 10 puffs, or worse at any point? Call 9999.')}</li><li>${L('إن لم يصل الإسعاف خلال 10 دقائق ولم يتحسن، فكرّر الخطوة 2.','If the ambulance has not come after 10 minutes and they are no better, repeat step 2.')}</li></ol>
  ${myRel()}${C.plan.trim()?`<div class="cnt" style="text-align:start"><h2>${L('خطة الطبيب','The doctor’s plan')}</h2><p style="white-space:pre-line">${esc(C.plan)}</p></div>`:''}<div class="cnt" id="cntr"></div>
  <p>${L('إن كانت لدى طفلك خطة مكتوبة من طبيبه، فاتبعها أولًا، خصوصًا إذا كان بخاخه المركّب هو نفسه بخاخ الإسعاف. وبعد أي نوبة، راجع الطبيب في اليوم نفسه حتى لو تحسن.','If your child has a written plan, follow that first, especially if their combination inhaler is also their reliever. After any attack, see a doctor the same day, even if they feel better.')}</p>
  <div class="row"><button class="ghost" style="background:#fff;color:#2a1a22" data-a="close">${L('إغلاق','Close')}</button></div></div></div>`); sosDraw()},
self(){
  look(); const my=mine(), days=[...Array(7)].map((_,k)=>{const d=new Date(),w=d.getDay();d.setDate(d.getDate()-w+k);const s=my.filter(x=>x.d===day(d)&&x.m!=='rel');return `<div class="${k===w?'today':k>w?'later':''}">${s.length?sticker(d.getDate()%4,46):'<i></i>'}<span>${d.toLocaleDateString(C.lang==='ar'?'ar':'en',{weekday:C.lang==='ar'?'narrow':'short'})}</span></div>`}).join('');
  draw(`${top({home:0,lang:1})}<div class="self wide"><div class="hi"><svg viewBox="-110 -122 220 214" aria-hidden="true">${DEFS}${head(C.who,{mouth:'grin'})}</svg><h1>${hero()}</h1></div>
  <div class="box"><h2>${L('ملصقاتي هذا الأسبوع','My stickers this week')}</h2><div class="week">${days}</div><p class="sm">${L('ملصق لكل يوم تأخذ[|ين] فيه بخاخك اليومي.','One sticker for every day you take your everyday inhaler.')}</p></div>
  <div class="tiles">${tile('me',I.pen,L('غيّر[|ي] شكلك','Change my look'),'','#8ed2f4')}${tile('coach',I.von,L('اختر[|اختاري] مدربك','Choose my coach'),'','#ffd98a')}</div>
  ${C.trig.length?`<div class="box"><h2>${L('أشياء تُزعج صدري','Things that bother my chest')}</h2><div class="chips">${C.trig.map(k=>`<span>${L(...TRIG[k])}</span>`).join('')}</div></div>`:''}</div>${tabs(1)}`)},
coach(){draw(`${top({back:'self'})}<div class="adult wide"><div><h2>${L('من يدرّبك؟','Who is your coach?')}</h2><div class="who" style="margin-top:8px">${[['f',L('المدرّبة','Woman')],['m',L('المدرّب','Man')]].map(([k,l])=>`<button data-a="coach" data-v="${k}" aria-pressed="${C.coach===k}">${I.von}${l}</button>`).join('')}</div></div>${speedBox()}</div>`)},
gate(){draw(`${top()}<div class="gate"><h1>${L('هذا القسم للأهل','This part is for grown-ups')}</h1><p>${L('اضغط على القفل واستمر 3 ثوانٍ.','Press the lock and hold for 3 seconds.')}</p><button id="hold" aria-label="${L('اضغط واستمر 3 ثوانٍ','Press and hold for 3 seconds')}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="tr"/><circle cx="60" cy="60" r="54" class="fl" pathLength="100"/></svg>${I.lock}</button><p class="sm" id="hm" aria-live="polite"></p></div>${tabs(2)}`)},
hub(){draw(`${top({home:0,lang:1})}<div class="hub wide"><h1>${L('للأهل','For grown-ups')}</h1><p class="warn">${L('نسخة أولية بانتظار مراجعة الفريق الطبي للمحتوى.','Prototype. The content is waiting for clinical review.')}</p>${relDays()>2?`<p class="warn">${L('استُخدم البخاخ المُسعِف في ','The reliever was used on ')}${relDays()}${L(' أيام من آخر 7 أيام. راجعوا الطبيب.',' of the last 7 days. See the doctor.')}</p>`:''}
  <div class="tiles">${tile('inhs',I.inh,L('البخاخات','Inhalers'),L('اللون والبخات والوقت','Colour, puffs, time'),'#ffd0a6')}${tile('alert',I.call,L('الطوارئ','Emergency'),L('الأرقام وخطة الطبيب','Numbers and the doctor’s plan'),'#f9b4ba')}${tile('studio',I.mic,L('صوت العائلة','Family voice'),L('سجّل بصوتك','Record your own voice'),'#ffe19b')}${tile('clean',I.clean,L('تنظيف الأنبوبة','Clean the spacer'),L('مرة في الأسبوع','Once a week'),'#a9ddf6')}${tile('time',I.time,L('التوقيت','Timing'),L('الأنفاس والانتظار','Breaths and waiting'),'#cfe9c9')}${tile('faq',I.q,L('أسئلة الأهل','Questions'),L('متى نراجع الطبيب؟','When to see the doctor'),'#dccdf0')}</div>
  <h2>${L('الأطفال','Children')}</h2><div class="kids">${C.kids.map((k,n)=>`<button data-a="kid" data-v="${n}" aria-pressed="${n===C.cur}">${esc((n===C.cur?C:k).name)||L('طفل ','Child ')+(n+1)}</button>`).join('')}${C.kids.length<6?`<button data-a="kidadd">${I.plus}${L('إضافة طفل','Add a child')}</button>`:''}</div></div>${tabs(2)}`)},
inhs(){draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('البخاخات','Inhalers')}</h1>${C.inh.map(x=>`<button class="last ${x.med}" data-a="iedit" data-v="${x.id}">${mini(x.dev,x.med,BOX[x.dev],x.col)}<span><b>${esc(x.label)||tx(TEXT.meds[x.med]).n}</b>${puffWord(x.puffs)}<span class="tk"><em>${I.pen}${L('تعديل','Edit')}</em></span></span></button>`).join('')}<div class="row"><button class="go" data-a="add">${I.plus}${L('إضافة بخاخ','Add an inhaler')}</button></div></div>`)},
alert(){
  draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('الطوارئ','Emergency')}</h1><p>${L('تظهر هذه البيانات في صفحة «ضيق نفس؟»، وتبقى على هذا الجهاز فقط.','These appear on the “Can’t breathe?” page and stay on this device only.')}</p>${fld('cName',L('من نتصل به أولًا؟','Who should we call first?'),L('مثل: ماما','For example: Mum'))}${fld('cTel',L('رقم هاتفه','Their phone number'),'','tel')}${fld('dName',L('اسم الطبيب أو العيادة','Doctor or clinic'))}${fld('dTel',L('رقم العيادة','Clinic phone number'),'','tel')}<label class="fld">${L('خطة الطبيب عند ضيق النفس','The doctor’s plan for breathing trouble')}<textarea id="plan" data-f="plan" rows="3" maxlength="600">${esc(C.plan)}</textarea></label><div><h2>${L('ما الذي يثير الربو عنده؟','What sets off their asthma?')}</h2><div class="chips">${Object.keys(TRIG).map(k=>`<button data-a="trig" data-v="${k}" aria-pressed="${C.trig.includes(k)}">${L(...TRIG[k])}</button>`).join('')}</div></div></div>`)},
clean(){
  draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('تنظيف الأنبوبة','Clean the spacer')}</h1><p>${L('مرة في الأسبوع.','Once a week.')}</p><div class="nums"><ol><li>${L('فكّ أجزاء الأنبوبة، ولا تغسل العبوة المعدنية.','Take the spacer apart. Don’t wash the metal can.')}</li><li>${L('انقعها في ماء دافئ مع قليل من صابون الصحون. لا تفركها من الداخل.','Soak it in warm water with a little dish soap. Don’t scrub the inside.')}</li><li>${L('اتركها تجف في الهواء. المسح بالقماش يولّد كهرباء ساكنة يلتصق بها الدواء.','Let it air dry. Wiping with a cloth makes static, and medicine sticks to it.')}</li><li>${L('امسح الفوهة أو القناع قبل الاستخدام. الشطف يختلف بين الأنواع، فاتبع نشرة الأنبوبة.','Wipe the mouthpiece or mask before use. Whether to rinse varies by brand, so follow its leaflet.')}</li><li>${L('استبدلها كل 6 إلى 12 شهرًا، أو إذا تشققت أو تصلّب الصمام. اغسل الأنبوبة الجديدة قبل أول استخدام.','Replace it every 6 to 12 months, or if it cracks or the valve goes stiff. Wash a new one before first use.')}</li></ol></div></div>`)},
time(){
  const num=(k,l,sub,a,b,st)=>`<div class="dose"><div>${l}<small>${sub}</small></div><div class="step"><button data-a="n" data-k="${k}" data-v="${-st}" aria-label="− ${l}" ${C[k]<=a?'disabled':''}>−</button><output>${C[k]}</output><button data-a="n" data-k="${k}" data-v="${st}" aria-label="+ ${l}" ${C[k]>=b?'disabled':''}>+</button></div></div>`;
  draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('التوقيت','Timing')}</h1><p class="warn">${L('هذه الأرقام مناسبة لمعظم الأطفال. غيّرها فقط إذا طلب الطبيب.','These suit most children. Change them only if the doctor asks.')}</p>${num('breaths',L('عدد الأنفاس لكل بخة','Breaths per puff'),L('مع الأنبوبة والتنفس العادي','Spacer with normal breathing'),4,10,1)}${num('pace',L('ثوانٍ لكل نفس','Seconds per breath'),L('شهيق ثم زفير. أقل للصغار','In and out together. Lower for little ones'),2,6,1)}${num('hold',L('ثواني حبس النفس','Breath hold, in seconds'),L('بقدر ما يرتاح الطفل','As long as is comfortable'),5,10,1)}${num('wait',L('ثواني الانتظار بين البخات','Wait between puffs, in seconds'),'30–60',30,60,10)}<button class="sw" role="switch" aria-checked="${C.tech==='hold'}" data-a="tech"><span><b>${L('نفس واحد عميق مع الحبس','One deep breath and hold')}</b><small>${L('بدل التنفس العادي، مع أنبوبة الفوهة أو الأنبوبة الكبيرة','Instead of normal breaths, with the mouthpiece or big spacer')}</small></span><i></i></button><button class="ghost" data-a="reset">${I.reset}${L('إعادة الإعدادات الأصلية','Reset to defaults')}</button></div>`)},
faq(){
  draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('أسئلة الأهل','Questions')}</h1><p>${L('يشرح هذا التطبيق طريقة الاستخدام فقط. نوع الدواء وعدد البخات يحددهما الطبيب.','This app teaches technique only. The doctor decides which medicine and how many puffs.')}</p><details><summary>${L('متى أراجع الطبيب؟','When should we see the doctor?')}</summary><ul><li>${L('إذا احتاج البخاخ المُسعِف أكثر من يومين في الأسبوع.','The reliever is needed on more than two days a week.')}</li><li>${L('إذا أيقظه السعال أو الصفير ليلًا.','Coughing or wheezing wakes your child at night.')}</li><li>${L('إذا كان البخاخ لا يدوم مفعوله 4 ساعات.','The reliever doesn’t last four hours.')}</li></ul></details><details><summary>${L('عند استخدام بخاخين معًا','Taking two inhalers together')}</summary><p>${L('ابدأ بالبخاخ المُسعِف ليفتح الأنابيب، وانتظر نحو 5 دقائق، ثم استخدم الواقي. تختلف مدة الانتظار بين الإرشادات، فاتبع خطة الطبيب.','Take the reliever first to open the tubes, wait about 5 minutes, then take the preventer. Leaflets differ on the wait, so follow the doctor’s plan.')}</p></details><details><summary>${L('لماذا نمضمض بعد الكورتيزون فقط؟','Why rinse only after steroids?')}</summary><p>${L('بقايا الكورتيزون في الفم قد تسبب فطريات وبحة. أما الموسّع وحده فلا يحتاج إلى مضمضة.','Steroid left in the mouth can cause thrush and hoarseness. A reliever on its own does not need a rinse.')}</p></details><details><summary>${L('من أين جاءت الخطوات','Where the steps come from')}</summary><ul>${[['Asthma + Lung UK: spacer with mask','https://www.asthmaandlung.org.uk/living-with/inhaler-videos/spacer-with-mask'],['Asthma + Lung UK: spacer without mask','https://www.asthmaandlung.org.uk/living-with/inhaler-videos/spacer-no-mask'],['Cambridge University Hospitals: Turbohaler','https://www.cuh.nhs.uk/patient-information/how-to-use-the-turbohaler/'],['UH Sussex: Accuhaler','https://www.uhsussex.nhs.uk/resources/inhaler-technique-accuhaler/'],['Saudi asthma guideline 2021, device by age','https://pmc.ncbi.nlm.nih.gov/articles/PMC7908897/table/T10'],['Asthma + Lung UK: child asthma attack','https://asthmaandlung.org.uk/conditions/asthma/child/asthma-attacks'],['HealthHub Singapore: inhaler order','https://healthhub.sg/a-z/medications/metered-dose-inhalers']].map(x=>`<li><a href="${x[1]}" lang="en" dir="ltr">${x[0]}</a></li>`).join('')}</ul><p>${L('عدد الأنفاس (6) والتنظيف الأسبوعي من فيديو الفريق الطبي.','Six breaths and weekly cleaning come from the clinical team’s own video.')}</p></details><button class="ghost" data-a="wipe">${I.bin}${confirmW?L('اضغط مرة أخرى للمسح','Tap again to erase'):L('مسح سجل الملصقات والجرعات','Erase stickers and dose record')}</button><p style="font-size:15px;color:var(--soft)">${L('السجل محفوظ على هذا الجهاز فقط.','Records stay on this device only.')}</p></div>`)}
};
/* recording straight into the app */
const canRec=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder); let REC=null;
const recMsg=t=>{const q=$('#recmsg');if(q){q.hidden=!t;q.textContent=t||'';if(t)q.scrollIntoView({block:'center'})}};
const recEnd=keepIt=>{if(!REC)return;const x=REC;REC=null;x.keep=keepIt;clearInterval(x.t);if(x.m&&x.m.state!=='inactive')x.m.stop();x.s?.getTracks().forEach(t=>t.stop())};
async function recStart(b){const id=b.dataset.v,me=REC={keep:false};hush();recMsg('');
  try{sessionStorage.setItem('nafasi-go','studio')}catch{} // giving permission can reload the page: come back here
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){if(REC===me)REC=null;return recMsg(e.name==='NotFoundError'?L('لم نجد ميكروفونًا في هذا الجهاز.','No microphone was found on this device.'):L('الميكروفون غير متاح هنا. اسمح به إذا سألك الهاتف، أو افتح الرابط في متصفح الهاتف (Safari أو Chrome). ويمكنك أيضًا اختيار ملف.','The microphone isn’t available here. Allow it if your phone asks, or open the link in your phone’s browser (Safari or Chrome). You can also choose a file.'))}
  finally{try{sessionStorage.removeItem('nafasi-go')}catch{}}
  if(REC!==me)return st.getTracks().forEach(t=>t.stop());
  const m=new MediaRecorder(st),parts=[];Object.assign(me,{s:st,m,id});m.ondataavailable=e=>e.data.size&&parts.push(e.data);
  m.onstop=async()=>{if(!me.keep)return;try{await famAdd(id,new Blob(parts,{type:m.mimeType}));C.family=true;save();if(scr==='recs'){keep();recMsg('');say(id)}}catch{if(scr==='recs'){keep();recMsg(L('لم نسمع شيئًا. اقترب من الهاتف وحاول مرة أخرى.','We couldn’t hear anything. Move closer and try again.'))}}};
  m.start();b.classList.add('live');const sp=b.querySelector('span'),t0=Date.now(),f=()=>{const n=Math.floor((Date.now()-t0)/1000);sp.textContent=L('إيقاف ','Stop ')+'0:'+pad(n);if(n>=15)recEnd(true)};f();me.t=setInterval(f,250)}
const STUDIO=()=>['name','c_in','c_out','c_press','c_hold','c_ready','c_done','c_finish',...Array.from({length:10},(_,n)=>'n'+(n+1)),...Object.keys(TEXT.steps)];
const line=id=>{if(id==='name')return L('أحسنت يا ','Well done, ')+(C.name.trim()||L('بطل[|ة]','champion'))+'!';if(/^n\d/.test(id))return TEXT.num[C.lang][id.slice(1)-1].replace(/[\u064B-\u0652]/g,'');const o=(id.startsWith('c_')?TEXT.cue[id.slice(2)]:TEXT.steps[id])[C.lang];return gen(o.v||(o.b?o.t+'. '+o.b:o.t),girl()).replace(/[\u064B-\u0650\u0652]/g,'')};
const GR=()=>{const a=STUDIO();return[[L('أهم 8 جمل','The 8 main lines'),a.slice(0,8)],[L('الأرقام','Numbers'),a.slice(8,18)],[L('جمل الخطوات','Step lines'),a.slice(18)]]};let rg=0,ri=0;
V.studio=()=>draw(`${top({back:'hub'})}<div class="adult wide"><h1>${L('صوت العائلة','Family voice')}</h1><p>${L('يسمع طفلك صوتك بدل المدرب. نعرض عليك جملة واحدة في كل مرة. ما لا تسجله يقوله المدرب.','Your child hears you in place of the coach. We show you one line at a time. The coach says any line you skip.')}</p>
  ${GR().map(([n,l],k)=>{const d=l.filter(x=>FAM[fk(x)]).length;return `<button class="grp" data-a="recg" data-v="${k}">${d===l.length?I.ok:I.mic}<span><b>${n}</b>${d} / ${l.length} ${L('مسجّلة','recorded')}${k?'':L('، ابدأ بها','. Start here')}</span>${I.next}</button>`}).join('')}
  <button class="sw" role="switch" aria-checked="${C.family}" data-a="famon"><b>${L('استخدم تسجيلات العائلة','Use family recordings')}</b><i></i></button></div>`);
V.recs=()=>{const l=GR()[rg][1],id=l[ri],t=line(id),on=FAM[fk(id)];
  draw(`${top({back:'studio'})}<div class="ask">${bar(ri+1,l.length)}<p class="sm">${L('الجملة','Line')} ${ri+1} / ${l.length}</p><p>${L('اقرأ بصوت واضح:','Read this clearly:')}</p><h1 style="font-size:${t.length<26?38:t.length<60?29:24}px">${esc(t)}</h1>
  ${canRec?`<button class="mic2" data-a="rec" data-v="${id}"><i>${I.mic}</i><span>${on?L('اضغط لتسجيلها من جديد','Tap to record again'):L('اضغط وتكلّم','Tap and speak')}</span></button>`:''}<p class="warn" id="recmsg" hidden></p>
  <div class="mini">${on?`<em>${I.ok}${L('محفوظة','Saved')}</em>`:''}<button data-a="hear" data-v="${id}">${I.von}${L('استمع','Listen')}</button>${on?`<button data-a="recdel" data-v="${id}" aria-label="${L('حذف','Delete')}">${I.bin}</button>`:''}<label tabindex="0">${L('اختر ملفًا','Choose a file')}<input type="file" accept="audio/*,video/*,.m4a,.ogg,.opus,.mp3,.wav" data-rec="${id}" hidden></label></div>
  <div class="row" style="margin-top:auto">${ri?`<button class="ghost" data-a="recp" aria-label="${L('السابق','Previous')}">${I.prev}</button>`:''}<button class="go" data-a="recn">${ri===l.length-1?L('انتهيت','Finish'):on?L('التالي','Next'):L('تخطَّ','Skip')}${I.next}</button></div></div>`)};
const TRIG={dust:['الغبار','Dust'],bukhoor:['البخور واللبان','Incense (bukhoor)'],smoke:['دخان السجائر','Cigarette smoke'],perfume:['العطور','Perfume'],cold:['الهواء البارد','Cold air'],flu:['الزكام','Colds'],pets:['القطط والحيوانات','Cats and animals'],pollen:['حبوب اللقاح','Pollen'],sport:['الجري الشديد','Hard running'],mould:['الرطوبة والعفن','Damp and mould']};
const fld=(k,l,ph='',ty='text')=>`<label class="fld">${l}<input id="${k}" data-f="${k}" type="${ty}" maxlength="40" autocomplete="off" value="${esc(C[k])}" placeholder="${esc(ph)}"${ty==='tel'?' dir="ltr"':''}></label>`;
const telBtn=(n,t)=>{const d=String(t||'').replace(/[^\d+]/g,'');return d.length>2?`<a class="call" href="tel:${d}"><span>${L('اتصل: ','Call: ')}${esc(n)}</span><b style="font-size:26px">${esc(t)}</b></a>`:''};
const myRel=()=>{const x=C.inh.find(y=>y.med==='rel');return x?`<div class="last rel" style="cursor:default">${mini(x.dev,'rel',BOX[x.dev],x.col)}<span><b>${L('هذا هو البخاخ المُسعِف','This is the reliever')}</b>${esc(x.label)||L('استخدموه الآن','Use this one now')}</span></div>`:''};
const speedBox=()=>`<div><h2>${L('سرعة كلام المدرّب','How fast should the coach talk?')}</h2><div class="who three" style="margin-top:8px">${[[.8,L('بطيء','Slow')],[1,L('عادي','Normal')],[1.2,L('سريع','Fast')]].map(([v,l])=>`<button data-a="speed" data-v="${v}" aria-pressed="${C.speed===v}">${l}</button>`).join('')}</div></div>`;
let confirmW=false;
const secWord2=n=>C.lang==='ar'?`${n} ثانية`:`${n} seconds`;

/* ---------- small timers ---------- */
let sc=null;
function shakeCount(){let n=0;const at=C.voice?dur('shake')/(C.family&&FAM[fk('shake')]?1:C.speed)*1000+500:900;const f=()=>{const e=$('#cnt');if(!e||n>=5)return;n++;e.textContent=n;say('n'+n);sc=setTimeout(f,1000)};sc=setTimeout(f,at)}
function waiting(){const T=(C.practice?5:C.wait)*1000,t0=performance.now();awake(true);const f=()=>{const r=$('#ring'),e=$('#secs'),left=Math.max(0,T-(performance.now()-t0));if(!r)return;r.setAttribute('stroke-dashoffset',314.2*(1-left/T));e.textContent=left?Math.ceil(left/1000):'✓';if(left)waitT=setTimeout(f,120);else{$('#nx').disabled=false;chime()}};f()}
function stopAll(){clearTimeout(hT);hT=null;recEnd(false);clearTimeout(waitT);clearTimeout(sc);if(S){cancelAnimationFrame(S.raf);S=null}hush();awake(false)}

/* ---------- the timed puff ---------- */
function phases(){const pr=C.practice?'pretend':'press',md=mode(),P=[{c:'ready',d:1.5}];for(let k=3;k;k--)P.push({c:'ready',n:k,d:1});
  const hold=()=>{for(let k=1;k<=C.hold;k++)P.push({c:'hold',h:k,d:k===1?1.500:1})};
  if(md==='tidal'){P.push({c:pr,p:1,u:1,d:1.5});for(let k=1;k<=C.breaths;k++)P.push({c:'in',b:k,d:C.pace/2,air:1},{c:'out',b:k,d:C.pace/2,air:-1})}
  else if(md==='hold'){P.push({c:pr,p:1,u:1,d:1.5},{c:'inslow',d:4.5,air:1});hold();P.push({c:'outslow',d:3,air:-1})}
  else if(md==='solo'){P.push({c:C.practice?'inslow':'inpress',p:1,u:1,d:4.8,air:1});hold();P.push({c:'outslow',d:3,air:-1})}
  else{P.push({c:'infast',u:1,d:2.8,air:1});hold();P.push({c:'outslow',d:3,air:-1})}
  let t=0;P.forEach(p=>{p.a=t;t+=p.d});P.T=t;return P}
function run(){
  const n=steps[i].n; if(pressed[n]==='done')return; const P=phases(), md=mode(), tidal=md==='tidal';
  S={P,t:0,last:performance.now(),k:-1,paused:false,n};awake(true);
  $('#panel').innerHTML=`<div class="cue" aria-live="polite"><b id="cue"></b><div class="beads" id="beads">${tidal?[...Array(C.breaths)].map((_,k)=>`<i>${k+1}</i>`).join(''):[...Array(C.hold)].map((_,k)=>`<i>${k+1}</i>`).join('')}</div></div><div class="row"><button class="ghost" style="flex:1" data-a="pause" id="pz">${L('توقف قليلًا','Pause')}</button></div>`;
  const ease=x=>x<0?0:x>1?1:x*x*(3-2*x), beads=[...document.querySelectorAll('#beads i')], el=q=>$('.stage '+q);
  const lungs=el('#lungs'),fill=el('#fill'),can=el('#can'),mist=el('#mist'),bub=el('#bubble'),valve=el('#valve'); let air=0;
  const frame=now=>{ if(!S)return; if(!S.paused)S.t+=Math.min(.1,(now-S.last)/1000); S.last=now; // capped, so a phone that sleeps does not skip breaths
    let k=P.findIndex(p=>S.t<p.a+p.d); if(k<0){return finishPuff(n)}
    const p=P[k],x=(S.t-p.a)/p.d;
    if(k!==S.k){S.k=k;const c=tx(TEXT.cue[p.c]);$('#cue').textContent=p.n?p.n:c.t;
      if(p.u&&!pressed[n]){pressed[n]='pressed';record(n)}
      if(p.n)say('n'+p.n);else if(p.h>1)say('n'+p.h);else say('c_'+p.c);
      if(p.c==='out'){const my=S,at=dur('c_out')+.06;if(at+dur('n'+p.b)<=p.d+.15)setTimeout(()=>{if(S===my&&S.k===k&&!S.paused)say('n'+p.b)},at*1000)}
      if(p.p){tone(200,.25,.1);tone(120,.3,.1)}
      beads.forEach((b,j)=>{const v=p.b?j+1<p.b||(j+1===p.b&&p.air<0):p.h?j<p.h:false,keep=!p.b&&!p.h&&p.air<0;b.className=(v||keep?'on':'')+((p.b||p.h)===j+1?' now':'')})}
    const goal=p.air===1?ease(md==='dry'?x*1.9:x):p.air===-1?1-ease(x):p.c==='hold'?1:0; air=goal;
    lungs&&lungs.setAttribute('transform',`scale(${1+air*.13})`); bub&&bub.setAttribute('r',138+air*34);
    can&&can.setAttribute('transform',`translate(0,${p.p&&!C.practice?12*Math.sin(Math.PI*Math.min(1,x*(p.air?4:1))):0})`);
    // medicine leaves the spacer and fills the lungs, breath by breath
    const got=C.practice?0:tidal?(p.b?(p.b-1+(p.air===1?ease(x):1))/C.breaths:0):(p.air===1?ease(x):(p.c==='hold'||p.air===-1)?1:0);
    const sprayed=P.findIndex(q=>q.p)<k||(p.p&&x>.3);
    mist&&mist.setAttribute('opacity',sprayed&&!C.practice?Math.max(0,.95*(1-got*1.15)):0); mist&&mist.setAttribute('transform',`translate(${-26*got},0)`);
    fill&&fill.setAttribute('y',44-86*got); valve&&valve.setAttribute('opacity',p.air===1?.35:1);
    S.raf=requestAnimationFrame(frame)};
  S.raf=requestAnimationFrame(frame)}
function finishPuff(n){pressed[n]='done';cancelAnimationFrame(S.raf);S=null;awake(false);
  chime();setTimeout(()=>say('name'),300);
  const last=n===C.puffs;$('#panel').innerHTML=`<div class="cue"><b>${tx(TEXT.cue.done).t}</b><p>${last?L('أبعد[|ي] البخاخ وتنفس[|ي] براحة.','Take the inhaler away and breathe easily.'):L('أبعد[|ي] البخاخ. بقيت ','Take the inhaler away. Still to go: ')+puffWord(C.puffs-n)+'.'}</p></div><div class="row"><button class="go" data-a="next">${L('التالي','Next')}${I.next}</button></div>`}
let sess=0; // one log entry per session, however many puffs
function record(n){if(C.practice)return;const e=LOG.l.find(x=>x.s===sess);if(e)e.n=n;else LOG.l.push({d:day(),t:clock(),m:C.med,v:C.dev,s:sess,n,k:C.id,i:C.inhId});save()} // written the moment the dose is used

/* ---------- emergency puff counter ---------- */
function sosDraw(){const b=$('#cntr');if(!b){clearTimeout(sos.t);return}const left=Math.ceil((sos.until-Date.now())/1000),wait=left>0&&sos.n<10;
  b.innerHTML=`<h2>${L('عدّاد البخات','Puff counter')}</h2><div class="beads">${[...Array(10)].map((_,k)=>`<i class="${k<sos.n?'on':''}">${k+1}</i>`).join('')}</div><output>${sos.n>=10?L('10 بخات. لم يتحسن؟ اتصل بـ 9999 الآن.','10 puffs given. No better? Call 9999 now.'):wait?L('البخة التالية بعد ','Next puff in ')+secWord2(left):sos.n?L('ما زال محتاجًا؟ أعطه بخة أخرى الآن.','Still needs it? Give another puff now.'):L('اضغط بعد كل بخة تعطيها.','Tap after each puff you give.')}</output><div class="row" style="margin:0">${sos.n<10?`<button class="go" data-a="sosp" ${wait?'disabled':''}>${L('أعطيته بخة','I gave a puff')}</button>`:''}${sos.n?`<button class="ghost" style="background:#ffffff2e;color:#fff" data-a="sosr">${L('من جديد','Reset')}</button>`:''}</div>`;
  clearTimeout(sos.t);if(wait)sos.t=setTimeout(()=>{if(sos.until<=Date.now())chime();sosDraw()},300)}

/* ---------- taps ---------- */
function go(s){stopAll();if(KID.has(s))open=false;if(PAR.has(s)&&!open){gateTo=s;s='gate'}if(s!==scr)confirmW=false;scr=s;look();V[s]()}
const leave=()=>{if(scr!=='sos')back=scr};
const A={
  home(){go('home')},med(){go('med')},dev(){go('dev')},
  lang(){C.lang=C.lang==='ar'?'en':'ar';save();go(scr)}, voice(b){C.voice=!C.voice;save();if(!C.voice)hush();b.innerHTML=C.voice?I.von:I.voff;b.setAttribute('aria-pressed',C.voice)},
  who(b){C.who=b.dataset.v;save();keep()}, setmed(b){C.med=b.dataset.v;C.inhId=null;save();go('dev')}, setdev(b){C.dev=b.dataset.v;qi=0;D={id:'i'+Date.now().toString(36),med:C.med,dev:C.dev,puffs:1,col:DEFC[C.med],am:false,pm:false,label:''};go('iq')},
  me(){go('me')}, medone(){save();go(C.inh.length?'self':'med')}, first(){go(C.name?'med':'me')}, add(){go('med')},
  lk(b){const k=b.dataset.k,l={...C.look};if(k==='glasses')l.glasses=!l.glasses;else if(k==='scarf')l.scarf=l.scarf===false;else l[k]=+b.dataset.v;C.look=l;save();keep()},
  use(b){const x=C.inh.find(y=>y.id===b.dataset.v);Object.assign(C,{inhId:x.id,med:x.med,dev:x.dev,puffs:x.puffs,practice:false});save();go('dose')}, now(b){A.use(b);A.begin()}, edit(){D={...inh()};gateTo='inh';go(open?'inh':'gate')}, iedit(b){D={...C.inh.find(y=>y.id===b.dataset.v)};go('inh')},
  nav(b){const v=b.dataset.v;if(v==='iqback'){qi--;return go('iq')}if(D&&v==='inh')delete D.one;if(v==='iq')qi=IQ().length-1;go(v)},
  iq1(b){D.one=b.dataset.v;go('iq')}, iqn(){if(D.one){delete D.one;return go('inh')}if(qi<IQ().length-1){qi++;go('iq')}else go('inh')}, iw(b){const v=b.dataset.v;Object.assign(D,{am:v==='am'||v==='both',pm:v==='pm'||v==='both',any:v==='any'});keep()},
  recg(b){rg=+b.dataset.v;const l=GR()[rg][1],k=l.findIndex(x=>!FAM[fk(x)]);ri=k<0?0:k;go('recs')}, recn(){if(ri<GR()[rg][1].length-1){ri++;go('recs')}else go('studio')}, recp(){ri--;go('recs')},
  dc(b){D.col=b.dataset.v;keep()}, dp(b){D.puffs=Math.max(1,D.puffs+ +b.dataset.v);keep()}, dt(b){D[b.dataset.k]=!D[b.dataset.k];keep()},
  dsave(){const n=C.inh.findIndex(y=>y.id===D.id);if(n<0)C.inh=[...C.inh,D];else C.inh=C.inh.map((y,q)=>q===n?D:y);Object.assign(C,{inhId:D.id,med:D.med,dev:D.dev,puffs:D.puffs,practice:false});save();go(open?'inhs':'home')},
  ddel(){if(!confirmW){confirmW=true;return keep()}C.inh=C.inh.filter(y=>y.id!==D.id);C.inhId=null;save();go(open?'inhs':'home')},
  kid(b){save();Object.assign(C,BLANK(),C.kids[C.cur=+b.dataset.v],{inhId:null,med:null});save();go(open?'hub':'home')}, kidadd(){save();Object.assign(C,BLANK(),{inhId:null,med:null});C.cur=C.kids.length;save();go('me')},
  trig(b){const v=b.dataset.v;C.trig=C.trig.includes(v)?C.trig.filter(x=>x!==v):[...C.trig,v];save();keep()},
  sample(){say('sit')}, speed(b){C.speed=+b.dataset.v;save();keep();say('sit')}, coach(b){C.coach=b.dataset.v;save();keep();say('sit')}, hear(b){if(!REC)say(b.dataset.v)}, rec(b){if(REC){if(REC.id===b.dataset.v)recEnd(true);return}recStart(b)}, famon(){C.family=!C.family;save();keep()}, recdel(b){const k=fk(b.dataset.v);delete FAM[k];idb('readwrite',s=>s.delete(k)).catch(()=>{});keep()},
  prac(){C.practice=!C.practice;save();keep()},
  begin(){steps=plan();i=0;pressed={};sess=Date.now();C.used=true;save();go('step')},
  next(){if(i<steps.length-1){i++;go('step')}else go('finish')}, prev(){if(i>0){i--;go('step')}},
  say(){const s=steps[i];say(s.id==='go'?'go'+mode():s.id)}, run,
  pause(b){if(!S)return;S.paused=!S.paused;hush();b.textContent=S.paused?L('نكمل','Carry on'):L('توقف قليلًا','Pause');if(S.paused&&pressed[S.n])$('#cue').textContent=L('لا تضغط[|ي] مرة أخرى','Don’t press again');else if(!S.paused)S.k=-1},
  sos(){leave();go('sos')}, close(){resume()}, sosp(){sos.n++;sos.until=Date.now()+30000;tone(660);sosDraw()}, sosr(){sos.n=0;sos.until=0;sosDraw()},
  n(b){const k=b.dataset.k,lim={breaths:[4,10],pace:[2,6],hold:[5,10],wait:[30,60]}[k];C[k]=Math.min(lim[1],Math.max(lim[0],C[k]+ +b.dataset.v));save();keep()}, tech(){C.tech=C.tech==='hold'?'tidal':'hold';save();keep()}, reset(){Object.assign(C,DEF);save();keep()},
  wipe(){if(confirmW){LOG.l=LOG.l.filter(x=>x.k!==C.id);save();confirmW=false}else confirmW=true;keep()},
  both(){const x=C.inh.find(y=>y.med!=='rel');A.use({dataset:{v:x.id}})}
};
// redraw without losing the scroll position or the focused button
function keep(){const y=scrollY,op=[...app.querySelectorAll('details')].map(d=>d.open),f=document.activeElement,q=f&&f.dataset.a&&`[data-a="${f.dataset.a}"]${f.dataset.k?`[data-k="${f.dataset.k}"]`:''}${f.dataset.v?`[data-v="${f.dataset.v}"]`:''}`;V[scr]();app.querySelectorAll('details').forEach((d,n)=>{if(n in op)d.open=op[n]});scrollTo(0,y);q&&$(q)?.focus({preventScroll:true})}
function resume(){ // a puff that was already pressed must never be pressed twice
  if(back==='step'&&steps[i]?.id==='go'&&pressed[steps[i].n])pressed[steps[i].n]='done';go(back)}
// the grown-ups' lock: hold for three seconds, by finger, mouse or keyboard
let hT=null;const holdOff=()=>{clearTimeout(hT);hT=null;const h=$('#hold');if(h?.classList.contains('on')){h.classList.remove('on');$('#hm').textContent=L('استمر بالضغط حتى تكتمل الدائرة.','Keep holding until the circle is full.')}};
const holdOn=e=>{const h=e.target.closest('#hold');if(!h||hT||e.type==='keydown'&&!/^( |Enter)$/.test(e.key))return;e.preventDefault();$('#hm').textContent='';h.classList.add('on');hT=setTimeout(()=>{hT=null;open=true;go(gateTo)},3000)};
app.addEventListener('pointerdown',holdOn);app.addEventListener('keydown',holdOn);for(const x of['pointerup','pointercancel','keyup'])addEventListener(x,holdOff);app.addEventListener('contextmenu',e=>e.target.closest('#hold')&&e.preventDefault());
// anything typed is kept as it is typed
app.addEventListener('input',e=>{const f=e.target.dataset;if(f.f){C[f.f]=e.target.value;save()}if(f.d&&D)D[f.d]=e.target.value});
app.addEventListener('change',async e=>{const id=e.target.dataset.rec,file=e.target.files?.[0];if(!id||!file)return;const m=t=>{const q=$('#recmsg');if(q){q.hidden=false;q.textContent=t}};
  if(file.size>25e6)return m(L('الملف كبير جدًا. اختر تسجيلًا قصيرًا.','That file is too big. Pick a short recording.'));try{await famAdd(id,file);keep();say(id)}catch{m(L('لم نستطع قراءة هذا الملف. جرّب تسجيلًا آخر بصيغة m4a أو mp3.','We couldn’t read that file. Try another recording, as m4a or mp3.'))}});
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;wake();A[b.dataset.a]?.(b)});
const start=d=>{if(d&&d.scr){({i,puff,steps,pressed,sess,back,scr}=Object.assign({i,puff,steps,pressed,sess,back},d));if(steps[i]?.id==='go'&&pressed[steps[i].n])pressed[steps[i].n]='done'}if((scr==='inh'||scr==='iq')&&!D)scr='home';if(scr==='gate')scr='home';try{const g=sessionStorage.getItem('nafasi-go');if(g){sessionStorage.removeItem('nafasi-go');scr=g;open=true}}catch{}go(scr)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({scr,i,puff,steps,pressed,sess,back}));hot?.ready?hot.ready(start):start(hot?.data);
}
