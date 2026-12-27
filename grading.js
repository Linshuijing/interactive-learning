// Pure grading rules, shared by student, teacher and server. No expression evaluation.
const Grading=(()=>{
 const normalize=s=>s.trim().replace(/[０-９＋－．Ｅｅ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/−/g,'-')
 function decimal(input){
  const s=normalize(input)
  if(s.length>48||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(s))return null
  const [mantissa,exp='0']=s.toLowerCase().split('e')
  const digits=mantissa.replace(/[+.\-]/g,'').replace(/^0+/,'')
  const fraction=(mantissa.split('.')[1]||'').length
  const significant=digits.length||Math.max(1,fraction)
  const base=digits.replace(/0+$/,'')
  const power=Number(exp)-fraction+digits.length-base.length
  const value=Number(s)
  if(!Number.isFinite(value)||(digits&&value===0))return null
  return {key:digits?(s.startsWith('-')?'-':'')+base+'e'+power:'0',value,significant}
 }
 function evaluate(f,raw){
  if(typeof raw!=='string')return 'invalid'
  if(!raw.trim())return 'blank'
  if(f.type==='multi'){
   const a=raw.replace(/\s/g,'')
   if(!/^[A-D]+$/.test(a)||new Set(a).size!==a.length)return 'invalid'
   if([...a].some(x=>!f.key.includes(x)))return 'wrong'
   return a.length===f.key.length?'correct':'partial'
  }
  if(f.type==='choice')return raw===f.key?'correct':'wrong'
  if(f.type!=='numeric')throw Error('未知判分方式')
  const n=decimal(raw),target=decimal(f.key)
  if(!n)return 'invalid'
  if(n.key!==target.key&&!(f.tolerance>0&&Math.abs(n.value-target.value)<=f.tolerance))return 'wrong'
  if(f.sig&&n.significant!==f.sig)return 'precision'
  return 'correct'
 }
 function score(rule,answers){
  const parts=rule.fields.map((f,j)=>{
   const state=evaluate(f,answers[j]??'')
   return {...f,state,earned:state==='correct'?f.points:state==='partial'?f.partial:0}
  })
  const complete=parts.every(p=>p.state!=='blank')
  const earned=parts.reduce((s,p)=>s+p.earned,0)
  const max=parts.reduce((s,p)=>s+p.points,0)
  const result=parts.every(p=>p.state==='blank')?'未作答':!complete?'未答完':earned===max?'正确':earned?'部分正确':'需复习'
  return {parts,complete,earned,max,result}
 }
 const numeric=(label,key,points,sig)=>({type:'numeric',label,key,points,sig})
 const choice=(label,key,options,points)=>({type:'choice',label,key,options,points})
 const special={
  'sd-2024-13':{legacyFreeText:true,type:'实验',fields:[
   numeric('碰撞时刻 / s','1.0',2),{...numeric('B 碰前速率 / (m/s)，保留两位有效数字','0.20',2,2),quantity:'速率'},
   choice('质量为 200.0 g 的滑块','B',['滑块 A','滑块 B'],2)]},
  'sd-2023-13':{type:'实验',fields:[
   choice('等温时，压强 p 与哪一项成正比？','B',['V','1/V'],2),
   numeric('V = 10.0 mL 时的压强 / kPa，保留三位有效数字','204',2,3),
   choice('漏计管内容积时，pV 的绝对误差随压强增大而怎样变化？','A',['增大','减小','不变'],2)]},
  'sd-2023-15':{type:'计算',process:4,rubric:'运动分解与竖直位移列式 2 分，能量转化与电容单位换算 2 分。',fields:[
   numeric('击中高度 H / m','60',2),numeric('工作电压 U / V，四舍五入到个位','1414',2)]}
 }
 function rule(q){
  const id='sd-'+q[0]+'-'+String(q[1]).padStart(2,'0')
  if(special[id])return special[id]
  if(!q[4])throw Error('缺少判题规则 '+id)
  if(q[5].length>1)return {type:'多选',fields:[{type:'multi',label:'全选对 4 分，只漏选 2 分，含错选或未选 0 分',key:q[5],options:q[4],points:4,partial:2}]}
  return {type:'单选',fields:[choice('单选',q[5],q[4],3)]}
 }
 return {rule,evaluate,score,decimal}
})()
if(typeof module!=='undefined')module.exports=Grading
