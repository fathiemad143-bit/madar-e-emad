'use strict';
let deferredInstall=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
act.install=async()=>{if(deferredInstall){deferredInstall.prompt();deferredInstall=null}else toast('در منوی ⋮ مرورگر، «نصب برنامه» را بزن',4000)};
/* ---------- settings ---------- */
act.settings=()=>openScreen('','',d=>drawSettings(d));
function drawSettings(d){const p=('Notification'in window)?Notification.permission:'unsupported';const A=S.set.ai;
 const lb=S.set.lastBackup?`${fDate(S.set.lastBackup)} (${rel(S.set.lastBackup)})`:'هنوز پشتیبان نگرفته‌ای';
 d.innerHTML=`<div class="bar"><button class="ghost" data-a="close">بستن</button><b>تنظیمات</b><span></span></div>
 <div class="h2">اعلان و یادآوری</div>
 <div class="card" style="--c:${p==='granted'?'#22c55e':'#ef4444'};cursor:default"><div class="t">وضعیت اعلان: ${p==='granted'?'روشن':p==='denied'?'مسدود':p==='default'?'هنوز اجازه نداده‌ای':'پشتیبانی نمی‌شود'}</div>
 <div class="row" style="margin-top:8px">${p!=='granted'?'<button class="primary" data-a="notifon">روشن کردن اعلان</button>':''}<button data-a="notiftest">اعلان آزمایشی</button><button data-a="icsall">همه‌ی یادآورها در تقویم گوشی</button></div></div>
 <details open><summary>برای اینکه یادآور از دست نرود</summary><ol class="note"><li>اپ را با «نصب برنامه» روی صفحه‌ی اصلی بگذار و از روی همان آیکون باز کن.</li><li>تنظیمات گوشی ← برنامه‌ها ← Chrome (یا «مدار») ← باتری ← «بدون محدودیت».</li><li>همان‌جا ← اعلان‌ها ← همه روشن؛ حالت «مزاحم نشوید» را برای Chrome مستثنی کن.</li><li>کارهای خیلی مهم را با «آلارم گوشی» یا «تقویم گوشی» هم ثبت کن؛ این‌ها وقتی اپ بسته است هم صدا می‌دهند.</li></ol>
 <div class="note">اعلان‌های خود اپ وقتی دقیق‌اند که اپ در پس‌زمینه زنده باشد. اندروید ممکن است اپ بسته‌شده را متوقف کند؛ برای همین لایه‌ی آلارم و تقویم را گذاشتم.</div></details>
 <div class="h2">قفل</div><div class="row"><button data-a="chpin">${S.set.pin?'تغییر رمز':'ساخت رمز ۴ رقمی'}</button>${S.set.pin?'<button data-a="rmpin" class="danger">برداشتن رمز</button>':''}</div>
 <div class="h2">پشتیبان‌گیری</div><div class="note">آخرین پشتیبان: ${lb}<br>محل فایل: حافظه‌ی گوشی ← پوشه‌ی <b>Download</b> ← <span style="direction:ltr;display:inline-block">${bkName()}</span></div>
 <div class="row" style="margin-top:8px"><button class="primary" data-a="bkdl">ذخیره‌ی فایل پشتیبان</button><button data-a="bksh">ارسال (بله، تلگرام، درایو…)</button><button data-a="bkin">بازیابی از فایل</button></div>
 <details><summary>راهنمای تعویض گوشی</summary><ol class="note"><li>روی <b>گوشی قدیمی</b>: تنظیمات ← «ذخیره‌ی فایل پشتیبان». بلافاصله هم «ارسال» را بزن و فایل را برای خودت در بله یا تلگرام (پیام‌های ذخیره‌شده) یا Google Drive بفرست.</li><li>روی <b>گوشی جدید</b> نیازی به ریست یا نصب چیز خاصی نیست. فقط مرورگر Chrome را باز کن و دقیقاً همان <b>آدرس اپ</b> را وارد کن.</li><li>منوی ⋮ ← «نصب برنامه». بعد اپ را از آیکون جدید باز کن.</li><li>در صفحه‌ی رمز، «فعلاً بدون رمز» را بزن (بعداً رمز می‌گذاری).</li><li>تنظیمات ← «بازیابی از فایل» ← همان فایل پشتیبان را انتخاب کن. کارها، چک‌لیست‌ها، گزارش‌ها و رمز قبلی برمی‌گردند.</li><li>اعلان را روشن کن و تنظیم باتری را دوباره انجام بده. تقویم گوشی را هم یک‌بار با «همه‌ی یادآورها در تقویم گوشی» دوباره بساز.</li><li>گوشی قدیمی را تا وقتی مطمئن نشده‌ای همه‌چیز آمده، پاک نکن.</li></ol></details>
 <div class="h2">هوش مصنوعی</div><div class="note">برای پیشنهاد خودکار بخش و زمان، دسته‌بندی یادداشت سریع، خلاصه‌ی گزارش و دستیار. کلید فقط روی همین گوشی ذخیره می‌شود و متن یادداشت‌هایی که از این قابلیت‌ها استفاده کنند به سرویس انتخابی تو فرستاده می‌شود.</div>
 <div class="lbl">آدرس سرویس (سازگار با OpenAI)</div><input id="ai-u" dir="ltr" value="${esc(A.url)}"><div class="lbl">کلید API</div><input id="ai-k" dir="ltr" type="password" value="${esc(A.key)}"><div class="lbl">نام مدل</div><input id="ai-m" dir="ltr" value="${esc(A.model)}">
 <div class="row" style="margin-top:8px"><button class="primary" data-a="aisave">ذخیره</button><button data-a="aitest">آزمایش اتصال</button>${A.key?'<button data-a="aichat">✨ دستیار</button>':''}</div>
 <div class="h2">تنظیمات دیگر</div>
 <div class="lbl">ساعت مرور شبانه</div><select id="nh">${[19,20,21,22,23].map(h=>`<option value="${h}" ${S.set.nightHour===h?'selected':''}>${fa(h)}:۰۰</option>`).join('')}</select>
 <div class="lbl">تنظیم تاریخ قمری (مناسبت‌ها)</div><select id="ho">${[[-1,'یک روز عقب'],[0,'بدون تغییر'],[1,'یک روز جلو']].map(([v,n])=>`<option value="${v}" ${S.set.hOff===v?'selected':''}>${n}</option>`).join('')}</select>
 <details><summary>«منتظر دیگران» یعنی چه؟</summary><div class="note">برای کارهایی است که انجامشان دست تو نیست و باید جواب یا کار کس دیگری برسد: مثلاً «منتظر قیمت مهندس» یا «منتظر تأیید مدیر». آن را علامت می‌زنی، اسم آن آدم را می‌نویسی و می‌گویی چند روز دیگر پیگیری کنم. وقتش که رسید، اعلان «وقت پیگیری» می‌گیری و در بخش «منتظر دیگران» همه‌ی این کارها را یک‌جا می‌بینی.</div></details>
 <details><summary>میانبر یادداشت سریع روی صفحه‌ی گوشی</summary><div class="note">آیکون «مدار» را روی صفحه‌ی اصلی نگه دار تا گزینه‌ی «یادداشت سریع» بیاید. همان گزینه را بگیر و روی صفحه رها کن؛ یک آیکون مستقل می‌شود که مستقیم صفحه‌ی نوشتن و میکروفون را باز می‌کند. یادداشت در «صندوق ورودی» صفحه‌ی امروز می‌نشیند.</div></details>
 <div class="row" style="margin-top:10px"><button data-a="install">نصب برنامه روی گوشی</button></div><div class="note" style="margin:16px 0">مدارِ عماد · نسخه‌ی ۱ · داده‌ها فقط روی همین گوشی‌اند.</div>`;
 $('#nh',d).onchange=e=>{S.set.nightHour=+e.target.value;save()};$('#ho',d).onchange=e=>{S.set.hOff=+e.target.value;save();render()}}
act.chpin=()=>setupPin(!S.set.pin,()=>{const d=stack[stack.length-1];d&&drawSettings(d.d)});
act.rmpin=()=>{pinScreen('رمز فعلی','برای برداشتن قفل',async p=>{if(await sha(S.set.salt+p)===S.set.pin){S.set.pin=null;S.set.pinAsked=true;save();$('#lock').hidden=true;drawSettings(stack[stack.length-1].d);toast('قفل برداشته شد');return true}return false},'<button class="ghost" id="sk" style="font-size:12px;color:var(--mu);border:0">انصراف</button>');setTimeout(()=>{const s=$('#sk');if(s)s.onclick=()=>$('#lock').hidden=true},50)};
act.aisave=()=>{S.set.ai={url:$('#ai-u').value.trim(),key:$('#ai-k').value.trim(),model:$('#ai-m').value.trim()};save();toast('ذخیره شد');drawSettings(stack[stack.length-1].d)};
act.aitest=async()=>{act.aisave();try{const o=await aiChat([{role:'user',content:'فقط بنویس: اتصال برقرار است'}]);toast('✓ '+o.slice(0,60),4000)}catch(e){toast('اتصال برقرار نشد: '+e.message,5000)}};
act.aichat=()=>openScreen(`<div class="bar"><button class="ghost" data-a="close">بستن</button><b>دستیار</b><span></span></div><div id="cl" class="note" style="min-height:40vh;white-space:pre-wrap">بپرس: «امروز اول کدام کار را انجام بدهم؟» یا «برای فردا برنامه بچین».</div>
 <div class="row" style="margin-top:10px"><input id="ci" style="flex:1" placeholder="سؤالت…"><button class="primary" data-a="csend">بفرست</button></div>`);
act.csend=async()=>{const i=$('#ci'),q=i.value.trim();if(!q)return;i.value='';const cl=$('#cl');cl.textContent+=`\n\nتو: ${q}\n…`;
 const ctx=S.notes.filter(n=>!n.done).slice(0,80).map(n=>({بخش:SECS[n.sec]||'ورودی',متن:n.text.slice(0,100),اهمیت:IMP[n.imp].n,موعد:n.due?fDate(n.due)+' '+fTime(n.due):null,منتظر:n.wait?n.who||true:undefined}));
 try{const o=await aiChat([{role:'system',content:aiCtx()+' تو دستیار برنامه‌ریز عماد هستی. کوتاه، منظم و فارسی جواب بده. کارهای باز او: '+JSON.stringify(ctx)},{role:'user',content:q}]);cl.textContent=cl.textContent.replace(/…$/,o)}catch(e){cl.textContent=cl.textContent.replace(/…$/,'خطا: '+e.message)}};
/* ---------- boot ---------- */
let pending=null;
function handlePending(){if(!pending)return;const p=pending;pending=null;if(p.act==='done'&&p.id)markDone(p.id);else if(p.act==='snooze'&&p.id)snooze(p.id,HOUR);else if(p.id&&byId(p.id))openDetail(p.id)}
function afterUnlock(){const q=new URLSearchParams(location.search);render();
 if(q.get('tab')&&(SECS[q.get('tab')]||['today','lists'].includes(q.get('tab')))){V.tab=q.get('tab');render()}
 if(q.get('quick'))openQuick();handlePending();tick()}
(async()=>{await loadState();
 if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{pending=e.data;if(unlocked)handlePending()})}
 const q=new URLSearchParams(location.search);if(q.get('act'))pending={act:q.get('act'),id:q.get('id')};
 render();
 if(S.set.pin)showLock();else if(!S.set.pinAsked&&!S.notes.length)setupPin(true,()=>{S.set.pinAsked=true;save();afterUnlock()});else{unlocked=true;afterUnlock()}
 setInterval(()=>{if(unlocked&&!document.hidden)tick()},20000)})();
