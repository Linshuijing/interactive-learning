// 只读检查本机原型，不访问学生答卷或真实账户。
const assert=require('node:assert/strict')
const student='http://127.0.0.1:'+Number(process.env.CENTER_PORT||4179)
const teacher='http://127.0.0.1:'+Number(process.env.TEACHER_PORT||4181)
async function check(url,expected,options){
 const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(5000),...options})
 assert.equal(res.status,expected,url+' 返回 '+res.status)
 return res
}
async function run(){
 assert.notEqual(student,teacher)
 await check(student+'/',200)
 await check(teacher+'/',200)
 const root=student+'/preview/'
 for(const base of [root,teacher+'/']){
  for(const f of ['exam.html','exam.js','exam-core.js','paper-models.js','exam.css'])await check(base+f,200)
 }
 for(let y=2020;y<=2026;y++){
  const data=await (await check(root+'paper-'+y+'.json',200)).json()
  assert.equal(Object.keys(data).length,18)
 }
 const page=await (await check(root+'library.html',200)).text()
 const scripts=[...page.matchAll(/(?:src|href)="([a-z-]+\.(?:js|css))"/g)].map(m=>m[1])
 assert.ok(scripts.includes('library.js'))
 await Promise.all([...scripts,'knowledge.html','index.html','checkup.html'].map(f=>check(root+f,200)))
 const rows=await (await check(root+'shandong-index.json',200)).json()
 assert.equal(new Set(rows.map(q=>q.id)).size,126)
 await check(root+'teacher.html',403)
 await check(root+'tasks.json',403)
 await check(root+'api/list',403)
 await check(root+'api/feedbacks',403,{method:'POST',headers:{origin:teacher,'content-type':'application/json'},body:'{}'})
 await check(teacher+'/list',403,{method:'POST',headers:{origin:student,'content-type':'application/json'},body:'{}'})
 console.log('本机检查通过 · 师生入口、文库资源、题号和跨来源拒绝。')
 console.log('仍为本机单学生原型。不同端口无法代替账号授权，请勿对公网开放。')
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
