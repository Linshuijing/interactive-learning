const test=require('node:test'),assert=require('node:assert/strict')
const {units,books,subjects,experiments}=require('./curriculum')
const rows=require('./docs/shandong-index.json')
const {qs}=require('./quiz')
const lookup=new Map(units.map(u=>[u.id,u]))
test('课程的 20 个主干主题、11 个选修主题与全部复习专题都有内容',()=>{
 assert.equal(lookup.size,units.length)
 assert.equal(subjects.length,10)
 assert.deepEqual(Object.values(books).map(b=>b.length-1),[2,3,4,3,4,4,3,4,4])
 for(const [book,titles] of Object.entries(books)){
  for(let n=1;n<titles.length;n++)assert.ok(units.some(u=>u.book===book&&u.topic===n),titles[n])
 }
 for(const s of subjects)assert.ok(units.some(u=>u.group===s.id))
 for(const u of units){
  assert.ok(books[u.book][u.topic]&&subjects.some(s=>s.id===u.group))
  assert.ok(u.goal&&u.points.length&&u.title)
  assert.equal(u.group==='extra',u.book.startsWith('E'))
 }
})
test('前置知识引用有效且没有环，主干课程无需先学选修拓展',()=>{
 const done=new Set()
 function visit(u,path){
  if(done.has(u.id))return
  assert.ok(!path.includes(u.id),[...path,u.id].join(' → '))
  for(const id of u.prior){
   const dep=lookup.get(id)
   assert.ok(dep,id)
   if(u.group!=='extra')assert.notEqual(dep.group,'extra')
   visit(dep,[...path,u.id])
  }
  done.add(u.id)
 }
 for(const u of units)visit(u,[])
})
test('实验按六个课程模块排列，条目无重复并有操作要点',()=>{
 assert.equal(new Set(experiments.map(e=>e.title)).size,21)
 assert.equal(experiments.length,21)
 assert.deepEqual(['B1','B2','B3','S1','S2','S3'].map(b=>experiments.filter(e=>lookup.get(e.unit).book===b).length),[4,3,5,4,3,2])
 assert.ok(experiments.every(e=>e.goal))
})
test('126 个山东题号完整覆盖，全部可练题均能定位，多考点共用同一题号',()=>{
 const ids=new Set(units.flatMap(u=>u.questions))
 assert.deepEqual(ids,new Set(rows.map(q=>q.id)))
 for(const u of units)assert.equal(new Set(u.questions).size,u.questions.length)
 for(const [y,n] of qs)assert.ok(ids.has('sd-'+y+'-'+String(n).padStart(2,'0')))
 for(const id of ['newton','kinetic','impulse'])assert.ok(lookup.get(id).questions.includes('sd-2022-02'))
})
