const test=require('node:test'), assert=require('node:assert/strict')
const tasks=require('./tasks.json')
test('任务依赖有效且没有循环',()=>{
 const ids=new Map(tasks.map(t=>[t.id,t]))
 assert.equal(ids.size,tasks.length)
 for(const t of tasks){
  assert.match(t.id,/^[A-Z]+-\d+$/)
  const seen=new Set()
  for(let x=t;x;x=ids.get(x.dep)){
   assert(!seen.has(x.id));seen.add(x.id)
   if(x.dep)assert(ids.has(x.dep))
  }
 }
})
