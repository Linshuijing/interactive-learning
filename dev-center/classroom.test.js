const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http')
const {classroom,teacher}=require('./classroom')
test('师生端隔离、交卷幂等、反馈冲突保护和重启恢复',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'physics-')),file=path.join(dir,'test.json')
 let api=classroom(file)
 const student=http.createServer((req,res)=>api(req,res,'student',req.url))
 const staff=teacher(api)
 for(const s of [student,staff])await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve))
 t.after(()=>{student.close();staff.close();fs.unlinkSync(file);fs.rmdirSync(dir)})
 async function post(server,url,data,expected=200){
  const origin='http://127.0.0.1:'+server.address().port
  const r=await fetch(origin+url,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)})
  assert.equal(r.status,expected)
  return r.json()
 }
 const id=crypto.randomUUID(),rows=Array.from({length:6},()=>({a:['','',''],ask:true,note:'问题',confidence:''}))
 await post(student,'/submit',{id,rows:[]},400)
 for(let i=0;i<2;i++)await post(student,'/submit',{id,rows})
 assert.equal((await post(staff,'/list',{})).length,1)
 await post(student,'/list',{id},403)
 const reply={id,index:0,done:true,text:'课堂反馈',version:0}
 await post(student,'/reply',reply,403)
 await post(staff,'/reply',reply)
 await post(staff,'/reply',reply,409)
 await post(student,'/feedbacks',{ids:['invalid']},400)
 await post(student,'/feedbacks',{ids:Array(101).fill(id)},400)
 const replies=await post(student,'/feedbacks',{ids:[id,crypto.randomUUID()]})
 assert.deepEqual(Object.keys(replies),[id])
 assert.equal(replies[id][0].text,reply.text)
 assert.equal(replies[id].rows,undefined)
 const subset={id:crypto.randomUUID(),rows,indices:[5,0]}
 await post(student,'/submit',{...subset,indices:[5,5]},400)
 await post(student,'/submit',subset)
 await post(student,'/submit',{...subset,indices:[0]},409)
 await post(staff,'/reply',{...reply,id:subset.id,index:2},400)
 assert.deepEqual((await post(staff,'/list',{}))[0].indices,[5,0])
 const practice={id:crypto.randomUUID(),rows:Array(24).fill(rows[0]),indices:[23]}
 await post(student,'/submit',{...practice,indices:[0,23]},400)
 await post(student,'/submit',{...practice,rows},400)
 await post(student,'/submit',practice)
 await post(staff,'/reply',{...reply,id:practice.id,index:18},400)
 await post(staff,'/reply',{...reply,id:practice.id,index:23})
 const mixed={id:crypto.randomUUID(),indices:[24,25,26],rows:Array.from({length:27},()=>({...rows[0],a:['','','']}))}
 mixed.rows[24].a[0]='AA'
 await post(student,'/submit',mixed,400)
 mixed.rows[24].a[0]='AD'
 mixed.rows[25].a=['B','204','A']
 mixed.rows[26].a=['60','1414','']
 mixed.rows[26].work='t=60/30'
 await post(student,'/submit',mixed)
 const mark={...reply,id:mixed.id,index:26,done:false,text:'',process:3}
 await post(staff,'/reply',{...mark,index:24},400)
 for(const process of [-1,2.5,5,'4'])await post(staff,'/reply',{...mark,process},400)
 await post(student,'/reply',mark,403)
 await post(staff,'/reply',mark)
 await post(staff,'/reply',mark,409)
 api=classroom(file)
 assert.equal((await post(student,'/feedback',{id:mixed.id}))[26].process,3)
 assert.equal((await post(student,'/feedback',{id:practice.id}))[23].text,reply.text)
 assert.equal((await post(student,'/feedback',{id}))[0].text,reply.text)
})
