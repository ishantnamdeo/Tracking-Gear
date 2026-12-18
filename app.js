'use strict';
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const paths={
 water:'M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0C19 10 15 7 12 2ZM9 15q0 2 2 3',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 gym:'M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12',
 focus:'M22 12a10 10 0 1 1-10-10m5 10a5 5 0 1 1-5-5m0 5L22 2m-5 5V3m0 4h4',
 moon:'M21 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 Home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 Habits:'M8 5H5v16h14V5h-3M9 3h6v4H9ZM9 14l2 2 4-5',
 Statistics:'M5 20v-7m7 7V4m7 16V9',
 Settings:'M10 2h4l1 3 3 1 2 0 2 4-2 2 2 3-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-3-2-2 2-4h3l2-1ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 add:'M12 4v16M4 12h16',check:'M5 12l5 5 9-10',next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',close:'M6 6l12 12M18 6 6 18'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const colors=['#60b5ff','#bd94ff','#ff9860','#a3e635','#ff87bc','#49dbc1'];
const icons=Object.keys(paths).slice(0,6),days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const pad=n=>String(n).padStart(2,'0');
const key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const date=s=>new Date(s+'T12:00:00'), weekday=s=>(date(s).getDay()+6)%7;
function shift(s,n){let d=date(s);d.setDate(d.getDate()+n);return key(d)}
const format=(s,options)=>date(s).toLocaleDateString('en-US',options);
let today=key(new Date()), selected=today, page='Home', month=today.slice(0,7)+'-01';
const storage='tracking-gear-v1:'+new URL('.',location.href).pathname;
function fresh(){
 return {name:'Gear',light:false,habits:['Drink water','Read 10 pages','Workout','Deep work','Sleep on time'].map((name,i)=>({
 name,icon:icons[i],color:colors[i],history:[{from:today,mask:127}],done:[]}))};
}
// A schedule revision only affects dates from its start day onward.
function due(h,s){
 const rule=h.history.findLast(r=>r.from<=s);
 return !!(rule && rule.mask & (1<<weekday(s)));
}
function validDate(s){return typeof s==='string' && /^(19|20|21)\d\d-\d\d-\d\d$/.test(s)&&key(date(s))===s}
const validName=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n;
function validate(x){
 if(!validName(x.name,30)||typeof x.light!=='boolean'||!Array.isArray(x.habits)||!x.habits.every(h=>
 validName(h.name,60)&&icons.includes(h.icon)&&colors.includes(h.color)&&Array.isArray(h.history)&&h.history.length&&
 h.history.every((r,i)=>validDate(r.from)&&(!i||r.from>h.history[i-1].from)&&Number.isInteger(r.mask)&&r.mask>0&&r.mask<=127)&&
 Array.isArray(h.done)&&new Set(h.done).size===h.done.length&&h.done.every(s=>validDate(s)&&due(h,s)))) throw Error('Invalid backup');
 return checkExtras(x);
}
let data,timer;
function toast(s){clearTimeout(timer);$('output').textContent=s;timer=setTimeout(()=>$('output').textContent='',3000)}
try{const raw=localStorage.getItem(storage);data=raw?validate(JSON.parse(raw)):fresh();if(!raw)persist()}
catch{data=fresh();toast('Storage unavailable or unreadable. Check your backup.')}
function save(){
 try{persist()}catch{toast('Save failed. Export a backup before closing.')}
 render();
}
const percent=(a,b)=>b?Math.round(100*a/b):0;
function summary(s){
 let list=data.habits.filter(h=>due(h,s)),count=list.filter(h=>h.done.includes(s)).length;
 return {list,count,pct:percent(count,list.length)};
}
function stats(h){
 let streak=0,best=0,total=0,count=0;
 const completed=new Set(h.done);
 for(let s=h.history[0].from;s<=today;s=shift(s,1)){
  if(!due(h,s))continue;
  total++;
  if(completed.has(s)){count++;best=Math.max(best,++streak)}
  else if(s!==today)streak=0;
 }
 return {streak,best,total,count,pct:percent(count,total)};
}
const badge=h=>`<span class="badge" style="--c:${h.color}">${icon(h.icon)}</span>`;
const frequency=h=>scheduleLabel(h)+(h.alarm?' · '+h.alarm:'');
const scheduleLabel=h=>h.history.at(-1).mask===127?'Every day':days.filter((_,i)=>h.history.at(-1).mask&(1<<i)).join(', ');
const quotes=['Small steps, every day.','Consistency builds momentum.','One habit at a time.','Show up for yourself.','Progress over perfection.','Make today count.','Start small. Keep going.'];
// Contour lines form the landscape in the progress card.
const art=`<svg class="art" aria-hidden="true" viewBox="0 0 320 150" preserveAspectRatio="none">
<defs><linearGradient id="fade"><stop stop-color="var(--lime)" stop-opacity="0"/><stop offset="1" stop-color="var(--lime)"/></linearGradient></defs>
<circle cx="251" cy="46" r="22" fill="var(--lime)"/>
${Array.from({length:36},(_,i)=>`<path d="M0 ${123+i*2} Q60 ${160+i} 124 ${94+i*2} T224 ${83+i*2} Q260 ${94+i*2} 320 ${31+i*3} V180H0Z" stroke="url(#fade)" stroke-width=".85" stroke-opacity="${.85-i*.016}" fill="#161a12"/>`).join('')}
</svg>`;
function arrows(title,prefix,lock){
 return `<div class="line"><h2>${title}</h2><div><button aria-label="Previous ${prefix}" data-move="-1">${icon('prev')}</button><button aria-label="Next ${prefix}" data-move="1" ${lock?'disabled':''}>${icon('next')}</button></div></div>`;
}
const empty=()=>'<section class="empty">No habits yet.<p>Create a small goal to get started.</p><button class="primary" data-add>Add habit</button></section>';
function home(){
 const {list,count,pct}=summary(selected), start=shift(selected,-weekday(selected)),now=selected===today;
 const hour=new Date().getHours();
 return `<h1>Good ${hour<12?'morning':hour<17?'afternoon':'evening'}, ${escapeText(data.name)}</h1>
 <p>${format(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</p>
 <div class="hero">${art}<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#343a2d" stroke-width="8"/><circle cx="50" cy="50" r="44" fill="none" stroke="var(--lime)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100"/></svg>${pct}%</div>
 <div><b>${count} of ${list.length} completed</b><p>${quotes[weekday(selected)]}</p></div></div>
 ${focusPanel()}
 ${arrows(format(selected,{month:'long',year:'numeric'}),'week',shift(start,7)>today)}
 <div class="week">${days.map((d,i)=>{const s=shift(start,i);return `<button data-day="${s}" class="${selected===s?'active':''}" ${s>today?'disabled':''}><small>${d}</small>${date(s).getDate()}</button>`}).join('')}</div>
 <div class="line"><h2>${now?"Today’s habits":format(selected,{weekday:'short',month:'short',day:'numeric'})}</h2>${now?'<button data-page="Habits">Manage</button>':'<button data-day="'+today+'">Today</button>'}</div>
 ${list.map(h=>{const done=h.done.includes(selected),n=stats(h).streak;
 return `<button class="row ${done?'done':''}" aria-pressed="${done}" data-toggle="${data.habits.indexOf(h)}">${badge(h)}<b>${escapeText(h.name)}<small>${frequency(h)}${n?' · '+n+' day streak':''}</small></b><span class="check">${done?icon('check'):''}</span></button>`}).join('')||(data.habits.length?'<section class="empty">No habits scheduled for this day.</section>':empty())}`;
}
function habits(performance=false){
 return data.habits.map((h,i)=>{
 const a=stats(h);
 return `<button class="row" data-edit="${i}">${badge(h)}<b>${escapeText(h.name)}<small>${performance?a.count+' of '+a.total+' completed':frequency(h)}</small></b>${performance?a.pct+'%':icon('next')}</button>`;
 }).join('')||empty();
}
function statistics(){
 const all=data.habits.map(stats),best=all.reduce((a,b)=>!a||b.pct>a.pct?b:a,null);
 const sum=k=>all.reduce((a,b)=>a+b[k],0);
 let cells='<i></i>'.repeat(weekday(month));
 for(let s=month;s.slice(0,7)===month.slice(0,7);s=shift(s,1)){
  const a=summary(s);
  cells+=`<button data-day="${s}" aria-label="${s}, ${a.count} of ${a.list.length}" ${s>today?'disabled':''} style="background:color-mix(in srgb,var(--lime) ${a.pct}%,var(--line));${a.pct>=50||data.light?'color:#111':''}">${date(s).getDate()}</button>`;
 }
 return `<h1>Statistics</h1><section><h2>${percent(sum('count'),sum('total'))}% overall completion</h2>
 <small>${sum('count')} completions across ${sum('total')} scheduled entries</small>
 <p>${best?.count?'Best habit · '+escapeText(data.habits[all.indexOf(best)].name)+' ('+best.pct+'%)':'Complete a habit to see your top performer.'}</p></section>
 <section><h2>This week</h2><div class="grid">${days.map((d,i)=>{
 const s=shift(today,i-weekday(today)),a=summary(s);
 return `<span>${s>today||!a.list.length?'–':a.pct+'%'}<b class="track"><i style="height:${s>today?0:a.pct}%"></i></b>${d}</span>`;
 }).join('')}</div></section>
 ${arrows(format(month,{month:'long',year:'numeric'}),'month',month.slice(0,7)>=today.slice(0,7))}
 <div class="grid">${days.map(d=>'<span>'+d+'</span>').join('')+cells}</div>
 <p>Brighter green means more completed. Tap a date to review.</p>
 ${insights()}<h2>Habit performance</h2>${habits(true)}`;
}
function settings(){
 return `<h1>Settings</h1><section><label>Your name<input type="text" id="name" maxlength="30" value="${escapeText(data.name)}"></label></section>
 <button class="row" id="theme">${icon(data.light?'moon':'sun')} Switch to ${data.light?'dark':'light'} mode</button>
 ${preferences()}
 <div class="line"><h2>Local data</h2></div><p>Saved in this browser. Export a copy before clearing site data or changing devices.</p>
 <button class="row" id="cloud">Save to cloud drive</button><small>Choose a drive or synced folder. Backups contain your full history in plain JSON.</small><button class="row" id="backup">Export JSON backup</button><button class="row" id="restore">Import JSON backup</button><input type="file" accept=".json,application/json" hidden id="file">
 <button class="danger" id="reset">Reset all data</button>`;
}
function render(){
 applyColor();
 document.documentElement.classList.toggle('light',data.light);
 $('#avatar').textContent=data.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
 $('nav').innerHTML=['Home','Habits','add','Statistics','Settings'].map(k=>k==='add'?`<button data-add class="plus" aria-label="Add habit">${icon(k)}</button>`:`<button data-page="${k}" ${page===k?'aria-current="page"':''}>${icon(k)}${k}</button>`).join('');
 main.innerHTML=page==='Home'?home():page==='Habits'?'<div class="line"><h1>Habits</h1><button data-add>+ Add habit</button></div><p>Select a habit to edit it or view streaks.</p>'+habits():page==='Statistics'?statistics():settings();
 if(page==='Statistics'&&year===+today.slice(0,4)){
  const recent=$('.annual button[data-day="'+today+'"]');
  const scroller=$('.annual');
  if(recent&&scroller)scroller.scrollLeft=Math.max(0,recent.offsetLeft-scroller.offsetLeft-scroller.clientWidth+60);
 }
 if(page==='Home'){
 const el=$('.week .active');el.parentElement.scrollLeft=el.offsetLeft-el.parentElement.offsetLeft-120;
 }
}
function go(p){page=p;render();window.scrollTo(0,0)}
function editor(index){
 const h=data.habits[index],a=h&&stats(h);
 let symbol=h?.icon||icons[0],color=h?.color||colors[0],mask=h?.history.at(-1).mask??127;
 modal.innerHTML=`<form><div class="line"><h2>${h?'Edit':'New'} habit</h2><button type="button" aria-label="Close" id="close">${icon('close')}</button></div>
 ${h?`<section class="metrics"><b>${a.streak}<small>Current streak</small></b><b>${a.best}<small>Best streak</small></b><b>${a.count}<small>Completions</small></b></section>`:''}
 <label>Habit name<input type="text" required pattern=".*\\S.*" maxlength="60" placeholder="Read 10 pages" value="${escapeText(h?.name||'')}"></label>
 <label class="line">Reminder <input id="alarm" type="time" value="${h?.alarm||''}"></label><button type="button" id="clearAlarm">Clear time</button>
 <fieldset><legend>Icon</legend><div class="group">${icons.map(k=>`<button type="button" class="pick" data-icon="${k}" aria-label="${k}">${icon(k)}</button>`).join('')}</div></fieldset>
 <fieldset><legend>Color</legend><div class="group">${colors.map((c,i)=>`<button type="button" class="pick" data-color="${c}" aria-label="${['Blue','Purple','Orange','Lime','Pink','Teal'][i]}"><i style="--c:${c}"></i></button>`).join('')}</div></fieldset>
 <fieldset><legend>Repeat</legend><div class="group">${days.map((d,i)=>`<button type="button" data-bit="${1<<i}">${d}</button>`).join('')}<button type="button" data-bit="127">Every day</button></div></fieldset>
 <small>${h?"Schedule changes start tomorrow. Earlier records stay intact.":"Starts today. Select at least one day."}</small>
 <button class="primary">${h?'Save changes':'Create habit'}</button>${h?'<button type="button" class="danger" id="delete">Delete habit</button>':''}</form>`;
 function update(){
  modal.querySelectorAll('.pick').forEach(b=>b.setAttribute('aria-pressed',b.dataset.icon===symbol||b.dataset.color===color));
  modal.querySelectorAll('[data-bit]').forEach(b=>{let n=+b.dataset.bit;b.classList.toggle('active',(mask&n)===n);b.setAttribute('aria-pressed',b.classList.contains('active'))});
  $('dialog .primary').disabled=!mask;
 }
 modal.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.icon)symbol=d.icon;
  if(d.color)color=d.color;
  if(d.bit)mask=d.bit==='127'?127:mask^(+d.bit);
  if(b.id==='clearAlarm')$('#alarm').value='';
  if(b.id==='close')modal.close();
  if(b.id==='delete'&&confirm('Delete this habit and all of its history?')){data.habits.splice(index,1);modal.close();save()}
  update();
 };
 $('form').onsubmit=e=>{
  e.preventDefault();
  const name=$('form input').value.trim();if(!name||!mask)return;
  const alarm=$('#alarm').value;
  if(h){
   Object.assign(h,{name,color,icon:symbol,alarm});
   if(mask!==h.history.at(-1).mask){
    h.history=h.history.filter(r=>r.from<=today);
    if(h.history.at(-1)?.mask!==mask)h.history.push({from:shift(today,1),mask});
   }
  }else{
   data.habits.push({name,color,alarm,icon:symbol,history:[{from:today,mask}],done:[]});
   selected=today;page=due(data.habits.at(-1),today)?'Home':'Habits';
  }
  modal.close();save();if(alarm&&!data.alerts)toast("Enable notifications in Settings");
 };
 update();modal.showModal();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||modal.contains(b))return;
 const d=b.dataset;
 if(extraAction(b))return;
 if(b.id==='avatar')return go('Settings');
 if(d.page){selected=today;return go(d.page)}
 if('add' in d)return editor(-1);
 if(d.edit!==undefined)return editor(+d.edit);
 if(d.day&&d.day<=today){selected=d.day;return go('Home')}
 if(d.move){
  if(page==='Home'){selected=shift(selected,7*d.move);if(selected>today)selected=today}
  else{const m=date(month);m.setMonth(m.getMonth()+Number(d.move));month=key(m)}
  return render();
 }
 if(d.toggle!==undefined){
  const h=data.habits[d.toggle];
  if(selected>today||!due(h,selected))return;
  if(h.done.includes(selected))h.done=h.done.filter(s=>s!==selected);else h.done.push(selected);
  save();return;
 }
 if(b.id==='theme'){data.light=!data.light;save()}
 if(b.id==='backup'){
  if(nativeApp)return GearAndroid.backup(JSON.stringify(data));
  const link=document.createElement('a');link.download='Tracking-Gear-'+today+'.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
 }
 if(b.id==='restore')$('#file').click();
 if(b.id==='reset'&&confirm('Erase all habits, history and preferences?')){
  data={name:'Gear',light:false,habits:[]};focusOpen=false;save();toast('Data reset');
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='name'&&e.target.value.trim()){
  data.name=e.target.value.trim();
  try{persist()}catch{toast('Save failed')}
 }
});
document.addEventListener('change',async e=>{
 if(e.target.id==='name')e.target.value=data.name;
 if(e.target.id!=='file'||!e.target.files.length)return;
 try{
  const backup=validate(JSON.parse(await e.target.files[0].text()));
  if(confirm('Replace all current data with this backup?')){restoreData(backup);toast('Backup imported')}
 }catch{toast('Invalid backup. Data unchanged.')}
 e.target.value='';
});
function rollover(){
 const next=key(new Date());
 if(today===next)return;
 selected=today=next;month=today.slice(0,7)+'-01';render();
}
render();
startExtras();
setInterval(rollover,15000);
document.addEventListener('visibilitychange',rollover);
if(!nativeApp&&'serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./service-worker.js').catch(()=>toast('Offline setup failed. Reload while online.'));
