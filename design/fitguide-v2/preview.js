
const $=selector=>document.querySelector(selector)
const {exercises,disclaimer}=module.exports
const byId=Object.fromEntries(exercises.map(e=>[e.id,e]))
const frequent=['0289','0308','0314','0319','0662','0025','0334','0413']
const catalog=[...frequent.map(id=>byId[id]),...exercises.filter(e=>!frequent.includes(e.id))]
const categories=['胸部','背部','肩部','大腿','核心']
const parts=[...new Set(['全部',...categories,...catalog.map(e=>e.category)])]
const equipment=[...new Set(['全部','哑铃','杠铃','自重',...catalog.map(e=>e.equipment)])]
const paths={
 back:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',
 search:'M17 17l5 5M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 bookmark:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4-7 4z',
 slider:'M2 6h5m4 0h11M2 18h11m4 0h5M9 4a2 2 0 1 0 .01 0M15 16a2 2 0 1 0 .01 0',
 library:'M2 10v4m3-8v12m3-10v8m0-4h8m0-4v8m3-10v12m3-8v4',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18m-13 5 3 3 5-5',
 cross:'M6 6l12 12m0-12L6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 check:'M4 12l5 5L20 6', play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8.5v7l5-3.5z'
}
const icon=(key,size=22,filled=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="${filled?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const button=(action,text,cls='',label='')=>`<button data-action="${action}" class="${cls}" ${label?`aria-label="${esc(label)}"`:''}>${text}</button>`
const asset=(e,gif=false)=>'../../assets/exercises-dataset/'+(gif?e.gif:e.image).split('/').slice(-2).join('/')
const img=(e,gif=false)=>`<img alt="${esc(e.name)}" src="${asset(e,gif)}">`
const pad=n=>String(n).padStart(2,'0')
function figure(part){
 const mirror=html=>`${html}<g transform="translate(64 0) scale(-1 1)">${html}</g>`
 const outline=`<path d="M26 2v7L16 14Q8 14 8 26L4 43 1 59l5 2 9-18 3-11 3 11-2 18h13V2" fill="#d5dbd9" stroke="none"/>
 <path d="M26 2v7L16 14Q8 14 8 26L4 43 1 59l5 2 9-18 3-11 3 11-2 18M10 24l8 8m-2-18 8 7M5 43l7-4m8 6 6 5" fill="none"/>`
 const chest=`<path d="M31 21q-7-4-12-1l-3 10q9 5 15 0Z" fill="${part==='胸部'?'#e87661':'#eff2f0'}"/>`
 const shoulder=`<path d="M17 14Q8 13 8 28l8-3 4-9Z" fill="${part==='肩部'?'#e87661':'#c3ceca'}"/>`
 const core=[0,1,2].map(n=>`<rect x="25" y="${34+n*7}" width="6" height="6" rx="2" fill="${part==='核心'?'#e87661':'#e9eeeb'}"/>`).join('')
 const back='<path d="M31 9 18 16 16 30l8 14 7 7Z" fill="#e87661"/><path d="M31 30 18 16m13 14-12 4M31 10v39"/>'
 const thigh='<path d="M12 3q-4 25 6 46l1 12h10l-1-17 4-26V3Z" fill="#d5dbd9"/><path d="M12 12q-1 20 8 33l6-1 4-22Z" fill="#e87661"/><path d="M15 16l10 25m-6 8 8 2"/>'
 return `<svg viewBox="0 0 64 62" stroke="#798682" stroke-width=".86" stroke-linejoin="round" fill="none">${mirror(part==='大腿'?thigh:outline+shoulder+(part==='背部'?back:chest+core))}</svg>`
}
let page='library',part='胸部',gear='哑铃',query='',limit=20,selected='0289',previous='library',offset=0
let chosenFilter=false
let tab=0,animated=true,draft,sets=3,addTo=0
const favorites=new Set(['0314','0334'])
const entry=(id,count=3)=>({id,count})
const sample=()=>[entry('0289'),entry('0308'),entry('0334')]
const plans=[{name:'上肢训练',items:sample().slice(1)}]
let activePlan=0,run=null,timeout
const main=$('main'),overlay=$('#overlay')
const scenes=[['library','找动作'],['detail','看演示'],['add','加入计划'],['plan','查看计划'],['work','记录一组'],['rest','组间休息']]
function toast(text){
 clearTimeout(timeout)
 $('#notice').textContent=text
 timeout=setTimeout(()=>$('#notice').textContent='',1700)
}
function shell(title,content,bottom='',dark=false){
 $('#phone').classList.toggle('dark',dark)
 $('header').innerHTML=(title?button('back',icon('back',26),'square','返回')+`<strong>${esc(title)}</strong>`:'<div class="brand">FitGuide</div>')+'<div class="capsule" aria-hidden="true"><b>•••</b><i></i><span></span></div>'
 main.innerHTML=content
 main.scrollTop=0
 $('footer').innerHTML=bottom
}
function navigation(){
 return `<div class="tabs">${[['library','library','动作库'],['favorites','bookmark','收藏'],['plan','calendar','计划']].map(([key,symbol,label])=>button('go:'+key,icon(symbol,23)+label,page===key?'active':'')).join('')}</div>`
}
function bookmark(e){
 const saved=favorites.has(e.id)
 return button('fav:'+e.id,icon('bookmark',22,saved),'square'+(saved?' saved':''),(saved?'取消收藏':'收藏')+e.name)
}
function row(e){
 return `<div class="row">${button('detail:'+e.id,`${img(e)}<span><strong>${esc(e.name)}</strong><small>${e.equipment} · ${e.primaryMuscles.join('、')}</small></span>`,'item')}${bookmark(e)}</div>`
}
function match(category,device){
 const q=query.trim().toLowerCase()
 return catalog.filter(e=>(category==='全部'||e.category===category)&&(device==='全部'||e.equipment===device)&&[e.name,e.equipment,e.category,...e.primaryMuscles,...e.secondaryMuscles].join(' ').toLowerCase().includes(q))
}
function results(){
 const items=match(part,gear)
 $('#results').innerHTML=`<div class="section"><div><b>${query?'搜索结果':part+'动作'}</b><small>${items.length}</small></div>${button('filter',icon('slider',18)+(gear==='全部'?'筛选':'筛选 · '+gear)+icon('down',15))}</div>`+
 (items.length?items.slice(0,limit).map(row).join('')+(items.length>limit?button('more','加载更多','soft'):''):`<div class="empty">没有符合条件的动作${button('clear','清空筛选')}</div>`)
}
function library(){
 shell('',`<label class="search">${icon('search',20)}<input type="search" id="query" placeholder="搜索动作、器械或肌群" value="${esc(query)}"></label>
 <div class="parts">${categories.map(c=>button('part:'+c,figure(c)+c,part===c?'active':'')).join('')}</div><div id="results"></div>`,navigation())
 $('#query').oninput=e=>{
   query=e.target.value
   if(query&&!chosenFilter){part='全部';gear='全部';document.querySelectorAll('.parts button').forEach(b=>b.classList.remove('active'))}
   limit=20
   results()
 }
 results()
}
function sheet(title,body){
 overlay.innerHTML=`<section role="dialog" aria-label="${esc(title)}" class="sheet"><div class="spread"><h3>${esc(title)}</h3>${button('close',icon('cross'),'square','关闭')}</div>${body}</section>`
}
function filter(){
 const choices=(name,values)=>`<div class="choices">${values.map(v=>button('choose:'+name+':'+v,v,draft[name]===v?'active':'')).join('')}</div>`
 const count=match(draft.part,draft.gear).length
 sheet('筛选动作',`<h4>训练部位</h4>${choices('part',parts)}<h4>器械</h4>${choices('gear',equipment)}
 <div class="spread apply-filter">${button('reset','重置','','重置筛选')}${button('apply',`查看 ${count} 个动作`,'primary')}</div>`)
}
function detail(){
 const e=byId[selected]
 const steps=e.id==='0289'?['仰卧在平凳上，双脚踩稳，双手持哑铃。','将哑铃缓慢下放至胸部两侧。','向上推起，回到起始位置。']:e.steps
 shell('动作详情',`<div class="media">${img(e,animated)}${button('animate',animated?'看静态图':icon('play',16)+'看动图')}</div>
 <div class="spread"><h2>${esc(e.name)}</h2>${bookmark(e)}</div>
 <div class="meta">主练<span>${e.primaryMuscles.join('、')}</span>器械<span>${e.equipment}</span></div>
 <div class="under">${['动作步骤','参与肌群'].map((name,i)=>button('tab:'+i,name,i===tab?'active':'')).join('')}</div>
 <div class="steps">${tab?`<p>主要肌群　${e.primaryMuscles.join('、')}</p><p>次要肌群　${e.secondaryMuscles.join('、')||'无'}</p>`:steps.map((s,i)=>`<p><i>${pad(i+1)}</i>${esc(s)}</p>`).join('')}</div>
 <div class="hint">${disclaimer}<br>${module.exports.attribution}</div>`,button('add',icon('plus')+'加入计划','primary'))
}
function controls(key,value){
 const label={sets:'组数',weight:'重量',reps:'次数'}[key]
 return `<div class="controls">${button('change:'+key+':-1',icon('minus'),'', '减少'+label)}${key==='sets'?`<span>${value}</span>`:`<input type="number" data-key="${key}" value="${value}" min="${key==='weight'?0:1}" step="${key==='weight'?0.5:1}" aria-label="${label}">`}${button('change:'+key+':1',icon('plus'),'','增加'+label)}</div>`
}
function addSheet(){
 const e=byId[selected],plan=plans[addTo],included=plan?.items.some(i=>i.id===selected)
 sheet('加入计划',`<div class="line">${img(e)}<div><h3>${esc(e.name)}</h3><p class="muted">${e.equipment} · ${e.category}</p></div></div>
 <h4>选择计划</h4><select class="choice" id="destination">${plans.map((p,i)=>`<option value="${i}" ${addTo===i?'selected':''}>${esc(p.name)} · ${p.items.length} 个动作</option>`).join('')}<option value="-1" ${addTo<0?'selected':''}>＋ 新建计划</option></select>
 ${!plan?'<input id="newName" maxlength="30" class="choice" placeholder="计划名称" value="我的训练">':''}
 <div class="spread" style="margin:16px 0"><b>训练组数</b>${controls('sets',sets)}</div>
 ${plan&&!included?'<div class="spread"><b>动作顺序</b><select id="order" class="choice" style="width:125px;margin:0"><option>排在第一项</option><option>排在最后</option></select></div>':''}
 ${included?'<p class="muted">此动作已在计划中，可更新组数。</p>':''}
 ${button('save',included?'更新组数':'确认加入','primary')}`)
 $('#destination').onchange=event=>{addTo=+event.target.value;sets=plans[addTo]?.items.find(i=>i.id===selected)?.count||3;addSheet()}
}
function planView(){
 const plan=plans[activePlan],sum=plan.items.reduce((n,item)=>n+item.count,0)
 const options=plans.length>1?`<select id="planSelect" class="choice">${plans.map((p,i)=>`<option value="${i}" ${i===activePlan?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:''
 const list=plan.items.map(({id,count},i)=>{
  const e=byId[id]
  return `<div class="row planrow"><i>${pad(i+1)}</i>${button('detail:'+id,`${img(e)}<span><strong>${esc(e.name)}</strong><small>${e.equipment} · ${e.primaryMuscles.join('、')}</small></span>`,'item')}${button('edit:'+id,count+' 组'+icon('down',15))}</div>`
 }).join('')
 shell('',`<div class="section"><h2>训练计划</h2>${button('go:library',icon('plus',18)+'添加动作')}</div>${options}
 <div class="plan"><div class="spread"><small>我的计划</small>${run&&!run.done?button('resume','继续上次训练'):''}</div><h2>${esc(plan.name)}</h2><small>${plan.items.length} 个动作　/　共 ${sum} 组</small>${button('start',icon('play',21)+'开始训练','primary')}</div>
 <div class="section"><b>动作顺序</b><span class="muted">点组数可调整</span></div>${list}`,navigation())
 if($('#planSelect'))$('#planSelect').onchange=e=>{activePlan=+e.target.value;render()}
}


function start(plan){
 run={name:plan.name,items:plan.items.map(i=>({...i})),pos:0,set:1,weight:10,reps:12,logs:[],end:0,done:false}
}
function current(){return byId[run.items[run.pos].id]}
function complete(){
 run.logs.push({pos:run.pos,set:run.set,weight:run.weight,reps:run.reps})
 if(run.set<run.items[run.pos].count)run.set++
 else if(run.pos<run.items.length-1){
   run.pos++
   run.set=1
   run.weight=0
   run.reps=10
 }else{
   run.done=true
   return go('summary')
 }
 run.end=Date.now()+60000
 go('rest')
}
function undo(){
 const last=run.logs.pop()
 if(!last)return
 Object.assign(run,last,{done:false,end:0})
 go('work')
}
function remaining(){
 const secs=Math.max(0,Math.ceil((run.end-Date.now())/1000))
 return pad(Math.floor(secs/60))+':'+pad(secs%60)
}
const recordText=l=>(l.weight?l.weight+' kg × ':'')+l.reps+' 次'
function workout(){
 const r=run,e=current(),item=r.items[r.pos],next=r.items[r.pos+1]
 const meter=`<div class="meter">${r.items.map((v,i)=>`<span class="${i<=r.pos?'active':''}"></span>`).join('')}</div>`
 const last=r.logs.at(-1)
 const bar=last?`<div class="line log"><i>${icon('check',16)}</i>${last.pos===r.pos?'第 '+last.set+' 组':'上一组'}　${recordText(last)}${button('undo','撤销')}</div>`:''
 const nextName=next?byId[next.id].name:'完成训练'
 if(page==='summary'){
   shell(r.name,`<div class="work"><div class="check">${icon('check',38)}</div><h2>训练完成</h2><small>${r.items.length} 个动作 · ${r.logs.length} 组</small>
   ${r.items.map((it,i)=>`<div class="log"><b>${esc(byId[it.id].name)}</b><p>${r.logs.filter(l=>l.pos===i).map(recordText).join('　')}</p></div>`).join('')}${button('undo','撤销最后一组')}</div>`,button('go:plan','返回计划','primary'),true)
 }else if(page==='rest'){
  shell(r.name,`<div class="work">${meter}<small>已完成 ${r.logs.length} 组</small><h2>组间休息</h2><div class="clock">${remaining()}</div>
   <div class="pair">${button('time:-15','− 15 秒','soft')}${button('time:15','＋ 15 秒','soft')}</div>${bar}
   <div class="next"><small>接下来</small><b>${esc(e.name)} · 第 ${r.set} 组</b></div></div>`,button('skip','跳过休息'+icon('right'),'primary'),true)
 }else{
   shell(r.name,`<div class="work">${meter}<small>动作 ${r.pos+1} / ${r.items.length}</small>
   <div class="spread"><h2>${esc(e.name)}</h2>${button('demo',icon('play',21)+'看演示')}</div>
   <div class="counter"><b>${pad(r.set)}</b> / ${pad(item.count)} 组</div>
   <div class="pair"><div>${e.equipment==='哑铃'?'单只重量':'重量'} kg${controls('weight',r.weight)}</div><div>次数${controls('reps',r.reps)}</div></div>${bar}
   <div class="next"><small>${next?'下一个动作':'最后一个动作'}</small><b>${esc(nextName)}</b></div></div>`,button('complete',icon('check',26)+'完成本组','primary'),true)
 }
}
setInterval(()=>{
 if(page==='rest'){
   if(run.end<=Date.now())go('work')
   else $('.clock').textContent=remaining()
 }
},250)
function highlight(key){
 $('#scenes').innerHTML=scenes.map(([name,title],i)=>button('scene:'+name,`<i>${pad(i+1)}</i>${title}`,name===key?'active':'')).join('')
}
function render(){
 overlay.innerHTML=''
 highlight(page)
 if(page==='library')library()
 if(page==='favorites')shell('',`<div class="section"><h2>我的收藏</h2><span class="muted">${favorites.size} 个动作</span></div>`+([...favorites].reverse().map(id=>row(byId[id])).join('')||`<div class="empty">还没有收藏${button('go:library','去动作库看看')}</div>`),navigation())
 if(page==='detail')detail()
 if(page==='plan')planView()
 if(['work','rest','summary'].includes(page))workout()
}
function go(key){
 page=key
 render()
}
function openAdd(){
 addTo=activePlan
 sets=plans[addTo].items.find(i=>i.id===selected)?.count||3
 addSheet()
 highlight('add')
}
function scene(key){
 chosenFilter=false;part='胸部';gear='哑铃';query='';limit=20;tab=0;animated=true;previous='library';offset=0;selected='0289'
 if(['work','rest'].includes(key)){
   start({name:'上肢训练',items:sample()})
   complete()
   if(key==='work'){run.end=0;go('work')}
 }else if(key==='add'){
   go('detail')
   openAdd()
 }else go(key)
}
function adjust(key,v){
 if(key==='weight')run.weight=Math.min(999,Math.max(0,Math.round(v*2)/2))
 if(key==='reps')run.reps=Math.min(999,Math.max(1,Math.round(v)))
 if(key==='sets')sets=Math.min(99,Math.max(1,v))
 if(key==='sets')$('.controls span').textContent=sets
 else document.querySelector(`[data-key="${key}"]`).value=run[key]
}
document.addEventListener('change',({target})=>{
 if(target.dataset.key)adjust(target.dataset.key,Number(target.value))
})
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-action]')
 if(!target&&event.target!==overlay)return
 const [action,value,extra]=(target?.dataset.action||'close').split(':')
 $('#notice').textContent=''
 switch(action){
  case 'scene':scene(value);break
  case 'go':go(value);break
  case 'close':overlay.innerHTML='';highlight(page);break
  case 'back':
    if(page==='detail'){go(previous);main.scrollTop=offset}
    else go('plan')
    break
  case 'detail':
    previous=page;offset=main.scrollTop;selected=value;tab=0;animated=true;go('detail');break
  case 'more':limit+=30;results();break
  case 'fav':
    if(favorites.has(value))favorites.delete(value)
    else favorites.add(value)
    if(page==='favorites'){const top=main.scrollTop;render();main.scrollTop=top}
    else target.outerHTML=bookmark(byId[value])
    toast(favorites.has(value)?'已收藏':'已取消收藏')
    break
  case 'part':
    chosenFilter=true;part=part===value?'全部':value;limit=20;render();break
  case 'filter':draft={part,gear};filter();break
  case 'reset':draft={part:'全部',gear:'全部'};filter();break
  case 'choose':{
    const top=$('.sheet').scrollTop
    draft[value]=extra;filter();$('.sheet').scrollTop=top
    break
  }
  case 'clear':part=gear='全部';query='';limit=20;render();break
  case 'apply':chosenFilter=true;part=draft.part;gear=draft.gear;limit=20;render();break
  case 'tab':tab=+value;detail();break
  case 'animate':animated=!animated;detail();break
  case 'add':openAdd();break
  case 'edit':selected=value;openAdd();break
  case 'change':adjust(value,(value==='sets'?sets:run[value])+(value==='weight'?0.5:1)*Number(extra));break
  case 'save':{
    if(addTo<0){
      const name=$('#newName').value.trim()
      if(!name)return toast('请填写计划名称')
      addTo=plans.push({name,items:[]})-1
    }
    activePlan=addTo
    const items=plans[activePlan].items,ex=items.find(item=>item.id===selected)
    if(ex)ex.count=sets
    else if($('#order')?.selectedIndex)items.push(entry(selected,sets))
    else items.unshift(entry(selected,sets))
    go('plan')
    toast(ex?'已更新组数':'已加入计划')
    break
  }
  case 'start':
    if(run&&!run.done)sheet('已有未结束的训练',`<p class="muted">重新开始会清除本次训练记录。</p>${button('resume','继续上次训练','primary')}${button('restart','重新开始','soft')}`)
    else{start(plans[activePlan]);go('work')}
    break
  case 'restart':start(plans[activePlan]);go('work');break
  case 'resume':go(run.end>Date.now()?'rest':'work');break
  case 'demo':sheet(current().name,`<div class="media">${img(current(),true)}</div>${button('close','返回训练','primary')}`);break
  case 'complete':complete();break
  case 'undo':undo();break
  case 'time':run.end+=Number(value)*1000;break
  case 'skip':run.end=0;go('work');break
 }
})
render()
