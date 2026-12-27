const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const js=fs.readFileSync("grading.js","utf8")+"\n"+fs.readFileSync("quiz.js","utf8")+"\n"+[...fs.readFileSync('checkup.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n')
test('各组来源不重复，题号可追溯，改编选项与判分一致',()=>{
 const {papers,qs}=require('./quiz'),sources=require('./docs/shandong-index.json')
 assert.deepEqual(papers.flatMap(p=>p.ids).sort((a,b)=>a-b),qs.map((_,i)=>i))
 assert.equal(new Set(qs.map(([y,n])=>y+'-'+n)).size,qs.length)
 for(const [y,n,,stem,choices,key,solution,prompt] of qs){
  assert.ok(sources.some(s=>s.year===y&&Number(s.number)===n))
  assert.ok(stem&&solution&&prompt)
  if(choices){assert.equal(new Set(choices).size,4);assert.match(key,/^[ABCD]+$/)}
 }
 for(const [j,answers] of ['ABABCA','CBDADB','DADCDC'].entries()){
  open()(`choose(${j+1});for(const [n,v] of [...'${answers}'].entries()){jump(included(state)[n]);pick(0,v)}
   finish();assert.match(app.innerHTML,/答对 6 . 6/);assert.equal(practiceSet(state).length,0)`)
 }
})
test('旧卷无 indices 时仅含原六题，换组、刷新和单题重练不串题',()=>{
 const store={}
 open(store)("delete state.indices;pick(0,'B');choose(3);jump(23);pick(0,'A');choose(2)")
 open(store)(`choose(0);assert.equal(state.rows[0].a[0],'B');assert.equal(included(state).length,6)
 choose(3);assert.equal(state.i,23);assert.equal(state.rows[23].a[0],'A')
 finish();restart([23]);pick(0,'C');finish();assert.match(app.innerHTML,/答对 1 . 1/)
 document.querySelector('#again').onclick();assert.equal(state.i,18);assert.equal(included(state).length,6)`)
})
function open(store={},extra={}){
 const els={},ctx=vm.createContext({assert,crypto:require('node:crypto'),location:{protocol:"file:"},document:{querySelector:k=>els[k]??={}},window:{scrollTo(){}},confirm:()=>true,
 ...extra,localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v}})
 vm.runInContext(js,ctx)
 return s=>vm.runInContext(s,ctx)
}
test('六题短测可恢复、判分、归档并重做',()=>{
 const store={},run=open(store)
 run("for(const [i,v] of [...'BBACA'].entries()){jump(i);pick(0,v)};jump(5)")
 const next=open(store)
 next("assert.equal(state.i,5);state.rows[5].a=['1.0','0.20','B'];finish();assert.match(app.innerHTML,/答对 6/)")
 next("document.querySelector('#again').onclick();assert.equal(historyList.length,1);assert.equal(state.done,false)")
 open(store)("assert.equal(historyList[0].rows[0].a[0],'B');assert.equal(state.rows[0].a[0],'')")
})
test('主动提问优先，保留错答、空题与有效数字反馈',()=>{
 open()(`pick(0,'D');change('confidence','有把握');jump(4);change('ask',true);change('note','<img src=x>');state.rows[5].a=['1','0.2','B'];finish()
 assert.equal(order(state)[0],4);assert.equal(order(state)[1],0)
 assert.match(app.innerHTML,/作答　D/);assert.match(app.innerHTML,/未作答/)
 assert.doesNotMatch(app.innerHTML,/<img src=x>/);assert.match(app.innerHTML,/速率数值正确/)`)
})

test('交卷断线后自动重试，不重复提交已接收的记录',async()=>{
 let attempts=0
 const run=open({}, {location:{protocol:'http:'},setInterval(){},AbortSignal,fetch:async url=>{
  if(url==='api/submit'&&++attempts===1)throw Error('offline')
  return {ok:true,json:async()=>url==='api/feedback'?{0:{done:true,text:'答复'}}:{received:true}}
 }})
 run("finish()")
 await new Promise(resolve=>setImmediate(resolve))
 run("assert.equal(state.retry,true)")
 await run('sync()');await run('sync()')
 run("assert.equal(state.sent,true);assert.equal(state.feedback[0].text,'答复')")
 assert.equal(attempts,2)
})
test('重练只选错答、跳过和不确定题，刷新后保留原卷',()=>{
 const store={},run=open(store)
 run(`for(const [i,v] of [...'DBACA'].entries()){jump(i);pick(0,v)}
 change('confidence','没把握');finish()
 assert.deepEqual(practiceSet(state),[0,4,5])
 restart(practiceSet(state));pick(0,'B');jump(5)`)
 open(store)(`assert.equal(state.i,5);assert.deepEqual(included(state),[0,4,5])
 finish();assert.match(app.innerHTML,/答对 1 . 3/);assert.equal(historyList[0].rows[0].a[0],'D')
 assert.deepEqual(practiceSet(state),[4,5])`)
})
test('跳过不算错，晚于作答的讲解不算讲解后重练',()=>{
 open()(`const first=fresh(),skip=fresh(),retry=fresh()
 first.rows[0].a[0]='D';retry.rows[0].a[0]='B'
 first.feedback={0:{explainedAt:'2026-12-20'}}
 retry.submittedAt='2026-12-19'
 assert.equal(compareAttempts([first,skip],0),'')
 assert.doesNotMatch(compareAttempts([first,skip,retry],0),/讲解后/)
 retry.submittedAt='2026-12-21'
 assert.match(compareAttempts([first,skip,retry],0),/讲解后 · 重练答对/)
 retry.rows[0].a[0]='C';assert.match(compareAttempts([first,retry],0),/连续答错/)`)
})
test('按真题编号从知识体系跳题，保留跨组草稿，已交答卷不被覆盖',()=>{
 const store={}
 open(store)("pick(0,'A')")
 const enter=hash=>open(store,{location:{protocol:'file:',hash}})
 enter('#sd-2023-06')("assert.equal(state.i,10);pick(0,'C');finish()")
 enter('#sd-2021-02')("assert.equal(state.i,9);assert.equal(historyList[0].rows[10].a[0],'C');choose(0);assert.equal(state.rows[0].a[0],'A')")
 enter('#sd-2099-01')("assert.equal(state.i,0)")
})
test('单题练习与同组草稿互不覆盖，交卷后能找回原来的整组进度',()=>{
 const store={}
 open(store)("pick(0,'B');jump(1);change('note','保留')")
 const one=open(store,{location:{protocol:'file:',hash:'#practice/sd-2022-01'}})
 one("assert.deepEqual(included(state),[0]);assert.equal(state.rows[0].a[0],'');pick(0,'D');finish();document.querySelector('#again').onclick()")
 open(store)("assert.equal(state.i,1);assert.equal(state.rows[1].note,'保留');assert.equal(state.rows[0].a[0],'B');assert.equal(historyList[0].rows[0].a[0],'D')")
})
test('草稿不计入进度，同题反复提交只计一次，跳过不抹掉错题',()=>{
 open()(`const original=fresh([0]),skip=fresh([0]),retry=fresh([0])
 original.done=skip.done=true;original.rows[0].a[0]='A';retry.rows[0].a[0]='B'
 const p=quizProgress([original,skip,retry]);assert.equal(p.completed,1);assert.equal(p.todo[0].status,'答错')
 retry.done=true
 const next=quizProgress([original,skip,retry])
 assert.equal(next.completed,1);assert.equal(next.correct,1);assert.equal(next.todo.length,0)
 retry.rows[0].confidence='没把握';assert.equal(quizProgress([retry]).todo.length,1)`)
})
test('未讲解的主动提问跨卷保留，讲解不会把错误作答判为正确',()=>{
 open()(`const x=fresh([0]),y=fresh([0])
 x.done=y.done=true;x.rows[0].ask=true;x.rows[0].a[0]='D';y.rows[0].a[0]='B'
 assert.equal(discussionQueue([y,x])[0].s,x)
 assert.equal(quizProgress([x,y]).todo.length,1)
 x.feedback={0:{done:true}}
 assert.equal(discussionQueue([y,x]).length,0)
 assert.equal(quizProgress([x]).correct,0)
 assert.equal(quizProgress([x,y]).todo.length,0)`)
})
test('换题验证只认后续首次完整作答，同卷和已经练过的题都排除',()=>{
 open()(`const first=fresh([0]),second=fresh([18])
 first.done=second.done=true;first.submittedAt='2026-01-01';second.submittedAt='2026-01-02'
 first.rows[0].a[0]='D';second.rows[18].a[0]='D'
 const p=quizProgress([first])
 assert.equal(relatedQuestion(p.entries[0],p.entries).entry.i,18)
 assert.equal(transferEvidence(quizProgress([first,second]).entries)[0].result,'正确')
 second.submittedAt=first.submittedAt
 assert.equal(transferEvidence(quizProgress([first,second]).entries).length,0)
 second.submittedAt='2025-12-31'
 assert.equal(transferEvidence(quizProgress([second,first]).entries).length,0)`)
})
test('混合训练多选可取消，实验逐空得分，计算过程待批后更新且不泄露 HTML',()=>{
 const run=open()
 run(`choose(4);selectOption(0,'D');selectOption(0,'A');assert.equal(state.rows[24].a[0],'AD')
 selectOption(0,'D');jump(25);state.rows[25].a=['B','204.0','A']
 jump(26);pick(0,'60');pick(1,'1414');change('work','<img src=x>');finish()
 assert.equal(paperScore(state),'练习得分 10 / 18（另有 4 分待批阅）')
 assert.doesNotMatch(app.innerHTML,/<img src=x>/)
 assert.match(app.innerHTML,/漏选/);assert.match(app.innerHTML,/有效数字/)
 assert.ok(discussionQueue([state]).some(x=>x.i===26))
 state.feedback={26:{process:3}}
 assert.equal(paperScore(state),'练习得分 13 / 18')
 assert.equal(needsMark(state,26),false)
 state.feedback[26].process=0;assert.equal(paperScore(state),'练习得分 10 / 18')`)
})
