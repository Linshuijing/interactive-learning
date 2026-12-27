(()=>{
const $=s=>document.querySelector(s),main=$('#exam')
const teacher=location.pathname==='/exam.html'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const href=(to,text)=>`<a href="#${to}">${esc(text)}</a>`
const button=(op,label,primary=false)=>`<button data-op="${op}" class="${primary?'action':''}">${label}</button>`
const name=q=>q.year+' 年第 '+q.number+' 题'
const years=[2026,2025,2024,2023,2022,2021,2020]
let index=[],runs=[],draft,run,pos=0,token=0,locked=false,timer,route,report,mode,loaded={}
const get=id=>index.find(q=>q.id===id)
const info=id=>report.rows.find(q=>q.id===id)
const status=t=>{$('#status').textContent=t}
const score=a=>a.teacher??a.auto??a.self
const strScore=(a,q)=>(score(a)??'待评')+' / '+q.points+(a.teacher!=null?' · 教师':a.self!=null?' · 自评':'')
async function post(op,body={}){
 const r=await fetch('exams/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error(r.status===409?'其他页面已更新，请刷新后重试。':'请求失败，请检查本地服务。')
 return r.json()
}
async function json(file){
 const r=await fetch(file)
 if(!r.ok)throw Error('原卷资料未就绪，请从开发中心检查本地题源。')
 return r.json()
}
const date=ts=>new Date(ts).toLocaleString('zh-CN',{hour12:false})
const draftKey=()=> 'physics.original.v1.'+route
function save(){
 try{localStorage.setItem(draftKey(),JSON.stringify(draft))}catch{status('浏览器无法保存草稿，请勿刷新。')}
}
function history(){
 return [...runs].reverse().map(r=>{
  const t=ExamCore.totals(r,index),ids=Object.keys(r.items)
  const questions=ids.filter(id=>r.items[id].ask&&!r.items[id].reply)
  const title=r.mode==='mock'?get(ids[0]).year+' 年整卷':r.mode==='single'?name(get(ids[0])):ids.length+' 题专项'
  return `<div class="line">${href('result/'+r.id,title+'　'+t.earned+' / '+t.possible+' 分')}　${t.pending?'待评 '+t.pending+' 题':''} ${t.self?'含自评 '+t.self+' 题':''} ${questions.length?'待答疑 '+questions.length+' 题':''}<small>${date(r.at)}　${ids.filter(id=>r.items[id].reply).length} 条教师回复</small></div>`
 }).join('')||'<p>暂无原卷提交记录。</p>'
}
function cards(rows){
 return rows.map(q=>`<div class="line">${href(q.id,name(q)+'　'+q.concept)}　${q.type}　${q.points} 分　${q.attempts?href('result/'+q.last+'/'+q.id,'看记录'):'未做'}<small>${q.model} · ${q.method}　${esc(q.reason)} ${q.pending?'待评':q.attempts?'上次 '+q.score+' 分　复习日 '+new Date(q.due).toLocaleDateString('zh-CN'):''}</small></div>`).join('')||'<p>暂无匹配题目。</p>'
}
function heat(){
 const topics=[...new Set(index.map(q=>q.topic))]
 return `<h2>七年考频</h2><small>按主模块计题，每题只计一次。点击数字查看当年题目。</small><div class="scroll"><table><thead><tr><th>主模块</th>${years.map(y=>'<th>'+y+'</th>').join('')}<th>总题数</th></tr></thead><tbody>${topics.map((t,i)=>`<tr><th>${t}</th>${years.map(y=>{
 const count=index.filter(q=>q.year===y&&q.topic===t).length
 return `<td data-level="${count>=5?3:count>=2?2:1}"><a class="cell" href="#slice/${i}/${y}">${count}</a></td>`
 }).join('')}<td>${index.filter(q=>q.topic===t).length}</td></tr>`).join('')}</tbody></table></div>`
}
function analysis(){
 const done=report.rows.filter(q=>q.attempts&&!q.pending)
 const reasons=ExamCore.reasons.map(r=>[r,done.filter(q=>q.reason===r).length]).filter(v=>v[1]).sort((a,b)=>b[1]-a[1])
 const weak=[...curriculum.units,...paperModels.map(f=>({model:true,id:f.unit,title:'模型 · '+f.title,questions:f.ids}))].map(u=>{
  const seen=done.filter(q=>u.questions.includes(q.id))
  return {u,seen,wrong:seen.filter(q=>!q.streak)}
 }).filter(x=>x.seen.length).sort((a,b)=>b.wrong.length-a.wrong.length)
 return `<h2>知识点与模型诊断</h2><p>${reasons.map(([r,n])=>r+' '+n+' 题').join('　')||'提交后可标记错因，区分知识、读题、方向和运算问题。'}</p><small>同一道题可关联多个单元。统计最近一次有评分的作答，含自评。答错、没把握或标了错因的题优先复习。</small>
 ${weak.map(({u,seen,wrong})=>`<div class="line">${teacher?u.title:'<a href="library.html#'+u.id+'">'+u.title+'</a>'}　已评 ${seen.length} 题　需巩固 ${wrong.length} 题 <div class="rail">${wrong.map(q=>href('result/'+q.last+'/'+q.id,name(q))).join('')}</div></div>`).join('')}`
}
function home(){
 if(teacher)return '<h1>原卷批阅与答疑</h1><p>打开答卷，选择待评题或学生提问。老师评分优先于自评。</p>'+history()+analysis()
 const drafts=[]
 try{for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)
  if(!k.startsWith('physics.original.v1.'))continue
  const d=JSON.parse(localStorage.getItem(k))
  if(d&&!runs.some(r=>r.id===d.id)&&get(d.ids[0]))drafts.push(href(esc(k.slice('physics.original.v1.'.length)),'继续 '+name(get(d.ids[0]))+' 等 '+d.ids.length+' 题'))
 }}catch{}
 return `<div class="meta">山东卷　/　2020 — 2026</div><h1>原卷练习</h1>
 ${drafts.length?'<div class="rail">'+drafts.join('')+'</div>':''}
 <p>${report.rows.filter(q=>q.attempts).length} / ${index.length} 题已交卷　·　${report.due.length} 题到期　·　${report.rows.filter(q=>q.pending).length} 题待评</p>
 <div class="rail">${href('review','复习与诊断 →')}${href('history','历史与批阅 →')}<a href="library.html#papers">按条件筛题 →</a></div>
 <h2>按年份练习</h2><p class="sheet">每卷 18 题，满分 100 分。模拟限时 90 分钟，到时交卷。单题练习不限时。</p>
 ${years.map(y=>`<div class="line"><div class="rail">${href('year/'+y,y+' 年　逐题选练')}${href('mock/'+y,'整卷模拟 →')}<small>已提交 ${report.rows.filter(q=>q.year===y&&q.attempts).length} / 18</small></div></div>`).join('')}
 ${heat()}<p><small>题面和参考解析来自快易知公开卷，选择题答案对照 GitHub 历年高考物理卷。本站为本机练习版，非官方评分。原卷与改编题分开记录。</small></p>`
}
function review(){
 return `<h1>复习与诊断</h1><p>错题次日复习，连续独立答对后按 3、7、14、30 天拉开间隔。先做已到期题，再尝试考点或模型相同的新题。</p>
 <h2>建议练习</h2>${report.next.length?href('set/'+report.next.map(q=>q.id).join(','),'开始这组 '+report.next.length+' 题 →'):''}${cards(report.next)}
 <h2>已到期</h2>${cards(report.due)}<h2>待复盘与待评</h2>${cards(report.todo.filter(q=>!report.due.includes(q)).concat(report.rows.filter(q=>q.pending)))}
 ${analysis()}`
}
function tick(){
 const left=Math.max(0,Math.ceil((draft.started+5400000-Date.now())/1000))
 $('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 if(!left&&!locked){clearInterval(timer);main.querySelectorAll('input,textarea,button').forEach(b=>b.disabled=true);submit(true)}
}
function start(ids){
 draft={id:crypto.randomUUID(),mode,started:Date.now(),ids,items:Object.fromEntries(ids.map(id=>[id,{answer:'',unsure:false}]))}
 save();draw()
 if(mode==='mock'){timer=setInterval(tick,1000);tick()}
}
function numberStyle(a,q){
 if(!run)return a.answer.trim()?'filled':''
 return score(a)===q.points&&!a.unsure?'filled':'miss'
}
function draw(){
 const state=run||draft,ids=Object.keys(state.items),id=ids[pos],q=get(id),a=state.items[id],paper=loaded[q.year][id]
 const choice=!!paper.key
 const summary=run&&ExamCore.totals(run,index)
 const answer=choice?paper.options.map((o,i)=>{
  const letter='ABCD'[i]
  return `<label class="option"><input type="${q.type==='单选'?'radio':'checkbox'}" name="choice" value="${letter}" ${a.answer.includes(letter)?'checked':''} ${run?'disabled':''}><b>${letter}</b><div>${o}</div></label>`
 }).join(''):run?'<div class="output">我的作答　'+esc(a.answer||'未作答')+'</div>':`<label>写出答案及主要步骤，作图可在纸上完成<textarea id="work" maxlength="2400">${esc(a.answer)}</textarea></label>`
 const controls=`<div class="rail">${pos?button('prev','上一题'):''}${pos+1<ids.length?button('next','下一题',true):run?href('history','返回记录'):button('submit','交卷',true)}</div>`
 main.innerHTML=`<div class="grid"><article><div class="meta">${name(q)}　/　${q.type}　·　${q.points} 分</div>
 ${!teacher&&(!draft||draft.mode!=='mock')?'<a class="paper-upload" href="photos.html#source='+id+'">交这题的手写作答 →</a>':''}<div class="problem">${paper.body}${answer}</div>
 ${run?feedback(q,a,paper):'<label class="check"><input type="checkbox" id="unsure" '+(a.unsure?'checked':'')+'>这道题没把握</label>'}
 ${controls}</article><section class="side">
 ${run?`<b>已得 ${summary.earned} / ${summary.possible} 分</b><br><small>待评 ${summary.pending} 题 · 自评 ${summary.self} 题</small>`:'<b id="count"></b>'}
 <div class="numbers">${ids.map((k,i)=>`<button data-pos="${i}" class="${i===pos?'now ':''}${numberStyle(state.items[k],get(k))}" aria-label="第 ${get(k).number} 题">${state.mode==='set'?i+1:get(k).number}</button>`).join('')}</div>
 ${run?'<small>橙色表示未满分、存疑或待评</small>':(pos+1<ids.length?button('submit','交卷'):'')+'<small> 自动保存到本机</small>'}
 </section></div>`
 if(!run)count()
 window.scrollTo(0,0)
}
function count(){
 const a=Object.values(draft.items)
 $('#count').textContent='已答 '+a.filter(x=>x.answer.trim()).length+' / '+a.length
 main.querySelector('.now').classList.toggle('filled',!!a[pos].answer.trim())
}
function feedback(q,a,paper){
 const model=paperModels.find(f=>f.ids.includes(q.id))
 const units=curriculum.units.filter(u=>u.questions.includes(q.id))
 const value=teacher?a.teacher:a.self
 const extra=[...a.answer].filter(c=>!paper.key.includes(c)).join('、')
 const missed=[...paper.key].filter(c=>!a.answer.includes(c)).join('、')
 const feedbackText=!a.answer?'未作答。':(extra?'错选 '+extra+'。':'')+(missed?'漏选 '+missed+'。':'')+(a.auto===2?'已选项均正确，按原卷规则得 2 分。':'逐项对照解析，检查成立条件。')
 return `<div class="answer"><b>本题 ${strScore(a,q)}</b>　${paper.key?'参考选项 '+paper.key:''} ${a.unsure?' · 没把握':''}
 ${paper.key&&a.answer!==paper.key?'<p>'+feedbackText+'</p>':''}
 ${a.ask?'<p>学生提问　'+esc(a.ask)+'</p>':''}${a.reply?'<p>老师回复　'+esc(a.reply)+'</p>':''}</div>
 <h2>参考解析</h2><p>${model.title}　·　${model.condition}</p><div class="solution">${paper.solution}</div>
 ${q.id==='sd-2026-13'?'<p>第 3 问的不同转载读数为 0.56 或 0.57，请结合图线取值复核。</p>':''}
 <div class="rail"><a href="${esc(q.source)}" target="_blank" rel="noopener">快易知 · 原页 ↗</a>${teacher?'':'<a href="library.html#'+q.id+'">本题讲解与同类题</a>'+units.map(u=>'<a href="library.html#'+u.id+'">'+u.title+'</a>').join('')}</div>
 <h2>${teacher?'批阅与回复':'复盘与提问'}</h2>
 ${a.auto==null?`<label>${teacher?'老师评分':'对照解析自评'}（0 至 ${q.points}）<input id="points" type="number" min="0" max="${q.points}" step="1" value="${value??''}"></label>`:''}
 ${teacher?'错因　'+esc(a.reason||'未标记'):`<label>错因　<select id="reason"><option value="">未标记</option>${ExamCore.reasons.map(r=>'<option '+(a.reason===r?'selected':'')+'>'+r+'</option>').join('')}</select></label>`}
 <label>${teacher?'给学生的回复':'想请老师讲解的地方'}<textarea id="comment" maxlength="800">${esc(teacher?a.reply:a.ask)}</textarea></label>
 ${button('mark',teacher?'保存批阅':'保存复盘',true)} <small role="status" id="saved"></small>
 <div class="rail">${teacher?'':href(q.id,'单独重练')}${teacher?'':href('review','复习计划')}</div>`
}
async function submit(expired=false){
 if(locked||run||!draft)return
 if(!expired&&Object.values(draft.items).some(a=>!a.answer.trim())&&!confirm('还有题目未作答，确定交卷吗？'))return
 const key=draftKey(),current=token
 locked=true
 try{
  const result=await post('submit',draft)
  try{localStorage.removeItem(key)}catch{}
  if(current===token)location.replace('#result/'+result.id)
 }catch(e){
  status(e.message+' 草稿保留，点击重试交卷。')
  if(expired)main.innerHTML=button('submit','重试交卷',true)
 }finally{locked=false}
}
async function mark(){
 const question=Object.keys(run.items)[pos],raw=$('#points')?.value
 if($('#points')&&!$('#points').checkValidity()){status('请填入范围内的整数分数。');return}
 const data={id:run.id,question,version:run.version,text:$('#comment').value.trim(),score:raw?Number(raw):null,reason:$('#reason')?.value||''}
 locked=true
 const current=token
 try{
  const result=await post(teacher?'mark':'reflect',data)
  if(current===token){run=result;draw();$('#saved').textContent='已保存';$('#saved').scrollIntoView({block:'center'})}
 }catch(e){status(e.message)}finally{locked=false}
}
async function render(){
 const current=++token
 clearInterval(timer);$('#clock').textContent='';status('')
 route=location.hash.slice(1)
 const [part,id,focus]=route.split('/')
 draft=null;run=null;pos=0
 main.textContent='正在加载…'
 try{
  const data=await post('history')
  if(current!==token)return
  runs=data;report=ExamCore.digest(index,runs)
  let ids
  if(part==='result'){
   run=runs.find(r=>r.id===id)
   if(!run)throw Error('未找到这份答卷。')
   ids=Object.keys(run.items);pos=Math.max(0,ids.indexOf(focus))
  }else if(part==='history')main.innerHTML='<h1>原卷记录</h1>'+history()
  else if(teacher)main.innerHTML=home()
  else if(part==='review')main.innerHTML=review()
  else if(part==='year')main.innerHTML='<h1>'+esc(id)+' 年山东物理</h1>'+cards(report.rows.filter(q=>String(q.year)===id))
  else if(part==='slice'){
   const t=[...new Set(index.map(q=>q.topic))][id]
   main.innerHTML='<h1>'+esc(t)+' · '+esc(focus)+'</h1>'+cards(report.rows.filter(q=>q.topic===t&&String(q.year)===focus))
  }else if(get(part)||part==='mock'||part==='set'){
   mode=get(part)?'single':part
   ids=mode==='single'?[part]:mode==='mock'?index.filter(q=>String(q.year)===id).map(q=>q.id):id.split(',')
   if(!ids.length||ids.length>18||new Set(ids).size!==ids.length||!ids.every(get))throw Error('选题无效。')
   try{draft=JSON.parse(localStorage.getItem(draftKey()))}catch{}
   if(draft&&runs.some(r=>r.id===draft.id))draft=null
  }else main.innerHTML=home()
  if(!ids)return
  await Promise.all([...new Set(ids.map(k=>get(k).year))].map(async y=>{loaded[y]??=await json('paper-'+y+'.json')}))
  if(current!==token)return
  if(run)draw()
  else if(draft){
   pos=Math.max(0,ids.findIndex(k=>!draft.items[k].answer.trim()))
   draw()
   if(mode==='mock'){timer=setInterval(tick,1000);tick()}
  }else if(mode==='mock'){
   main.innerHTML=`<h1>${esc(id)} 年山东物理模拟</h1><p>18 题 · 100 分 · 90 分钟。选择题自动计分，实验和计算题交卷后自评或由老师批阅。中途离开仍计时，到期在页面打开时自动交卷。请备好草稿纸。</p>${button('begin','开始计时',true)}`
   $('[data-op=begin]').onclick=()=>start(ids)
  }else start(ids)
 }catch(e){if(current===token){status(e.message);main.innerHTML=href('','返回原卷首页')}}
}
main.addEventListener('input',e=>{
 if(!draft||run||locked)return
 const a=Object.values(draft.items)[pos]
 if(e.target.name==='choice')a.answer=[...main.querySelectorAll('[name=choice]:checked')].map(x=>x.value).join('')
 if(e.target.id==='work')a.answer=e.target.value
 if(e.target.id==='unsure')a.unsure=e.target.checked
 save();count()
})
main.addEventListener('click',e=>{
 if(e.target.tagName==='IMG'){e.preventDefault();e.target.classList.toggle('large');return}
 const b=e.target.closest('button')
 if(!b||locked)return
 const op=b.dataset.op
 if(op==='submit')return submit()
 if(op==='mark')return mark()
 if(op==='next'||op==='prev'||b.dataset.pos!=null){
  pos=b.dataset.pos!=null?Number(b.dataset.pos):pos+(op==='next'?1:-1)
  draw()
 }
})
$('#nav').innerHTML=teacher?'<a href="/">学生作业</a>'+href('','原卷批阅'):href('','选卷')+href('review','复习')+href('history','记录')+'<a href="library.html">文库</a><a href="index.html">首页</a>'
json('shandong-index.json').then(data=>{
 index=data.map(q=>({...q,family:paperModels.find(f=>f.ids.includes(q.id))?.title}));addEventListener('hashchange',render);addEventListener('pageshow',e=>{if(e.persisted)render()});render()
}).catch(e=>status(e.message))
})()
