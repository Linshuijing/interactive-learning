// Shared playback for the controlled experiments. The clock is in simulated seconds.
let cursor=0,limit=0,paintFrame,playing=false,pace=1
function transport(){
 return `<div class="transport"><button class="primary" id="startFilm" onclick="toggleFilm()">▶ 播放</button>
 <button onclick="scrub(0)" aria-label="回到起点">↶</button><input id="film" aria-label="实验时刻" type="range" step=".001" min="0" oninput="scrub(+this.value)">
 <button id="pace" onclick="pace=pace===1?.5:pace===.5?.25:1;this.textContent=pace+'×'">1×</button>
 <button onclick="scrub(cursor+.1)">+0.1 s</button></div>`
}
function setFilm(seconds,render,at=0){
 limit=seconds;paintFrame=render;pace=1;$('#film').max=limit;scrub(at)
}
function showFilm(){
 $('#film').value=cursor
 $('#startFilm').textContent=playing?'Ⅱ 暂停':cursor>=limit?'↻ 重播':'▶ 播放'
 paintFrame(cursor)
}
function scrub(s){
 cancelAnimationFrame(frame);playing=false;cursor=Math.min(limit,Math.max(0,s));showFilm()
}
function toggleFilm(){
 if(playing)return scrub(cursor)
 if(cursor>=limit)cursor=0
 playing=true;showFilm()
 let last=performance.now()
 function step(now){
 cursor=Math.min(limit,cursor+pace*Math.max(0,Math.min(.1,(now-last)/1000)));last=now
 playing=cursor<limit;showFilm()
 if(playing)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
const tracks=[
 {name:'相同拉力',ask:'给两只木箱同时施加 6 N 拉力，2 秒后谁走得更远？',choices:['一样远','甲更远','乙更远'],answer:2,initial:[0,2],force:[6,6],why:'甲的静摩擦力和乙的滑动摩擦力都是 6 N。两者合力为零，各自保持初速度，2 秒内分别移动 0 m 和 4 m。'},
 {name:'静摩擦',ask:'甲和乙原来都静止，分别用 4 N 和 2 N 向右拉。摩擦力大小各是多少？',choices:['都是 8 N','分别为 4 N 和 2 N','都是 6 N'],answer:1,initial:[0,0],force:[4,2],why:'8 N 是静摩擦力的上限。木箱静止时，静摩擦力分别平衡 4 N 和 2 N 的拉力。'},
 {name:'同时松手',ask:'两只箱子以 2 m/s、4 m/s 滑动，同时松手。乙的停止距离是甲的几倍？',choices:['2 倍','4 倍','一样远'],answer:1,initial:[2,4],force:[0,0],why:'两者减速时加速度都是 −3 m/s²。停止距离为初速度的平方除以 6，分别约为 0.67 m 和 2.67 m。'}
]
let pair=0,guess=-1
function labDefs(){return stage().match(/<defs>[\s\S]*?<\/defs>/)[0]}
function compare(){
 cancelAnimationFrame(frame);playing=false
 const q=tracks[pair],done=records.has(q.name)
 guess=-1
 $('section').innerHTML=`<div class="tabs row flex">${tracks.map((item,i)=>`<button class="${i===pair?'selected':''}" onclick="pair=${i};compare()">${item.name}</button>`).join('')}</div>
 <svg class="graph lanes" viewBox="0 0 860 400" xmlns:xlink="http://www.w3.org/1999/xlink" aria-label="甲乙两箱同步对照">${labDefs()}
 ${[0,1].map(i=>`<g transform="translate(0 ${i*200})"><rect width="860" height="200" fill="${i?'#e7f6f2':'#e9f2ff'}"/>
 <text x="23" y="33" font-size="21" fill="#234362" font-weight="bold">${'甲乙'[i]}　初速 ${q.initial[i]} m/s　拉力 ${q.force[i]} N</text>
 <text id="read${i}" x="832" y="33" font-size="21" text-anchor="end" fill="#164e72"></text>
 <rect y="158" width="860" height="42" fill="#203750"/>
 ${Array.from({length:41},(_,k)=>`<path d="M${140+k*14} 158v${k%10?7:13}" stroke="#b8cada"/>${k%10?'':`<text x="${140+k*14}" text-anchor="middle" y="191" fill="white" font-size="18">${k/10} m</text>`}`).join('')}
 <g id="track${i}"></g><g id="cart${i}"><use xlink:href="#crate"/><g id="forces${i}"></g><path d="M0 0v15" stroke="#0fc8a2" stroke-width="5"/></g></g>`).join('')}</svg>
 <div id="pairBar">${done?transport():'<p class="notice">先预测，再同时启动两个木箱。</p>'}</div>
 <div class="metrics" id="pairData"></div>`
 $('aside').innerHTML=`<h2>预测与验证　${pair+1} / 3</h2><p class="lead">两箱质量均为 2 kg，最大静摩擦力为 8 N，滑动摩擦力为 6 N。</p><h3>${q.ask}</h3>
 <div class="stack">${q.choices.map((s,i)=>`<button id="option${i}" onclick="choose(${i})">${s}</button>`).join('')}</div>
 <textarea id="idea" placeholder="写下判断依据" aria-label="判断依据"></textarea>
 <button class="primary wide" onclick="testPair()">验证预测</button><div id="response" aria-live="polite"></div>${pair===2?'':'<button class="wide review" onclick="queryLab()">选数据算功 →</button>'}`
 if(done){setFilm(2,paintPair,2);pairResult()}else paintPair(0)
}
function choose(i){
 guess=i
 for(let k=0;k<3;k++)$('#option'+k).className=k===i?'selected':''
}
function testPair(){
 const q=tracks[pair],r=$('#idea').value.trim()
 if(guess<0||!r)return $('#response').textContent='请选择一项并写下判断依据。'
 save(q.name,q.choices[guess],r,0,guess===q.answer)
 $('#pairBar').innerHTML=transport();$('#response').textContent='观察两只木箱的速度和位移。'
 setFilm(2,paintPair);toggleFilm()
}
function pairResult(){
 let q=tracks[pair],m=records.get(q.name)
 $('#response').innerHTML=`<div class="note ${m.result==='需复核'?'':'good'}">${m.result==='需复核'?'再对照一下。':'预测正确。'}${q.why}</div>
 <button class="primary wide" onclick="${pair<2?'pair++;compare()':'queryLab()'}">${pair<2?'下一组对照':'自己选数据'} →</button>`
}
function paintPair(s){
 const q=tracks[pair],done=records.has(q.name)
 let data=[]
 for(let i=0;i<2;i++){
 const at=u=>advance({x:0,v:q.initial[i]},q.force[i],u),p=at(s)
 $('#cart'+i).setAttribute('transform',`translate(${140+140*p.x} 157) scale(.8)`)
 $('#forces'+i).innerHTML=done?arrow(q.force[i],1,-55,'#114ed4','拉力')+arrow(p.f,-1,-7,'#bc4516','摩擦'):''
 $('#read'+i).textContent=done?`${p.x.toFixed(2)} m　${p.v.toFixed(2)} m/s`:'等待验证'
 let dots=''
 for(let j=0;j<s;j+=.25)dots+=`<circle cx="${140+140*at(j).x}" cy="148" r="4" fill="#088e83"/>`
 $('#track'+i).innerHTML=dots
 data.push((q.force[i]-p.f)+' N')
 }
 $('#pairData').innerHTML=done?['时间','甲合力','乙合力','打点间隔'].map((name,i)=>`<div><small>${name}</small><span>${[s.toFixed(2)+' s',...data,'0.25 s'][i]}</span></div>`).join(''):''
 if(done&&s>=2)pairResult()
}

// Students can request only the measurements they judge useful.
const evidence=[
 ['初速度','开始计时时，木箱正在向右滑动，速度为 2 m/s。'],
 ['接触状态','木箱与地面相对滑动，滑动摩擦力为 6 N。'],
 ['起点和终点','起点位置 3 m，终点位置 7 m，向右为正。'],
 ['最大静摩擦力','最大静摩擦力为 8 N。']
]
let requested=new Set(),infoDraft=''
function queryLab(){
 $('#intro h1').textContent='只知道拉力和时间，能算出功吗？'
 $('#intro p').textContent='按需调取实验数据，说明你为什么需要它。'
 cancelAnimationFrame(frame);playing=false
 $('section').innerHTML=`<div class="pad"><div class="row"><h2>你来选仪器</h2><button class="sub" onclick="go(3)">返回双轨</button></div>
 <p class="lead">一只 2 kg 木箱在水平地面上受到向右的 6 N 恒定拉力，持续 2 s。求这段时间内拉力做的功。</p>
 <svg class="graph route" viewBox="0 0 740 175" xmlns:xlink="http://www.w3.org/1999/xlink">${labDefs()}
 <path d="M0 127H740" stroke="#465c74" stroke-width="5"/>
 <g transform="translate(180 125) scale(.8)"><use xlink:href="#crate"/>${arrow(6,1,-55,'#114ed4','拉力')}</g>
 <g id="markers"></g></svg>
 <h3>选择需要查看的数据</h3><div class="evidence">${evidence.map(([name],i)=>`<button id="data${i}" onclick="requestDatum(${i})">＋　${name}</button>`).join('')}</div></div>`
 $('aside').innerHTML=`<h2>拉力做了多少功？</h2><p class="lead">可以只看一项数据，也可以组合多项推断。写明你是怎样得到位移的。</p>
 <form>${fields(['拉力功 / J'])}<textarea aria-label="选择数据的依据" placeholder="我的计算依据" id="basis" required oninput="infoDraft=this.value"></textarea><button class="primary wide">检验计算</button></form><div id="feedback" aria-live="polite"></div>`
 $('#basis').value=infoDraft
 for(const i of requested)requestDatum(i)
 $('form').onsubmit=e=>{
 e.preventDefault()
 let r=$('#basis').value.trim()
 if(!r)return $('#basis').focus()
 const enough=requested.has(2)||(requested.has(0)&&requested.has(1)),a=values(1)[0],ok=enough&&a===24
 const chosen=Array.from(requested,i=>evidence[i][0]).join('、')||'未查数据'
 save('数据选择',chosen+'，'+a+' J',r,records.has('数据选择')?1:0,ok)
 const tip=!enough?'现在还不能确定这段位移。可以直接测量位置变化，或结合初速度和受力推算。':a===0?'即使合功为零，拉力仍可能做正功。':a===42?'7 m 是终点位置，计算位移还要减去起点位置。':'先求沿拉力方向的位移，再用拉力乘以位移。'
 $('#feedback').innerHTML=ok?'<div class="note good">拉力做功 6 × (7 − 3) = 24 J。也可以用滑动时的两力平衡推出速度不变，位移为 2 × 2 = 4 m。</div><button class="wide primary" onclick="go(1)">进入测量 →</button>':'<div class="note">'+tip+'</div>'
 }
}
function requestDatum(i){
 requested.add(i)
 let el=$('#data'+i);el.textContent='✓ '+evidence[i][1];el.className='selected'
 if(i===2)$('#markers').innerHTML='<g transform="translate(560 125) scale(.8)" opacity=".55"><use xlink:href="#crate"/></g><path d="M180 136V145H560V136" stroke="#235eea" fill="none" stroke-width="2"/><text x="180" y="167" text-anchor="middle" font-size="18">3 m</text><text x="560" y="167" text-anchor="middle" font-size="18">7 m</text>'
}
