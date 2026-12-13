'use strict';
/* ---------- notifications banner / permission ---------- */
function notifBanner(){if(!('Notification'in window))return'';const p=Notification.permission;
 if(p==='granted')return'';
 return `<div class="card" style="--c:#ef4444" data-a="${p==='denied'?'settings':'notifon'}"><div class="t">${p==='denied'?'اعلان‌ها مسدود است':'اعلان‌ها هنوز روشن نشده'}</div><div class="meta">${p==='denied'?'برای روشن کردن، توی تنظیمات بخش «اعلان و یادآوری» را ببین.':'برای دریافت یادآوری، اینجا را بزن و اجازه بده.'}</div></div>`}
act.notifon=()=>Notification.requestPermission().then(p=>{toast(p==='granted'?'اعلان روشن شد ✓':'اجازه داده نشد');render()});
act.notiftest=()=>{if(Notification.permission!=='granted'){act.notifon();return}notify({id:'test',imp:1},'تست مدار','اگر این را می‌بینی، اعلان‌ها کار می‌کنند.');toast('یک اعلان آزمایشی فرستادم')};
/* ---------- phone alarm + calendar ---------- */
function icsText(s){return String(s).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
const icsL=t=>{const d=new Date(t);return`${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`};
function icsEvent(n){const r=n.rem;if(!r||n.done||!n.due)return'';
 let rr='';if(r.repeat==='daily')rr='RRULE:FREQ=DAILY\n';else if(r.repeat==='weekly')rr='RRULE:FREQ=WEEKLY;BYDAY='+(r.days&&r.days.length?r.days:[new Date(n.due).getDay()]).map(x=>['SU','MO','TU','WE','TH','FR','SA'][x]).join(',')+'\n';
 else if(r.repeat==='monthly')rr='RRULE:FREQ=MONTHLY\n';else if(r.repeat==='yearly')rr='RRULE:FREQ=YEARLY\n';
 const al=(m)=>`BEGIN:VALARM\nTRIGGER:-PT${m}M\nACTION:DISPLAY\nDESCRIPTION:${icsText(n.text.slice(0,80))}\nEND:VALARM\n`;
 return `BEGIN:VEVENT\nUID:${n.id}@madar\nDTSTAMP:${icsL(Date.now())}\nDTSTART:${icsL(n.due)}\nDTEND:${icsL(n.due+15*6e4)}\nSUMMARY:${icsText(n.text.split('\n')[0].slice(0,80))}\nDESCRIPTION:${icsText(n.text)}\n${rr}${al(0)}${n.imp===1?al(15):''}END:VEVENT\n`}
function dlICS(evs,name){const body=`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//madar//FA\nCALSCALE:GREGORIAN\n${evs}END:VCALENDAR`.replace(/\n/g,'\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}
act.ics1=d=>{const n=byId(d.id);const e=icsEvent(n);if(!e){toast('این یادداشت زمان ندارد');return}dlICS(e,'madar-reminder.ics');toast('فایل را باز کن و در تقویم ذخیره کن',4000)};
act.icsall=()=>{const e=S.notes.map(icsEvent).join('');if(!e){toast('یادآوری فعالی نیست');return}dlICS(e,'madar-all-reminders.ics');toast('فایل را باز کن تا به تقویم اضافه شود',4000)};
act.alarm=d=>{const n=byId(d.id);if(!n||!n.due)return;const t=new Date(n.snz>Date.now()?n.snz:n.due);
 const a=document.createElement('a');a.href=`intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${t.getHours()};i.android.intent.extra.alarm.MINUTES=${t.getMinutes()};S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(n.text.split('\n')[0].slice(0,60))};end`;
 document.body.appendChild(a);a.click();a.remove();toast('در اپ ساعت، ذخیره را بزن',4000)};
/* ---------- backup / restore ---------- */
const bkJSON=()=>JSON.stringify({app:'madar',version:1,exported:Date.now(),data:S});
const bkName=()=>{const[y,m,d]=jp(new Date());return`madar-backup-${y}-${pad(m)}-${pad(d)}.json`};
act.bkdl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bkJSON()],{type:'application/json'}));a.download=bkName();document.body.appendChild(a);a.click();a.remove();S.set.lastBackup=Date.now();save();toast('ذخیره شد: پوشه‌ی Download گوشی',4000)};
act.bksh=async()=>{const f=new File([bkJSON()],bkName(),{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'پشتیبان مدار'});S.set.lastBackup=Date.now();save()}catch(e){}}else toast('اشتراک‌گذاری روی این مرورگر نیست؛ «ذخیره‌ی فایل» را بزن')};
act.bkin=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());if(j.app!=='madar'||!j.data)throw 0;
 if(!confirm(`این فایل شامل ${fa(j.data.notes.length)} یادداشت و ${fa(j.data.lists.length)} چک‌لیست است. اطلاعات فعلی با آن جایگزین شود؟`))return;
 S=Object.assign({notes:[],log:[],lists:[],tpls:[]},j.data);S.set=Object.assign(JSON.parse(JSON.stringify(DEFSET)),j.data.set||{});await dbSet('state',S);alert('بازیابی شد ✓ برنامه دوباره باز می‌شود. رمز، همان رمز قبلی گوشی قدیمی است.');location.reload()}catch(e){toast('این فایل پشتیبان مدار نیست')}};i.click()};
/* ---------- PIN lock ---------- */
let unlocked=false,hiddenAt=0;
function pinScreen(title,sub,cb,extra=''){const L=$('#lock');L.hidden=false;let v='';
 const draw=()=>{L.innerHTML=`<div style="font-size:19px;font-weight:700">${title}</div><div class="note">${sub}</div><div class="dots">${[0,1,2,3].map(i=>`<i class="${i<v.length?'f':''}"></i>`).join('')}</div>
 <div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k==='⌫'?k:fa(k)}</button>`).join('')}</div>${extra}`;
  $$('[data-k]',L).forEach(b=>b.onclick=async()=>{const k=b.dataset.k;if(k==='⌫')v=v.slice(0,-1);else if(v.length<4)v+=k;draw();if(v.length===4){const x=v;v='';const ok=await cb(x);if(ok===false){navigator.vibrate&&navigator.vibrate(200);draw()}}})};draw()}
function showLock(){unlocked=false;pinScreen('مدارِ عماد','رمز ۴ رقمی را وارد کن',async p=>{if(await sha(S.set.salt+p)===S.set.pin){$('#lock').hidden=true;unlocked=true;afterUnlock();return true}return false},
 '<button class="ghost" id="fg" style="font-size:12px;color:var(--mu);border:0">رمز را فراموش کردم</button>');
 setTimeout(()=>{const f=$('#fg');if(f)f.onclick=async()=>{if(confirm('برای ورود دوباره، همه‌ی اطلاعات این گوشی پاک می‌شود و باید از فایل پشتیبان بازیابی کنی. ادامه می‌دهی؟')){await dbSet('state',null);location.reload()}}},50)}
function setupPin(first,done){let first1='';pinScreen(first?'یک رمز ۴ رقمی بساز':'رمز جدید','این رمز هنگام باز کردن اپ پرسیده می‌شود',async p=>{
  if(!first1){first1=p;pinScreen('رمز را تکرار کن','',async q=>{if(q!==first1){toast('یکسان نبود، دوباره');setupPin(first,done);return true}
   S.set.salt=uid();S.set.pin=await sha(S.set.salt+q);save();$('#lock').hidden=true;unlocked=true;toast('رمز ذخیره شد ✓');done&&done();return true},'');return true}},
 first?'<button class="ghost" id="sk" style="font-size:12px;color:var(--mu);border:0">فعلاً بدون رمز</button>':'<button class="ghost" id="sk" style="font-size:12px;color:var(--mu);border:0">انصراف</button>');
 setTimeout(()=>{const s=$('#sk');if(s)s.onclick=()=>{$('#lock').hidden=true;unlocked=true;S.set.pinAsked=true;save();done&&done()}},50)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now()}else{if(S.set.pin&&unlocked&&Date.now()-hiddenAt>60000)showLock();else if(unlocked)tick()}});
/* ---------- AI ---------- */
async function aiChat(messages){const a=S.set.ai;if(!a.key)throw new Error('کلید هوش مصنوعی در تنظیمات وارد نشده');
 const r=await fetch(a.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.key},body:JSON.stringify({model:a.model,messages,temperature:0.2})});
 if(!r.ok)throw new Error('خطای سرویس ('+r.status+')');const j=await r.json();return j.choices[0].message.content}
function aiCtx(){const d=new Date();const[y,m,dd]=jp(d);return`امروز ${WDN[d.getDay()]} ${dd} ${MONTHS[m-1]} ${y} شمسی (تاریخ میلادی ${d.toISOString().slice(0,10)}) ساعت ${pad(d.getHours())}:${pad(d.getMinutes())} است.`}
async function aiParse(text){const sys=`${aiCtx()} متن یادداشت کاربر را به JSON تبدیل کن و فقط JSON برگردان: {"section":"personal|family|work|hey","importance":1|2|3,"reminder":null یا {"date":"YYYY-MM-DD شمسی","time":"HH:MM","repeat":"once|daily|weekly|monthly|yearly","days":[عدد روز هفته JS: یکشنبه=0 تا شنبه=6]},"waiting":true|false,"who":""}. importance: 1 مهم، 2 معمولی، 3 کم‌اهمیت. section: هیئت=مراسم مذهبی، خانواده=اعضای خانواده، کار=شغل، شخصی=بقیه. اگر زمانی ذکر نشده reminder=null.`;
 const o=await aiChat([{role:'system',content:sys},{role:'user',content:text}]);const m=o.match(/\{[\s\S]*\}/);return JSON.parse(m[0])}
act.aisug=async(x,b)=>{b.textContent='در حال فکر کردن…';try{const r=await aiParse(D.text);if(SECS[r.section])D.sec=r.section;if([1,2,3].includes(r.importance))D.imp=r.importance;
 if(r.reminder&&r.reminder.date){const p=r.reminder.date.split('-').map(Number);D.remOn=true;D.date=p;D.time=r.reminder.time||'09:00';D.repeat=r.reminder.repeat||'once';D.days=r.reminder.days||[]}else D.remOn=false;
 D.wait=!!r.waiting;D.who=r.who||'';D.hint=false;askView(curAsk());toast('پیشنهاد اعمال شد؛ بررسی کن و ذخیره بزن',3500)}catch(e){b.textContent='✨ پیشنهاد هوش مصنوعی';toast(e.message||'خطا در اتصال',4000)}};
async function aiClassify(n){try{const r=await aiParse(n.text);if(SECS[r.section])n.sec=r.section;if([1,2,3].includes(r.importance))n.imp=r.importance;
 if(r.reminder&&r.reminder.date&&!n.rem){const rem={date:r.reminder.date.split('-').map(Number),time:r.reminder.time||'09:00',repeat:r.reminder.repeat||'once',days:r.reminder.days||[]};n.rem=rem;n.due=firstDue(rem)}
 save();render();toast('هوش مصنوعی در «'+SECS[n.sec]+'» گذاشت')}catch(e){}}
