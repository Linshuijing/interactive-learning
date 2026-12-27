const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const file=path.join(__dirname,'tasks.json')
const port=Number(process.env.CENTER_PORT||4179)
const host='127.0.0.1:'+port
const {classroom,teacher}=require('./classroom')
const api=classroom(path.join(require('node:os').homedir(),'.interactive-learning','short-test-v1.json'))
const {examApi,serveExam}=require('./exams')
const exams=examApi(path.join(require('node:os').homedir(),'.interactive-learning','papers-v1.json'))
const photos=require('./photos').inbox(path.join(require('node:os').homedir(),'.interactive-learning','photos-v1'))
teacher(api,exams,photos).listen(Number(process.env.TEACHER_PORT||4181),'127.0.0.1')
const assets={'/sources.html':'sources.html','/':'index.html','/index.html':'index.html','/tasks.json':'tasks.json'}
assets['/preview/shandong-index.json']='../docs/shandong-index.json'
for(const f of ['library.html','library.css','readings.js','experiments.js','figures.js','cases.js','chapters.js','paper-models.js','topics.js','guides.js','guide-figures.js','library.js','grading.js','study.js','curriculum.js','knowledge.html','quiz.js','checkup.html','index.html','lab.html','style.css','school.css','school.js','catalog.js','bank.js','research.js','scene.js','motion.js','lab.js','measure.js','compare.js','lesson.js','crate.svg','template.json']) assets['/preview/'+f]='../'+f
http.createServer(async(req,res)=>{
 function send(code,data,type='text/plain'){
  res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'})
  res.end(data)
 }
 try{
  if(req.headers.host!==host)return send(403,'Host')
  const key=req.url.split('?')[0]
  if(key.startsWith('/preview/')&&photos.handle(req,res,'student',key.slice(8)))return
  if(key.startsWith('/preview/')&&serveExam(req,res,'student',exams))return
  if(key.startsWith('/preview/api/'))return api(req,res,'student',key.slice(12))
  if(req.method==='GET'&&Object.hasOwn(assets,key)){
   const f=assets[key]
   return send(200,fs.readFileSync(path.join(__dirname,f)),{html:'text/html',js:'text/javascript',json:'application/json',css:'text/css',svg:'image/svg+xml'}[f.split('.').pop()])
  }
  if(req.method!=='POST'||key!='/update'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'拒绝请求')
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;if(body.length>32000)return send(413,'记录过长')}
  const {old,status,session,note}=JSON.parse(body)
  const rows=JSON.parse(fs.readFileSync(file,'utf8')),t=rows.find(x=>x.id===old.id)
  if(!t||JSON.stringify(t)!==JSON.stringify(old))return send(409,'任务已变化，请关闭后重新打开')
  if(!['待决策','待开始','开发中','阻塞','待验收','已验收'].includes(status)||!session?.trim()||typeof note!=='string'||(status==='已验收'&&!note.trim()))return send(400,'请填写会话和验收依据')
  if(t.dep&&['开发中','待验收','已验收'].includes(status)&&!rows.some(x=>x.id===t.dep&&x.status==='已验收'))return send(409,'请先验收前置任务')
  t.history??=[]
  t.history.push({status:t.status,session:t.session,note:t.note,at:t.at})
  Object.assign(t,{status,session,note,at:new Date().toISOString()})
  fs.writeFileSync(file+'.tmp',JSON.stringify(rows,null,2)+'\n')
  fs.renameSync(file+'.tmp',file)
  send(200,'已保存')
 }catch{send(500,'读写失败，请检查任务数据')}
}).listen(port,'127.0.0.1',()=>console.log('http://'+host))
