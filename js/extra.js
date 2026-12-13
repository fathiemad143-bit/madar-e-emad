'use strict';
/* ---------- checklists ---------- */
const BUILTIN=[{title:'سفر',items:['کارت ملی و مدارک','شارژر و پاوربانک','دارو و وسایل بهداشتی','لباس به‌اندازه‌ی روزها','پول نقد و کارت بانکی','قفل کردن خانه و بستن گاز','خوراکی راه']},
{title:'خرید ماهانه',items:['برنج','روغن','حبوبات','لبنیات','مواد شوینده','میوه و سبزی','نان']},
{title:'مراسم هیئت',items:['هماهنگی مکان','هماهنگی سخنران و مداح','صوت و پذیرایی','نذری و ظرف‌ها','اطلاع‌رسانی به اعضا','تمیزکاری و جمع‌آوری بعد از مراسم']}];
const prog=l=>{const it=l.items.filter(i=>i.t.trim());return[it.filter(i=>i.c).length,it.length]};
function listsHTML(){let h='<div class="sec">';
 if(S.lists.length){h+=S.lists.slice().sort((a,b)=>b.created-a.created).map(l=>{const[a,b]=prog(l);return`<div class="card" style="--c:${b&&a===b?'#22c55e':'#6b7686'}" data-a="openlist" data-id="${l.id}"><div class="t"><b>${esc(l.title||'بدون عنوان')}</b></div><div class="meta"><b>${fa(a)} از ${fa(b)}</b></div><div class="pb"><i style="width:${b?a/b*100:0}%"></i></div></div>`}).join('')}
 else h+='<div class="empty">هنوز چک‌لیستی نداری.<br>با دکمه‌ی پایین یکی بساز یا از قالب‌ها شروع کن.</div>';
 const T=[...BUILTIN.map(t=>({...t,b:1})),...S.tpls.map(t=>({...t}))];
 h+=`<div class="h2"><span>ساخت از قالب</span></div><div class="row">${T.map((t,i)=>`<button data-a="tplnew" data-i="${i}">${esc(t.title)}</button>`).join('')}</div>`;return h+'</div>'}
act.openlist=d=>openList(S.lists.find(l=>l.id===d.id));
act.newlist=()=>openList({id:uid(),title:'',items:[{t:'',c:false}],created:Date.now()});
act.tplnew=d=>{const T=[...BUILTIN,...S.tpls];const t=T[+d.i];const l={id:uid(),title:t.title,items:t.items.map(x=>({t:typeof x==='string'?x:x.t,c:false})),created:Date.now()};S.lists.push(l);save();render();openList(l)};
let CL=null;
function openList(l){CL=l;openScreen('','',d=>{drawList(d);if(!l.title&&!l.items.some(i=>i.t))$('.ttl',d).focus()})}
function persistList(){if(!S.lists.includes(CL)&&(CL.title.trim()||CL.items.some(i=>i.t.trim())))S.lists.push(CL);save()}
function drawList(d,focus){const[a,b]=prog(CL);
 d.innerHTML=`<div class="bar"><button class="ghost" data-a="lclose">بستن</button><span class="note" id="lp">${fa(a)} از ${fa(b)}</span><span class="row"><button class="ghost" data-a="lreset" style="padding:4px 10px">ریست</button><button class="ghost" data-a="ltpl" style="padding:4px 10px">ذخیره قالب</button><button class="ghost danger" data-a="ldel" style="padding:4px 10px">حذف</button></span></div>
 <input class="ttl" id="lt" placeholder="موضوع چک‌لیست" value="${esc(CL.title)}"><div class="ruled" style="margin-top:10px">${CL.items.map((it,i)=>`<div class="ci ${it.c?'dn':''}"><input type="checkbox" class="box" data-i="${i}" ${it.c?'checked':''}><input type="text" data-i="${i}" value="${esc(it.t)}" placeholder="…"><button class="x" data-a="lx" data-i="${i}">✕</button></div>`).join('')}</div>
 <button class="full ghost" data-a="ladd">+ ردیف جدید</button>`;
 $('#lt',d).oninput=e=>{CL.title=e.target.value;persistList()};
 $$('input.box',d).forEach(c=>c.onchange=()=>{CL.items[+c.dataset.i].c=c.checked;c.parentNode.classList.toggle('dn',c.checked);const[a2,b2]=prog(CL);$('#lp',d).textContent=fa(a2)+' از '+fa(b2);persistList()});
 $$('input[type=text]',d).forEach(t=>{t.oninput=()=>{CL.items[+t.dataset.i].t=t.value;persistList()};t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();CL.items.splice(+t.dataset.i+1,0,{t:'',c:false});drawList(d,+t.dataset.i+1)}}});
 if(focus!=null){const e=$$('input[type=text]',d)[focus];e&&e.focus()}}
const lscr=()=>stack[stack.length-1].d;
act.ladd=()=>{CL.items.push({t:'',c:false});drawList(lscr(),CL.items.length-1)};
act.lx=d=>{CL.items.splice(+d.i,1);if(!CL.items.length)CL.items.push({t:'',c:false});persistList();drawList(lscr())};
act.lreset=()=>{CL.items.forEach(i=>i.c=false);persistList();drawList(lscr());toast('همه‌ی تیک‌ها پاک شد')};
act.ltpl=()=>{if(!CL.title.trim()){toast('اول موضوع چک‌لیست را بنویس');return}S.tpls=S.tpls.filter(t=>t.title!==CL.title);S.tpls.push({title:CL.title,items:CL.items.filter(i=>i.t.trim()).map(i=>i.t)});save();toast('به‌عنوان قالب ذخیره شد')};
act.ldel=()=>{if(confirm('این چک‌لیست حذف شود؟')){S.lists=S.lists.filter(l=>l!==CL);save();closeScreen();render()}};
act.lclose=()=>{CL.items=CL.items.filter((i,k)=>i.t.trim()||k===0&&CL.items.length===1);if(!CL.title.trim()&&!CL.items.some(i=>i.t.trim()))S.lists=S.lists.filter(l=>l!==CL);save();closeScreen();render()};
/* ---------- religious / family occasions (approximate Hijri) ---------- */
const OCC=[[1,1,'آغاز ماه محرم'],[1,9,'تاسوعا و شب عاشورا','19:00'],[1,10,'عاشورای حسینی'],[2,20,'اربعین'],[2,28,'رحلت پیامبر و شهادت امام حسن'],[3,17,'میلاد پیامبر و امام صادق'],[7,13,'ولادت امام علی'],[8,15,'نیمه‌ی شعبان'],
 [9,18,'شب نوزدهم رمضان (شب قدر)','20:00'],[9,20,'شب بیست‌ویکم رمضان (شب قدر)','20:00'],[9,21,'شهادت امام علی'],[9,22,'شب بیست‌وسوم رمضان (شب قدر)','20:00'],[10,1,'عید فطر'],[12,9,'روز عرفه'],[12,10,'عید قربان'],[12,18,'عید غدیر خم']];
function upcomingOcc(days=45){const out=[];for(let i=0;i<days;i++){const t=addDays(sod(Date.now()),i);const[hm,hd]=hj(addDays(t,S.set.hOff||0));for(const o of OCC)if(o[0]===hm&&o[1]===hd)out.push({t,n:o[2],time:o[3]||'09:00'})}return out}
function occasionsHTML(){const u=upcomingOcc().slice(0,4);const has=S.notes.some(n=>n.sec==='hey'&&n.text.includes('دعای کمیل'));
 let h=`<div class="h2"><span>مناسبت‌های پیش‌رو</span><span class="note">تقریبی</span></div>`;
 h+=u.map(o=>`<div class="card" style="--c:#6b7686;cursor:default"><div class="t">${o.n}</div><div class="meta"><b>${rel(o.t)} · ${fDate(o.t)}</b></div><div class="row" style="margin-top:6px"><button data-a="occ" data-t="${o.t}" data-n="${esc(o.n)}" data-h="${o.time}" style="padding:2px 12px;font-size:13px">+ یادآوری در هیئت</button></div></div>`).join('');
 if(!has)h+=`<div class="card" style="--c:#6b7686;cursor:default"><div class="t">دعای کمیل، هر پنجشنبه شب</div><div class="row" style="margin-top:6px"><button data-a="kumayl" style="padding:2px 12px;font-size:13px">+ اضافه کن</button></div></div>`;
 return h+'<div class="note" style="margin-top:6px">تاریخ‌های قمری ممکن است یک روز با تقویم رسمی فرق کنند. در تنظیمات می‌شود یک روز جلو یا عقب برد.</div>'}
act.occ=d=>{const t=new Date(+d.t),[h,m]=d.h.split(':');const when=new Date(t.getFullYear(),t.getMonth(),t.getDate(),+h,+m);const rem={date:jp(when),time:d.h,repeat:'once',days:[]};
 S.notes.push({id:uid(),created:Date.now(),done:false,text:d.n,sec:'hey',imp:2,wait:false,who:'',rem,due:firstDue(rem),snz:0,al:null});save();render();toast('به هیئت اضافه شد')};
act.kumayl=()=>{const rem={date:jp(new Date()),time:'20:00',repeat:'weekly',days:[4]};S.notes.push({id:uid(),created:Date.now(),done:false,text:'دعای کمیل — شب جمعه',sec:'hey',imp:2,wait:false,who:'',rem,due:firstDue(rem),snz:0,al:null});save();render();toast('هر پنجشنبه ساعت ۸ شب')};
/* ---------- reports ---------- */
let R={sec:'all',range:'week'};
const RR={week:'این هفته',lweek:'هفته‌ی قبل',month:'این ماه',lmonth:'ماه قبل',d30:'۳۰ روز اخیر',d90:'۹۰ روز اخیر'};
function rangeOf(k){const n=Date.now(),t0=sod(n),[jy,jm]=jp(new Date(n));const ws=t0-((new Date(t0).getDay()-6+7)%7)*DAY;
 const ms=(y,m)=>{if(m>12){y++;m-=12}if(m<1){y--;m+=12}return j2g(y,m,1).getTime()};
 return{week:[ws,ws+7*DAY],lweek:[ws-7*DAY,ws],month:[ms(jy,jm),ms(jy,jm+1)],lmonth:[ms(jy,jm-1),ms(jy,jm)],d30:[t0-29*DAY,t0+DAY],d90:[t0-89*DAY,t0+DAY]}[k]}
function reportData(){const[a,b]=rangeOf(R.range);const ok=s=>SECS[s]&&(R.sec==='all'||s===R.sec);
 return{a,b,done:S.log.filter(l=>l.ts>=a&&l.ts<b&&ok(l.sec)).sort((x,y)=>y.ts-x.ts),made:S.notes.filter(n=>n.created>=a&&n.created<b&&ok(n.sec)).length,open:S.notes.filter(n=>!n.done&&ok(n.sec)).length,late:S.notes.filter(n=>!n.done&&ok(n.sec)&&n.due&&n.due<Date.now()).length}}
function reportText(){const r=reportData();const name=R.sec==='all'?'همه‌ی بخش‌ها':SECS[R.sec];let t=`گزارش ${name} — ${RR[R.range]}\n(${fDateS(r.a)} تا ${fDateS(r.b-1)})\n\nانجام‌شده: ${fa(r.done.length)}\nثبت‌شده‌ی جدید: ${fa(r.made)}\nباز و مانده: ${fa(r.open)} (عقب‌افتاده: ${fa(r.late)})\n`;
 let last='';for(const l of r.done){const d=fDate(l.ts);if(d!==last){t+=`\n${d}\n`;last=d}t+=`• ${l.text.split('\n')[0]}${R.sec==='all'?' ('+SECS[l.sec]+')':''}\n`}return t}
act.report=d=>{R.sec=d.s;openScreen('','',x=>drawReport(x))};
function drawReport(d){const r=reportData();
 d.innerHTML=`<div class="bar"><button class="ghost" data-a="close">بستن</button><b>گزارش</b><span></span></div>
 <div class="chips" style="padding:0 0 6px"><button class="${R.sec==='all'?'on':''}" data-a="rsec" data-s="all">همه</button>${Object.entries(SECS).map(([k,v])=>`<button class="${R.sec===k?'on':''}" data-a="rsec" data-s="${k}">${v}</button>`).join('')}</div>
 <div class="chips" style="padding:0 0 6px">${Object.entries(RR).map(([k,v])=>`<button class="${R.range===k?'on':''}" data-a="rrange" data-r="${k}">${v}</button>`).join('')}</div>
 <div class="note">${fDateS(r.a)} تا ${fDateS(r.b-1)}</div>
 <div class="stat"><div><b>${fa(r.done.length)}</b>انجام‌شده</div><div><b>${fa(r.made)}</b>ثبت‌شده</div><div><b>${fa(r.open)}</b>مانده</div></div>
 ${r.done.length?`<pre>${esc(reportText().split('\n').slice(6).join('\n'))}</pre>`:'<div class="empty">در این بازه کاری ثبت نشده</div>'}
 <div class="row"><button class="primary" data-a="rshare">اشتراک‌گذاری</button><button data-a="rcopy">کپی</button>${S.set.ai.key?'<button data-a="rai">✨ خلاصه با هوش مصنوعی</button>':''}</div><div id="rout" class="note" style="margin-top:12px;white-space:pre-wrap"></div>`}
act.rsec=d=>{R.sec=d.s;drawReport(lscr())};act.rrange=d=>{R.range=d.r;drawReport(lscr())};
act.rshare=async()=>{const t=reportText();if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else act.rcopy()};
act.rcopy=async()=>{try{await navigator.clipboard.writeText(reportText());toast('کپی شد')}catch(e){toast('کپی نشد')}};
act.rai=async(x,b)=>{b.textContent='در حال نوشتن…';try{const o=await aiChat([{role:'system',content:'تو دستیار برنامه‌ریز شخصی هستی. از روی گزارش، یک خلاصه‌ی کوتاه فارسی (حداکثر ۶ خط) با نقاط قوت و پیشنهاد برای دوره‌ی بعد بنویس.'},{role:'user',content:reportText()}]);$('#rout').textContent=o}catch(e){toast(e.message,4000)}b.textContent='✨ خلاصه با هوش مصنوعی'};
