'use strict';
const SECS={personal:'شخصی',family:'خانواده',work:'کار',hey:'هیئت'};
const IMP={1:{n:'مهم',c:'#ef4444'},2:{n:'معمولی',c:'#eab308'},3:{n:'کم‌اهمیت',c:'#f1f5f9'}};
let V={tab:'today',filter:'open'};
const byId=id=>S.notes.find(n=>n.id===id);
const act={};
/* ---------- screens (Android back button aware) ---------- */
const stack=[];let skip=0;
function openScreen(html,cls,mount){const w=document.createElement('div');const sheet=(cls||'').includes('sheet');
 if(sheet){w.className='sw';w.onclick=()=>closeScreen()}
 const d=document.createElement('div');d.className='screen '+(cls||'');d.innerHTML=html;
 const holder={w,d};document.body.appendChild(sheet?w:document.createDocumentFragment());document.body.appendChild(d);stack.push(holder);
 history.pushState({n:stack.length},'');if(mount)mount(d);return d}
function popTop(){const h=stack.pop();if(h){h.d.remove();h.w.remove&&h.w.remove()}}
function closeScreen(){if(!stack.length)return;popTop();skip++;history.back()}
function closeAll(){while(stack.length)closeScreen()}
addEventListener('popstate',()=>{if(skip>0){skip--;return}popTop()});
function toast(t,ms=2400){const e=$('#toast');e.innerHTML='<span>'+esc(t)+'</span>';clearTimeout(toast.t);toast.t=setTimeout(()=>e.innerHTML='',ms)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=act[t.dataset.a];if(f)f(t.dataset,t,e)});
/* ---------- note actions ---------- */
function markDone(id){const n=byId(id);if(!n)return;S.log.push({id:uid(),nid:n.id,sec:n.sec,text:n.text,ts:Date.now()});
 if(n.rem&&n.rem.repeat!=='once'){n.due=nextOcc(n.rem,Math.max(Date.now(),n.due||0));n.snz=0}else{n.done=true;n.doneAt=Date.now()}
 n.al=null;save();render();hideAlert(id);toast('✓ ثبت شد')}
function undo(id){const n=byId(id);if(n){n.done=false;n.doneAt=0;save();render()}}
function snooze(id,ms){const n=byId(id);if(!n)return;n.snz=Date.now()+ms;n.al=null;save();render();hideAlert(id);toast('یادآوری مجدد: '+fTime(n.snz))}
function tomorrow(id){const n=byId(id);if(!n)return;const t=new Date(addDays(Date.now(),1));t.setHours(9,0,0,0);n.snz=t.getTime();n.al=null;save();render();hideAlert(id);toast('فردا ساعت ۹')}
function delNote(id){S.notes=S.notes.filter(n=>n.id!==id);save();render()}
act.done=d=>{markDone(d.id);closeAllSheets()};act.undo=d=>{undo(d.id);closeAllSheets()};
act.snz=d=>{snooze(d.id,HOUR);closeAllSheets()};act.tom=d=>{tomorrow(d.id);closeAllSheets()};
act.del=d=>{if(confirm('این یادداشت حذف شود؟')){delNote(d.id);closeAllSheets()}};
function closeAllSheets(){while(stack.length&&stack[stack.length-1].d.classList.contains('sheet'))closeScreen()}
/* ---------- helpers for lists ---------- */
const cmpNote=(a,b)=>a.imp-b.imp||(a.due||9e15)-(b.due||9e15)||b.created-a.created;
function metaOf(n){const m=[];if(n.due&&!n.done)m.push(`<b>⏰ ${rel(n.snz&&n.snz>Date.now()?n.snz:n.due)} ${fTime(n.snz&&n.snz>Date.now()?n.snz:n.due)}</b>`);
 if(n.rem&&n.rem.repeat!=='once')m.push(`<b>↻ ${esc(repLabel(n.rem))}</b>`);if(n.wait&&!n.done)m.push(`<b>⏳ منتظر ${esc(n.who||'دیگران')}</b>`);
 if(n.due&&!n.done&&n.due<Date.now()-6e4&&!(n.snz>Date.now()))m.push('<b style="color:#f87171">عقب‌افتاده</b>');return m.join('')}
function card(n,showSec){return `<div class="card ${n.done?'done':''}" style="--c:${IMP[n.imp].c}" data-a="open" data-id="${n.id}"><div class="t">${esc(n.text)}</div><div class="meta">${showSec&&SECS[n.sec]?`<b>${SECS[n.sec]}</b>`:''}${metaOf(n)}</div></div>`}
act.open=d=>openDetail(d.id);
function openDetail(id){const n=byId(id);if(!n)return;
 openScreen(`<div style="width:36px;height:4px;background:var(--ln);border-radius:4px;margin:6px auto 12px"></div>
 <div style="font-size:12px;color:var(--mu)"><span class="dot" style="--c:${IMP[n.imp].c}"></span>${IMP[n.imp].n} · ${SECS[n.sec]||'صندوق ورودی'}</div>
 <div style="white-space:pre-wrap;margin:10px 0;font-size:16px">${esc(n.text)}</div><div class="meta">${metaOf(n)}</div>
 <div class="row" style="margin-top:14px">${n.done?`<button class="primary" data-a="undo" data-id="${n.id}">برگرداندن</button>`:`<button class="primary" data-a="done" data-id="${n.id}">✓ انجام شد</button>${n.due?`<button data-a="snz" data-id="${n.id}">یک ساعت بعد</button><button data-a="tom" data-id="${n.id}">فردا</button>`:''}`}</div>
 <div class="row" style="margin-top:8px"><button data-a="edit" data-id="${n.id}">ویرایش</button>${n.due&&!n.done?`<button data-a="alarm" data-id="${n.id}">آلارم گوشی</button><button data-a="ics1" data-id="${n.id}">تقویم گوشی</button>`:''}<button class="danger" data-a="del" data-id="${n.id}">حذف</button></div>
 ${n.wait?`<div class="note" style="margin-top:10px">⏳ این کار منتظر ${esc(n.who||'دیگران')} است.</div>`:''}`,'sheet')}
/* ---------- header / nav ---------- */
function renderHd(){const t=V.tab;const title=t==='today'?'مدارِ عماد':t==='lists'?'چک‌لیست‌ها':SECS[t];
 $('#hd').innerHTML=`<div><h1>${title}</h1><small>${fDate(Date.now())} ${fa(jp(new Date())[0])}</small></div>
 <div class="hb"><button class="${t==='today'?'on':''}" data-a="tab" data-t="today">امروز</button><button data-a="search">جستجو</button>${SECS[t]?'<button data-a="report" data-s="'+t+'">گزارش</button>':t==='today'?'<button data-a="report" data-s="all">گزارش</button>':''}<button data-a="settings">تنظیمات</button></div>`}
function renderNav(){const items=[['personal','شخصی'],['family','خانواده'],['work','کار'],['hey','هیئت'],['lists','چک‌لیست‌ها']];
 $('#nav').innerHTML=items.map(([k,n])=>`<button class="${V.tab===k?'on':''}" data-a="tab" data-t="${k}">${n}</button>`).join('')}
act.tab=d=>{V.tab=d.t;V.filter='open';render();scrollTo(0,0)};
/* ---------- section view ---------- */
function secHTML(sec){const all=S.notes.filter(n=>n.sec===sec);const f=V.filter;
 const open=all.filter(n=>!n.done),dn=all.filter(n=>n.done);
 const chips=[['open','پیش‌رو',open.length],['wait','منتظر دیگران',open.filter(n=>n.wait).length],['done','انجام‌شده',dn.length]];
 let h=`<div class="chips">${chips.map(c=>`<button class="${f===c[0]?'on':''}" data-a="filt" data-f="${c[0]}">${c[1]} ${fa(c[2])}</button>`).join('')}</div><div class="sec">`;
 let L=f==='done'?dn.sort((a,b)=>b.doneAt-a.doneAt):f==='wait'?open.filter(n=>n.wait).sort(cmpNote):open.sort(cmpNote);
 if(!L.length)return h+`<div class="empty">${f==='done'?'هنوز چیزی انجام نشده':'اینجا چیزی نیست.<br>با «+ افزودن» اولین یادداشت را بنویس.'}</div></div>`;
 if(f==='done')return h+L.map(n=>card(n)).join('')+'</div>';
 for(const i of [1,2,3]){const g=L.filter(n=>n.imp===i);if(g.length)h+=`<div class="h2"><span><span class="dot" style="--c:${IMP[i].c}"></span>${IMP[i].n}</span><span>${fa(g.length)}</span></div>`+g.map(n=>card(n)).join('')}
 return h+'</div>'}
act.filt=d=>{V.filter=d.f;render()};
/* ---------- today ---------- */
function todayHTML(){const now=Date.now(),t0=sod(now),t1=t0+DAY;const op=S.notes.filter(n=>!n.done&&SECS[n.sec]);let h='<div class="sec">';
 const inbox=S.notes.filter(n=>!n.done&&n.sec==='inbox');
 if(S.set.lastBackup===0&&S.notes.length>3||S.set.lastBackup&&now-S.set.lastBackup>14*DAY&&S.notes.length)h+=`<div class="card" style="--c:#6b7686" data-a="settings"><div class="t">پشتیبان‌گیری وقتش رسیده</div><div class="meta">اگر گوشی عوض شود یا اپ پاک شود، فقط با فایل پشتیبان برمی‌گردد.</div></div>`;
 if(typeof notifBanner==='function')h+=notifBanner();
 if(inbox.length){h+=`<div class="h2"><span>صندوق ورودی (یادداشت‌های سریع)</span><span>${fa(inbox.length)}</span></div>`;
  h+=inbox.map(n=>`<div class="card" style="--c:#6b7686"><div class="t" data-a="open" data-id="${n.id}">${esc(n.text)}</div><div class="row" style="margin-top:8px">${Object.entries(SECS).map(([k,v])=>`<button data-a="mv" data-id="${n.id}" data-s="${k}" style="padding:2px 12px;font-size:13px">${v}</button>`).join('')}<button data-a="ask" data-id="${n.id}" style="padding:2px 12px;font-size:13px">تنظیم کامل</button></div></div>`).join('')}
 const late=op.filter(n=>n.due&&n.due<t0&&!(n.snz>now)).sort(cmpNote),td=op.filter(n=>n.due&&n.due>=t0&&n.due<t1||n.snz>=now&&n.snz<t1&&n.due<t1).filter(n=>!late.includes(n)).sort((a,b)=>a.due-b.due);
 const imp=op.filter(n=>!n.due&&n.imp===1);
 const g=(title,L,sec=true)=>L.length?`<div class="h2"><span>${title}</span><span>${fa(L.length)}</span></div>`+L.map(n=>card(n,sec)).join(''):'';
 h+=g('عقب‌افتاده',late)+g('امروز',td)+g('مهم و بدون زمان',imp);
 const w=op.filter(n=>n.wait);if(w.length)h+=`<div class="h2"><span>منتظر دیگران</span><span>${fa(w.length)}</span></div>`+w.slice(0,4).map(n=>card(n,true)).join('');
 if(!late.length&&!td.length&&!imp.length&&!inbox.length)h+='<div class="empty">برای امروز کاری نداری.<br>یک بخش را باز کن و «+ افزودن» را بزن.</div>';
 if(new Date().getHours()>=S.set.nightHour){const dn=S.log.filter(l=>l.ts>=t0).length;h+=`<div class="h2"><span>مرور شبانه</span></div><div class="card" style="--c:#6b7686"><div class="t">امروز ${fa(dn)} کار انجام شد، ${fa(late.length+td.length)} کار مانده.</div>${late.length+td.length?'<div class="row" style="margin-top:8px"><button data-a="carry">انتقال مانده‌ها به فردا</button></div>':''}</div>`}
 if(typeof occasionsHTML==='function')h+=occasionsHTML();
 return h+'</div>'}
act.mv=d=>{const n=byId(d.id);n.sec=d.s;save();render();toast('منتقل شد به '+SECS[d.s])};
act.carry=()=>{const now=Date.now(),t0=sod(now);let k=0;for(const n of S.notes){if(n.done||!n.due||n.due>=t0+DAY||!SECS[n.sec])continue;const t=new Date(addDays(now,1));const o=new Date(n.due);t.setHours(o.getHours(),o.getMinutes(),0,0);
  if(n.rem&&n.rem.repeat==='once'){n.due=t.getTime();n.rem.date=jp(t)}else n.snz=t.getTime();n.al=null;k++}save();render();toast(fa(k)+' کار به فردا رفت')};
/* ---------- search ---------- */
act.search=()=>{openScreen(`<div class="bar"><button class="ghost" data-a="close">بستن</button><b>جستجو</b><span></span></div><input id="q" placeholder="در همه‌ی یادداشت‌ها و چک‌لیست‌ها…" autofocus><div id="qr"></div>`,'',d=>{
 $('#q',d).oninput=e=>{const q=en(e.target.value).trim();if(!q){$('#qr',d).innerHTML='';return}
  const r=S.notes.filter(n=>n.text.includes(q)).sort((a,b)=>a.done-b.done||cmpNote(a,b)).slice(0,40),l=S.lists.filter(x=>x.title.includes(q)||x.items.some(i=>i.t.includes(q)));
  $('#qr',d).innerHTML=r.map(n=>card(n,true)).join('')+l.map(x=>`<div class="card" style="--c:#6b7686" data-a="openlist" data-id="${x.id}"><div class="t">☑ ${esc(x.title)}</div></div>`).join('')||'<div class="empty">چیزی پیدا نشد</div>'}})};
act.close=()=>closeScreen();
/* ---------- render ---------- */
function render(){renderHd();renderNav();const m=$('#main');
 m.innerHTML=V.tab==='today'?todayHTML():V.tab==='lists'?(typeof listsHTML==='function'?listsHTML():''):secHTML(V.tab);
 $('#fab').textContent=V.tab==='lists'?'+ چک‌لیست جدید':'+ افزودن';$('#fab').dataset.a=V.tab==='lists'?'newlist':'add'}
/* ---------- alerts engine ---------- */
let alertId=null;
function hideAlert(id){if(alertId===id||!id){alertId=null;$('#alert').innerHTML=''}}
function showAlert(n,overdue){alertId=n.id;$('#alert').innerHTML=`<div class="al" style="--c:${IMP[n.imp].c}"><div style="font-size:12px;color:var(--mu)">${n.wait?'پیگیری':overdue?'موعدش گذشته — انجامش دادی؟':'یادآوری'} · ${SECS[n.sec]||''}</div><div style="margin:4px 0 10px;white-space:pre-wrap">${esc(n.text.slice(0,200))}</div><div class="row"><button class="primary" data-a="done" data-id="${n.id}">✓ انجام شد</button><button data-a="snz" data-id="${n.id}">یک ساعت بعد</button><button data-a="tom" data-id="${n.id}">فردا</button><button class="ghost" data-a="hidea">بعداً</button></div></div>`}
act.hidea=()=>{$('#alert').innerHTML='';alertId='x'+Date.now()};
async function notify(n,title,body){if(!('Notification'in window)||Notification.permission!=='granted')return;
 const o={body,tag:n.id,renotify:true,icon:'icon-192.png',badge:'icon-192.png',vibrate:n.imp===1?[300,150,300,150,300]:[200],silent:n.imp===3,requireInteraction:n.imp===1,data:{id:n.id},actions:[{action:'done',title:'✓ انجام شد'},{action:'snooze',title:'یک ساعت بعد'}],lang:'fa',dir:'rtl'};
 try{const reg=await navigator.serviceWorker.getRegistration();reg?reg.showNotification(title,o):new Notification(title,o)}catch(e){}}
function tick(){const now=Date.now();let fired=false;
 for(const n of S.notes){if(n.done||!n.rem||!n.due)continue;
  const trig=n.snz&&n.snz>0?n.snz:n.due;if(trig>now)continue;
  if(n.rem.repeat!=='once'&&!n.snz&&now-n.due>DAY){n.due=nextOcc(n.rem,now);n.al=null;fired=true;continue}
  const a=n.al||(n.al={c:0,t:0});let go=false;
  if(n.imp===1)go=!a.t||now-a.t>=30*6e4;else if(n.imp===2)go=a.c===0||(a.c===1&&now-a.t>=HOUR);else go=a.c===0;
  if(!go)continue;a.c++;a.t=now;fired=true;
  const over=a.c>1;notify(n,over?'انجام دادی؟':(n.wait?'وقت پیگیری':'یادآوری'),n.text.slice(0,120));
  if(n.imp<3||!alertId){if(!alertId||String(alertId).startsWith('x'))showAlert(n,over)}}
 if(fired){save();render()}
 nightly()}
function nightly(){const d=new Date(),k=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();if(d.getHours()<S.set.nightHour||S.set.lastNight===k)return;S.set.lastNight=k;save();
 const t0=sod(Date.now()),left=S.notes.filter(n=>!n.done&&SECS[n.sec]&&n.due&&n.due<t0+DAY).length,dn=S.log.filter(l=>l.ts>=t0).length;
 notify({id:'night',imp:3},'مرور شبانه',`امروز ${fa(dn)} کار انجام شد و ${fa(left)} کار مانده است.`)}
