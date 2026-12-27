const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const key='physics.sd.v1', fresh=()=>({rows:[],history:{}})
let db=fresh(), writable=true
try{db=JSON.parse(localStorage.getItem(key))||db}catch{writable=false}
function save(){
 try{if(!writable)throw Error();localStorage.setItem(key,JSON.stringify(db))}
 catch{$('#warning').textContent='无法保存到浏览器，当前进度仅在本页有效。'}
}
if(!writable)save()
const all=()=>[...db.rows,...samples]
const get=id=>all().find(q=>q.id===id)
const runs=q=>db.history['q:'+q.id]||[]
const last=q=>runs(q).at(-1)
const status=q=>Bank.result(last(q))
const source=q=>q.year?'山东卷 '+q.year+' · 第 '+esc(q.number)+' 题':'原创练习'
const btn=(label,action,cls='')=>`<button class="${cls}" onclick="${action}">${label}</button>`
const start=(q,label='开始练习',cls='primary')=>btn(label,"location.hash='do/"+q.id+"'",cls)
const iconPaths=['M4 20 19 5M10 5h9v9M4 6v14h14','M3 3v18h18M6 16l5-8 4 4 6-9','M2 7h9M5 12h5M3 17h8M13 6l7 6-7 6','M14 2 4 14h7l-1 8 10-13h-7Z','M3 18h6v-6h6V6h6M3 6h4m10 12h4']
const icon=i=>`<span class="icon c${i}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${iconPaths[i]}"/></svg></span>`
function home(){
 main.innerHTML=`<section class="start">
 <div class="kicker">山东高考物理　 /　 高三复习</div>
 <h1>今天做哪道题？</h1>
 <a class="route" href="exam.html"><span class="index">01</span><div><h2>做山东真题</h2><p>2020—2026 年原卷，按题练习或整卷模考</p></div><span>→</span></a>
 <a class="route" href="photos.html"><span class="index">02</span><div><h2>拍题交作业</h2><p>拍下自己的题目和手写过程，交给老师看</p></div><span>→</span></a>
 <div class="line"><a href="library.html#papers">按考点选题</a><a href="exam.html#history">原卷批阅</a><a href="library.html#desk">我的笔记</a><a href="exam.html#review">复习与诊断</a></div>
 <details><summary>更多练习与旧记录</summary><div class="line"><a href="#bank">改编与自建题库</a><a href="#review">以前的练习记录</a><a href="lab.html">木箱实验室</a></div></details>
 </section>`
}
function popup(content){$('article').innerHTML=content;modal.showModal()}
const pending=()=>research.filter(r=>!qs.some(q=>q[0]===r.year&&q[1]==r.number)&&!db.rows.some(q=>q.year===r.year&&q.number===r.number))
let filters={}
function examRows(){
 return study.read().entries.map(e=>{
  const q=qs[e.i]
  return {exam:e,year:q[0],number:q[1],title:q[2],stem:q[3].replace(/<svg[\s\S]*?<\/svg>/g,''),type:rules[e.i].type,topic:curriculum.subjects.find(g=>g.id===e.units[0]?.group)?.title,skill:e.units[0]?.title}
 })
}
function bank(){
 const pool=[...examRows(),...db.rows,...pending(),...samples]
 const select=(k,label)=>`<select aria-label="${label}" onchange="filters.${k}=this.value;list()"><option value="">全部${label}</option>${[...new Set(pool.map(q=>q[k]).filter(Boolean))].sort().reverse().map(v=>`<option ${filters[k]===String(v)?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('')}</select>`
 main.innerHTML=`<div class="line"><h1>改编与自建题库</h1><a href="exam.html">山东原卷 →</a>${btn('＋ 导入题目','importBox()','primary')}</div>
 <p>站内真题改编 ${qs.length} 题　·　已导入 ${db.rows.length} 题　·　原创练习 ${samples.length} 题　·　研究索引 ${pending().length} 条待补题</p>
 <div class="tools"><select aria-label="来源" id="scope" onchange="filters.scope=this.value;list()"><option>全部来源</option><option>真题改编</option><option>已导入</option><option>研究索引</option><option>原创练习</option></select>${select('year','年份')}${select('type','题型')}${select('topic','专题')}${select('skill','训练动作')}<input type="search" placeholder="搜索题名、题干" value="${esc(filters.text||'')}" oninput="filters.text=this.value;list()">${btn('重置','filters={};bank()')}</div><p id="total"></p><section id="list"></section>`
 $('#scope').value=filters.scope||'全部来源';list()
}
function list(){
 const f=filters
 const pool=({'真题改编':examRows(),'已导入':db.rows,'研究索引':pending(),'原创练习':samples})[f.scope]||[...examRows(),...db.rows,...pending(),...samples]
 const rows=pool.filter(q=>['year','type','topic','skill'].every(k=>!f[k]||String(q[k])===f[k])&&[q.title,q.description,q.stem,q.skill,q.exam?.units.map(u=>u.title+' '+u.points.join(' ')).join(' ')].join(' ').includes((f.text||'').trim()))
 $('#total').textContent='共 '+rows.length+' 条'
 $('#list').innerHTML=rows.map(q=>`<div class="row"><div class="grow"><strong>${esc(q.title)}</strong><div class="sub">${source(q)}　·　${esc(q.type)}　·　${esc(q.skill||'待补题')}</div></div>${q.exam?'<span>'+q.exam.status+'</span>'+study.practice(q.exam.i):q.steps?start(q,last(q)?.done?'重新练习':last(q)?'继续练习':'开始练习','soft'):btn('查看索引','preview('+research.indexOf(q)+')')}</div>`).join('')||'<p class="empty">没有匹配的题目，试试重置筛选或导入题目。</p>'
}
function preview(i){
 const q=research[i]
 popup(`<small>${source(q)}　·　待补题</small><h2>${q.title}</h2><p>${q.description}</p><h3>建议训练</h3><p>${q.task}</p><p class="sub">仅有研究摘要，尚未导入完整练习。</p>${btn('导入题目','importBox()','primary')}`)
}
function importBox(){
 popup(`<h2>导入山东卷练习</h2><p>选择 JSON 数组文件。按年份和题号关联研究索引，重复 ID 会取消整批导入。请先核对题干和答案。</p><p><a download href="template.json">下载格式样例 ↓</a></p><input type="file" accept=".json" id="upload"><p id="msg" role="alert"></p>`)
 $('#upload').onchange=async e=>{
  const file=e.target.files[0],msg=$('#msg')
  if(!file)return
  try{
   const rows=Bank.validate(JSON.parse((await file.text()).replace(/^\uFEFF/,'')),db.rows.map(q=>q.id))
   if(!modal.open||msg!==$('#msg'))return
   const next={...db,rows:[...rows,...db.rows]}
   if(!writable)throw Error('浏览器存储不可用')
   localStorage.setItem(key,JSON.stringify(next))
   db=next;filters={scope:'已导入'};modal.close();bank()
  }catch(err){msg.textContent='未导入 · '+err.message}
 }
}
function review(level="全部"){
 const rows=all().filter(last).filter(q=>level==="全部"||Math.max(...last(q).parts.map(p=>p.level))===Number(level)).sort((a,b)=>last(b).time-last(a).time)
 main.innerHTML=`<div class="line"><h1>复习记录</h1><a href="#bank">去题库 →</a></div>${study.review()}<p>首次答错或使用提示的题目会进入复习。理由请对照解析自行核对。</p><p><select aria-label="最高提示等级" onchange="review(this.value)">${["全部","0","1","2","3"].map((v,i)=>`<option value="${v}" ${level===v?"selected":""}>${["全部提示等级","无提示","一级 · 方向","二级 · 关系","三级 · 列式"][i]}</option>`).join("")}</select></p><section>${rows.map(q=>`<div class="row"><div class="grow"><strong>${esc(q.title)}</strong><div class="sub">${status(q)}　·　最高提示 ${Math.max(...last(q).parts.map(p=>p.level))} 级　·　共 ${runs(q).length} 次练习</div></div>${btn('详情',"detail('"+q.id+"')")}${start(q,last(q).done?'再练一次':'继续练习','soft')}</div>`).join('')||'<div class="empty">没有匹配的练习记录。<a href="#home">回到学习首页 →</a></div>'}</section>`
 study.renderReview();study.update()
}
function detail(id){
 const q=get(id)
 popup('<h2>'+esc(q.title)+'</h2>'+runs(q).map((r,i)=>`<h3>第 ${i+1} 次 · ${Bank.result(r)}</h3>${r.parts.map((p,j)=>`<b>${esc(q.steps[j].prompt)}</b><p>已看提示 ${p.level} 级</p>${p.tries.map((t,k)=>`<p>${k?'重试':'首次'} · ${t.ok?'正确':'错误'} · 提示 ${t.level} 级<br>${esc(q.steps[j].options[t.choice])}　${esc(t.reason)}</p>`).join('')}`).join('')}`).reverse().join('<hr>'))
}
const blank=()=>({level:0,tries:[],draft:'',pick:-1})
let current,run
function practice(q){
 current=q;run=last(q)
 if(!run||run.done){
  run={time:Date.now(),parts:[blank()]}
  ;(db.history['q:'+q.id]??=[]).push(run);save()
 }
 draw()
}
function part(){return run.parts.at(-1)}
function draw(){
 const q=current,i=run.parts.length-1,s=q.steps[i],p=part(),ok=p.tries.at(-1)?.ok
 const alt=all().find(v=>v.skill===q.skill&&v!==q&&!last(v))
 main.innerHTML=`<div class="line"><a href="#home">← 学习首页</a><a href="#bank">返回题库</a></div>
 <section class="exercise"><small>${source(q)}　 /　 ${esc(q.skill)}</small><h1>${esc(q.title)}</h1><p class="stem">${esc(q.stem)}</p>
 ${run.done?`<h2>${status(q)}</h2><p>已完成 ${q.steps.length} 步。选项已核对，请自行核对理由。</p>${btn('查看记录',"location.hash='review'")} ${alt?start(alt,'换个情境再练 →'):start(current,'再练一次')}`:
 `<small>步骤 ${i+1} / ${q.steps.length}</small><h3>${esc(s.prompt)}</h3>
 ${s.options.map((o,j)=>`<label><input type="radio" name="opt" ${p.pick===j?'checked':''} ${ok?'disabled':''} onchange="part().pick=${j};save()"> ${esc(o)}</label>`).join('')}
 <textarea placeholder="写下你的判断依据…" aria-label="判断依据" ${ok?'readonly':''} oninput="part().draft=this.value;save()">${esc(p.draft)}</textarea>
 ${s.hints.slice(0,p.level).map((h,j)=>'<p class="hint">'+['方向','关系','列式'][j]+' · '+esc(h)+'</p>').join('')}
 <p id="feedback" role="status">${ok?'答对了 · '+esc(s.explanation):p.tries.length?'再想想，可以修改答案或查看提示。':''}</p>
 ${ok?btn(i+1===q.steps.length?'完成练习':'下一步 →','advance()','primary'):btn('提交判断','submitAnswer()','primary')+(p.level<3?btn('查看提示 '+(p.level+1)+'/3','part().level++;save();draw()'):'')}`}</section>`
}
function submitAnswer(){
 try{Bank.attempt(part(),part().pick,part().draft,current.steps[run.parts.length-1])}
 catch(e){$('#feedback').textContent=e.message;return}
 save();draw()
}
function advance(){
 if(run.parts.length===current.steps.length){run.done=true;history.replaceState(null,'','#done/'+current.id)}
 else run.parts.push(blank())
 save();draw()
}
function route(){
 modal.close()
 const [page,id]=location.hash.slice(1).split('/')
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page||'home')))
 if(page==='done'&&get(id)&&last(get(id))?.done){current=get(id);run=last(current);draw()}
 else if(page==='do'&&get(id))practice(get(id))
 else if(page==='bank')bank()
 else if(page==='review')review()
 else home()
 window.scrollTo(0,0)
}
window.onhashchange=route;route()
window.addEventListener('pageshow',e=>{if(e.persisted&&['','#home','#review','#bank'].includes(location.hash))route()})
window.addEventListener('storage',e=>{
 if(e.key!=='sd.diagnosis.1'||modal.open)return
 if(location.hash==='#review')review()
 else if(location.hash==='#bank')list()
 else if(!location.hash||location.hash==='#home')home()
})
