const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http')
const {randomUUID}=require('node:crypto')
const core=require('./exam-core'),index=require('./docs/shandong-index.json')
const {examApi,serveExam}=require('./dev-center/exams')
const local=fs.existsSync('.local-papers/2026.json')
test('84 道客观题采用整卷分制，多选漏选给 2 分，选错不得分',()=>{
 const q={type:'多选'}
 for(const [a,s] of [['BD',4],['DB',4],['B',2],['AB',0],['BB',0],['',0]])assert.equal(core.grade(q,'BD',a),s)
 assert.equal(core.grade({type:'单选'},'C','C'),3)
 assert.equal(core.grade({type:'实验'},'','12'),null)
})
test('未做题不受资料复核标记影响，错题和正确题分别在 1 天及 3 天后复习',()=>{
 const day=86400000,id=index[0].id
 const run=(at,auto)=>({id:'x',at,items:{[id]:{auto}}})
 assert.equal(core.digest(index,[]).due.length,0)
 const r=[run(0,0)]
 assert.equal(core.digest(index,r,day-1).due.length,0)
 assert.equal(core.digest(index,r,day).due.length,1)
 r.push(run(day,3))
 assert.equal(core.digest(index,r,day*4-1).due.length,0)
 assert.equal(core.digest(index,r,day*4).due.length,1)
 const seen=core.digest(index,r,day*4)
 assert.equal(new Set(seen.next).size,seen.next.length)
 assert.equal(seen.next[0].id,id)
})
test('待评题不当错题，教师复核优先',()=>{
 const id='sd-2026-13',r={items:{[id]:{auto:null}}}
 assert.equal(core.totals(r,index).pending,1)
 Object.assign(r.items[id],{teacher:3,self:5})
 assert.deepEqual(core.totals(r,index),{pending:0,possible:6,earned:3,self:0})
})
test('24 组原题覆盖七年，每年恰有 100 分',()=>{
 const models=require('./paper-models')
 assert.equal(models.length,24)
 assert.deepEqual(models.flatMap(f=>f.ids).sort(),index.map(q=>q.id).sort())
 for(const f of models)assert.ok(require('./curriculum').units.find(u=>u.id===f.unit))
 for(let y=2020;y<=2026;y++)assert.equal(index.filter(q=>q.year===y).reduce((s,q)=>s+q.points,0),100)
})
test('本机题库逐题检查题面、解析、选择项、配图和得分',{skip:!local},()=>{
 let images=0,choices=0
 for(let y=2020;y<=2026;y++){
  const data=require('./.local-papers/'+y+'.json')
  assert.equal(Object.keys(data).length,18)
  for(const q of index.filter(q=>q.year===y)){
   const a=data[q.id]
   assert.ok(a.body&&a.solution,q.id)
   for(const part of [a.body,...a.options,a.solution]){
    assert.doesNotMatch(part,/<script|<iframe|<style|\son[a-z]+=|javascript:|<img[^>]+src="http/i)
    images+=(part.match(/<img /g)||[]).length
   }
   if(Number(q.number)<=12){
    choices++
    assert.equal(a.options.length,4)
    assert.match(a.key,/^[A-D]+$/)
    assert.equal(core.grade(q,a.key,a.key),q.points)
   }else assert.equal(a.key,'')
  }
 }
 assert.equal(choices,84)
 assert.ok(images>170)
})
test('师生接口隔离，整卷校验、重复提交、教师批阅、版本冲突与重载',{skip:!local},async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'physics-exam-')),file=path.join(dir,'records.json')
 let api=examApi(file)
 const server=http.createServer((req,res)=>serveExam(req,res,req.headers.role,api))
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>{server.close();fs.rmSync(dir,{recursive:true,force:true})})
 const origin='http://127.0.0.1:'+server.address().port
 async function send(op,body,role='student',code=200){
  const r=await fetch(origin+'/exams/'+op,{method:'POST',headers:{role,origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
  assert.equal(r.status,code,op)
  return r.json()
 }
 const id=randomUUID(),question='sd-2024-13',items={}
 for(const [k,q] of Object.entries(require('./.local-papers/2024.json')))items[k]={answer:q.key||'过程',unsure:false}
 const body={id,items,mode:'mock'}
 await send('submit',{...body,items:{[question]:items[question]}},'student',400)
 const r=await send('submit',body)
 assert.equal(core.totals(r,index).earned,40)
 assert.equal(core.totals(r,index).pending,6)
 assert.deepEqual(await send('submit',body),r)
 const patch={id,question,score:4,version:0,reason:'读题',text:'问题'}
 await send('mark',patch,'student',403)
 await send('reflect',patch,'student',400)
 await send('reflect',{...patch,reason:'漏读条件'})
 await send('mark',patch,'teacher',409)
 await send('mark',{...patch,version:1,score:7},'teacher',400)
 await send('mark',{...patch,version:1,score:5,text:'回复'},'teacher')
 api=examApi(file)
 const [saved]=await send('history',{})
 assert.equal(saved.items[question].reply,'回复')
 assert.equal(core.totals(saved,index).earned,45)
})
