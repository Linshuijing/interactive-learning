const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {papers,rules,grade}=require('../quiz')
const all=papers[0].ids
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)
function valid(rows,paper){
 return Array.isArray(rows)&&rows.length===Math.max(...paper.ids)+1&&rows.every((r,i)=>r&&typeof r.ask==='boolean'&&
  typeof r.note==='string'&&r.note.length<=240&&['','有把握','没把握','卡住','以前做过'].includes(r.confidence)&&
  Array.isArray(r.a)&&r.a.length===Math.max(3,rules[i].fields.length)&&r.a.every(a=>typeof a==='string'&&a.length<=32)&&
  (r.work===undefined||(rules[i].process&&typeof r.work==='string'&&r.work.length<=1000))&&
  (rules[i].legacyFreeText||!grade(r,i).parts.some(p=>p.state==='invalid'))&&
  rules[i].fields.every((f,j)=>{
   const a=r.a[j]
   if(!a||f.type==='numeric')return true
   const options='ABCD'.slice(0,f.options.length)
   return (f.type==='multi'||a.length===1)&&new Set(a).size===a.length&&[...a].every(x=>options.includes(x))
  }))
}
function classroom(file){
 const records=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]
 function commit(record,index){
  const next=records.slice()
  next[index]=record
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
  records[index]=record
 }
 function handle(role,url,data){
  const {id,rows,index,text,done,version}=data
  if(role==='teacher'&&url==='/list')return [200,records.slice().reverse()]
  if(role==='student'&&url==='/feedbacks'){
   if(!Array.isArray(data.ids)||data.ids.length>100||!data.ids.every(validId))return [400,{}]
   const requested=new Set(data.ids)
   return [200,Object.fromEntries(records.filter(s=>requested.has(s.id)).map(s=>[s.id,s.feedback]))]
  }
  if(!validId(id))return [400,{}]
  const pos=records.findIndex(x=>x.id===id),old=records[pos]
  if(role==='student'&&url==='/submit'){
   const indices=data.indices===undefined?all:data.indices
   if(!Array.isArray(indices)||!indices.length||new Set(indices).size!==indices.length||!papers.some(p=>indices.every(i=>p.ids.includes(i))&&valid(rows,p)))return [400,{}]
   if(old&&(JSON.stringify(old.rows)!==JSON.stringify(rows)||JSON.stringify(old.indices??all)!==JSON.stringify(indices)))return [409,{}]
   const submittedAt=typeof data.submittedAt==='string'&&Number.isFinite(Date.parse(data.submittedAt))?new Date(data.submittedAt).toISOString():null
   if(!old)commit({id,rows,indices,submittedAt,time:new Date().toISOString(),feedback:{},version:0},records.length)
   return [200,{received:true}]
  }
  if(!old)return [404,{}]
  if(role==='student'&&url==='/feedback')return [200,old.feedback]
  if(role!=='teacher'||url!=='/reply')return [403,{}]
  if(!Number.isInteger(index)||!(old.indices??all).includes(index)||typeof text!=='string'||text.length>800||typeof done!=='boolean')return [400,{}]
  const process=data.process??old.feedback[index]?.process
  if(process!==undefined&&(!rules[index].process||!old.rows[index].work?.trim()||!Number.isInteger(process)||process<0||process>rules[index].process))return [400,{}]
  if(version!==old.version)return [409,{}]
  const explainedAt=done?(old.feedback[index]?.explainedAt||new Date().toISOString()):null
  const updated={...old,version:version+1,feedback:{...old.feedback,[index]:{text,done,explainedAt,process}}}
  commit(updated,pos)
  return [200,updated]
 }
 return async function api(req,res,role,url){
  function send(code,data){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
  if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,{})
  let body=''
  req.setEncoding('utf8')
  try{
   for await(const part of req){body+=part;if(body.length>16000)return send(413,{})}
   const data=JSON.parse(body)
   if(!data||typeof data!=='object')return send(400,{})
   send(...handle(role,url,data))
  }catch(e){send(e instanceof SyntaxError?400:500,{})}
 }
}
function teacher(api,exams,photos){
 return http.createServer((req,res)=>{
  if(req.headers.host!=='127.0.0.1:'+req.socket.localPort){res.writeHead(403);return res.end()}
  res.setHeader('X-Frame-Options','DENY')
  if(photos&&photos.handle(req,res,'teacher',req.url.split('?')[0]))return
  if(req.url==='/legacy.html')req.url='/'
  if(exams&&require('./exams').serveExam(req,res,'teacher',exams))return
  if(req.method==='GET'&&['/','/quiz.js','/grading.js'].includes(req.url)){
   const js=req.url!=='/'
   res.writeHead(200,{'Content-Type':(js?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-store'})
   return res.end(fs.readFileSync(path.join(__dirname,js?'..'+req.url:'teacher.html')))
  }
  return api(req,res,'teacher',req.url)
 })
}
module.exports={classroom,teacher}
