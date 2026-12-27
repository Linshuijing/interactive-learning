const Bank=(()=>{
 const fields=['number','type','topic','skill','title','stem']
 const str=x=>typeof x==='string'&&x.trim().length>0
 const list=x=>Array.isArray(x)&&x.length&&x.every(str)
 function validate(rows,existingIds=[]){
  if(!Array.isArray(rows)||!rows.length) throw Error('请提供非空 JSON 数组')
  const ids=new Set(existingIds)
  return rows.map((q,i)=>{
   const check=(ok,label)=>{if(!ok)throw Error('第 '+(i+1)+' 题，请检查 '+label)}
   check(q&&typeof q.id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(q.id)&&!q.id.startsWith('local-'),'id')
   check(!ids.has(q.id),'id 重复 '+q.id)
   ids.add(q.id)
   check(Number.isInteger(q.year)&&q.year>=2020&&q.year<=new Date().getFullYear(),'year')
   fields.forEach(k=>check(str(q[k]),k))
   check(Array.isArray(q.steps)&&q.steps.length,'steps')
   const steps=q.steps.map((s,j)=>{
    const k='步骤 '+(j+1)+' '
    check(s&&str(s.prompt)&&str(s.explanation),k+'prompt / explanation')
    check(list(s.options)&&s.options.length>=2&&new Set(s.options.map(o=>o.trim())).size===s.options.length,k+'options')
    check(Number.isInteger(s.answer)&&s.answer>=0&&s.answer<s.options.length,k+'answer')
    check(list(s.hints)&&s.hints.length===3,k+'hints')
    return {prompt:s.prompt,options:s.options,answer:s.answer,hints:s.hints,explanation:s.explanation}
   })
   return {id:q.id,year:q.year,...Object.fromEntries(fields.map(k=>[k,q[k].trim()])),steps}
  })
 }
 function result(run){
  if(!run)return '未开始'
  if(!run.done)return '进行中'
  return run.parts.every(p=>!p.level&&p.tries.length===1&&p.tries[0].ok)?'独立答对':'需复习'
 }
 function attempt(part,choice,reason,step){
  if(!reason.trim()||!Number.isInteger(choice)||step.options[choice]===undefined)throw Error('请选择答案并填写理由')
  part.tries.push({choice,reason,level:part.level,ok:choice===step.answer,time:Date.now()})
 }
 return {validate,result,attempt}
})()
if(typeof module!=='undefined')module.exports=Bank
