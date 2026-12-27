const test=require('node:test'),assert=require('node:assert/strict')
const os=require('node:os'),http=require('node:http'),path=require('node:path'),fs=require('node:fs')
const {inbox}=require('./photos')
// A JPEG header fixture for upload envelope validation. Real images are checked in browser tests.
const img='data:image/jpeg;base64,'+Buffer.concat([Buffer.from('ffd8ffc0000b080020002001011100ffda0008010100003f00','hex'),Buffer.alloc(100),Buffer.from('ffd9','hex')]).toString('base64')
const example={id:'a'.repeat(32),note:'检查第二问',question:[img],answer:[img,img]}
async function setup(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sd-photos-'))
 let app=inbox(dir,()=>[{name:'test',address:'127.0.0.1'}])
 const server=http.createServer((req,res)=>{
  if(!app.handle(req,res,req.headers.role,req.url)){res.writeHead(404);res.end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+server.address().port
 t.after(()=>{app.stop();server.close();fs.rmSync(dir,{recursive:true,force:true})})
 async function send(role,op,body={},status=200,origin=base,extra={}){
  const res=await fetch(base+'/photos/'+op,{method:'POST',headers:{role,origin,'content-type':'application/json',...extra},body:JSON.stringify(body)})
  assert.equal(res.status,status,op)
  return res.json()
 }
 return {send,base,reload:()=>{app.stop();app=inbox(dir)}}
}
test('作业照片按题分组，重复提交不重复记，角色隔离，已读状态重启保留',async t=>{
 const {send,base,reload}=await setup(t)
 const first=await send('student','send',example,201)
 assert.deepEqual(await send('student','send',example,201),first)
 await send('student','send',{...example,note:'不同作业'},409)
 await send('student','list',{},403)
 await send('student','review',{id:first.id,reviewed:true},403)
 await send('student','send',example,403,'https://invalid.example')
 for(const role of ['student','teacher']){
  const res=await fetch(base+'/photos/'+first.id+'-2.jpg',{headers:{role}})
  assert.equal(res.status,role==='teacher'?200:403)
 }
 await send('teacher','review',{id:first.id,reviewed:true})
 reload()
 const rows=await send('teacher','list')
 assert.equal(rows.length,1)
 assert.deepEqual([rows[0].question,rows[0].answer,rows[0].reviewed],[1,2,true])
})
test('自带题须有题目和作答，原卷允许免拍题目，拒绝伪造题号和非图片',async t=>{
 const {send}=await setup(t)
 for(const data of [{question:[]},{answer:[]},{source:'sd-2024-19'},{question:['data:image/jpeg;base64,MTIz']},{answer:Array(6).fill(img)},{id:'../bad'}]){
  await send('student','send',{...example,...data},400)
 }
 await send('student','send',{...example,source:'sd-2024-13',question:[]},201)
 assert.equal((await send('teacher','list'))[0].source,'sd-2024-13')
})
test('临时入口默认关闭，只在回环地址模拟手机，禁止读取历史与教师页',async t=>{
 const {send}=await setup(t)
 await send('student','start',{address:'127.0.0.1'},403)
 await send('teacher','start',{address:'0.0.0.0'},400)
 assert.equal((await send('teacher','status')).link,undefined)
 const session=await send('teacher','start',{address:'127.0.0.1'})
 const {origin,hash}=new URL(session.link)
 const key=new URLSearchParams(hash.slice(1)).get('key')
 assert.ok(key.length>=32)
 const upload=(op,key)=>fetch(origin+'/photos/'+op,{method:'POST',headers:{origin,'content-type':'application/json','x-upload-key':key},body:JSON.stringify(example)})
 assert.equal((await fetch(origin+'/')).status,404)
 assert.equal((await fetch(origin+'/photos.html')).status,200)
 assert.equal((await upload('send','wrong')).status,403)
 assert.equal((await upload('send',key)).status,201)
 assert.equal((await upload('list',key)).status,403)
 assert.equal((await fetch(origin+'/photos/'+example.id+'-0.jpg')).status,403)
 assert.equal((await send('teacher','list')).length,1)
 await send('teacher','stop')
 await assert.rejects(fetch(origin+'/photos.html'))
})
