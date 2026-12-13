'use strict';
/* ---------- voice ---------- */
function attachMic(btn,ta){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){btn.onclick=()=>toast('این مرورگر ویس را پشتیبانی نمی‌کند. از میکروفون کیبورد گوشی استفاده کن.',4000);return}
 let r=null,on=false,base='';
 btn.onclick=()=>{if(on){r.stop();return}r=new SR();r.lang='fa-IR';r.continuous=true;r.interimResults=true;base=ta.value;
  r.onresult=e=>{let s='';for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript;ta.value=(base?base+' ':'')+s};
  r.onend=()=>{on=false;btn.classList.remove('on')};
  r.onerror=e=>{on=false;btn.classList.remove('on');toast(e.error==='not-allowed'?'اجازه‌ی میکروفون را در تنظیمات مرورگر فعال کن':e.error==='network'?'تشخیص صدا به اینترنت نیاز دارد. از میکروفون کیبورد استفاده کن.':'خطای ویس: '+e.error,4500)};
  try{r.start();on=true;btn.classList.add('on')}catch(e){}}}
/* ---------- add / edit flow ---------- */
let D=null;
function newDraft(sec,n){const now=new Date();if(n)return{id:n.id,sec:SECS[n.sec]?n.sec:'personal',text:n.text,imp:n.imp,remOn:!!n.rem,date:n.rem?n.rem.date:jp(now),time:n.rem?n.rem.time:'09:00',repeat:n.rem?n.rem.repeat:'once',days:n.rem?[...(n.rem.days||[])]:[],wait:!!n.wait,who:n.who||'',fu:2,auto:false};
 return{id:null,sec,text:'',imp:2,remOn:false,date:jp(now),time:'09:00',repeat:'once',days:[],wait:false,who:'',fu:2,auto:false}}
function openAdd(sec,n){D=newDraft(SECS[sec]?sec:'personal',n);openScreen('','',d=>writeView(d))}
act.add=()=>openAdd(V.tab);
act.edit=d=>{const n=byId(d.id);closeScreen();openAdd(n.sec,n)};
act.ask=d=>{const n=byId(d.id);openAdd(n.sec,n)};
function writeView(d){d.innerHTML=`<div class="bar"><button class="ghost" data-a="close">انصراف</button><b>${D.id?'ویرایش یادداشت':'یادداشت جدید'}</b><button class="primary" data-a="wdone">تمام</button></div>
 <div class="chips" style="padding:0 0 8px">${Object.entries(SECS).map(([k,v])=>`<button class="${D.sec===k?'on':''}" data-a="setsec" data-s="${k}">${v}</button>`).join('')}</div>
 <textarea id="tx" class="big" placeholder="بنویس، یا میکروفون را بزن و بگو…">${esc(D.text)}</textarea>
 <div class="row" style="justify-content:center;margin-top:10px"><button class="mic" id="mic" aria-label="ویس">🎤</button></div>
 <div class="note" style="text-align:center;margin-top:8px">مثلاً: «فردا ساعت ۱۰ زنگ به دکتر» — زمان را خودم از متن حدس می‌زنم.</div>`;
 const ta=$('#tx',d);ta.oninput=()=>D.text=ta.value;attachMic($('#mic',d),ta);if(!D.id)ta.focus()}
act.setsec=(x,b)=>{D.sec=x.s;$$('[data-a=setsec]').forEach(e=>e.classList.toggle('on',e.dataset.s===x.s))};
act.wdone=()=>{const d=curAsk();const ta=$('#tx',d);D.text=ta.value.trim();if(!D.text){toast('اول چیزی بنویس');return}
 if(!D.id&&!D.auto){const p=parseText(D.text);D.auto=true;if(p.rem){D.remOn=true;D.date=p.rem.date;D.time=p.rem.time;D.repeat=p.rem.repeat;D.days=p.rem.days;D.hint=true}D.imp=p.imp;if(p.sec!=='personal'&&D.sec==='personal'&&V.tab==='today')D.sec=p.sec}
 askView(d)};
function dpHTML(){const[y,m,dd]=D.date,cy=jp(new Date())[0],len=jdim(y,m);
 return `<div class="dp"><select id="dpd">${Array.from({length:len},(_,i)=>`<option value="${i+1}" ${i+1===dd?'selected':''}>${fa(i+1)}</option>`).join('')}</select><select id="dpm">${MONTHS.map((n,i)=>`<option value="${i+1}" ${i+1===m?'selected':''}>${n}</option>`).join('')}</select><select id="dpy">${[cy-1,cy,cy+1,cy+2].map(v=>`<option value="${v}" ${v===y?'selected':''}>${fa(v)}</option>`).join('')}</select></div>
 <div class="note" id="dpw" style="margin-top:4px">${fDate(mkTs(D.date,'12:00'))}</div>`}
function askView(d){const hasAI=S.set.ai&&S.set.ai.key;
 d.innerHTML=`<div class="bar"><button class="ghost" data-a="back">بازگشت</button><b>چند سؤال</b><button class="primary" data-a="save">ذخیره</button></div>
 <div class="card" style="--c:${IMP[D.imp].c};cursor:default"><div class="t">${esc(D.text)}</div></div>
 ${D.hint?'<div class="note">زمان را از متنت تشخیص دادم؛ اگر درست نیست، اصلاحش کن.</div>':''}
 ${hasAI?'<button class="full" data-a="aisug">✨ پیشنهاد هوش مصنوعی</button>':''}
 <div class="q">۱. یادآوری می‌خواهی؟</div>
 <div class="seg"><button class="${D.remOn?'':'on'}" data-a="remset" data-v="0">نه</button><button class="${D.remOn?'on':''}" data-a="remset" data-v="1">بله</button></div>
 ${D.remOn?`<div class="lbl">چه روزی؟</div><div class="chips" style="padding:0 0 8px"><button data-a="qd" data-n="0">امروز</button><button data-a="qd" data-n="1">فردا</button><button data-a="qd" data-n="2">پس‌فردا</button><button data-a="qd" data-n="7">هفته‌ی بعد</button></div>${dpHTML()}
 <div class="lbl">چه ساعتی؟</div><div class="dp" style="grid-template-columns:1fr 1fr"><select id="th">${Array.from({length:24},(_,i)=>`<option value="${i}" ${i===+D.time.split(':')[0]?'selected':''}>${fa(pad(i))}</option>`).join('')}</select><select id="tmn">${Array.from({length:12},(_,i)=>i*5).concat(+D.time.split(':')[1]%5?[+D.time.split(':')[1]]:[]).sort((a,b)=>a-b).map(i=>`<option value="${i}" ${i===+D.time.split(':')[1]?'selected':''}>${fa(pad(i))}</option>`).join('')}</select></div>
 <div class="chips" style="padding:8px 0 0">${[['08:00','۸ صبح'],['12:00','۱۲ ظهر'],['17:00','۵ عصر'],['21:00','۹ شب']].map(([v,n])=>`<button data-a="qt" data-t="${v}">${n}</button>`).join('')}</div>
 <div class="lbl">تکرار؟</div><div class="chips wrap" style="padding:0">${Object.entries({once:'فقط همین‌بار',daily:'هر روز',weekly:'هر هفته',monthly:'هر ماه',yearly:'هر سال'}).map(([k,v])=>`<button class="${D.repeat===k?'on':''}" data-a="rep" data-r="${k}">${v}</button>`).join('')}</div>
 ${D.repeat==='weekly'?`<div class="lbl">کدام روزها؟</div><div class="row wd">${WORDER.map(w=>`<button class="${D.days.includes(w)?'on':''}" data-a="wd" data-w="${w}">${WSH[w]}</button>`).join('')}</div>`:''}`:''}
 <div class="q">۲. چقدر مهم است؟</div>
 <div class="seg imp">${[1,2,3].map(i=>`<button class="${D.imp===i?'on':''}" style="--c:${IMP[i].c}" data-a="imp" data-i="${i}"><span class="dot" style="--c:${IMP[i].c}"></span>${IMP[i].n}</button>`).join('')}</div>
 <div class="note" style="margin-top:6px">مهم‌ها بالای فهرست می‌آیند و تا انجام نشوند هر ۳۰ دقیقه دوباره می‌پرسم. کم‌اهمیت‌ها فقط یک اعلان آرام دارند.</div>
 <div class="q" style="font-weight:400">۳. منتظر دیگران هستی؟ <span class="note">(اختیاری)</span></div>
 <div class="seg"><button class="${D.wait?'':'on'}" data-a="waitset" data-v="0">نه</button><button class="${D.wait?'on':''}" data-a="waitset" data-v="1">بله</button></div>
 ${D.wait?`<input id="who" placeholder="منتظر چه کسی؟ مثلاً: مهندس، برادرم" value="${esc(D.who)}" style="margin-top:8px">${D.remOn?'':`<div class="lbl">چند روز دیگر پیگیری کنم؟</div><div class="chips" style="padding:0">${[1,2,3,7].map(v=>`<button class="${D.fu===v?'on':''}" data-a="fu" data-v="${v}">${fa(v)} روز</button>`).join('')}</div>`}`:`<div class="note">یعنی توپ در زمین کس دیگری است (جواب، پول، کار یا تأیید) و فقط باید پیگیری کنی.</div>`}`;
 const g=id=>$('#'+id,d);
 if(g('dpd')){const rd=()=>{D.date=[+g('dpy').value,+g('dpm').value,Math.min(+g('dpd').value,jdim(+g('dpy').value,+g('dpm').value))];askView(d)};['dpd','dpm','dpy'].forEach(i=>g(i).onchange=rd)}
 if(g('th')){const rt=()=>D.time=pad(g('th').value)+':'+pad(g('tmn').value);g('th').onchange=rt;g('tmn').onchange=rt}
 if(g('who'))g('who').oninput=e=>D.who=e.target.value}
const curAsk=()=>stack[stack.length-1].d;
act.back=()=>{const d=curAsk();writeView(d)};
act.remset=x=>{D.remOn=x.v==='1';askView(curAsk())};act.waitset=x=>{D.wait=x.v==='1';askView(curAsk())};
act.qd=x=>{D.date=jp(new Date(addDays(Date.now(),+x.n)));askView(curAsk())};act.qt=x=>{D.time=x.t;askView(curAsk())};
act.rep=x=>{D.repeat=x.r;if(x.r==='weekly'&&!D.days.length)D.days=[new Date(mkTs(D.date,'12:00')).getDay()];askView(curAsk())};
act.wd=x=>{const w=+x.w;D.days=D.days.includes(w)?D.days.filter(a=>a!==w):[...D.days,w];askView(curAsk())};
act.imp=x=>{D.imp=+x.i;askView(curAsk())};act.fu=x=>{D.fu=+x.v;askView(curAsk())};
act.save=()=>{
 let rem=null;
 if(D.remOn){rem={date:D.date,time:D.time,repeat:D.repeat,days:D.repeat==='weekly'?D.days:[]};if(rem.repeat==='once'&&mkTs(rem.date,rem.time)<Date.now()-6e4){toast('این زمان گذشته است؛ روز یا ساعت را اصلاح کن',3500);return}}
 else if(D.wait){const t=new Date(addDays(Date.now(),D.fu));rem={date:jp(t),time:'10:00',repeat:'once',days:[]}}
 const n=D.id?byId(D.id):{id:uid(),created:Date.now(),done:false};
 Object.assign(n,{text:D.text,sec:D.sec,imp:D.imp,wait:D.wait,who:D.who,rem,due:rem?firstDue(rem):0,snz:0,al:null});
 if(!D.id)S.notes.push(n);save();closeScreen();render();
 if(rem&&n.imp===1)openAfterSave(n.id);else toast(rem?'ذخیره شد · یادآوری '+rel(n.due)+' '+fTime(n.due):'ذخیره شد')};
function openAfterSave(id){const n=byId(id);setTimeout(()=>openScreen(`<div style="width:36px;height:4px;background:var(--ln);border-radius:4px;margin:6px auto 12px"></div><b>ذخیره شد · یادآوری ${rel(n.due)} ساعت ${fTime(n.due)}</b>
 <div class="note" style="margin:8px 0">چون این کار مهم است، برای اطمینان یک یادآور مستقل هم در خود گوشی بگذار. آلارم ساعت و تقویم حتی وقتی اپ بسته است صدا می‌دهند.</div>
 <div class="row"><button class="primary" data-a="alarm" data-id="${id}">آلارم ساعت گوشی</button><button data-a="ics1" data-id="${id}">تقویم گوشی</button><button class="ghost" data-a="close">لازم نیست</button></div>`,'sheet'),250)}
/* ---------- quick note ---------- */
function openQuick(){openScreen(`<div class="bar"><button class="ghost" data-a="qclose">بستن</button><b>یادداشت سریع</b><button class="primary" data-a="qsave">ذخیره</button></div>
 <textarea id="qtx" class="big" style="min-height:42vh" placeholder="هر چه به ذهنت رسید…"></textarea><div class="row" style="justify-content:center;margin-top:10px"><button class="mic" id="qmic">🎤</button></div>
 <div class="note" style="text-align:center;margin-top:8px">در «صندوق ورودی» صفحه‌ی امروز ذخیره می‌شود و بعداً مرتبش می‌کنی.</div>`,'',d=>{attachMic($('#qmic',d),$('#qtx',d));$('#qtx',d).focus()})}
act.qclose=()=>{closeScreen();if(new URLSearchParams(location.search).get('quick'))history.replaceState(null,'',location.pathname)};
act.qsave=async()=>{const ta=$('#qtx');const t=ta.value.trim();if(!t){toast('چیزی ننوشتی');return}
 const p=parseText(t);const n={id:uid(),created:Date.now(),done:false,text:t,sec:'inbox',imp:p.imp,wait:false,who:'',rem:p.rem,due:p.rem?firstDue(p.rem):0,snz:0,al:null};
 S.notes.push(n);save();ta.value='';render();toast(p.rem?'ذخیره شد · یادآوری '+rel(n.due)+' '+fTime(n.due):'ذخیره شد در صندوق ورودی');
 if(S.set.ai&&S.set.ai.key&&typeof aiClassify==='function')aiClassify(n)};
