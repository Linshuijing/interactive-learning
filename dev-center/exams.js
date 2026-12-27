const fs=require('node:fs'),path=require('node:path')
const {grade,reasons}=require('../exam-core')
const index=require('../docs/shandong-index.json')
const meta=new Map(index.map(q=>[q.id,q]))
const readYear=y=>JSON.parse(fs.readFileSync(path.join(__dirname,'../.local-papers',y+'.json'),'utf8'))
function examApi(file){
 const runs=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]
 function commit(next,i){
  const data=runs.slice()
  data[i]=next
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file+'.tmp',JSON.stringify(data),{mode:0o600})
  fs.renameSync(file+'.tmp',file)
  runs[i]=next
  return [200,next]
 }
 function handle(role,op,body){
  if(op==='history')return [200,runs]
  const {id,items,mode,started,question,version,score,text,reason}=body
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return [400,{}]
  const i=runs.findIndex(r=>r.id===id)
  const run=runs[i]
  if(op==='submit'&&role==='student'){
   if(!items||typeof items!=='object'||Array.isArray(items)||!Object.keys(items).length||!['single','mock','set'].includes(mode))return [400,{}]
   const keys=Object.keys(items)
   if(keys.length>18||keys.some(k=>!meta.has(k))||mode==='single'&&keys.length!==1||mode==='mock'&&(keys.length!==18||new Set(keys.map(k=>meta.get(k).year)).size!==1))return [400,{}]
   if(run)return JSON.stringify(keys)===JSON.stringify(Object.keys(run.items))&&keys.every(k=>items[k]?.answer===run.items[k].answer&&items[k]?.unsure===run.items[k].unsure)?[200,run]:[409,{}]
   const years={},result={}
   for(const k of keys){
    const q=meta.get(k),a=items[k]
    if(!a||typeof a.answer!=='string'||typeof a.unsure!=='boolean'||a.answer.length>2400)return [400,{}]
    const paper=years[q.year]??=readYear(q.year)
    const key=paper[k].key
    if(key&&(!/^[A-D]*$/.test(a.answer)||new Set(a.answer).size!==a.answer.length||key.length===1&&a.answer.length>1))return [400,{}]
    result[k]={answer:a.answer,unsure:a.unsure,auto:grade(q,key,a.answer)}
   }
   const at=Date.now()
   return commit({id,mode,at,started:Number.isSafeInteger(started)&&started>0&&started<=at?started:at,version:0,items:result},runs.length)
  }
  if(!run||!Object.hasOwn(run.items,question))return [404,{}]
  if(version!==run.version)return [409,{}]
  const a={...run.items[question]},q=meta.get(question)
  if(score!=null&&(!Number.isInteger(score)||score<0||score>q.points||a.auto!=null))return [400,{}]
  if(typeof text!=='string'||text.length>800)return [400,{}]
  if(role==='teacher'&&op==='mark'){
   if(score!=null)a.teacher=score
   a.reply=text
  }else if(role==='student'&&op==='reflect'){
   if(reason!==''&&!reasons.includes(reason))return [400,{}]
   if(score!=null)a.self=score
   a.reason=reason;a.ask=text
  }else return [403,{}]
  return commit({...run,version:version+1,items:{...run.items,[question]:a}},i)
 }
 return async(req,res,role,op)=>{
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
  if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,{})
  req.setEncoding('utf8')
  let raw=''
  try{
   for await(const chunk of req){raw+=chunk;if(raw.length>100000)return send(413,{})}
   const body=JSON.parse(raw)
   if(!body||typeof body!=='object')return send(400,{})
   send(...handle(role,op,body))
  }catch(e){send(e instanceof SyntaxError?400:500,{})}
 }
}
function serveExam(req,res,role,api){
 const url=req.url.split('?')[0].replace(/^\/preview\//,'/')
 if(url.startsWith('/exams/')){api(req,res,role,url.slice(7));return true}
 if(req.method!=='GET')return false
 const asset=url.slice(1)
 if(!['exam.html','exam.js','exam-core.js','paper-models.js','exam.css','library.css','curriculum.js','shandong-index.json'].includes(asset)&&!/^paper-202[0-6]\.json$/.test(asset))return false
 const file=/^paper-202[0-6]\.json$/.test(asset)?'.local-papers/'+asset.slice(6):asset==='shandong-index.json'?'docs/'+asset:asset
 const name=path.join(__dirname,'..',file)
 if(!fs.existsSync(name)){res.writeHead(404);res.end();return true}
 const mime={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'}
 res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'"})
 fs.createReadStream(name).pipe(res)
 return true
}
module.exports={examApi,serveExam}
