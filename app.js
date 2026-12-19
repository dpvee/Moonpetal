'use strict';
const KEY='moonpetal.data.v1';
const blank=()=>({habits:[{id:1,name:'Drink water',plant:'🌿'},{id:2,name:'Move my body',plant:'🌻'},{id:3,name:'Get outside',plant:'🌼'},{id:4,name:'Make time for someone',plant:'🍎'}],todos:[],exercises:[],water:{},steps:{},moods:{},periods:[],goals:{water:2000,steps:8000},gardenName:'Moonpetal'});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

'use strict';
let lastId=0
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,'0'),
 local=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),
 today=()=>local(new Date()),clock=()=>new Date().toTimeString().slice(0,5),
 dt=d=>new Date(d+'T12:00:00'),day=(d,n)=>{let x=dt(d);x.setDate(x.getDate()+n);return local(x)},
 serial=d=>Date.parse(d+'T00:00Z')/86400000,
 fmt=(d,year=false)=>dt(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined}),
 days=(d,n)=>Array.from({length:n},(_,i)=>day(d,i)),copy=x=>JSON.parse(JSON.stringify(x)),
 sum=a=>a.reduce((s,v)=>s+v,0),mean=a=>a.length?sum(a)/a.length:0,round=n=>Math.round(n*10)/10,
 uid=()=>lastId=Math.max(Date.now()*1000,lastId+1),moods=['','Low','Meh','Okay','Good','Great'],
 REC=KEY+'.recovery',extra=['drinks','walks','feelings','sleep','care','weight','targets'],
 lists=['habits','todos','exercises','periods',...extra], valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&local(dt(d))===d,
 obj=x=>x&&typeof x==='object'&&!Array.isArray(x),num=x=>Number.isFinite(x)&&x>=0,
 ok=x=>{if(!x)throw Error('Incomplete or invalid Moonpetal data. Your saved records have not been replaced.')},
 positive=n=>num(n)&&n>0,isStr=x=>typeof x==='string',time=t=>isStr(t)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t),
 moodOK=r=>obj(r)&&Number.isInteger(r.m)&&r.m>=1&&r.m<=5&&isStr(r.note)
function totals(x){
 x.water={};x.steps={};x.moods={}
 for(const r of x.drinks)x.water[r.date]=(x.water[r.date]||0)+r.ml
 for(const r of x.walks)x.steps[r.date]=r.count
 for(const r of x.feelings.slice().sort((a,b)=>a.time.localeCompare(b.time)))x.moods[r.date]={m:r.m,note:r.note}
}
function prepare(x,checkTotals=true){
 ok(obj(x)&&(!('schema'in x)||x.schema===2)&&isStr(x.gardenName)&&obj(x.goals)&&positive(x.goals.steps)&&positive(x.goals.water))
 const legacy=!x.schema
 for(const k of ['water','steps','moods','habitDone']){
  if(k==='habitDone'&&legacy&&x[k]===undefined)x[k]={}
  ok(obj(x[k]))
  for(const [d,v] of Object.entries(x[k]))ok(valid(d)&&(k==='habitDone'?Array.isArray(v)&&v.every(Number.isSafeInteger):k==='moods'?moodOK(v):num(v)))
 }
 if(legacy){
  for(let k of extra){ok(!(k in x));x[k]=[]}
  for(let [date,ml] of Object.entries(x.water))x.drinks.push({date,ml})
  for(let [date,count] of Object.entries(x.steps))x.walks.push({date,count})
  for(let [date,r] of Object.entries(x.moods))x.feelings.push({date,...r})
  x.schema=2;x.prefs={};x.times={};x.archive=[]
  x.mail=0
 }
 ok(obj(x.prefs)&&obj(x.times)&&Array.isArray(x.archive)&&[0,1,2].includes(x.mail))
 for(let [d,v] of Object.entries(x.times))ok(valid(d)&&obj(v)&&Object.values(v).every(t=>t===''||time(t)))
 for(let k of ['predictions','showWeight','affirm','irregular'])ok(x.prefs[k]===undefined||typeof x.prefs[k]==='boolean')
 ok(x.prefs.letterName===undefined||isStr(x.prefs.letterName))
 ok(x.goals.weight==null||positive(x.goals.weight))
 const seen=new Set()
 for(let k of [...lists,'archive']){
  ok(Array.isArray(x[k]))
  for(let r of x[k]){
   ok(obj(r))
   if(legacy){if(r.id===undefined&&!['habits','todos'].includes(k))r.id=uid();r.time=r.time||''}
   ok(Number.isSafeInteger(r.id)&&r.id>0&&!seen.has(k+':'+r.id)&&(!r.time||time(r.time)));seen.add(k+':'+r.id)
   for(let f of ['note','notes','plant','amount','name','measure','symptoms','time'])ok(r[f]===undefined||isStr(r[f]))
   if(['habits','archive','todos','exercises','care','targets'].includes(k))ok(isStr(r.name)&&r.name.trim())
   if(['habits','archive'].includes(k)){ok(isStr(r.plant));continue}
   if(k==='periods'){ok(valid(r.start)&&(r.end===''||valid(r.end)&&r.end>=r.start)&&isStr(r.note));continue}
   if(k==='todos'){ok(typeof r.done==='boolean');if(r.date==null)continue}
   ok(valid(r.date))
   if(k==='exercises')ok((isStr(r.sets)||num(r.sets))&&isStr(r.amount)&&isStr(r.notes))
   if(k==='drinks')ok(num(r.ml))
   if(k==='walks')ok(num(r.count))
   if(k==='feelings')ok(moodOK(r)&&isStr(r.time))
   if(k==='weight')ok(positive(r.kg))
   if(k==='sleep')ok(time(r.bed)&&time(r.wake)&&r.bed!==r.wake&&[1,2,3,4,5].includes(r.quality))
   if(k==='targets')ok(num(r.current)&&positive(r.target)&&isStr(r.unit))
  }
 }
 if(!legacy&&checkTotals){
  const rebuilt={drinks:x.drinks,walks:x.walks,feelings:x.feelings};totals(rebuilt)
  for(const k of ['water','steps','moods']){
   ok(Object.keys(rebuilt[k]).length===Object.keys(x[k]).length)
   for(let d in x[k])ok(k==='moods'?x[k][d].m===rebuilt[k][d]?.m&&x[k][d].note===rebuilt[k][d]?.note:rebuilt[k][d]===x[k][d])
  }
 }
 if(legacy&&(['todos','exercises','periods','walks','feelings','drinks'].some(k=>x[k].length)||Object.values(x.habitDone).some(a=>a.length)))x.mail=1
 return x
}
let data,raw,view='home',date=today(),month=date.slice(0,7)+'-01',span='week',focusEl,toastTimer,last=today()
function toast(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3500)}
function persist(x,recovery=false){
 const s=JSON.stringify(x)
 if(localStorage.getItem(KEY)!==raw)throw Error('Records changed in another window. Reload before saving.')
 if(recovery&&raw!==null)localStorage.setItem(REC,raw)
 localStorage.setItem(KEY,s);raw=s;data=x
}
function save(change,activity=true){
 try{
  const x=copy(data);change(x);totals(x);prepare(x,false)
  let invite=activity&&!x.mail
  if(invite)x.mail=1
  persist(x);closeSheet(true);settingsDirty=false;render()
  toast(invite?'Saved · A letter is waiting in the garden':'Saved')
 }catch(e){alert('Unable to save. '+e.message)}
}
function exportData(s=raw,name='moonpetal-backup'){
 if(s==null)return alert('No backup available.')
 const url=URL.createObjectURL(new Blob([s],{type:'application/json'})),a=document.createElement('a')
 a.href=url;a.download=name+'-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function restore(s){
 try{
  if(!s)throw Error('No recovery copy available.')
  const x=prepare(JSON.parse(s))
  const count=y=>types.reduce((n,k)=>n+y[k].length,0)+sum(Object.values(y.habitDone).map(a=>a.length))
  if(!confirm(`Backup contains ${count(x)} records and completions, plus ${x.habits.length} active habits.\n${data?'This browser has '+count(data)+' records and completions. ':''}Restoring replaces all current records. Export a copy first. Continue?`))return
  persist(x,true);unsaved=settingsDirty=false;location.reload()
 }catch(e){alert('Restore failed. '+e.message)}
}
function importData(el){let file=el.files[0];if(file){let r=new FileReader();r.onload=()=>restore(r.result);r.onerror=()=>alert('Cannot read this file');r.readAsText(file)}el.value=''}
function erase(){
 if(localStorage.getItem(KEY)!==raw)return alert('Data changed. Please reload first.')
 if(confirm('Export a backup first. Permanently remove all Moonpetal data and the recovery copy from this browser?')&&confirm('Confirm permanent deletion?')){
 localStorage.removeItem(REC);localStorage.removeItem(KEY);unsaved=settingsDirty=false;location.reload()}
}
const btn=(label,act,cls='ghost')=>`<button type="button" class="${cls}" onclick="${esc(act)}">${label}</button>`,
 card=(title,body)=>`<section class="panel">${title?`<h2>${title}</h2>`:''}${body}</section>`,
 row=(a,b)=>`<div class="row between"><div class="info">${a}</div>${b}</div>`,
 sub=s=>`<div class="sub">${s}</div>`,bar=(a,b)=>`<div class="progress"><i style="width:${Math.min(100,100*a/b)}%"></i></div>`,
 field=(k,l,v='',t='text',attrs='')=>`<label>${l}<input name="${k}" type="${t}" value="${esc(v??'')}" ${attrs}></label>`,
 select=(k,l,opts,v)=>`<label>${l}<select name="${k}">${opts.map(([id,n])=>`<option value="${esc(id)}" ${v==id?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`,
 check=(k,l,v)=>`<label class="toggle"><input type="checkbox" name="${k}" ${v?'checked':''}> ${l}</label>`,
 grid=s=>`<div class="grid2">${s}</div>`,stat=(v,k)=>`<div class="stat"><strong>${v}</strong><span>${k}</span></div>`,
 submit=l=>`<button class="primary">${l}</button>`
let unsaved=false,settingsDirty=false
document.addEventListener('input',e=>{
 if(e.target.closest('#sheet form'))unsaved=true
 if(e.target.closest('#preferences'))settingsDirty=true
})
function sheet(title,body){
 unsaved=false
 document.querySelectorAll('.app,nav').forEach(n=>n.setAttribute('inert',''))
 toast('')
 if($('shade').hidden)focusEl=document.activeElement
 $('sheet').innerHTML=row(`<h2 id="heading">${title}</h2>`,btn('Close','closeSheet()'))+body
 $('shade').hidden=false;document.body.style.overflow='hidden';$('sheet').scrollTop=0;$('sheet').querySelector('button').focus()
}
function closeSheet(force=false){
 if(!force&&unsaved&&!confirm('Discard your unsaved changes?'))return
 unsaved=false
 document.querySelectorAll('.app,nav').forEach(n=>n.removeAttribute('inert'))
 $('shade').hidden=true;document.body.style.overflow='';focusEl?.focus()}
$('shade').onclick=e=>{if(e.target===$('shade'))closeSheet()}
document.onkeydown=e=>{
 if($('shade').hidden)return
 if(e.key==='Escape')closeSheet()
 if(e.key==='Tab'){const f=[...$('sheet').querySelectorAll('button,input,select,textarea')],i=f.indexOf(document.activeElement);if(e.shiftKey&&i===0||!e.shiftKey&&i===f.length-1){e.preventDefault();f[i===0?f.length-1:0].focus()}}
}
const plants=[
 ['🌿','Weeping willow','Water','Log a drink',12,36,'#a8c6ff'],
 ['🌻','Sunflowers','Exercise','Save an exercise',10,59,'#ffcc64'],
 ['🌼','Wildflowers','Walking','Record your steps',74,81,'#f5dcff'],
 ['🪻','Orchids','Study','Complete a study habit',91,60,'#d996ff'],
 ['🌹','Roses','Work','Complete a work habit',13,80,'#ff83bc'],
 ['🍎','Apple tree','Friends & family','Complete a connection habit',87,39,'#ffb493'],
 ['💧','Secret pond','Water consistency','Reach your water goal on different days',53,70,'#63ffff'],
 ['🌸','Blossom','Other habits','Complete a blossom habit',28,46,'#fface6']]
function streak(){
 const active=new Set(Object.keys(data.habitDone).filter(d=>done(d).some(id=>data.habits.some(h=>h.id===id))))
 let d=today(),n=0
 if(!active.has(d))d=day(d,-1)
 while(active.has(d)){n++;d=day(d,-1)}
 return n
}
let indexedData,dayMap
function byDate(k,d){
 if(indexedData!==data){
  indexedData=data;dayMap=new Map()
  for(const type of types)for(const r of data[type]){
   const key=type+(r.date||r.start)
   if(!dayMap.has(key))dayMap.set(key,[])
   dayMap.get(key).push(r)
  }
 }
 return dayMap.get(k+d)||[]
}
const onDay=byDate,done=d=>data.habitDone[d]||[],
 allHabits=()=>data.habits.concat(data.archive),lookup=id=>allHabits().find(h=>h.id===id),
 labels={exercises:'Exercise',walks:'Steps',drinks:'Water',todos:'Task',habits:'Habit',feelings:'Mood',periods:'Period',sleep:'Sleep',care:'Self-care',weight:'Weight',targets:'Goal'},
 plantIndex=h=>Math.max(0,plants.findIndex(p=>p[0]===h.plant)),
 sorted=k=>data[k].slice().reverse().sort((a,b)=>((b.date||b.start||'')+(b.time||'')).localeCompare((a.date||a.start||'')+(a.time||''))),
 duration=r=>(1440+minutes(r.wake)-minutes(r.bed))%1440,minutes=s=>+s.slice(0,2)*60 + +s.slice(3),
 hours=n=>Math.floor(n/60)+'h '+Math.round(n%60)+'m',
 pair=(a,b)=>grid(a+b)
function edit(k,id=0,d=today()){
 const r=data[k].find(a=>a.id===id)||{},f=(key,l,t='text',attrs='',def='')=>field(key,l,r[key]??def,t,attrs),
 n=(key,l,min=0,step='any')=>f(key,l,'number',`min="${min}" step="${step}" required`),
 name=l=>f('name',l,'text','required maxlength="120"'),
 D=(key,l,req=true,def=d)=>f(key,l,'date',`${req?'required':''} max="${today()}"`,def),
 rating=(key,l,opts)=>select(key,l,opts.map((s,i)=>[i+1,s]),r[key]||3)
 let html=['habits','periods'].includes(k)?'':pair(D('date',k==='sleep'?'Wake date':'Date'),f('time','Log time','time','',id||d!==today()?'':clock()))
 switch(k){
  case 'habits':html=name('Habit name')+select('plant','Garden plant',plants.filter((_,i)=>i!==6).map(p=>[p[0],p[1]+' · '+p[2]]),r.plant);break
  case 'exercises':html+=name('Exercise')+pair(f('sets','Sets','number','min="1"'),f('amount','Reps or duration'))+f('notes','Notes');break
  case 'walks':html+=n('count','Steps to add',0,1)+sub('Enter additional steps only. Edit a previous entry to correct it.');break
  case 'drinks':html+=n('ml','Water (ml)',1,1);break
  case 'todos':html+=name('Task')+check('done','Completed',r.done);break
  case 'feelings':html+=`<div class="moods">${moods.slice(1).map((v,i)=>`<label><input type="radio" name="m" value="${i+1}" required ${r.m===i+1?'checked':''}><span>${v}</span></label>`).join('')}</div>`;break
  case 'sleep':html+=pair(f('bed','Bedtime','time','required'),f('wake','Wake time','time','required'))+rating('quality','Sleep quality',['Very poor','Poor','Fair','Good','Very good']);break
  case 'periods':html=pair(D('start','First day'),D('end','Last day',false,''))+f('symptoms','Symptoms')+sub('Leave the last day blank while bleeding continues. Edit this entry when it ends.');break
  case 'weight':html+=n('kg','Weight (kg)',0.01)+f('measure','Measurements, including units');break
  case 'care':html+=f('name','Activity or custom self-care','text','required list="ideas"')+'<datalist id="ideas"><option>Skincare</option><option>Reading</option><option>Relaxing</option></datalist>';break
  case 'targets':html+=name('Personal goal')+pair(n('current','Current amount'),n('target','Target',0.01))+f('unit','Unit, e.g. books');break
 }
 if(!['habits','exercises'].includes(k))html+=`<label>Notes<textarea name="note" rows="3">${esc(r.note||'')}</textarea></label>`
 sheet((id?'Edit ':'Add ')+labels[k].toLowerCase(),`<form id="entry">${html}${submit('Save '+labels[k].toLowerCase())}${id?btn(k==='habits'?'Archive habit':'Delete record',`removeRecord('${k}',${id})`,'danger'):''}</form>`)
 if($('entry').elements.time)$('entry').elements.time.oninput=e=>e.target.dataset.chosen='yes'
 $('entry').onsubmit=e=>{
  e.preventDefault()
  const a=Object.fromEntries(new FormData(e.target))
  for(let key of ['ml','count','m','kg','quality','current','target'])if(key in a)a[key]=Number(a[key])
  if(a.name!==undefined&&!a.name.trim())return alert('Please enter a name.')
  if(k==='todos')a.done=!!a.done
  if(a.date&&a.date!==today()&&!id&&d===today()&&!e.target.elements.time.dataset.chosen)a.time=''
  if(k==='periods'){
   if(a.end&&a.end<a.start)return alert('The end date must be on or after the start.')
   if(data.periods.some(p=>p.id!==id&&a.start<=(p.end||today())&&p.start<=(a.end||today())))return alert('These dates overlap another period. Check its end date in Journal or edit that record.')
  }
  if(k==='sleep'&&a.bed===a.wake)return alert('Enter different sleep and wake times.')
  save(x=>{if(id)Object.assign(x[k].find(t=>t.id===id),a);else x[k].push({...a,id:uid()})},!['habits','targets'].includes(k))
 }
}
function removeRecord(k,id){
 if(!confirm(k==='habits'?'Archive this habit and keep its history?':'Delete this record?'))return
 save(x=>{if(k==='habits')x.archive.push(x.habits.find(h=>h.id===id));x[k]=x[k].filter(r=>r.id!==id)},false)
}
function toggleHabit(id,d=today()){
 let was=done(d).includes(id)
 save(x=>{
  x.habitDone[d]=was?done(d).filter(i=>i!==id):done(d).concat(id)
  x.times[d]=x.times[d]||{}
  if(was)delete x.times[d][id];else x.times[d][id]=d===today()?clock():''
 },!was)
}
function toggleTodo(id){save(x=>{let a=x.todos.find(t=>t.id===id);a.done=!a.done})}
function addWater(ml){save(x=>x.drinks.push({ml,id:uid(),date:today(),time:clock()}))}
function tick(yes,act,label){return `<button aria-label="${esc(label)}" aria-pressed="${yes}" class="check ${yes?'done':''}" onclick="${esc(act)}">${yes?'✓':''}</button>`}
function habitRows(d,history=false){
 let a=history?allHabits().filter(h=>done(d).includes(h.id)):data.habits
 return a.map(h=>`<div class="item">${tick(done(d).includes(h.id),`toggleHabit(${h.id},'${d}')`,h.name)}<div class="info">${esc(h.name)}${sub(plants[plantIndex(h)][1]+' · '+days(day(d,-6),7).filter(v=>done(v).includes(h.id)).length+'/7 days '+(data.times[d]?.[h.id]||''))}</div>${history?'':btn('Edit',`edit('habits',${h.id})`)}</div>`).join('')
}
function desc(k,r){
 switch(k){
 case 'exercises':return [r.name,r.sets&&r.sets+' sets',r.amount].filter(Boolean).join(' · ')
 case 'walks':return r.count.toLocaleString()+' steps'
 case 'drinks':return r.ml+' ml'
 case 'feelings':return moods[r.m]
 case 'weight':return r.kg+' kg '+(r.measure||'')
 case 'sleep':return hours(duration(r))+' · '+r.bed+' to '+r.wake+' · '+r.quality+'/5'
 case 'periods':return fmt(r.start,true)+' to '+(r.end?fmt(r.end,true):'ongoing')+' '+(r.symptoms||'')
 case 'targets':return r.name+' · '+r.current+' / '+r.target+' '+r.unit
 default:return r.name
 }
}
function records(k,a){
 return a.map(r=>`<div class="item">${k==='todos'?tick(r.done,`toggleTodo(${r.id})`,r.name):''}<div class="info">${sub(labels[k]+' · '+(r.date?fmt(r.date,true):r.start?'': 'Undated')+' '+(r.time||''))}${esc(desc(k,r))}${sub(esc(r.note||r.notes||''))}${k==='targets'?bar(r.current,r.target):''}</div>${btn('Edit',`edit('${k}',${r.id})`)}</div>`).join('')
}


function score(i,d){
 const habit=done(d).some(id=>{let h=lookup(id);return h&&plantIndex(h)===i})
 const a=[(data.water[d]||0)/data.goals.water,onDay('exercises',d).length,(data.steps[d]||0)/data.goals.steps,0,0,0,Number(data.water[d]>=data.goals.water),0]
 return Math.min(1,Math.max(a[i],Number(habit)))
}
function growth(i,d){return sum(days(day(d,-6),7).map(v=>score(i,v)))/7}
const phases=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent']
function lunar(now=Date.now()){
 // Low precision geocentric elongation with the principal lunar perturbations.
 const t=now/86400000-10957.5,rad=Math.PI/180
 const D=(297.8501921+12.19074912*t)*rad,M=(357.5291092+.98560028*t)*rad,L=(134.9633964+13.06499295*t)*rad
 const angle=D+rad*(6.289*Math.sin(L)+1.274*Math.sin(2*D-L)+.658*Math.sin(2*D)+.214*Math.sin(2*L)-2.1*Math.sin(M))
 const a=(angle%(2*Math.PI)+2*Math.PI)%(2*Math.PI)
 return {name:phases[Math.round(a*4/Math.PI)%8],a,lit:Math.round(50*(1-Math.cos(a)))}
}
function moon(){
 let {a,name}=lunar(),path=[]
 for(let y=-40;y<=40;y++){
  let x=Math.sqrt(1600-y*y)*(a>Math.PI?-1:1)
  path.push(`M${42+x} ${42+y}H${42+x*Math.cos(a)}`)
 }
 return btn(`<svg viewBox="0 0 84 84"><title>${name}</title><defs><radialGradient id="pearl" gradientUnits="userSpaceOnUse" cx="37" cy="32" r="51"><stop stop-color="#fffef4"/><stop offset=".66" stop-color="#fff4dd"/><stop offset=".90" stop-color="#fcd9c5"/><stop offset="1" stop-color="#c6befc"/></radialGradient><radialGradient id="shadowMoon"><stop stop-color="#161736"/><stop offset="1" stop-color="#393361"/></radialGradient></defs><circle cx="42" cy="42" r="40" fill="url(#shadowMoon)" stroke="#c6d2ff" stroke-opacity=".55"/><path d="${path.join('')}" stroke="url(#pearl)" stroke-width="1.5"/><g fill="#726495" opacity=".17"><path d="M8 36Q9 21 22 14L19 20L27 17Q37 12 41 23L38 30L32 29L28 34L25 32L22 41L29 47L23 49L25 55L18 60L14 53L15 46L10 44L15 35ZM47 18L54 20L57 26Q67 25 64 35L70 39L64 44L58 40L54 43L47 37L48 31L43 27ZM56 45L62 44L69 49L63 52L60 56L54 51Z"/><circle cx="70" cy="30" r="3.5"/><circle cx="35" cy="43" r="2"/><circle cx="32" cy="65" r="4"/><circle cx="50" cy="61" r="3"/><circle cx="41" cy="12" r="2"/></g><path d="M14 31L34 63L20 67L35 65L39 77L38 65L66 56L38 63L45 38L36 62Z" fill="#fff" opacity=".23"/><circle cx="42" cy="42" r="39.8" fill="none" stroke="#fff6ee" stroke-opacity=".56"/></svg>`,'phaseInfo()','luna')
}
function phaseInfo(){let p=lunar();sheet(p.name,`<p>About ${p.lit}% illuminated</p>`+sub('A local approximation from the date and approximate positions of the Sun and Moon. Exact phase transitions may differ.'))}
const aff=['I can take my time with what matters to me.','My needs count, even when someone else needs me.','I can choose one small thing and let it be enough for now.','I am allowed to change my mind.','I can rest before I reach exhaustion.','I can ask for help without explaining everything.','I can feel uncertain and still make a choice.','I can notice what my body needs today.','My pace is mine to choose.','I can return to something I left unfinished.','I can make room for pleasure in an ordinary day.','I can be proud of an effort nobody else saw.','I can care about someone and still say no.','I can pause before I answer.','I have time to find my own words.','I can begin again without making up for yesterday.','I am allowed to outgrow an old expectation.','I can let a quiet day be a good day.','I can listen to myself with curiosity.','I can leave space for something unexpected.','I can give myself the patience I offer others.']
const stages=['Dormant','Seedling','Sprouting','Developing','Budding','Flowering','Blooming','Flourishing']
function stageIndex(g){
 // Whole-day scores map directly to stages. A first partial day starts the seedling.
 return g<=0?0:Math.min(7,Math.max(1,Math.floor(7*g+1e-8)))
}
function stageName(g){return stages[stageIndex(g)]}
function tile(i,n,cls=''){
 return `<span aria-hidden="true" class="specimen ${cls}" style="background-position:${100*n/7}% ${100*i/7}%"></span>`
}
function thumb(i){return tile(i,7,'thumb')}
function legend(){
 sheet('Garden guide',sub('Tap a plant to see its growth over the last seven days.')+plants.map((p,i)=>btn(thumb(i)+`<span>${p[1]}${sub(p[2]+' · '+stageName(growth(i,today())))}</span>`,`plant(${i})`,'legend')).join(''))
}
function stageStrip(i,g){
 let k=stageIndex(g)
 return `<div class="phases" aria-label="Growth stages">${stages.map((s,n)=>`<div ${k===n?'class="present" aria-current="step"':''}>${tile(i,n)}${s}</div>`).join('')}</div>`
}

function plant(i){
 let p=plants[i],ds=days(day(today(),-6),7),g=growth(i,today()),count=ds.filter(d=>score(i,d)).length
 sheet(p[1],`<div class="art" style="background-position:${p[4]}% ${p[5]}%">${tile(i,stageIndex(g),"portrait")}</div><h3>${p[2]}</h3><p>${p[3]}${i===6?'':' or tend a linked habit'}.</p>${sub(count+(count===1?' active day':' active days')+' in the past week · '+stageName(g))}${bar(g,1)}${stageStrip(i,g)}`+
 ds.reverse().map(d=>{
 let names=done(d).map(lookup).filter(h=>h&&plantIndex(h)===i).map(h=>h.name)
 if(i===0||i===6)names.unshift((data.water[d]||0)+' ml')
 if(i===1)names.push(...onDay('exercises',d).map(r=>r.name))
 if(i===2)names.unshift((data.steps[d]||0)+' steps')
 return `<div class="item">${fmt(d)} · ${esc(names.join(', ')||'Resting')}</div>`
 }).join('')+sub('Growth reflects the past seven days. Water and steps count in proportion to your current goals. The pond brightens on days you reach your water goal.')+btn('Garden guide','legend()'))
}
function mailbox(){
 return `<button class="mail m${data.mail}" aria-label="${data.mail===1?'Read the welcome letter':'Mailbox'}" onclick="letter()">
 <span class="pennant"></span><span class="envelope"></span><span class="lid">✧</span></button>`
}
function letter(){
 if(!data.mail)return sheet('The mailbox',sub('Save your first activity to receive a letter.'))
 if(data.mail===1){save(x=>x.mail=2,false);toast('')}
 const name=data.gardenName==='Moonpetal'?'Moonpetal':esc(data.gardenName)
 sheet('A letter for you',`<div class="paper"><i>Dear ${esc(data.prefs.letterName||'gardener')},</i><p>Welcome to ${name}. If you follow the lanterns over the bridge, you’ll find a quiet spot beneath the willow. I thought you might like somewhere to sit.</p><p>The first thing you’ve tended here has left a little light behind. Some days you might want to write down everything. Other days you might just come to see the moon.</p><p>Either way, there’s a place here for you. You can always pick up where you are.</p>With love,<br><i>Moonpetal</i></div>`)
}
function atmosphere(season){
 const wings=`<svg viewBox="0 0 60 48" aria-hidden="true"><g fill="#c9fdff" stroke="#e8c3ff" stroke-width="1.3"><path d="M28 25Q-3 20 2 3Q21 2 28 25M30 24Q23 4 31 1Q41 8 30 24"/><path d="M27 26L6 44L15 27L4 35L10 22Z" fill="#90d5ff"/><path d="M18 28Q30 10 42 16L59 13L42 20Q38 32 18 28" fill="#ffddf2"/></g></svg>`
 const flecks=Array.from({length:11},(_,i)=>`<i style="left:${i*37%100}%;animation-delay:-${i*2.64}s;animation-duration:${12+i%6*2}s"></i>`).join('')
 return `<div class="weather ${season}" aria-hidden="true">${flecks}</div><span class="waterlight"></span><span class="bird">${wings}</span>`
}
// Coordinates are in hundredths of the painting width. Soft overlaps follow
// the contours of the hills, stone steps, flower beds and waterline.
const order=[0,5,7,6,1,3,4,2]
const banks=[
 ['M-8 -8H17L25 13L25 21L33 29L34 37L44 47L42 66L32 69L25 74L18 78L16 83L-8 83Z',1.8],
 ['M-8 79L13 78L22 84L23 87L34 86L35 95L23 97L17 100L-8 105Z',1.2],
 ['M108 103L92 100L79 106L74 115L67 117L61 121L54 123L51 127L54 130L57 134L54 140L41 156H108Z',1.3],
 ['M108 75L90 77L81 81L77 86L72 87L70 91L77 95L87 98L95 101L108 106Z',1.35],
 ['M-8 103L6 102L18 107L23 113L36 118L48 123L45 130L29 131L21 139L29 157H-8Z',1.35],
 ['M107 32L83 39L71 47L63 58L62 69L75 73L81 79L92 82L106 82Z',1.8],
 ['M32 88L42 88L48 90L62 88L72 90L82 94L80 104L75 114L62 120L52 125L41 122L31 118L20 112L11 106L4 103L12 99L27 94Z',1.3],
 ['M17 64L27 61L33 65L40 72L37 76L31 77L23 74L20 72Z',1]
]

// Each painting shares one horizon. Clip along the banks, keeping the bridge and sky intact.
const views=['garden.webp','seedling.webp','sprouting.webp','developing.webp','budding.webp','flowering.webp','blooming.webp','flourishing.webp']
function surface(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
const masks=new Map()
function matte(id){
 if(masks.has(id))return masks.get(id)
 const [path,radius]=banks[id],w=240,h=360
 const raw=surface(w+32,h+32),mask=surface(w,h)
 const brush=raw.getContext('2d')
 brush.translate(16,16);brush.scale(w/100,h/150);brush.fill(new Path2D(path))
 const soft=mask.getContext('2d')
 // Average shifted silhouettes for a soft edge, including on devices without canvas filters.
 soft.globalCompositeOperation='lighter'
 soft.globalAlpha=1/60
 for(let j=0;j<60;j++){
  const r=radius*Math.sqrt(-Math.log(1-(j+.5)/60))*2.4
  soft.drawImage(raw,-16+r*Math.cos(j*2.4),-16+r*Math.sin(j*2.4))
 }
 const pixels=soft.getImageData(0,0,w,h)
 for(let k=3;k<pixels.data.length;k+=4)pixels.data[k]=Math.min(255,pixels.data[k]*1.13)
 soft.putImageData(pixels,0,0)
 masks.set(id,mask)
 return mask
}
function fetchPainting(n){
 return new Promise((resolve,reject)=>{
  const img=new Image()
  img.onload=()=>resolve(img)
  img.onerror=()=>reject(new Error('Cannot load garden artwork.'))
  img.src=views[n]
 })
}
let cachedScene=null
async function paintGarden(){
 const target=document.getElementById('painting')
 if(!target)return
 const stages=target.dataset.levels.split(',').map(Number)
 const key=stages.join('')
 const w=target.width,h=target.height,ctx=target.getContext('2d')
 if(cachedScene?.key===key){ctx.drawImage(cachedScene.image,0,0);return}
 const common=stages.every(n=>n===stages[0])
 const base=common?stages[0]:stages.slice().sort((a,b)=>a-b)[3]
 try{
  const assets=new Map()
  await Promise.all([...new Set([...stages,base])].map(async n=>assets.set(n,await fetchPainting(n))))
  if(!target.isConnected)return
  const canvas=surface(w,h),c=canvas.getContext('2d')
  c.drawImage(assets.get(base),0,0,w,h)
  if(!common){
   const patch=surface(w,h),p=patch.getContext('2d')
   for(const id of order){
    const n=stages[id]
    p.globalCompositeOperation='copy'
    p.drawImage(assets.get(n),0,0,w,h)
    p.globalCompositeOperation='destination-in'
    p.drawImage(matte(id),0,0,w,h)
    c.drawImage(patch,0,0)
   }
   patch.width=1
  }
  ctx.drawImage(canvas,0,0)
  cachedScene={key,image:canvas}
 }catch(err){toast('Garden artwork unavailable. Reopen online to refresh the files.')}
}

function landscape(levels,season){
 let life=mean(levels),pond=levels[6],points=plants.map(([_,name,,,x,y,c],i)=>{
 let g=levels[i]
 return `<button class="spot s${i}" style="left:${x}%;top:${y}%;--c:${c};--g:${g}" aria-label="${name}, ${stageName(g)}" onclick="plant(${i})"><i></i></button>`
 }).join('')
 let sparks=Array.from({length:4+Math.round(26*life)},(_,i)=>`<i class="spark" style="left:${(i*43+32)%99}%;top:${21+i*31%64}%;animation-delay:-${i*.73}s"></i>`).join('')
 let wings=[[39,43],[19,62],[65,33],[61,75],[9,36],[76,56]].slice(0,Math.floor(4*life+.001)).map(([x,y],i)=>`<i aria-hidden="true" class="butterfly ${i%2?'second':''}" style="top:${y}%;left:${x}%;animation-delay:-${i*3}s;zoom:${.55+(i%3)*.18}"></i>`).join('')
 return `<div class="habitat" style="--life:${life};--pond:${pond}">
 <div class="sky"><canvas aria-hidden="true" width="896" height="1344" id="painting" data-levels="${levels.map(stageIndex).join(',')}"></canvas></div>${sparks}${wings}${atmosphere(season)}${points}</div>`
}
function garden(){
 let d=today(),n=data.habits.filter(h=>done(d).includes(h.id)).length,season=['Winter','Spring','Summer','Autumn'][Math.floor((dt(d).getMonth()+1)%12/3)]
 const latest=sorted('weight')[0]
 const levels=plants.map((_,i)=>growth(i,d))
 return `<section class="scene ${season}">${landscape(levels,season)}<div class="title"><h1>Moonpetal</h1><small>${fmt(d,true)} · ${season}</small></div>
 ${moon()}${btn('<span aria-label="Plant guide">❀</span>','legend()','guide')}${mailbox()}
 <button class="summary" onclick="show('daily')"><span>${data.habits.length?n+'/'+data.habits.length:'·'}<small>Habits</small></span><span>${(data.steps[d]||0).toLocaleString()}<small>Steps</small></span><span>${data.water[d]||0} ml<small>Water</small></span></button></section>`+
 (data.mail===1?btn('A letter for you  ✧  Open','letter()','notice'):'')+
 (data.prefs.affirm!==false?`<div class="affirm"><small>Daily affirmation</small><p>${aff[serial(d)%aff.length]}</p></div>`:'')+
 (data.prefs.showWeight&&latest?card('Weight',latest.kg+' kg'):'')+
 card(data.gardenName==='Moonpetal'?'Today’s habits':esc(data.gardenName),habitRows(d)+btn('Add a habit',"edit('habits')"))+
 btn('How the garden grows','legend()')
}
function forecast(){
 let starts=[...new Set(data.periods.map(p=>p.start).filter(d=>d<=today()))].sort().slice(-7)
 if(!data.prefs.predictions)return sub('Calendar estimates are off. You can enable them in More.')
 if(data.prefs.irregular)return sub('Calendar estimates paused for hormonal contraception or irregular bleeding. You can still track symptoms and bleeding.')
 if(data.periods.some(r=>!r.end&&r.start<starts[starts.length-1]))return sub('An earlier period still has no end date. Check your entries before viewing estimates.')
 if(data.periods.some((r,i,a)=>a.some((p,j)=>i!==j&&r.start<=(p.end||today())&&p.start<=(r.end||today()))))return sub('Review overlapping bleeding dates in Journal before using estimates.')
 if(starts.length<4)return sub('Record at least four distinct period starts for a calendar estimate.')
 let latest=starts[starts.length-1],gaps=starts.slice(1).map((d,i)=>serial(d)-serial(starts[i])),min=Math.min(...gaps),max=Math.max(...gaps)
 if(min<21||max>35||max-min>7||today()>day(latest,max))return sub('Recent intervals vary, fall outside the app’s limits or the expected range has passed. No estimate is shown.')
 let start=day(latest,min),end=day(latest,max),range=(a,b)=>a===b?'Around '+fmt(a,true):fmt(a,a.slice(0,4)!==b.slice(0,4))+' – '+fmt(b,true)
 return `<p>Cycle day ${serial(today())-serial(latest)+1} · ${gaps.length} recent cycles</p>
 ${sub('Estimated next period start')}<strong>${range(start,end)}</strong><p>${sub('Possible ovulation')}${range(day(start,-16),day(end,-10))}</p>
 ${sub('Possible fertile days')}${range(day(start,-21),day(end,-10))}
 <details><summary>How estimates work</summary>We add your shortest and longest recent cycles to your last start, then count back 10 to 16 days for possible ovulation and include five preceding days for possible fertility. This range may miss fertile days. We pause estimates if cycles fall outside 21–35 days or differ by more than seven days. These are app limits, not a diagnosis.</details>`
}
const warning='Calendar estimates cannot confirm ovulation or identify safe days. Never use them for contraception. Hormonal contraception, PCOS and irregular cycles can make them misleading.'
function daily(){
 let d=today(),tasks=sorted('todos').filter(r=>r.date===d||!r.done||!r.date)
 return card('Today',grid(stat((data.water[d]||0)+' ml','Water · '+data.goals.water+' ml'+bar(data.water[d]||0,data.goals.water))+stat((data.steps[d]||0).toLocaleString(),'Steps · '+data.goals.steps+bar(data.steps[d]||0,data.goals.steps)))+
 `<div class="wrap">${[150,250,500].map(n=>btn('+'+n+' ml',`addWater(${n})`)).join('')}</div>`+
 grid(Object.keys(labels).filter(k=>!['targets','habits','todos'].includes(k)).map(k=>btn('+ '+labels[k],`edit('${k}')`)).join('')))+
 card('Habits',sub('Current streak · '+streak()+(streak()===1?' day':' days')+' tending active habits')+habitRows(d)+btn('Add habit',"edit('habits')"))+
 card('Tasks',records('todos',tasks)+btn('Add task',"edit('todos')"))+
 card('Cycle journal',forecast()+`<p class="warn">${warning}</p>`+records('periods',sorted('periods').slice(0,4))+btn('Record period',"edit('periods')"))+
 card('Today’s records',entries(d,false)||sub('Your entries will appear here.'))
}
const periodDay=(r,d)=>d>=r.start&&d<=(r.end||today())&&(!r.end? !data.periods.some(p=>p.start>r.start&&p.start<=d):true),types=['exercises','drinks','walks','feelings','sleep','care','weight','todos','targets','periods']
function entries(d,full=true){
 return types.filter(k=>full||!['todos','periods','targets'].includes(k)).map(k=>records(k,k==='periods'?data.periods.filter(r=>periodDay(r,d)):onDay(k,d))).join('')
}
function chooseDay(d){
 date=d;render()
 const b=document.querySelector('.chosen');if(b)b.focus({preventScroll:true})
}
function jumpMonth(v){
 if(valid(v+'-01')){month=v+'-01';date=month;render()}
}
function moveMonth(n){let m=dt(month);m.setMonth(m.getMonth()+n);month=local(m);date=month;render()}
function journal(){
 let x=dt(month),n=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(),ds=days(month,n)
 const calendar=`<div class="calendar">${['M','T','W','T','F','S','S'].map(v=>`<small>${v}</small>`).join('')}${'<span></span>'.repeat((x.getDay()+6)%7)}${ds.map((d,i)=>{
 let period=data.periods.some(r=>periodDay(r,d)),marked=done(d).length||types.some(k=>byDate(k,d).length)
 return `<button class="day ${period?'period':''} ${marked?'marked':''} ${d===date?'chosen':''}" aria-label="${fmt(d,true)}${period?', period':''}${marked?', has entries':''}" aria-pressed="${d===date}" onclick="chooseDay('${d}')">${i+1}</button>`
 }).join('')}</div>`
 return card('',row(btn('<span aria-label="Previous month">‹</span>','moveMonth(-1)'),`<strong>${x.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</strong>`+btn('<span aria-label="Next month">›</span>','moveMonth(1)'))+calendar+sub('Pink for bleeding · Dot for entries')+row(btn('Today',"show('journal')"),`<input aria-label="Jump to month" type="month" class="jump" value="${month.slice(0,7)}" onchange="jumpMonth(this.value)">`))+
 card(fmt(date,true), (entries(date)+habitRows(date,true)||sub('No entries for this day.'))+(date<=today()?`<details><summary>Add or change an entry</summary>${grid(types.map(k=>btn(labels[k],`edit('${k}',0,'${date}')`)).join(''))}${habitRows(date)}</details>`:''))
}


function historyPage(k,a){
 if(a.length<=12)return records(k,a)
 return records(k,a.slice(0,12))+`<details><summary>Show ${a.length-12} earlier entries</summary>${records(k,a.slice(12))}</details>`
}
function graph(points,unit){
 if(!points.length)return sub('No entries in this range.')
 let values=points.map(p=>p[1]),lo=Math.min(...values),hi=Math.max(...values),start=serial(points[0][0]),end=serial(points[points.length-1][0])
 let xy=points.map(([d,v],i)=>[10+280*(end===start?(points.length===1?.5:i/(points.length-1)):(serial(d)-start)/(end-start)),hi===lo?48:86-76*(v-lo)/(hi-lo)])
 return `<svg class="plot" viewBox="0 0 300 96" role="img" aria-label="${esc(points.map(p=>fmt(p[0])+' '+p[1]+' '+unit).join(', '))}"><path d="M8 10H292M8 48H292M8 86H292" stroke="#ffffff33"/><polyline fill="none" stroke="#87e7ff" stroke-width="2" points="${xy.map(p=>p.join(',')).join(' ')}"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="#ffd5ed"><title>${fmt(points[i][0])} · ${values[i]}</title></circle>`).join('')}</svg>`+sub(row(fmt(points[0][0]),lo+' – '+hi+' '+unit+' · '+fmt(points[points.length-1][0])))+
 `<details class="values"><summary>View values by date</summary>${points.slice().reverse().map(([d,v])=>row(fmt(d,true),v+' '+unit)).join('')}</details>`
}
let offset=0
function progress(){
 let t=today(),start,end
 if(span==='week'){start=day(t,7*offset-(dt(t).getDay()+6)%7);end=day(start,6)}
 else {let x=dt(t);x.setDate(1);x.setMonth(x.getMonth()+offset);start=local(x);x.setMonth(x.getMonth()+1);end=day(local(x),-1)}
 if(end>t)end=t
 const ds=days(start,serial(end)-serial(start)+1),a=k=>data[k].filter(r=>ds.includes(r.date)),total=fn=>sum(ds.map(fn)),count=k=>new Set(a(k).map(r=>r.date)).size,
 water=d=>data.water[d]||0,steps=d=>data.steps[d]||0,sl=a('sleep'),fe=a('feelings'),weights=sorted('weight'),w=weights[0],
 plot=(s,fn,u)=>`<h3>${s}</h3>`+graph(ds.map(d=>[d,fn(d)]).filter(p=>p[1]!=null),u),
 active=ds.filter(d=>done(d).length||types.some(k=>byDate(k,d).length)).length,
 kg=weights.filter(r=>ds.includes(r.date)).reverse()
 return card('',grid(['week','month'].map(s=>btn(s==='week'?'Weekly':'Monthly',`span='${s}';offset=0;render()`,s===span?'primary':'ghost')).join(''))+
 row(btn('<span aria-label="Previous range">‹</span>','offset--;render()'),fmt(start)+' – '+fmt(end,true)+(offset<0?btn('<span aria-label="Next range">›</span>','offset++;render()'):' '))+
 grid(stat(active+'/'+ds.length,'Days logged')+stat(count('exercises')+(count('exercises')===1?' day':' days'),a('exercises').length+(a('exercises').length===1?' exercise':' exercises'))+stat(total(steps).toLocaleString(),'Steps')+stat(total(water).toLocaleString()+' ml','Water')+
 stat(sl.length?hours(Math.round(mean(sl.map(duration)))):'·','Mean sleep per entry')+stat(fe.length?round(mean(fe.map(r=>r.m)))+'/5':'·','Mean mood')+stat(a('care').length,'Self-care entries')+stat(a('todos').filter(r=>r.done).length,'Tasks complete')))+
 card('Daily patterns',plot('Steps',d=>data.steps[d],'steps')+plot('Water',d=>data.water[d],'ml')+plot('Sleep',d=>onDay('sleep',d).length?round(sum(onDay('sleep',d).map(duration))/60):null,'hours')+plot('Mood',d=>onDay('feelings',d).length?round(mean(onDay('feelings',d).map(r=>r.m))):null,'/5')+sub('Lines join recorded days only.'))+
 card('Habit consistency',allHabits().map(h=>{let n=total(d=>Number(done(d).includes(h.id)));return row(esc(h.name),n+(n===1?' day':' days'))+bar(n,ds.length)}).join(''))+
 card('Garden development',sub('Seven-day growth at the start and end of this range')+plants.map((p,i)=>`<div class="item">${thumb(i)}<div>${p[1]}${sub(stageName(growth(i,start))+' → '+stageName(growth(i,end)))}</div></div>`).join(''))+
 card('Personal goals',records('targets',data.targets)+btn('Add goal',"edit('targets')"))+
 card('Weight',grid(stat(w?w.kg+' kg':'·','Most recent')+stat(data.goals.weight?data.goals.weight+' kg':'Unset','Personal target'))+
 (kg.length?`<h3>Change this ${span} · ${round(kg[kg.length-1].kg-kg[0].kg)} kg</h3>`+graph(kg.map(r=>[r.date,r.kg]),'kg'):'')+
 '<h3>All weigh-ins</h3>'+graph(weights.slice().reverse().map(r=>[r.date,r.kg]),'kg')+btn('Add weigh-in',"edit('weight')")+btn('Set target',"show('settings')")+historyPage('weight',weights))+
 card('Exercise history',historyPage('exercises',sorted('exercises'))||sub('No exercises yet.'))
}
function backups(){
 return `<p>Records stay in this browser. Clearing site data can erase them. JSON backups contain private, unencrypted information. Store them somewhere safe.</p>
 <div class="wrap">${btn('Export backup','exportData()','primary')}<label class="ghost">Import backup<input type="file" accept=".json,application/json" onchange="importData(this)"></label></div>`+
 (localStorage.getItem(REC)?`<p>Recovery copy from before the last upgrade or restore</p>${btn('Download copy',"exportData(localStorage.getItem(REC),'moonpetal-recovery')")}${btn('Restore copy','restore(localStorage.getItem(REC))')}`:'')
}
function recoverHabit(id){
 if(settingsDirty)return alert('Save your settings before restoring a habit.')
 save(x=>{x.habits.push(x.archive.find(h=>h.id===id));x.archive=x.archive.filter(h=>h.id!==id)},false)
}
function settings(){
 let p=data.prefs
 return card('Garden & goals',`<form id="preferences" onsubmit="saveSettings(event)">${field('gardenName','Garden name',data.gardenName,'text','required maxlength="70"')}${field('letterName','Name for your welcome letter (optional)',p.letterName||'','text','maxlength="40"')}${pair(field('water','Daily water (ml)',data.goals.water,'number','required min="1"'),field('steps','Daily steps',data.goals.steps,'number','required min="1"'))}${field('weight','Optional weight target (kg)',data.goals.weight||'','number','min="0.01" step="any"')}${check('showWeight','Show weight in the garden',p.showWeight)}${check('affirm','Daily affirmations',p.affirm!==false)}<h3>Cycle estimates</h3>${check('predictions','Show calendar estimates in Log',p.predictions)}${check('irregular','Irregular bleeding or hormonal contraception (pause estimates)',p.irregular)}<p class="warn">${warning}</p>${submit('Save settings')}</form>`)+card('Your records',backups()+btn('Delete all app data','erase()','danger'))+
 (data.archive.length?card('Archived habits',data.archive.map(h=>row(esc(h.name),btn('Restore',`recoverHabit(${h.id})`))).join('')):'')+
 card('About Moonpetal',sub('Version 1.3 · Local garden journal. Seven-day growth responds to records and your current goals. Your open periods are shown through today. Older tasks without dates remain in Log until edited.'))
}
function saveSettings(e){
 e.preventDefault()
 const a=Object.fromEntries(new FormData(e.target))
 save(x=>{
 x.prefs.letterName=a.letterName.trim()
 x.gardenName=a.gardenName.trim()||'Moonpetal';x.goals.water=+a.water;x.goals.steps=+a.steps
 if(a.weight)x.goals.weight=+a.weight;else delete x.goals.weight
 for(let k of ['showWeight','affirm','predictions','irregular'])x.prefs[k]=!!a[k]
 },false)
}
const pages={home:['Garden',garden,'M12 21C2 20 2 11 2 9Q8 9 12 17Q16 9 22 9C22 11 22 20 12 21ZM8 11Q8 7 12 2Q16 7 16 11'],daily:['Log',daily,'M12 3V21M3 12H21M12 2A10 10 0 1 1 11.99 2'],journal:['Journal',journal,'M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20'],progress:['Progress',progress,'M4 19V12H7V19ZM11 19V5H14V19ZM18 19V9H21V19Z'],settings:['More',settings,'M3 6H7M11 6H21M3 12H14M18 12H21M3 18H6M10 18H21M9 4A2 2 0 1 0 9.01 4M16 10A2 2 0 1 0 16.01 10M8 16A2 2 0 1 0 8.01 16']}
function show(id){
 if(settingsDirty&&!confirm('Leave without saving your settings?'))return
 settingsDirty=false;view=id;if(id==='journal'){date=today();month=date.slice(0,7)+'-01'}render();window.scrollTo(0,0);$("main").focus({preventScroll:true})}
function render(){
 const key=document.activeElement?.getAttribute('onclick')
 const wasOpen=document.querySelector('#main details[open]')?.querySelector('summary')?.textContent
 $('top').innerHTML=view==='home'?'':`<h1>${pages[view][0]}</h1><small>Moonpetal</small>`
 $('main').innerHTML=pages[view][1]()
 if(view==='home')paintGarden()
 $('nav').innerHTML=Object.entries(pages).map(([k,p])=>`<button class="navbtn ${view===k?'active':''}" ${view===k?'aria-current="page"':''} onclick="show('${k}')"><svg viewBox="0 0 24 24"><path d="${p[2]}"/></svg>${p[0]}</button>`).join('')
 if(wasOpen)for(const a of document.querySelectorAll('#main details'))if(a.querySelector('summary')?.textContent===wasOpen)a.open=true
 if(key&&$('shade').hidden)Array.from(document.querySelectorAll('main button,nav button')).find(b=>b.getAttribute('onclick')===key)?.focus({preventScroll:true})
}
function boot(){
 try{
 raw=localStorage.getItem(KEY)
 let x=raw===null?blank():JSON.parse(raw),upgrade=!x.schema
 data=prepare(x)
 if(upgrade)persist(data,true)
 render()
 }catch(e){
 $('main').innerHTML=card('Garden paused',sub('Unable to open your records. '+esc(e.message))+btn('Download stored data','exportData()')+'<label>Import a valid backup<input type="file" onchange="importData(this)"></label>'+btn('Try recovery copy','restore(localStorage.getItem(REC))'))
 return
 }
 function refresh(){if(last!==today()&&$('shade').hidden&&view!=='settings'){
 if(date===last){date=today();month=date.slice(0,7)+'-01'}
 last=today();render()
 }}
 window.addEventListener('beforeunload',event=>{
 if(unsaved||settingsDirty){event.preventDefault();event.returnValue=''}
 })
 window.addEventListener('storage',event=>{
 if(event.key===KEY||event.key===null)toast('Data changed in another tab. Reload to see your latest records.')
 })
 document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000)
 if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline cache unavailable'))
}
boot()

