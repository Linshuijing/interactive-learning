(()=>{
const $=s=>document.querySelector(s),params=new URLSearchParams(location.hash.slice(1))
const phone=location.pathname==='/photos.html'
const key=params.get('key')||''
if(phone)$('#back').remove()
const source=/^sd-202[0-6]-(0[1-9]|1[0-8])$/.test(params.get('source'))?params.get('source'):''
if(source)$('#origin').textContent='已关联山东 '+source.slice(3,7)+' 年第 '+Number(source.slice(-2))+' 题，可直接上传作答。'
const files={question:[],answer:[]},limits={question:3,answer:5}
let pending=0,busy=false,id
function message(t){$('#state').textContent=t}
function lock(){
 $('button[type=submit]').disabled=busy||pending>0
 document.querySelectorAll('input,textarea,figure button').forEach(x=>x.disabled=busy||pending>0)
}
function draw(k){
 $('#'+k).innerHTML=files[k].map((src,i)=>`<figure><img src="${src}" alt="第 ${i+1} 页"><figcaption>第 ${i+1} 页</figcaption><button type="button" data-index="${i}" data-op="rotate">旋转</button> <button type="button" data-index="${i}" data-op="delete">移除</button></figure>`).join('')
}
async function jpeg(src,rotate=false){
 const image=new Image()
 image.src=src
 await image.decode()
 const scale=Math.min(1,2048/Math.max(image.naturalWidth,image.naturalHeight))
 const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale))
 const c=document.createElement('canvas')
 c.width=rotate?h:w;c.height=rotate?w:h
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 if(rotate){ctx.translate(h,0);ctx.rotate(Math.PI/2)}
 ctx.drawImage(image,0,0,w,h)
 let data=c.toDataURL('image/jpeg',.87)
 if(data.length>2400000)data=c.toDataURL('image/jpeg',.68)
 if(data.length>2900000)throw Error('图片过大，请缩小后重试。')
 return data
}
async function change(k,fn){
 pending++;lock();message('正在处理图片…')
 try{await fn();id=null;draw(k);message('')}
 catch(e){message(e.message.startsWith('图片')?e.message:'无法读取图片，请选择 JPEG、PNG 或可预览的手机照片。')}
 finally{pending--;lock()}
}
for(const k of Object.keys(files)){
 const title=k==='question'?'题目':'我的作答'
 $('#pages').insertAdjacentHTML('beforeend',`<section class="block"><h2>${title}<small>最多 ${limits[k]} 张</small></h2>
 <div class="actions"><label class="file">拍照<input type="file" accept="image/*" capture="environment" aria-label="拍摄${title}"></label>
 <label class="file">从相册或电脑选择<input type="file" accept="image/*" multiple aria-label="选择${title}"></label></div><div class="thumbs" id="${k}"></div></section>`)
 $('#'+k).closest('section').onchange=e=>{
  const incoming=Array.from(e.target.files);e.target.value=''
  if(incoming.length+files[k].length>limits[k])return message(title+'最多上传 '+limits[k]+' 张。')
  change(k,async()=>{
   const batch=[]
   for(const f of incoming){
    if(f.size>25000000||f.type==='image/svg+xml')throw Error('图片格式不支持或超过 25 MB。')
    const url=URL.createObjectURL(f)
    try{batch.push(await jpeg(url))}finally{URL.revokeObjectURL(url)}
   }
   files[k].push(...batch)
  })
 }
 $('#'+k).onclick=e=>{
  const i=Number(e.target.dataset.index)
  if(!Number.isInteger(i))return
  change(k,async()=>{
   if(e.target.dataset.op==='delete')files[k].splice(i,1)
   else files[k][i]=await jpeg(files[k][i],true)
  })
 }
}
$('#note').oninput=()=>{id=null}
$('#send').onsubmit=async e=>{
 e.preventDefault()
 if(busy||pending)return
 if(!source&&!files.question.length)return message('请先拍下题目。')
 if(!files.answer.length)return message('请补上你的作答照片。')
 id??=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
 const body=JSON.stringify({id,source,note:$('#note').value.trim(),...files})
 if(body.length>15990000)return message('照片合计过大，请分次提交。')
 busy=true;lock();message('正在提交，请不要关闭页面…')
 try{
  const res=await fetch('photos/send',{method:'POST',headers:{'Content-Type':'application/json','X-Upload-Key':key},body,signal:AbortSignal.timeout(45000)})
  if(!res.ok)throw Error(res.status===403?'手机入口已失效，请让老师重新开启。':'未能提交，请核对图片并重试。')
  const receipt=await res.json()
  $('#send').hidden=true;$('#receipt').hidden=false
  $('#receipt').innerHTML=`<h2>已送到老师的收件箱</h2><p>${new Date(receipt.at).toLocaleString('zh-CN')}　·　题目 ${files.question.length} 张，作答 ${files.answer.length} 张</p><button id="again">再交一道</button>`
  $('#again').onclick=()=>{if(source)location.hash='';location.reload()}
  window.scrollTo(0,0)
 }catch(err){message(err.message.startsWith('手机')||err.message.startsWith('未能')?err.message:'连接中断，请检查网络后重试，暂勿关闭本页。')}
 finally{busy=false;lock()}
}
})()
