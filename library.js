(()=>{
const {units,subjects,experiments,books}=curriculum
const $=s=>document.querySelector(s)
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(id,title)=>`<a href="#${id}">${escape(title)}</a>`
const unit=id=>units.find(u=>u.id===id)
const family=id=>paperModels.find(f=>f.ids.includes(id))
const titleOf=id=>id.slice(3,7)+' 山东 · 第 '+Number(id.slice(-2))+' 题'
const explain={'sd-2024-03':'gate','sd-2023-06':'bus','sd-2023-08':'towing'}
const worked=guideRoutes(guides,units)
const caseById=new Map(advancedCases.map(([id,...parts])=>[id,parts]))
function lesson(u){
 const guide=Object.hasOwn(guides,u.id)&&guides[u.id]
 if(guide)return {id:u.id,unit:u.id,title:u.title,guide,quick:guide.quick,
  sections:guide.parts.map(p=>[p.h,p.text]),extra:caseById.get(u.id),...guide.practice}
 const [title,explanation,example]=readings[u.id]
 const sections=[[title,explanation],['基础辨析',example]]
 const entry=caseById.get(u.id)
 if(entry){
  const [question,solution,error,ask,answer]=entry
  sections.push(['进阶例题 · 原创',question],['推理与计算',solution],['容易漏掉的条件',error])
  return {id:u.id,unit:u.id,title:u.title,quick:u.goal,sections,ask,answer}
 }
 return {id:u.id,unit:u.id,title:u.title,quick:u.goal,sections}
}
const articles=units.flatMap(u=>[
 lesson(u),
 ...chapters.filter(c=>c.unit===u.id)
])
const labs=experiments.map((e,i)=>({id:'lab-'+(i+1),unit:e.unit,title:e.title,ask:labChecks[i][0],answer:labChecks[i][1],quick:e.goal,sections:['怎样操作','怎样处理数据','误差从哪里来'].map((h,j)=>[h,labNotes[i][j]])}))
const tools=methods.map(m=>({...m,quick:m.idea,sections:[['推理示例',m.worked]]}))
const all=[...articles,...labs,...tools]
const find=id=>all.find(a=>a.id===id)
const groups=[...subjects.map(s=>({...s,items:articles.filter(a=>unit(a.unit).group===s.id)})),{id:'methods',title:'数学工具与解题专题',items:tools},{id:'labs',title:'实验手册',items:labs}]
const key='physics.reader.v1'
let db={},sources=[],progress,route='',filter={},warning=''
try{db=JSON.parse(localStorage.getItem(key))||{}}catch{warning='无法读取本地笔记'}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));return true}
 catch{warning='本地存储不可用，改动仅在本页保留';return false}
}
function row(id,title,sub=''){
 return `<div class="line">${link(id,title)}${sub?'<small>'+escape(sub)+'</small>':''}</div>`
}
const list=items=>items.map(a=>row(a.id,a.title,a.guide?a.quick:a.ask?'含自测':a.quick)).join('')
const refs=ids=>`<div class="rail">${[...new Set(ids)].map(id=>link(id,find(id).title)).join('')}</div>`
function tree(){
 const term=$('#find').value.trim().toLowerCase()
 const hits=a=>[a.title,a.quick,...a.sections.flat(),a.ask,a.hint,a.answer,...(a.extra||[]),...(unit(a.unit)?.points||[]),db[a.id]?.note].join(' ').toLowerCase().includes(term)
 $('#tree').innerHTML=groups.map(g=>{
  const items=g.items.filter(hits)
  if(!items.length)return ''
  return `<details ${term||items.some(a=>a.id===route)||route===g.id?'open':''}><summary>${g.title}　${items.length}</summary>${items.map(a=>link(a.id,a.title)).join('')}</details>`
 }).join('')+(term?sources.filter(q=>[q.id,q.concept,q.method,q.model,titleOf(q.id),family(q.id)?.title].join(' ').toLowerCase().includes(term)).map(q=>link(q.id,titleOf(q.id)+' · '+q.concept)).join(''):'')
 if(!$('#tree').innerHTML)$('#tree').textContent='没有匹配项，试试更短的词。'
 document.querySelectorAll('header nav a,#tree a').forEach(a=>{
  const g=groups.find(g=>g.items.includes(find(route)))
  const tab=g?(subjects.some(s=>s.id===g.id)?'contents':g.id):route.startsWith('sd-')?'papers':route
  if(a.hash==='#'+(a.closest('nav')?tab:route))a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
}
function contents(){
 return `<div class="meta">高中物理　 /　山东卷</div><h1>知识文库</h1>
 <p class="lead">从一个问题读起，或顺着章节复习。</p>
 <div class="quick">${find(db.last)?'上次读到　'+link(db.last,find(db.last).title)+'<br>':''}推荐精讲　${link('friction','同速时，摩擦力就一定为零吗？')}
 <div class="rail">${link('forces','力与运动 · 全章')}${link('field','圆环缺口处的电场')}${link('firstLaw','等温和绝热')}</div>
 <div class="rail">${link('gate','木板过点 · 2024')}${link('bus','公交进站 · 2023')}${link('towing','小车脱绳 · 2023')}</div></div>
 <p class="rail"><a href="exam.html">七年原卷与模考</a><a href="knowledge.html">按教材、先修关系查找</a>${link('models','物理模型')}${link('desk','笔记与复习')}</p>
 ${groups.map((g,i)=>`<h2>${String(i+1).padStart(2,'0')}　${g.title}</h2><small>${g.question||g.items.length+' 篇'}</small><div class="rail">${g.items.map(a=>link(a.id,a.title)).join('')}</div>`).join('')}`
}
const entry=id=>progress.entries.find(e=>e.id===id)
function questionLine(id){
 const q=sources.find(q=>q.id===id),e=entry(id)
 const routes=worked.get(id)||[]
 const links=routes.map(p=>link(p.route,routes.length===1?'看本题推导':p.topic+'推导')).join('')
 return `<div class="line" data-question="${id}">${link(id,titleOf(id)+'　'+(q?.concept||''))}<small>原卷 · ${escape(q?.method||'')}${e?'　改编练习 · '+escape(e.status):''}</small><div class="rail"><a href="exam.html#${id}">做原卷</a>${e?study.practice(e.i,'改编练习'):''}${links}${explain[id]?link(explain[id],'阅读精讲'):''}</div></div>`
}
function paragraphs(body){
 return body.split('\n').map(s=>s.startsWith('=')?
  '<div class="derivation">'+escape(s.slice(1))+'</div>':'<p>'+escape(s)+'</p>').join('')
}
function extraCase(a){
 if(!a.extra)return ''
 const [question,solution,error,ask,answer]=a.extra
 return `<details><summary>再看一道原创例题</summary>${paragraphs(question)}
 <details><summary>解法与易错点</summary>${paragraphs(solution)}${paragraphs(error)}</details>
 <h3>变一个条件</h3>${paragraphs(ask)}
 <details><summary>核对答案</summary>${paragraphs(answer)}</details></details>`
}
function guideBody(a){
 const parts=a.guide.parts
 return `<div class="guide">
 <p class="lead">${escape(a.quick)}</p>
 <details class="jump"><summary>跳到本讲的某一步</summary>
 ${parts.map((p,i)=>link(a.id+'/'+(p.source||i+1),p.h)).join('')}
 ${link(a.id+'/try','独立变式')}</details>
 ${parts.map((p,i)=>`<section data-step="${p.source||i+1}">
 <h2>${escape(p.h)}</h2>
 ${p.source?`<div class="origin">${titleOf(p.source)}　<a href="exam.html#${p.source}">打开原题与题图 ↗</a></div>`:''}
 ${p.figure?guideFigure(p.figure):''}${paragraphs(p.text)}
 </section>`).join('')}
 <section data-step="try"><h2>独立变式 · 原创</h2>${paragraphs(a.ask)}
 <details><summary>给我一点提示</summary>${paragraphs(a.hint)}</details>
 <details><summary>核对推理与结果</summary>${paragraphs(a.answer)}</details>${extraCase(a)}</section></div>`
}
function article(a){
 const u=unit(a.unit),group=groups.find(g=>g.items.includes(a)),i=group.items.indexOf(a)
 const related=a.units||[a.unit]
 const fixed=Object.keys(explain).find(id=>explain[id]===a.id)
 const questions=fixed?[fixed]:[...new Set(related.flatMap(id=>unit(id).questions))].sort((x,y)=>Number(!!entry(y))-Number(!!entry(x)))
 if(labs.includes(a))questions.sort((x,y)=>Number(y.endsWith('-13')||y.endsWith('-14'))-Number(x.endsWith('-13')||x.endsWith('-14')))
 const adjacent=[...related,...(u?.prior||[]),...chapters.filter(c=>c.unit===a.unit).map(c=>c.id),...labs.filter(l=>l.unit===a.unit).map(l=>l.id),...methods.filter(m=>m.units.includes(a.unit)).map(m=>m.id)].filter(id=>id!==a.id)
 const saved=db[a.id]||{}
 db.last=a.id;save()
 return `<div class="meta">${link('contents','文库')}　/　${group.title}　${u?books[u.book][0]+' · '+books[u.book][u.topic]:''}</div>
 <h1>${a.title}</h1><div class="rail"><button id="star" aria-pressed="${!!saved.star}">${saved.star?'已收藏':'收藏本文'}</button>${link('desk','我的复习')}${u?'<a href="knowledge.html#unit/'+u.id+'">单元地图</a>':''}</div>
 ${a.guide?guideBody(a):`<div class="quick"><b>快速复习</b><p>${a.quick}</p></div>${formulaFor(a.id)}${lessonFigure(a.id)}
 ${a.sections.map(([heading,body,math])=>`<h2>${heading}</h2><p>${body}</p>${math?'<div class="math">'+math+'</div>':''}`).join('')}
 ${a.ask?`<h2>合上解析，自己试试</h2><p>${a.ask}</p><details><summary>核对推理</summary><p>${a.answer}</p></details>`:''}`}
 ${adjacent.length?'<h2>相关知识与方法</h2>'+refs(adjacent):''}
 ${questions.length?'<h2>关联真题</h2>'+questions.map(questionLine).join(''):''}
 <h2>我的笔记</h2><label for="note">记下还没想通的地方 · 仅保存在本机浏览器</label><textarea id="note" maxlength="3000">${escape(saved.note||'')}</textarea><small id="notice" role="status">${warning}</small>
 <div class="pager">${i?link(group.items[i-1].id,'← '+group.items[i-1].title):link('contents','← 文库')}${i+1<group.items.length?link(group.items[i+1].id,group.items[i+1].title+' →'):link('contents','返回目录 →')}</div>`
}
function detail(q){
 const f=family(q.id),e=entry(q.id),ids=units.filter(u=>u.questions.includes(q.id)).map(u=>u.id)
 return `<div class="meta">${link('papers','真题索引')}　/　${q.type} · ${q.points} 分</div><h1>${titleOf(q.id)}</h1>
 <p class="lead">${q.concept}　·　${q.method}</p>
 <div class="rail"><a href="exam.html#${q.id}">做原卷</a>${e?study.practice(e.i,'做站内改编题'):''}<a target="_blank" rel="noopener" href="${escape(q.source)}">查看外部原题 ↗</a></div>
 <p><small>${Number(q.number)<=12?'原卷选择题答案已对照两份转载卷。':'实验与计算题请对照解析自评或由老师批阅。'}　原卷与改编题分开记录。</small></p>
 ${(worked.get(q.id)||[]).map(p=>row(p.route,p.title,'本题推导 · '+p.topic)).join('')}
 ${explain[q.id]?row(explain[q.id],find(explain[q.id]).title,'本站精讲 · 含解答'):''}
 <h2>先补哪一节</h2>${refs(ids)}
 ${refs(methods.filter(m=>m.units.some(id=>ids.includes(id))).map(m=>m.id))}
 ${f?`<h2>${f.title}</h2><p>${f.condition}</p>${f.ids.filter(id=>id!==q.id).map(questionLine).join('')}${link('models','全部模型 →')}`:''}`
}
function papers(){
 return `<div class="meta">2020 — 2026　 /　山东物理</div><h1>真题索引</h1><p>${sources.length} 道原卷题，另有 ${qs.length} 道改编练习。情境沿用题源标签，模型按物理关系归类。</p>
 <p class="rail"><a href="exam.html">整卷模拟与考频 →</a><a href="exam.html#review">原卷错题 →</a>${link('models','按物理模型浏览')}<a href="index.html#bank">练习题库</a>${link('desk','待复习')}</p>
 <div class="filters">${Object.entries({year:'年份',type:'题型',topic:'专题',method:'方法',model:'情境',family:'模型',state:'状态'}).map(([k,label])=>{
 const values=k==='state'?['有改编','改编待复习','改编未开始','仅原卷']:k==='family'?paperModels.map(f=>f.title):[...new Set(sources.map(q=>q[k]))].filter(Boolean)
 return `<select aria-label="${label}" data-k="${k}"><option value="">全部${label}</option>${values.map(v=>`<option ${String(v)===filter[k]?'selected':''}>${escape(v)}</option>`).join('')}</select>`
 }).join('')}<button id="reset">重置</button></div><div id="matches"></div>`
}
function matches(){
 const results=sources.filter(q=>Object.entries(filter).every(([k,v])=>{
  const e=entry(q.id)
  if(!v)return true
  if(k==='state')return v==='仅原卷'?!e:v==='有改编'?!!e:v==='改编待复习'?e?.review:e?.status==='未开始'
  return k==='family'?family(q.id)?.title===v:String(q[k])===v
 }))
 $('#matches').innerHTML=`<p role="status">匹配 ${results.length} 道　·　另有改编 ${results.filter(q=>entry(q.id)).length} 道</p>`+results.map(q=>questionLine(q.id)).join('')
}
function desk(){
 const pinned=all.filter(a=>db[a.id]?.star||db[a.id]?.note)
 return `<div class="meta">本机记录　 /　山东卷</div><h1>我的复习</h1>
 <div class="rail"><a href="index.html#review">查看答疑、错题与历史 →</a>${link('papers','选题练习')}${link('contents','继续阅读')}</div>
 <div class="rail"><a href="exam.html#review">原卷复习与诊断</a><a href="exam.html#history">原卷批阅</a></div><h2>改编题</h2>${progress.todo.map(e=>questionLine(e.id)+refs(e.units.map(u=>u.id))).join('')||'暂无待复习真题。'}
 <h2>收藏与笔记</h2>${pinned.map(a=>row(a.id,a.title,db[a.id].note||'已收藏')).join('')||'文章中的收藏和笔记会出现在这里。'}
 <h2>按改编题组看练习记录</h2><small>按最近一次完整作答统计客观结果。一次答对不能证明已掌握，过程分和老师反馈请看答疑页。</small>
 ${families.map(f=>{
  const done=f.ids.map(entry).filter(e=>e.lastComplete)
  return row(f.ids[0],f.title,'完整作答 '+done.length+' / '+f.ids.length+'　答对 '+done.filter(e=>e.lastComplete.result==='正确').length+'　待复习 '+f.ids.filter(id=>entry(id)?.review).length)
 }).join('')}`
}
function models(){
 return '<h1>物理模型</h1><p>126 道原卷题各归入一个主模型。先看物理约束，再比较各题的条件变化。</p>'+paperModels.map(f=>`<h2>${f.title}</h2><p>${f.condition}</p><p>${link(f.unit,'回看 · '+unit(f.unit).title)}</p>${f.ids.map(questionLine).join('')}`).join('')
}
function menu(open){
 $('#shelf').classList.toggle('show',open)
 $('#toggle').setAttribute('aria-expanded',String(open))
 if(open)$('#find').focus()
}
function render(){
 const [target,step]=location.hash.slice(1).split('/')
 route=target||'contents'
 progress=study.read()
 const a=find(route),q=sources.find(q=>q.id===route)
 const g=groups.find(g=>g.id===route)
 const page=$('#page')
 page.innerHTML=a?article(a):q?detail(q):g?'<h1>'+g.title+'</h1>'+list(g.items):route==='desk'?desk():route==='models'?models():route==='papers'?papers():contents()
 document.title=page.querySelector('h1').textContent+' · 物理研习室'
 if(a){
  function update(patch){
   db[a.id]={...db[a.id],...patch}
   $('#notice').textContent=save()?'已保存在本机':warning
  }
  $('#note').oninput=e=>update({note:e.target.value})
  $('#star').onclick=e=>{
   const star=!db[a.id]?.star
   update({star})
   e.target.setAttribute('aria-pressed',String(star))
   e.target.textContent=star?'已收藏':'收藏本文'
  }
 }
 if(route==='papers'){
  matches()
  $('#reset').onclick=()=>{filter={};render()}
  page.querySelectorAll('select').forEach(el=>el.onchange=()=>{filter[el.dataset.k]=el.value;matches()})
 }
 $('#outline').innerHTML='<b>本页目录</b>'+[...page.querySelectorAll('h2')].map((h,i)=>{
  h.id='part-'+i
  return `<a href="#${h.id}">${escape(h.textContent)}</a>`
 }).join('')+'<b>其他入口</b>'+link('models','物理模型')+'<a href="knowledge.html">课程地图</a><a href="index.html#review">答疑与反馈</a>'
 tree();menu(false)
 const active=$('#tree [aria-current]')
 if(active)$('#shelf').scrollTop=Math.max(0,active.offsetTop-250)
 else $('#shelf').scrollTop=0
 page.focus({preventScroll:true})
 const section=step&&[...page.querySelectorAll('[data-step]')].find(s=>s.dataset.step===step)
 if(section)section.scrollIntoView()
 else window.scrollTo(0,0)
}
$('#outline').onclick=e=>{
 const anchor=e.target.closest('a[href^="#part-"]')
 if(anchor){e.preventDefault();$(anchor.hash)?.scrollIntoView()}
}
$('#toggle').onclick=()=>menu(!$('#shelf').classList.contains('show'))
$('#tree').onclick=e=>{if(e.target.closest('a'))menu(false)}
$('#find').oninput=()=>{tree();$('#shelf').scrollTop=0}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
addEventListener('hashchange',render)
addEventListener('pageshow',e=>{if(e.persisted)render()})
addEventListener('storage',e=>{if(e.key===key&&document.activeElement!==$('#note')){try{db=JSON.parse(e.newValue)||{}}catch{}}})
render()
fetch('shandong-index.json').then(r=>r.json()).then(data=>{
 sources=data
 if(route==='papers'||route.startsWith('sd-'))render()
 else {
  for(const row of document.querySelectorAll('[data-question]'))row.outerHTML=questionLine(row.dataset.question)
  tree()
 }
}).catch(()=>{$('#page').insertAdjacentHTML('afterbegin','<p role="alert">未载入真题索引，请从开发中心打开文库。</p>')})
})()
