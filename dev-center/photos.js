// Personal single-student inbox. LAN clients only get the upload surface.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http')
const {randomBytes,createHash}=require('node:crypto')
const {execFile}=require('node:child_process')
const ids=new Set(require('../docs/shandong-index.json').map(q=>q.id))
const validId=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
function privateAddresses(){
 return Object.entries(os.networkInterfaces()).flatMap(([name,rows])=>rows.filter(a=>a.family==='IPv4'&&!a.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>({name,address:a.address}))).sort((a,b)=>Number(/vmware|vethernet|virtual/i.test(a.name))-Number(/vmware|vethernet|virtual/i.test(b.name)))
}
function qr(url){
 return new Promise(resolve=>{
  const child=execFile('python',['-c','import qrcode,sys,io,base64; b=io.BytesIO();qrcode.make(sys.stdin.read()).save(b,format="PNG");print(base64.b64encode(b.getvalue()).decode())'],{windowsHide:true,timeout:6000},(err,out)=>resolve(err?'':out.trim()))
  child.stdin.on('error',()=>{})
  child.stdin.end(url)
 })
}
function jpeg(data){
 if(typeof data!=='string'||data.length>3000000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error('photo')
 const b=Buffer.from(data.slice(23),'base64')
 if(b.length<100||b.readUInt16BE(0)!==0xffd8||b.readUInt16BE(b.length-2)!==0xffd9)throw Error('jpeg')
 let size=false
 for(let p=2;p+4<b.length;){
  if(b[p]!==255)break
  const marker=b[p+1],len=b.readUInt16BE(p+2)
  if(len<2||p+2+len>b.length)break
  if([192,193,194].includes(marker)&&len>=8){
   const h=b.readUInt16BE(p+5),w=b.readUInt16BE(p+7)
   size=h>0&&w>0&&w<=2200&&h<=2200
  }
  if(marker===218&&size)return b
  p+=len+2
 }
 throw Error('size')
}
function inbox(dir,addresses=privateAddresses){
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const file=id=>path.join(dir,id+'.json')
 const read=id=>JSON.parse(fs.readFileSync(file(id),'utf8'))
 const list=()=>fs.readdirSync(dir).filter(n=>/^[a-f0-9]{32}\.json$/.test(n)).map(n=>read(n.slice(0,-5))).sort((a,b)=>b.at-a.at)
 function write(rec){
  fs.writeFileSync(file(rec.id)+'.tmp',JSON.stringify(rec),{mode:0o600})
  fs.renameSync(file(rec.id)+'.tmp',file(rec.id))
 }
 function submit({id,source='',note='',question,answer}){
  if(!validId(id)||typeof note!=='string'||note.length>500||source!==''&&!ids.has(source))throw Error('record')
  if(!Array.isArray(question)||!Array.isArray(answer)||(!source&&!question.length)||!answer.length||question.length>3||answer.length>5)throw Error('pages')
  const photos=[...question,...answer].map(jpeg)
  const hash=createHash('sha256').update(JSON.stringify([source,note,question.length]))
  for(const b of photos)hash.update(b)
  const digest=hash.digest('hex')
  if(fs.existsSync(file(id))){
   const old=read(id)
   if(old.digest!==digest)throw Error('conflict')
   return {id,at:old.at}
  }
  const rec={id,source,note,question:question.length,answer:answer.length,at:Date.now(),reviewed:false,digest}
  photos.forEach((b,i)=>fs.writeFileSync(path.join(dir,id+'-'+i+'.jpg'),b,{mode:0o600}))
  write(rec)
  return {id,at:rec.at}
 }
 let session=null
 function stop(){
  if(!session)return
  clearTimeout(session.timer)
  session.server.close()
  session.server.closeAllConnections()
  session=null
 }
 async function start(address){
  if(!addresses().some(a=>a.address===address))throw Error('address')
  if(session)throw Error('active')
  const key=randomBytes(24).toString('hex')
  const server=http.createServer((req,res)=>{
   if(!session||session.server!==server||Date.now()>session.expires||req.headers.host!==address+':'+server.address().port){res.writeHead(403);return res.end()}
   if(!handle(req,res,'phone',req.url.split('?')[0])){res.writeHead(404);res.end()}
  })
  const s=session={key,server,expires:Date.now()+900000,left:20}
  s.timer=setTimeout(stop,900000)
  try{
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,address,resolve)})
   const url='http://'+address+':'+server.address().port+'/photos.html#key='+key
   s.url=url;s.qr=await qr(url)
  }catch(e){if(session===s)stop();throw e}
 }
 function handle(req,res,role,url){
  const teacher=role==='teacher',phone=role==='phone'
  const send=(status,data,mime='application/json')=>{
   res.writeHead(status,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'"})
   res.end(mime==='application/json'?JSON.stringify(data):data)
  }
  if(req.method==='GET'&&['/photos.html','/photos.css','/upload.js',...(teacher?['/','/inbox.js']:[])].includes(url)){
   const f=url==='/'?'inbox.html':url.slice(1)
   send(200,fs.readFileSync(path.join(__dirname,f)),({'js':'text/javascript','css':'text/css','html':'text/html'})[f.split('.')[1]]+'; charset=utf-8')
   return true
  }
  if(!url.startsWith('/photos/'))return false
  const match=url.match(/^\/photos\/([a-f0-9]{32})-([0-7])\.jpg$/)
  if(teacher&&match&&req.method==='GET'){
   const f=path.join(dir,match[1]+'-'+match[2]+'.jpg')
   if(!fs.existsSync(f)||!fs.existsSync(file(match[1])))send(404,{})
   else send(200,fs.readFileSync(f),'image/jpeg')
   return true
  }
  if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json'||phone&&(!session||req.headers['x-upload-key']!==session.key||session.left<=0)){send(403,{});return true}
  const current=session
  async function processRequest(){
   let raw=''
   req.setEncoding('utf8')
   const max=url==='/photos/send'?16000000:2048
   for await(const chunk of req){raw+=chunk;if(raw.length>max)return send(413,{})}
   const body=JSON.parse(raw)
   if(!teacher&&url==='/photos/send'){
    if(phone&&(current!==session||current.left<=0||Date.now()>current.expires))return send(403,{})
    const receipt=submit(body)
    if(phone)current.left--
    return send(201,receipt)
   }
   if(!teacher)return send(403,{})
   if(url==='/photos/list')return send(200,list().map(({digest,...r})=>r))
   if(url==='/photos/review'&&validId(body.id)&&typeof body.reviewed==='boolean'){
    const rec=read(body.id);rec.reviewed=body.reviewed;write(rec);return send(200,{})
   }
   if(['/photos/start','/photos/stop','/photos/status'].includes(url)){
    if(url==='/photos/start')await start(body.address)
    if(url==='/photos/stop')stop()
    return send(200,{networks:addresses(),link:session?.url,qr:session?.qr,expires:session?.expires,left:session?.left})
   }
   send(404,{})
  }
  processRequest().catch(e=>{if(!res.headersSent)send(e.message==='conflict'?409:e.code?500:400,{})})
  return true
 }
 return {handle,stop}
}
module.exports={inbox,privateAddresses}
