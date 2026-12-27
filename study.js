// Read the same submissions as the short-test page. Never overwrite an open answer sheet.
const study=(()=>{
 const feedback=new Map()
 function read(){
  let saved
  try{saved=JSON.parse(localStorage.getItem('sd.diagnosis.1'))}catch{}
  const records=[...(saved?.historyList||[]),saved?.state].filter(s=>s?.done)
  for(const s of records)if(feedback.has(s.id))s.feedback=feedback.get(s.id)
  const drafts=[saved?.state,...Object.values(saved?.drafts||{})].filter(s=>s&&!s.done&&included(s).some(i=>{
   const r=s.rows[i]
   return r.a.some(Boolean)||r.work||r.note||r.ask||r.confidence
  }))
  return {...quizProgress(records,curriculum.units),records,drafts}
 }
 function practice(i,label='单独练习'){
  return '<a class="soft" href="checkup.html#practice/'+sourceId(i)+'">'+label+'</a>'
 }
 function links(e){
  return e.units.map(u=>'<a href="knowledge.html#unit/'+u.id+'">'+u.title+'</a>').join('　')
 }
 function nextEntry(p){
  const draft=p.drafts[0]
  if(draft)return ['继续作答',draft.single?'checkup.html#practice/'+sourceId(draft.i):'checkup.html#'+sourceId(draft.i),paperTitle(draft)+' · 已答 '+included(draft).filter(i=>answered(draft.rows[i],i)).length+' / '+included(draft).length]
  if(p.todo.length)return ['查看待复习','#review','还有 '+p.todo.length+' 道题需要回看，先看提问和错题。']
  const next=p.entries.find(e=>!e.latest)
  if(next&&p.seen.length)return ['继续练习','checkup.html#'+next.id,'下一题 · '+nameOf(next.i)+'　'+qs[next.i][2]]
  return p.seen.length?['回顾记录','#review','全部题目已作答，可回看解题思路和老师反馈。']:['进入改编练习','checkup.html','先做一组 6 道题，交卷后查看解析和老师反馈。']
 }
 function home(){
  const p=read(),[label,url,desc]=nextEntry(p),total=p.entries.length
  return `<div class="top"><section class="hero"><small>山东卷　 /　 真题改编</small><h2>改编练习</h2><p>${desc}</p><a class="primary" href="${url}">${label} →</a>　<a href="checkup.html">全部练习</a></section>
  <section class="stats"><h3>真题进度 · 已完整作答</h3><div class="meter"><div class="ring" style="--p:${p.completed/total*360}deg"><b>${p.completed}</b> / ${total}</div><div><div>最近完整作答正确　${p.correct}</div><div>待复习　${p.todo.length}</div><div>未交草稿　${p.drafts.length} 份</div></div></div><a href="#review">错题与老师反馈 →</a></section></div>`
 }
 function history(e){
  return [...e.history].reverse().map(({s,r,result,feedback:f})=>`<p class="sub">${esc(s.time||'历史记录')}　${result}　作答 ${esc(actual(r,e.i))}　${scoreText(s,e.i)}　${esc(r.confidence)}${s.id&&!s.sent?' · 等待同步':''}</p>
  ${gradingDetails(s,e.i)}
  ${r.note||r.ask?'<p>我的问题　'+esc(r.note||'希望上课讲解')+'</p>':''}
  ${f?.text||f?.done?'<blockquote>老师反馈'+(f.done?' · 已讲解':'')+'　'+esc(f.text||'')+'</blockquote>':''}`).join('')
 }
 function row(e,p){
  const q=qs[e.i],other=relatedQuestion(e,p.entries)
  const evidence=transferEvidence(p.entries).filter(c=>c.from===e.i)
  return `<details class="attempt"  data-source="${e.id}"><summary><b>${q[2]}　·　${e.status}</b>　${nameOf(e.i)}${e.pending.length?'　·　待答疑':''}${e.history.some(h=>h.feedback?.text||h.feedback?.process!=null)?'　·　老师已回复':''}</summary>
  ${history(e)}${evidence.map(c=>'<p>'+esc(transferText(c))+'</p>').join('')}<p>${q[3]}</p>${(q[4]||[]).map((v,k)=>'<div>'+letters[k]+'　'+v+'</div>').join('')}
  <p><b>参考　${q[5]}</b>　${q[6]}</p><p><a href="library.html#${e.id}">知识讲解与同类题 →</a></p><p>复习知识　${links(e)}</p>
  <div class="tools">${practice(e.i,'重练这道题')}${other?practice(other.entry.i,(other.skill?'换题验证 · '+other.skill:'同单元练习 · '+other.unit.title)+' / '+nameOf(other.entry.i)):''}</div></details>`
 }
 function renderReview(){
  const box=document.getElementById('examReview')
  if(!box)return
  const p=read(),mode=document.getElementById('reviewFilter').value
  document.querySelector('#reviewFilter option').textContent='待复习（'+p.todo.length+'）'
  const items=mode==='todo'?p.todo:mode==='all'?p.seen:p.seen.filter(e=>e.history.some(h=>h.r.ask||h.r.note||h.feedback?.process!=null||h.feedback?.text||h.feedback?.done))
  const open=new Set([...box.querySelectorAll('details[open]')].map(d=>d.dataset.source))
  box.innerHTML=items.map(e=>row(e,p)).join('')||'<p class="empty">'+(p.seen.length?'当前分类没有记录。':'交卷后在这里查看错题和老师反馈。')+' <a href="checkup.html">进入练习 →</a></p>'
  for(const d of box.querySelectorAll('details'))if(open.has(d.dataset.source))d.open=true
 }
 async function update(){
  const status=document.getElementById('replyStatus')
  const hero=document.getElementById('examHome')
  if(!status&&!hero)return
  const ids=read().records.filter(s=>s.id&&s.sent).map(s=>s.id)
  if(!ids.length)return
  try{
   for(let i=0;i<ids.length;i+=100){
    const res=await fetch('api/feedbacks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ids:ids.slice(i,i+100)}),signal:AbortSignal.timeout(6000)})
    if(!res.ok)throw Error()
    for(const [id,replies] of Object.entries(await res.json()))feedback.set(id,replies)
   }
   if(hero?.isConnected)hero.innerHTML=home()
   if(status?.isConnected){status.textContent='老师反馈已更新';renderReview()}
  }catch{if(status)status.textContent='反馈暂时无法更新，显示本机记录。'}
 }
 function review(){
  const p=read()
  return `<div class="tools"><select id="reviewFilter" aria-label="真题记录分类" onchange="study.renderReview()"><option value="todo">待复习（${p.todo.length}）</option><option value="ask">提问与反馈</option><option value="all" ${!p.todo.length?'selected':''}>全部真题记录（${p.seen.length}）</option></select><button onclick="study.update()">刷新反馈</button><small id="replyStatus" role="status"></small></div>
  <p class="sub">按题号合并历次作答。答错、跳过、没把握和未讲解的提问会保留。换题验证会优先匹配相同解题方法。</p>
  ${p.records.some(s=>s.id&&!s.sent)?'<p><a href="checkup.html">有答卷未送达，进入练习页面重试同步 →</a></p>':''}
  <section id="examReview"></section><h2>专项练习记录</h2>`
 }
 return {read,home,review,renderReview,update,practice,links}
})()
