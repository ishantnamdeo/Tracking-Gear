'use strict';
const nativeApp=typeof GearAndroid!=='undefined';
const palette={Lime:'#a3e635',Lagoon:'#5eead4',Lilac:'#c4b5fd',Sky:'#7dd3fc',Apricot:'#fdba74',Rose:'#fda4af'};
const modes={Focus:25,Short:5,Long:15};
let year=new Date().getFullYear();
function checkExtras(x){
 const validInt=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit;
 const t=x.clock;
 if((x.tint!==undefined&&(typeof x.tint!=='string'||!Object.hasOwn(palette,x.tint)))||
    (x.alerts!==undefined&&typeof x.alerts!=='boolean')||
    x.habits.some(h=>h.alarm!==undefined&&(typeof h.alarm!=='string'||h.alarm!==''&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(h.alarm)))||
    (x.sessions!==undefined&&(!Array.isArray(x.sessions)||!x.sessions.every(validDate)))||
    (t!==undefined&&(!t||typeof t.mode!=='string'||!Object.hasOwn(modes,t.mode)||!validInt(t.left,modes[t.mode]*60)||!validInt(t.end,8640000000000000))))
  throw Error('Invalid preferences');
 return x;
}
function persist(){
 const json=JSON.stringify(data);
 localStorage.setItem(storage,json);
 if(nativeApp)GearAndroid.update(json);
}
function restoreData(backup){
 // Reminders require a fresh opt-in on this device. Never resume an imported timer.
 delete backup.clock;
 backup.alerts=false;
 localStorage.setItem(storage,JSON.stringify(backup));
 data=backup;
 if(nativeApp)GearAndroid.update(JSON.stringify(data));
 render();
}
function applyColor(){
 const tint=palette[data.tint]||palette.Lime;
 const style=document.documentElement.style;
 style.setProperty('--lime',tint);
 style.setProperty('--accent',data.light?'color-mix(in srgb,'+tint+' 43%,black)':tint);
}
function preferences(){
 return `<section><h2>Accent</h2><div class="group tones">${Object.entries(palette).map(([k,c])=>
 `<button data-tint="${k}" class="pick" style="--c:${c}" aria-label="${k}" aria-pressed="${k===(data.tint||'Lime')}"><i></i></button>`).join('')}</div></section>
 <section><h2>Reminders</h2><p>Set a time in each habit. Completed habits are skipped. ${nativeApp?'Android schedules alerts in the background. Delivery can be delayed by battery saving.':'Keep this app open for alerts. A sleeping or closed browser can delay or miss reminders.'}</p>
 <button class="primary" id="alerts">${data.alerts?'Turn off':'Enable'} notifications</button></section>`;
}
function clockState(mode='Focus'){return {mode,left:modes[mode]*60,end:0}}
function remaining(t){return t.end?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.left}
function displayTime(t){const n=remaining(t);return pad(Math.floor(n/60))+':'+pad(n%60)}
function focusPanel(){
 const t=data.clock||clockState();
 const n=(data.sessions||[]).filter(d=>d===today).length;
 return `<details id="focus" ${focusOpen?'open':''}><summary><span>${icon('focus')} Pomodoro</span><strong id="time">${displayTime(t)}</strong></summary>
 <div class="group">${Object.keys(modes).map(m=>`<button class="${m===t.mode?'active':''}" data-mode="${m}">${m==='Focus'?m:m+' break'}</button>`).join('')}</div>
 <div class="line"><button class="primary" id="start">${t.end?'Pause':t.left===modes[t.mode]*60?'Start':'Resume'}</button><button id="restart">Reset</button></div>
 <small>${n} sessions today · ${n*25} minutes focused</small></details>`;
}
let focusOpen=false;
function tick(){
 const t=data.clock;
 if(t?.end&&remaining(t)===0){
  if(nativeApp&&data.alerts)GearAndroid.finished(String(t.end));
  const isFocus=t.mode==='Focus',day=key(new Date(t.end));
  const sessions=data.sessions??=[];
  if(isFocus)sessions.push(day);
  const long=sessions.filter(s=>s===day).length%4===0;
  data.clock=clockState(isFocus?(long?'Long':'Short'):'Focus');
  try{persist()}catch{toast('Unable to save session')}
  if(page==='Home'||page==='Statistics')render();
  const msg=isFocus?'Session complete. Take a break.':'Break over. Ready to focus?';
  toast(msg);
  if(!nativeApp&&data.alerts&&Date.now()-t.end<3600000)notify(msg,'gear-timer');
 }
 if($('#time'))$('#time').textContent=displayTime(data.clock||clockState());
}
async function notify(body,tag){
 if(!('Notification' in window)||Notification.permission!=='granted')return;
 const options={body,tag,icon:'icons/192.png'};
 try{
  const reg=await navigator.serviceWorker?.getRegistration();
  if(reg?.active)await reg.showNotification('Tracking Gear',options);
  else new Notification('Tracking Gear',options);
 }catch{toast(body)}
}
function checkReminders(){
 if(nativeApp||!data.alerts)return;
 const now=new Date(),s=key(now),time=pad(now.getHours())+':'+pad(now.getMinutes());
 const names=data.habits.filter(h=>h.alarm===time&&due(h,s)&&!h.done.includes(s)).map(h=>h.name);
 if(!names.length)return;
 const id=s+time;
 if(localStorage.getItem(storage+'-last')===id)return;
 localStorage.setItem(storage+'-last',id);
 const msg=names.join(' · ');
 toast(msg);notify(msg,id);
}
async function toggleAlerts(){
 if(!data.alerts){
  if(nativeApp){GearAndroid.requestAlerts();return}
  if(!('Notification' in window)||await Notification.requestPermission()!=='granted'){
   toast('Allow notifications in browser settings.');return;
  }
 }
 data.alerts=!data.alerts;save();checkReminders();
}
function androidPermission(ok){
 data.alerts=ok;save();if(!ok)toast('Allow notifications in Android settings');
}
async function cloudCopy(){
 const json=JSON.stringify(data,null,2);
 if(nativeApp)return GearAndroid.backup(json);
 const file=new File([json],'Tracking-Gear-'+today+'.json',{type:'application/json'});
 try{
  if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file],title:'Tracking Gear backup'});
  if(window.showSaveFilePicker){
   const handle=await window.showSaveFilePicker({suggestedName:file.name});
   const out=await handle.createWritable();await out.write(file);await out.close();toast('Backup saved');return;
  }
  $('#backup').click();toast('Move the downloaded file to your drive.');
 }catch(e){if(e.name!=='AbortError')toast('Use Export JSON to save a copy.')}
}
function extraAction(b){
 const d=b.dataset;
 if(d.tint){data.tint=d.tint;save()}
 else if(d.mode||b.id==='restart'||b.id==='start'){
  const t=data.clock||clockState();
  if(b.id==='start'){
   if(t.end){t.left=remaining(t);t.end=0}else t.end=Date.now()+t.left*1000;
   data.clock=t;
  }else{
   if((t.end||t.left!==modes[t.mode]*60)&&!confirm('Discard this timer?'))return true;
   data.clock=clockState(d.mode||t.mode);
  }
  focusOpen=true;save();
 }else if(b.id==='alerts')toggleAlerts().catch(()=>toast('Notifications unavailable'));
 else if(b.id==='cloud')cloudCopy();
 else if(d.year){year+=Number(d.year);render()}
 else return false;
 return true;
}
function startExtras(){
 document.addEventListener('toggle',e=>{if(e.target.id==='focus'&&e.target.isConnected)focusOpen=e.target.open},true);
 tick();checkReminders();
 if(nativeApp)GearAndroid.update(JSON.stringify(data));
 setInterval(tick,1000);setInterval(checkReminders,15000);
 document.addEventListener('visibilitychange',()=>{tick();checkReminders()});
}
// Use scheduled entries as the denominator, ignoring days without habits.
function period(end,length){
 let total=0,count=0,perfect=0;
 const byDay=days.map(()=>[0,0]);
 for(let i=0;i<length;i++){
  const s=shift(end,-i),a=summary(s),slot=byDay[weekday(s)];
  count+=a.count;total+=a.list.length;
  slot[0]+=a.count;slot[1]+=a.list.length;
  if(a.count&&a.count===a.list.length)perfect++;
 }
 const sorted=byDay.map(([n,d],i)=>({day:days[i],rate:d?n/d:-1})).sort((a,b)=>b.rate-a.rate);
 return {total,perfect,pct:percent(count,total),strongest:sorted[0].rate>0?sorted[0].day:'–'};
}
function yearly(y){
 let cells='',labels='',s=y+'-01-01',offset=weekday(s),i=offset;
 for(let j=0;j<offset;j++)cells+='<i></i>';
 while(s.startsWith(String(y))){
  if(s.endsWith('-01'))labels+=`<span style="grid-column:${1+Math.floor(i/7)}">${format(s,{month:'short'})}</span>`;
  const a=summary(s),future=s>today;
  const v=future?0:a.pct;
  const title=s+(future?'':a.list.length?' · '+a.count+' / '+a.list.length:' · Rest');
  cells+=`<button title="${title}" aria-label="${title}" data-day="${s}" ${future?'disabled':''} style="--level:${v}%"></button>`;
  s=shift(s,1);i++;
 }
 return `<div class="line"><h2>${y} activity</h2><div><button aria-label="Previous year" data-year="-1" ${y<=1900?'disabled':''}>${icon('prev')}</button><button aria-label="Next year" data-year="1" ${y>=+today.slice(0,4)?'disabled':''}>${icon('next')}</button></div></div>
 <div class="annual"><div class="months">${labels}</div><div class="tiles">${cells}</div></div><small>Monday at top · Tap a square to open that date</small>`;
}
function insights(){
 const recent=period(today,28),prior=period(shift(today,-28),28),diff=recent.pct-prior.pct;
 const sessions=(data.sessions||[]),minutes=sessions.filter(s=>s>=shift(today,-27)&&s<=today).length*25;
 const longest=Math.max(0,...data.habits.map(h=>stats(h).best));
 const count=data.habits.reduce((n,h)=>n+h.done.length,0);
 const awards=[['First step',count,1,'check-in','check'],['In rhythm',longest,7,'day streak','sun'],['Unstoppable',longest,30,'day streak','gym'],['Centurion',count,100,'check-ins','Habits'],['Deep work',sessions.length,4,'sessions','focus'],['Focus master',sessions.length,40,'sessions','Statistics']];
 return `<section><h2>Last 28 days</h2><p>${recent.total?recent.pct+'% completed':'No scheduled habits'}${prior.total&&recent.total?' · '+(diff>0?'+':'')+diff+' pts vs prior 28 days':''}</p>
 <div class="metrics"><b>${recent.perfect}<small>Perfect days</small></b><b>${recent.strongest}<small>Best weekday</small></b><b>${minutes}<small>Focus minutes</small></b></div></section>
 ${yearly(year)}
 <div class="line"><h2>Achievements</h2><small>${awards.filter(([,n,t])=>n>=t).length} / ${awards.length} earned</small></div>
 <div class="awards">${awards.map(([title,n,target,unit,k])=>`<article class="${n>=target?'earned':''}">${icon(k)}<b>${title}</b><small>${n>=target?'Earned · '+target:n+' / '+target} ${unit}</small><progress value="${Math.min(n,target)}" max="${target}"></progress></article>`).join('')}</div>`;
}
