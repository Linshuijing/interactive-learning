const test=require('node:test'),assert=require('node:assert/strict')
const {validate,result,attempt}=require('./bank.js')
const [q]=require('./template.json')
const s=q.steps[0]
test('validate batch and reject malformed rows',()=>{
 assert.deepEqual(validate([q]),[q])
 for(const rows of [[],[q,q],[null],...[{year:2019},{skill:''},{steps:[]},...[{answer:2},{answer:-1},{options:['x','x']},{hints:['x']}].map(v=>({steps:[{...s,...v}]}))].map(v=>[q,{...q,id:'other',...v}])])
  assert.throws(()=>validate(rows))
 assert.throws(()=>validate([q],[q.id]))
})
test('first evidence survives retry and hints',()=>{
 for(const [level,wrong,expected] of [[0,false,'独立答对'],[0,true,'需复习'],[1,false,'需复习']]){
  const p={level,tries:[]},r={parts:[p]}
  assert.throws(()=>attempt(p,0,' ',s))
  if(wrong)attempt(p,1,'first',s)
  attempt(p,0,'reason',s)
  assert.equal(result(r),'进行中')
  r.done=true
  assert.equal(result(r),expected)
  assert.equal(p.tries[0].choice,wrong?1:0)
 }
})
