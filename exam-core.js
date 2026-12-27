const ExamCore=(()=>{
 const reasons=['概念混淆','漏读条件','选错模型','方向或正负号','运算与单位','没做完','猜对了']
 function grade(q,key,answer){
  if(!answer.trim())return 0
  if(q.type==='单选')return answer===key?3:0
  if(q.type!=='多选')return null
  if(!/^[A-D]+$/.test(answer)||new Set(answer).size!==answer.length||[...answer].some(x=>!key.includes(x)))return 0
  return answer.length===key.length?4:2
 }
 function digest(index,runs,now=Date.now()){
  const rows=index.map(q=>({...q,attempts:0,streak:0,due:0,score:null,reason:'',pending:false,review:false}))
  const map=new Map(rows.map(r=>[r.id,r]))
  for(const run of runs)for(const [id,a] of Object.entries(run.items)){
   const row=map.get(id)
   if(!row)continue
   const score=a.teacher??a.auto??a.self
   row.attempts++
   row.last=run.id
   row.reason=a.reason||''
   row.score=score??null
   row.pending=score==null
   row.streak=score===row.points&&!row.reason&&!a.unsure?row.streak+1:0
   row.due=run.at+[1,3,7,14,30][Math.min(row.streak,4)]*86400000
   row.review=!row.streak||row.due<=now
  }
  const todo=rows.filter(q=>q.review&&!q.pending).sort((a,b)=>a.due-b.due||a.attempts-b.attempts)
  const due=todo.filter(q=>q.due<=now)
  const unseen=rows.filter(q=>!q.attempts)
  const transfer=[]
  for(const q of todo){
   const alt=unseen.find(x=>!transfer.includes(x)&&(x.concept===q.concept||x.model===q.model||(q.family&&q.family===x.family)))
   if(alt)transfer.push(alt)
  }
  return {rows,todo,due,next:[...new Set([...due,...transfer,...todo,...unseen])].slice(0,5)}
 }
 function totals(run,index){
  let earned=0,possible=0,pending=0,self=0
  for(const [id,a] of Object.entries(run.items)){
   const score=a.teacher??a.auto??a.self
   possible+=index.find(q=>q.id===id).points
   if(score==null)pending++
   else earned+=score
   if(a.teacher==null&&a.auto==null&&a.self!=null)self++
  }
  return {earned,possible,pending,self}
 }
 return {grade,digest,totals,reasons}
})()
if(typeof module!=='undefined')module.exports=ExamCore
