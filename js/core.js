'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const FD='۰۱۲۳۴۵۶۷۸۹';
const fa=n=>String(n).replace(/\d/g,d=>FD[+d]);
const en=s=>String(s).replace(/[۰-۹]/g,d=>FD.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const MONTHS='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const WDN=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
const WORDER=[6,0,1,2,3,4,5];
const WSH={6:'ش',0:'ی',1:'د',2:'س',3:'چ',4:'پ',5:'ج'};
const DAY=864e5,HOUR=36e5;
/* ---------- Jalali ---------- */
const fJ=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'});
function jp(d){const p=fJ.formatToParts(d);const g=t=>+p.find(x=>x.type===t).value;return[g('year'),g('month'),g('day')]}
function j2g(jy,jm,jd){jy+=1595;let days=-355668+365*jy+~~(jy/33)*8+~~(((jy%33)+3)/4)+jd+(jm<7?(jm-1)*31:(jm-7)*30+186);
let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++}
gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365}
let gd=days+1;const m=[0,31,(gy%4==0&&gy%100!=0)||gy%400==0?29:28,31,30,31,30,31,31,30,31,30,31];let gm;for(gm=1;gm<=12&&gd>m[gm];gm++)gd-=m[gm];return new Date(gy,gm-1,gd)}
function jdim(y,m){return m<=6?31:m<=11?30:(jp(j2g(y,12,30))[1]===12?30:29)}
const sod=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
const addDays=(t,n)=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,d.getHours(),d.getMinutes()).getTime()};
const fDate=t=>{const d=new Date(t),[,m,dd]=jp(d);return `${WDN[d.getDay()]} ${fa(dd)} ${MONTHS[m-1]}`};
const fDateS=t=>{const [y,m,d]=jp(new Date(t));return fa(`${y}/${pad(m)}/${pad(d)}`)};
const fTime=t=>{const d=new Date(t);return fa(`${pad(d.getHours())}:${pad(d.getMinutes())}`)};
const rel=t=>{const k=Math.round((sod(t)-sod(Date.now()))/DAY);return k===0?'امروز':k===1?'فردا':k===2?'پس‌فردا':k===-1?'دیروز':fDate(t)};
const mkTs=(date,time)=>{const g=j2g(date[0],date[1],date[2]);const[h,m]=time.split(':').map(Number);return new Date(g.getFullYear(),g.getMonth(),g.getDate(),h,m).getTime()};
/* ---------- Hijri (approx) ---------- */
const fH=new Intl.DateTimeFormat('en-u-ca-islamic-civil-nu-latn',{month:'numeric',day:'numeric'});
function hj(t){const p=fH.formatToParts(new Date(t));return[+p.find(x=>x.type==='month').value,+p.find(x=>x.type==='day').value]}
/* ---------- State + IndexedDB ---------- */
const DEFSET={pin:null,salt:'',ai:{url:'https://api.openai.com/v1',key:'',model:'gpt-4o-mini'},hOff:0,lastBackup:0,nightHour:21,lastNight:'',lockMin:1,installedAt:Date.now()};
let S={notes:[],log:[],lists:[],tpls:[],set:JSON.parse(JSON.stringify(DEFSET)),v:1};
const DB=new Promise((res,rej)=>{const r=indexedDB.open('madar',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function dbGet(k){const db=await DB;return new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(undefined)})}
async function dbSet(k,v){const db=await DB;return new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>r(true);t.onerror=()=>r(false)})}
let saveT;function save(){clearTimeout(saveT);saveT=setTimeout(()=>dbSet('state',S),120)}
async function loadState(){const s=await dbGet('state');if(s){S=Object.assign(S,s);S.set=Object.assign(JSON.parse(JSON.stringify(DEFSET)),s.set||{});S.set.ai=Object.assign({},DEFSET.ai,(s.set||{}).ai||{})}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function sha(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return String(h)}}
/* ---------- Recurrence ---------- */
function nextOcc(r,after){
 if(r.repeat==='once')return mkTs(r.date,r.time);
 const[h,mi]=r.time.split(':').map(Number);const a=new Date(after);
 for(let i=0;i<800;i++){const c=new Date(a.getFullYear(),a.getMonth(),a.getDate()+i,h,mi);if(c.getTime()<=after)continue;
  if(r.repeat==='daily')return c.getTime();
  if(r.repeat==='weekly'){if((r.days&&r.days.length?r.days:[new Date(mkTs(r.date,r.time)).getDay()]).includes(c.getDay()))return c.getTime();continue}
  const[,jm,jd]=jp(c);
  if(r.repeat==='monthly'&&jd===r.date[2])return c.getTime();
  if(r.repeat==='yearly'&&jm===r.date[1]&&jd===r.date[2])return c.getTime()}
 return mkTs(r.date,r.time)}
function firstDue(r){return r.repeat==='once'?mkTs(r.date,r.time):nextOcc(r,mkTs(r.date,r.time)-1)}
function repLabel(r){if(!r)return'';if(r.repeat==='weekly'&&r.days&&r.days.length)return'هر '+WORDER.filter(d=>r.days.includes(d)).map(d=>WDN[d]).join('، ');return r.repeat==='once'?'':({daily:'هر روز',weekly:'هر هفته',monthly:'هر ماه',yearly:'هر سال'})[r.repeat]}
/* ---------- Rule-based parser (offline suggestion) ---------- */
const KW={hey:'هیئت روضه مجلس نذری محرم عزاداری دعا کمیل زیارت عاشورا مسجد صفر رمضان',family:'بابا مامان همسر بچه پدر مادر خانواده تولد عمو خاله دایی عروسی مهمونی مهمانی مدرسه',work:'جلسه گزارش پروژه مشتری ایمیل شرکت اداره قرارداد تحویل فاکتور کار'};
function parseText(raw){
 let t=en(raw).replace(/ي/g,'ی').replace(/ك/g,'ک'),now=new Date(),d=null,h=null,mi=0,m;
 const rm=r=>{const x=t.match(r);if(x)t=t.replace(r,' ');return x};
 let rep='once',days=[];
 if(rm(/هر\s*روز/))rep='daily';else if(rm(/هر\s*ماه/))rep='monthly';else if(rm(/هر\s*سال/))rep='yearly';else if(rm(/هر\s*هفته/))rep='weekly';
 const WD={'شنبه':6,'یکشنبه':0,'یک‌شنبه':0,'دوشنبه':1,'سه‌شنبه':2,'سه شنبه':2,'چهارشنبه':3,'پنجشنبه':4,'پنج‌شنبه':4,'جمعه':5};
 if(m=rm(/(\d{1,2})\s*(?:ماه\s*)?(فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)/)){const jy=jp(now)[0],jm=MONTHS.indexOf(m[2])+1;let c=j2g(jy,jm,+m[1]);if(c<new Date(sod(now)))c=j2g(jy+1,jm,+m[1]);d=c}
 else if(m=rm(/(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/))d=j2g(+m[1],+m[2],+m[3]);
 else if(rm(/پس\s*فردا/))d=new Date(addDays(now,2));
 else if(rm(/فردا/))d=new Date(addDays(now,1));
 else if(m=rm(/(\d+)\s*(روز|هفته)\s*(دیگه|دیگر|بعد)/))d=new Date(addDays(now,m[1]*(m[2]==='هفته'?7:1)));
 else if(m=rm(/(\d+)\s*(ساعت|دقیقه)\s*(دیگه|دیگر|بعد)/)){d=new Date(now.getTime()+m[1]*(m[2]==='ساعت'?HOUR:6e4));h=d.getHours();mi=d.getMinutes()}
 else if(rm(/امروز/))d=new Date(now);
 else for(const w of Object.keys(WD).sort((a,b)=>b.length-a.length)){if(rm(new RegExp(w))){days=[WD[w]];d=new Date(addDays(now,((WD[w]-now.getDay()+7)%7)||7));if(rep==='once'&&/هر/.test(raw))rep='weekly';break}}
 if(h===null){
  if(m=rm(/(?:ساعت\s*)?(\d{1,2})[:٫](\d{2})/)){h=+m[1];mi=+m[2]}
  else if(m=rm(/ساعت\s*(\d{1,2})(?:\s*و\s*(نیم|ربع|\d+))?/)){h=+m[1];mi=m[2]==='نیم'?30:m[2]==='ربع'?15:+m[2]||0}
  if(h!==null){if(/(ظهر|بعد\s*از\s*ظهر|عصر|شب)/.test(t)){if(h<12)h+=12;t=t.replace(/(بعد\s*از\s*ظهر|ظهر|عصر|شب)/,' ')}else if(/صبح/.test(t))t=t.replace(/صبح/,' ');else if(h<7)h+=12}
  else if(/صبح/.test(t)){h=8;t=t.replace(/صبح/,' ')}else if(/ظهر/.test(t)){h=12;t=t.replace(/ظهر/,' ')}else if(/عصر/.test(t)){h=17;t=t.replace(/عصر/,' ')}else if(/شب/.test(t)){h=21;t=t.replace(/شب/,' ')}}
 let rem=null;
 if(d||h!==null||rep!=='once'){let x=d?new Date(d):new Date(now);if(h===null){h=9;mi=0}x=new Date(x.getFullYear(),x.getMonth(),x.getDate(),h,mi);if(!d&&x<now&&rep==='once')x=new Date(addDays(x,1));
  rem={date:jp(x),time:`${pad(h)}:${pad(mi)}`,repeat:rep,days:rep==='weekly'?(days.length?days:[x.getDay()]):[]}}
 const title=t.replace(/\s+/g,' ').replace(/^(یادم باشه|یادآوری کن|یادم بنداز|لطفا)\s*/,'').trim()||raw.trim();
 let sec='personal';for(const k in KW)if(KW[k].split(' ').some(w=>title.includes(w))){sec=k;break}
 const imp=/(فوری|مهم|حتما|ضروری)/.test(title)?1:2;
 return{text:title,sec,imp,rem}}
