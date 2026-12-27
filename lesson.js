// Keep attempts in this page only. Never infer reasoning quality from a numeric answer.
function save(k,a,r,h,ok){
 if(!records.has(k))records.set(k,{a,r,h,attempts:[]})
 const entry=records.get(k)
 entry.attempts.push({answer:a,reason:r,hint:h,correct:ok})
 entry.lastOK=ok
 entry.result=ok===undefined?'待自评':!ok?'需复核':entry.attempts[0].correct&&!entry.h?'首次答对':'辅助完成'
}
function report(){
 const log=$('#log')
 log.textContent=records.size?'本页记录，刷新后清空。只自动核对选项与数值，理由需自评。':'完成预测或提交答案后，这里会保留首次作答。'
 for(let [k,m] of records){
 let el=document.createElement('div');el.className='note'+(m.lastOK?' good':'')
 el.textContent=k+' · '+m.result+'　首次提示等级 '+m.h+'\n首次答案　'+m.a+'\n依据　'+m.r
 if(m.attempts.length>1)el.textContent+='\n最近一次　'+m.attempts.at(-1).answer+'　共 '+m.attempts.length+' 次'
 log.append(el)
 }
 $('dialog').showModal()
}
function downloadLog(){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(records),null,2)],{type:'application/json'}))
 a.download='physics-practice.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function fields(labels){return labels.map((s,i)=>`<label class="row">${s}<input required type="number" step="any" id="n${i}"></label>`).join('')}
const works=['拉力功 / J','摩擦力功 / J']
function values(n){return Array.from({length:n},(_,i)=>+$('#n'+i).value)}
function match(a,b){return b.every((v,i)=>Math.abs(a[i]-v)<1e-7)}
const cases=[
 {name:'行李箱',m:3,peak:12,pull:9,d:4,v:null,color:'#2570cc',text:'在机场水平地面上拖动没有滚轮的行李箱'},
 {name:'器材箱',m:5,peak:15,pull:10,d:6,v:4,color:'#078373',text:'在水平仓库地面上拖动器材箱'},
 {name:'雪橇',m:20,peak:50,pull:30,d:8,v:null,color:'#b75323',text:'在水平雪地上拖动载货雪橇'}
]
let round=0
function keyFor(i){return cases[round].name+' · '+['受力','做功','信息充分性'][i]}
function answers(q){
 const a=q.pull/q.m,w=q.pull*q.d
 return [a/10,w,-w,-a,q.v===null?null:q.v*q.v/(2*a)]
}
function cargo(q){
 return `<g fill="${q.color}" stroke="#163558" stroke-width="2.5" stroke-linejoin="round">
 ${q.name==='雪橇'?'<path d="M-48-14H43L54-24M-27-14V0M26-14V0M-52 0H41Q62 0 62-20" fill="none" stroke-width="6"/><rect x="-40" y="-69" width="80" height="52" rx="5"/>':'<path d="M-15-64V-77H15V-64" stroke-width="6" fill="none"/><rect x="-43" y="-65" width="86" height="64" rx="9"/><path d="M-30-64V-1M30-64V-1" stroke="#ffffff" opacity=".48" stroke-width="5"/>'}
 <text y="${q.name==='雪橇'?-37:-27}" font-size="17" font-weight="bold" fill="white" stroke="none" text-anchor="middle">${q.m} kg</text></g>`
}
function diagram(q){
 return `<svg class="graph route" viewBox="0 0 740 198" role="img" aria-label="匀速段及松手后阶段示意">
 <path d="M0 126H740" stroke="#94afc6" stroke-width="5"/>
 <path d="M95 148H440M95 140V156M440 140V156" stroke="#2661d8" stroke-width="2"/>
 <path d="M440 25V126" stroke="#b85624" stroke-dasharray="5 4" stroke-width="2"/>
 <g transform="translate(95 124)">${cargo(q)}</g><g transform="translate(440 124)" opacity=".5">${cargo(q)}</g>
 <path d="M162 90H326L312 82M326 90L312 98" stroke="#225de8" fill="none" stroke-width="4"/>
 <g text-anchor="middle" font-size="19" fill="#284662"><text x="244" y="70">拉力 ${q.pull} N</text><text x="440" y="22">松手</text><text x="267" y="180">匀速滑动 ${q.d} m</text><text x="585" y="180">停止距离 ？</text><text x="597" y="79">${q.v===null?'松手后继续滑动':'松手速度 '+q.v+' m/s'}</text></g></svg>`
}
function challenge(){
 let q=cases[round]
 $('#intro h1').textContent='换个情境，试试'+q.name
 $('section').innerHTML=`<div class="pad"><div class="row flex tabs">${cases.map((item,i)=>`<button class="${i===round?'selected':''}" onclick="round=${i};challenge()">${item.name}</button>`).join('')}</div>
 <p class="prompt">${q.text}，总质量为 ${q.m} kg。向右拉动时水平拉力的启动峰值是 ${q.peak} N，随后保持 ${q.pull} N，匀速滑动 ${q.d} m 后松手。${q.v?'松手瞬间速度为 '+q.v+' m/s。':''}整个水平面粗糙程度相同，忽略空气阻力。</p>
 ${diagram(q)}
 <form><div class="answers">${fields(['动摩擦因数','匀速段拉力功 / J','匀速段摩擦功 / J','松手后滑动时加速度 / (m/s²)'])}</div>
 <h3>能唯一确定松手后的停止距离吗？</h3>
 <div class="row choices"><label><input required type="radio" name="stop" value="能" onchange="distanceChoice(true)"> 能</label><label><input type="radio" name="stop" value="不能" onchange="distanceChoice(false)"> 不能</label>
 <label id="stopField" hidden>距离 / m <input type="number" id="stopValue" step="any"></label></div>
 <textarea id="proof" aria-label="解题依据" required placeholder="说明受力、做功和停止距离的判断依据"></textarea><button class="primary wide">提交整题</button></form></div>`
 $('aside').innerHTML='<h2>独立作答　'+(round+1)+' / 3</h2><p class="lead">本题不提供提示。整题提交后，分别核对受力、做功和条件是否充分。文字理由请自行对照。</p><div class="note">向右为正方向<br>g = 10 m/s²<br>非整数结果可保留两位小数</div>'
 $('form').onsubmit=e=>{
 e.preventDefault();let a=values(4),z=$('input:checked').value,r=$('#proof').value.trim()
 if(!r)return $('#proof').focus()
 let [mu,w,nw,acc,dist]=answers(q)
 const correct=(x,y)=>Math.abs(x-y)<.005000001
 const results=[
 [a[0]+'，'+a[3]+' m/s²',correct(a[0],mu)&&correct(a[3],acc),`匀速时滑动摩擦力为 ${q.pull} N。动摩擦因数为 ${q.pull} ÷ ${q.m*10} = ${mu}。松手后只有摩擦力沿水平方向作用，a = ${acc} m/s²。`],
 [a[1]+' J，'+a[2]+' J',correct(a[1],w)&&correct(a[2],nw),`取匀速段的 ${q.d} m。拉力功为 +${w} J，摩擦功为 −${w} J，两者相加为零。`],
 [z+(z==='能'?'，'+$('#stopValue').value+' m':''),dist===null?z==='不能':z==='能'&&correct(+$('#stopValue').value,dist),dist===null?'缺少松手速度，不能唯一确定停止距离。试试下方的速度滑块。':`已知松手速度。停止距离为 ${q.v}² ÷ (2 × ${-acc}) = ${dist} m。`]]
 $('aside').innerHTML='<h2>核对答案</h2>'+results.map(([value,ok,s],i)=>{
 save(keyFor(i),value,r,0,ok)
 return `<div class="note ${ok?'good':''}"><h3>${['受力','做功','信息充分性'][i]} · ${ok?'正确':'再想想'}</h3>${s}</div>`
 }).join('')+(dist===null?`<label class="row">假设松手速度<b id="tryV"></b></label><input aria-label="假设松手速度" type="range" min="1" max="6" value="2" step=".5" oninput="coast(+this.value)"><div id="coast"></div>`:'')+
 `<button class="primary wide" onclick="${round<2?'round++;challenge()':'report()'}">${round<2?'换个情境再测 →':'查看练习记录'}</button><button class="wide review" onclick="go(${results[0][1]?1:3})">回到${results[0][1]?'测量与解释':'双轨对照'}</button>`
 if(dist===null)coast(2)
 $('aside').scrollIntoView({block:'nearest'})
 }
}
function distanceChoice(show){
 $('#stopField').hidden=!show;$('#stopValue').required=show
}
function coast(v){
 const q=cases[round],d=v*v*q.m/(2*q.pull)
 $('#tryV').textContent=v+' m/s'
 $('#coast').innerHTML=`<svg viewBox="0 0 330 95" class="graph"><path d="M35 61H295" stroke="#aabacd" stroke-width="3"/><g transform="translate(${35+260*d/12} 60) scale(.5)">${cargo(q)}</g><path d="M35 65h${260*d/12}" stroke="#008675" stroke-width="5"/><text y="86" x="35">0</text><text y="86" x="275">12 m</text></svg><p>停止距离为 <b>${d.toFixed(2)} m</b>。改变假设速度，原题给出的拉力与位移仍然成立。</p>`
}
const boxTask=samples.find(q=>q.id==='local-box'),bagTask=samples.find(q=>q.id==='local-bag')
const unit={phase:0,trials:new Map(),pull:6,speed:0}
const targets=[[0,6],[0,8],[0,9],[2,6]]
function guide(){
 const p=unit.phase
 $('#intro').innerHTML='<h1>'+(p<2?'为什么拉了木箱，它却不动？':'换成行李箱，你的判断还成立吗？')+'</h1><p>'+['先预测','动手验证','独立变式','核对结果'].map((s,i)=>i===p?'<b>'+s+'</b>':s).join('　→　')+'</p>'
 if(p===1)return trialView()
 const q=p===0?boxTask:bagTask
 $('section').innerHTML=(p===0?'<div class="scene">'+stage()+'</div>':'')+'<div class="pad"><h2>'+q.title+'</h2><p class="prompt">'+q.stem+'</p></div>'
 if(!p){
  $('#box').setAttribute('transform','translate(180 278)')
  $('#vectors').innerHTML=arrow(6,1,-55,'#114ed4','拉力')
 }
 if(p===3){
  $('aside').innerHTML='<h2>独立变式 · '+(unit.result.every(Boolean)?'两问均正确':'再看初始状态')+'</h2>'+feedback(q,unit.result)+
  '<p>对照你的理由，检查是否区分了静止和滑动。文字理由由你自评。</p><button class="primary wide" onclick="report()">查看练习记录</button><button class="wide review" onclick="unit.phase=2;guide()">重做变式</button><button class="wide review" onclick="unit.phase=1;guide()">回看实验</button>'
  return
 }
 $('aside').innerHTML='<h2>'+(p?'独立作答 · 无提示':'先猜一猜')+'</h2><form>'+q.steps.map((s,i)=>'<h3>'+s.prompt+'</h3>'+s.options.map((o,j)=>'<label><input required type="radio" name="choice'+i+'" value="'+j+'"> '+o+'</label>').join('')).join('')+
 '<textarea required id="basisUnit" aria-label="判断依据" placeholder="写下两次判断的依据"></textarea><button class="primary wide">'+(p?'提交两问':'保存预测，开始实验 →')+'</button></form>'
 $('form').onsubmit=e=>{
  e.preventDefault()
  const reason=$('#basisUnit').value.trim()
  if(!reason)return $('#basisUnit').focus()
  const choices=q.steps.map((_,i)=>Number(e.target.elements['choice'+i].value))
  const result=q.steps.map((s,i)=>choices[i]===s.answer)
  if(!p)unit.prediction={result}
  else unit.result=result
  q.steps.forEach((s,i)=>save(q.title+(i?' · 滑动':' · 静止'),s.options[choices[i]],reason,0,p?result[i]:undefined))
  unit.phase++;guide()
 }
}
function feedback(q,result){
 return q.steps.map((s,i)=>'<div class="note '+(result[i]?'good':'')+'">'+(i?'滑动':'静止')+' · '+(result[i]?'正确':'需复核')+'<br>你的选择：'+records.get(q.title+(i?' · 滑动':' · 静止')).attempts.at(-1).answer+'<br>'+s.explanation+'</div>').join('')
}
function trialView(){
 $('section').innerHTML='<div class="scene">'+stage()+'</div><div class="pad"><div class="row"><h2>每次从起点观察 1 秒</h2><b id="trialForce"></b></div><div class="row flex"><button id="restTrial" onclick="setTrial(0,unit.pull)">从静止开始</button><button id="movingTrial" onclick="setTrial(2,unit.pull)">向右滑动 2 m/s</button></div><input aria-label="实验拉力" type="range" id="trialPull" min="0" max="12" step="0.5" oninput="setTrial(unit.speed,+this.value)"><div class="row muted"><small>0 N</small><small>6 N</small><small>12 N</small></div><button class="primary wide" onclick="runTrial()">运行实验</button><div id="outcome" aria-live="polite"></div></div>'
 setTrial(unit.speed,unit.pull)
 trialList()
}
function setTrial(v,f){
 cancelAnimationFrame(frame)
 unit.speed=v;unit.pull=f
 $('#trialPull').value=f
 $('#trialForce').textContent=f+' N'
 $('#restTrial').className=v?'':'selected'
 $('#movingTrial').className=v?'selected':''
 $('#box').setAttribute('transform','translate(180 278)')
 $('#vectors').innerHTML=arrow(f,1,-55,'#114ed4','拉力')
 $('#outcome').textContent=''
}
function trialList(){
 const done=targets.every(([v,f])=>unit.trials.has(v+':'+f))
 if(done)boxTask.steps.forEach((_,i)=>{
  const entry=records.get(boxTask.title+(i?' · 滑动':' · 静止'))
  const ok=unit.prediction.result[i]
  entry.attempts[0].correct=entry.lastOK=ok
  entry.result=ok?'预测正确':'预测有误'
 })
 $('aside').innerHTML='<h2>对照记录</h2><p>调节拉力或点选下列条件，再运行实验。比较四次结果。</p><div class="stack">'+targets.map(([v,f])=>{
  const r=unit.trials.get(v+':'+f)
  return '<button onclick="setTrial('+v+','+f+')">'+(r?'✓ ':'○ ')+(v?'滑动':'静止')+' · '+f+' N'+(r?'　'+r.v.toFixed(2)+' m/s':'')+'</button>'
 }).join('')+'</div><small>最大静摩擦力 8 N · 滑动摩擦力 6 N</small>'+
 (done?'<hr><h2>回看预测</h2>'+feedback(boxTask,unit.prediction.result)+'<p>8 N 时仍能平衡。超过 8 N 才起滑，此后摩擦力变为 6 N。</p><button class="primary wide" onclick="unit.phase=2;guide()">独立完成变式 →</button>':'')
}
function runTrial(){
 cancelAnimationFrame(frame)
 const {speed:v,pull:f}=unit,start=performance.now()
 $('#outcome').textContent='观察中…'
 function animate(now){
  const elapsed=Math.min(1,Math.max(0,(now-start)/1000))
  const r=advance({x:0,v},f,elapsed)
  $('#box').setAttribute('transform','translate('+(180+60*r.x)+' 278)')
  $('#vectors').innerHTML=arrow(f,1,-55,'#114ed4','拉力')+arrow(r.f,-1,-7,'#bc4516','摩擦')
  if(elapsed<1){frame=requestAnimationFrame(animate);return}
  const why=!r.v?(v?'已减速至停止，之后保持静止。':f===8?'恰好达到静摩擦上限，仍然静止。':'水平合力为零，保持静止。'):!v?'拉力超过上限，木箱起滑。':r.a===0?'合力为零，保持原速度。':r.a>0?'拉力大于滑动摩擦力，向右加速。':'滑动摩擦力更大，木箱减速。'
  $('#outcome').innerHTML='<div class="note">'+why+'<br>1 秒末速度 '+r.v.toFixed(2)+' m/s · 摩擦力大小 '+r.f+' N · 水平合力 '+(f-r.f)+' N（向右为正）</div>'
  unit.trials.set(v+':'+f,r)
  trialList()
 }
 frame=requestAnimationFrame(animate)
}
go(4)
