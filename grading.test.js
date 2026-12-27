const test=require('node:test'),assert=require('node:assert/strict')
const {evaluate,score}=require('./grading')
const {rules,qs,grade,sourceAnchor}=require('./quiz')
const cases=require('./grading-cases.json')
test('OpenCode 独立用例逐个跑生产判题器',()=>{
 assert.equal(cases.length,24)
 for(const [type,key,input,want] of cases){
  const field=type==='sig2'?{type:'numeric',key,sig:2}:{type,key}
  assert.equal(evaluate(field,input),want,JSON.stringify({field,input}))
 }
})
test('数字不执行算式，不接受溢出、下溢、舍入成相等的长小数',()=>{
 const field={type:'numeric',key:'1'}
 for(const raw of ['NaN','Infinity','2-1','0x1','1e999','1e-999','1.2.3','①','1/1'])assert.equal(evaluate(field,raw),'invalid')
 assert.equal(evaluate(field,'1.00000000000000001'),'wrong')
 assert.equal(evaluate({...field,key:'0.2',sig:2},'.20'),'correct')
 assert.equal(evaluate({...field,key:'0.2',sig:2},'2.0e-1'),'correct')
})
test('每道题满分、锚点及题型与山东卷索引一致',()=>{
 const rows=require('./docs/shandong-index.json')
 for(const [i,q] of qs.entries()){
  const source=rows.find(x=>x.year===q[0]&&x.number==q[1]),rule=rules[i]
  assert.equal(source.type,rule.type)
  assert.ok(source.source.endsWith('#gk-q-'+sourceAnchor(i)))
  const full=score(rule,rule.fields.map(f=>f.key))
  assert.equal(full.earned+(rule.process||0),source.points)
  assert.equal(full.result,'正确')
  assert.equal(score(rule,[]).result,'未作答')
 }
})
test('实验题空缺保留其他空的分，部分正确与全部正确分开',()=>{
 assert.equal(grade({a:['1','','B']},5).earned,4)
 assert.equal(grade({a:['1','','B']},5).result,'未答完')
 assert.equal(grade({a:['B','204.0','A']},25).parts[1].state,'precision')
 assert.equal(grade({a:['B','2.04E2','A']},25).earned,6)
 for(const [a,points] of [['DA',4],['D',2],['ADC',0],['',0]])assert.equal(grade({a:[a]},24).earned,points)
})
