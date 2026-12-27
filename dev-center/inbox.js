(()=>{
const $=s=>document.querySelector(s)
let selected='',records=[],view='',paused=false,expires=0
async function post(op,data={}){
 const res=await fetch('/photos/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('请求失败，请刷新后重试。')
 return res.json()
}
function title(r){return r.source?'山东 '+r.source.slice(3,7)+' 年第 '+Number(r.source.slice(-2))+' 题':'自带题目'}
function draw(){
 const r=records.find(x=>x.id===selected)||records[0]
 if(!r){
  $('#list').textContent='还没有收到照片。'
  $('#viewer').textContent='学生在学习首页选择“拍题交作业”，提交后这里会自动显示。'
  return
 }
 selected=r.id
 $('#list').innerHTML=records.map(a=>`<button data-id="${a.id}" aria-current="${selected===a.id}">${a.reviewed?'已看':'待看'} · ${title(a)}<small>${new Date(a.at).toLocaleString('zh-CN')}</small><small>题目 ${a.question} 张　作答 ${a.answer} 张</small></button>`).join('')
 if(view===JSON.stringify(r))return
 view=JSON.stringify(r)
 const pages=(start,n)=>Array.from({length:n},(_,i)=>`<a href="/photos/${r.id}-${start+i}.jpg"><img loading="lazy" alt="${start+i<r.question?'题目':'作答'}第 ${i+1} 页" src="/photos/${r.id}-${start+i}.jpg"></a>`).join('')
 $('#viewer').innerHTML=`<div class="row"><h2>${title(r)}</h2><button id="read">${r.reviewed?'标为待看':'标为已看'}</button></div>
 <small>${new Date(r.at).toLocaleString('zh-CN')} 收到 · 点照片可放大</small>
 ${r.note?'<blockquote></blockquote>':''}
 <div class="columns"><section><h3>题目</h3><div id="original"></div>${pages(0,r.question)}</section><section><h3>学生作答</h3>${pages(r.question,r.answer)}</section></div>`
 if(r.note)$('blockquote').textContent=r.note
 if(r.source){
  const container=$('#original')
  fetch('/paper-'+r.source.slice(3,7)+'.json').then(res=>res.json()).then(data=>{
   const q=data[r.source]
   container.innerHTML=q.body+q.options.map((v,i)=>'<b>'+'ABCD'[i]+'</b>'+v).join('')+'<details><summary>查看参考解析</summary>'+q.solution+'</details>'
  }).catch(()=>container.textContent='本机未找到该原卷，题号见上方。')
 }
 $('#read').onclick=async()=>{
  try{await post('review',{id:r.id,reviewed:!r.reviewed});await refresh()}
  catch(e){$('#sync').textContent=e.message}
 }
}
async function refresh(){
 if(paused)return
 paused=true
 try{
  const next=await post('list')
  if(records[0]?.id!==next[0]?.id&&selected===records[0]?.id&&!$('dialog').open)selected=''
  records=next
  $('#sync').textContent='待看 '+records.filter(r=>!r.reviewed).length+' / 共 '+records.length+' 份　·　每 5 秒刷新'
  draw()
 }catch{$('#sync').textContent='连接中断，正在重试。'}
 finally{paused=false}
}
$('#list').onclick=e=>{const el=e.target.closest('button');if(el){selected=el.dataset.id;draw()}}
$('#viewer').onclick=e=>{
 if(e.target.tagName!=='IMG')return
 e.preventDefault()
 $('.magnify img').src=e.target.src
 $('.magnify img').classList.remove('full')
 $('dialog').showModal()
}
$('#zoom').onclick=()=>$('.magnify img').classList.toggle('full')
$('#close').onclick=()=>$('dialog').close()
async function pairing(op){
 const target=$('#connect'),info=$('#pairState')
 const address=$('#network')?.value
 info.textContent='正在检查…'
 try{
  const state=await post(op,{address})
  target.replaceChildren()
  expires=state.expires||0
  if(state.link){
   const stop=document.createElement('button')
   stop.textContent='关闭上传入口';stop.onclick=()=>pairing('stop')
   if(state.qr){
    const img=document.createElement('img');img.src='data:image/png;base64,'+state.qr;img.alt='学生手机上传二维码';target.append(img)
   }
   const a=document.createElement('a');a.textContent=state.link;a.href=state.link;a.target='_blank';a.rel='noopener'
   target.append(a,document.createElement('br'),stop)
   info.textContent='手机扫码或打开链接。'+new Date(state.expires).toLocaleTimeString('zh-CN')+' 关闭。'
  }else{
   const select=document.createElement('select')
   select.id='network';select.setAttribute('aria-label','选择电脑连接的局域网')
   for(const n of state.networks)select.add(new Option(n.name+' · '+n.address,n.address))
   const start=document.createElement('button')
   start.textContent='开启 15 分钟';start.disabled=!select.length
   start.onclick=()=>{start.disabled=true;pairing('start')}
   target.append(select,start)
   info.textContent=select.length?'选与手机同一网络的网卡。':'未检测到可用的局域网地址。'
  }
 }catch{info.textContent='无法获取状态，请检查网络后重试。'}
}
$('#pair').onclick=()=>{$('#phone').open=true;pairing('status')}
$('#phone').ontoggle=()=>{if($('#phone').open)pairing('status')}
$('#refresh').onclick=refresh
setInterval(()=>{refresh();if(expires&&expires<Date.now()){expires=0;pairing('status')}},5000)
refresh()
})()
