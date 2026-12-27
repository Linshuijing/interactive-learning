const $=s=>document.querySelector(s), names=['自由探索','测量与解释','独立挑战','双轨对照','判断起滑'],records=new Map()
let page=0,frame,init=2,F=6,t,state,running,seen=new Set(),selected=-1,checked=false,help=0
function go(n){
 cancelAnimationFrame(frame);running=false;playing=false;page=n
 $('nav').innerHTML=[4,0,3,1,2].map((i,j)=>`<button class="${n===i?'on':''}" onclick="go(${i})"><i>0${j+1}</i>${names[i]}</button>`).join('')
 $('#layout').innerHTML='<section></section><aside></aside>'
 if(n===4)return guide()
 $('#intro').innerHTML='<h1>'+['同样拉 6 N，木箱会怎么动？','哪一段可以用来测滑动摩擦力？','换个情境，试试行李箱','两只木箱，同时出发'][n]+'</h1><p>'+['观察木箱在松手后滑了多远，再改变初始状态和拉力，试试你的判断。','从同一次实验的记录中选取数据，再计算各力做的功。','独立完成以下问题。取向右为正方向，g = 10 m/s²。','先预测，再看两条轨道上的运动。每一组实验都使用同一把标尺和同一个时钟。'][n]+'</p>'
 $('#layout').innerHTML='<section></section><aside></aside>'
 ;[explore,measure,challenge,compare][n]()
}
function explore(){
 $('section').innerHTML=`<div class="scene">${stage()}<div class="hud"><span id="status"></span><span id="clock"></span></div></div>
 <div class="transport"><button class="primary" id="run" onclick="play()"></button><button aria-label="回到起点" title="回到起点" onclick="seek(0)">↶</button>
 <input type="range" aria-label="回看已记录的运动" id="seek" min="0" max="6" step="0.001" value="0" oninput="seek(+this.value)">
 <button id="rate" onclick="rate=rate===1?.5:rate===.5?.25:1;draw()">1×</button>
 <button onclick="pause();forward(.1)" title="前进 0.1 秒">+0.1 s</button></div>
 <div class="metrics">${['速度 / m·s⁻¹','位移 / m','合力 / N','加速度 / m·s⁻²'].map((s,i)=>`<div><small>${s}</small><span id="m${i}"></span></div>`).join('')}</div>
 <div class="chart"><div class="row"><h3>运动记录</h3><div><button id="speed" onclick="mode='v';draw()">速度</button><button id="distance" onclick="mode='x';draw()">位移</button></div></div>
 <svg id="curve" viewBox="0 0 740 150" aria-label="运动随时间变化的曲线"></svg>
 <small id="caption"></small></div>`
 $('aside').innerHTML=`<div class="row"><h2>实验控制</h2><button class="sub" onclick="demoRun()">↻ 重播演示</button></div>
 <p id="message"></p><h3>初始状态</h3><div class="row flex"><button id="still" onclick="reset(0,6)">静止</button><button id="slide" onclick="reset(2,6)">滑动 2 m/s</button></div>
 <div class="row force">水平拉力 <b id="force"></b></div>
 <input aria-label="水平拉力" id="pull" type="range" min="0" max="12" step=".5" oninput="change(+this.value)">
 <div class="row muted"><small>0 N</small><small>6 N</small><small>12 N</small></div>
 <div class="row flex presets"><button onclick="change(0)">松手</button><button onclick="change(6)">6 N</button><button onclick="change(10)">10 N</button></div>
 <small>最大静摩擦 8 N　·　滑动摩擦 6 N</small><hr>
 <div class="row"><h3>对照实验</h3><b id="count"></b></div><div id="tasks"></div>
 <div id="explain"></div><button class="primary wide review" onclick="go(3)">双轨对照 · 先预测再验证 →</button>`
 tasks()
 if(first){first=false;demoRun()}else reset(init,6)
}
let first=true,rate=1,mode='v',events,end,automatic,reasonText=''
function tasks(){
 $('#count').textContent=seen.size+' / 3'
 $('#tasks').innerHTML=['静止起步 · 拉力 6 N','滑动起步 · 拉力 6 N','滑动中松手，观察停止'].map((s,i)=>`<button class="wide" onclick="preset(${i})"><span class="${seen.has(i)?'blue':''}">${seen.has(i)?'✓':'○'}　${s}</span> ▶</button>`).join('')
 if(seen.size===3){
 $('#explain').innerHTML=`<h3>合力为零，为什么速度不同？</h3><textarea id="reason" placeholder="写下你的解释" oninput="reasonText=this.value"></textarea><button class="primary wide" onclick="reflect()">对照解释</button><div id="reflection"></div>`
 $('#reason').value=reasonText
 }
}
function reflect(){
 let r=$('#reason').value.trim();if(!r)return $('#reason').focus()
 save('运动解释','自评',r,0)
 $('#reflection').innerHTML='<div class="note">合力决定加速度。合力为零时速度保持初值，所以静止的仍静止，滑动的仍以 2 m/s 运动。松手后摩擦使木箱减速，停下后摩擦力为零。</div>'
}
function pause(){cancelAnimationFrame(frame);running=false}
function reset(v,force=F){
 pause();init=v;t=end=0;automatic=false
 events=[{time:0,x:0,v,F:force}]
 draw()
}
function preset(i){reset(i?2:0,i===2?0:6);play()}
function demoRun(){
 reset(2,6);rate=1;automatic=true;mode='v'
 events.push({time:2.5,x:5,v:2,F:0})
 play()
}
function sample(time){
 let e=events[0]
 for(let i=1;i<events.length&&events[i].time<=time;i++)e=events[i]
 return {...advance(e,e.F,time-e.time),F:e.F}
}
function change(f){
 if(atLimit())reset(init,f)
 automatic=false
 events=events.filter(e=>e.time<t)
 events.push({time:t,x:state.x,v:state.v,F:f})
 end=t;draw()
}
function seek(time){
 pause();t=Math.max(0,Math.min(end,time));draw()
}
function atLimit(){return t>=6||state.x>=10-1e-8}
function forward(dt){
 if(atLimit()){pause();draw();return}
 const prev=t
 t=Math.min(6,t+dt)
 let next=sample(t)
 if(next.x>=10){
 let lo=prev,hi=t
 for(let i=0;i<36;i++){let m=(lo+hi)/2;if(sample(m).x<10)lo=m;else hi=m}
 t=hi
 }else if(state.v>0&&!next.v){
 let e=events.filter(e=>e.time<=t).pop()
 if(e.F<6)t=Math.min(t,e.time+e.v*2/(6-e.F))
 }
 end=Math.max(end,t)
 const stopped=state.v>0&&sample(t).v===0
 if(stopped||sample(t).x>=10-1e-8||t>=6||(!state.v&&!next.v&&t>=1.5&&prev<1.5))pause()
 draw()
 const task=init?1:0
 if(!automatic&&t>=.5&&events[0].F===6&&(!events[1]||events[1].time>=.5)&&!seen.has(task)){seen.add(task);tasks()}
 if(!automatic&&stopped&&F===0&&!seen.has(2)){seen.add(2);tasks()}
}
function play(){
 if(running){pause();draw();return}
 if(atLimit()||automatic&&t>=end&&t>0&&!state.v)t=0
 running=true;draw();let last=performance.now()
 function tick(now){
 let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now
 forward(dt*rate)
 if(running)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function arrow(n,d,y,color,label){
 if(!n)return ''
 let length=n*9,start=d>0?57:-57,tip=start+d*length
 return `<g fill="${color}"><path d="M${start} ${y}H${tip}" stroke="${color}" stroke-width="5"/><path d="M${tip} ${y}l${-d*Math.min(13,length)} -8v16Z"/>
 <g transform="translate(${d*112} ${y-26})"><rect x="-55" y="-15" width="110" height="30" rx="9" fill="white" opacity=".94"/><text y="6" font-size="17" text-anchor="middle" font-weight="bold">${label} ${n} N</text></g></g>`
}
function draw(){
 state=sample(t);F=state.F
 let {x,v,f,a}=state
 const phase=v===0&&a===0?'静止':a>0?'加速':a<0?'减速':'匀速'
 $('#box').setAttribute('transform',`translate(${180+60*x} 278)`)
 $('#vectors').innerHTML=arrow(F,1,-55,'#114ed4','拉力')+arrow(f,-1,-7,'#bc4516','摩擦')+
 `<g transform="translate(0 -146)"><rect x="-68" y="-18" width="136" height="35" rx="17" fill="#0b675e"/><text y="6" text-anchor="middle" fill="white" font-size="19" font-weight="bold">${v?'→ ':''}${v.toFixed(2)} m/s</text></g>`
 let dots=events.slice(1).filter(e=>e.F===0&&e.time<=t).slice(-1).map(e=>'<path d="M'+(180+60*e.x)+' 336v28" stroke="#ffb367" stroke-width="3"/>').join('')
 for(let i=0;i<t-1e-6;i+=.25)dots+=`<circle cx="${180+60*sample(i).x}" cy="350" r="4" fill="#63e5cc"/>`
 $('#trail').innerHTML=dots+`<circle cx="${180+60*x}" cy="350" r="5" fill="white"/>`
 $('#status').textContent=(automatic?'演示 · ':'实验 · ')+phase+(running?'':atLimit()?' · 结束':t<end?' · 回看':'')
 $('#clock').textContent=t.toFixed(2)+' s'
 $('#force').textContent=F+' N';$('#pull').value=F
 $('#still').className=init?'':'selected';$('#slide').className=init?'selected':''
 $('#rate').textContent=rate+'×'
 $('#run').textContent=running?'Ⅱ 暂停':atLimit()||automatic&&t===end&&t>0&&!v?'↻ 重播':t?'▶ 继续':'▶ 开始'
 $('#seek').max=end||6;$('#seek').value=t;$('#seek').disabled=!end
 ;[v,x,F-f,a].forEach((n,i)=>$('#m'+i).textContent=n.toFixed(2))
 $('#message').textContent=atLimit()?'已到记录边界。可回看或重播。':automatic&&t<2.5?'先以 2 m/s 匀速滑动，2.50 秒时自动松手。':!v&&!a?F?'静摩擦抵消拉力。试着把拉力调到 8 N 以上。':x?(automatic?'在 5 m 处松手，又滑行了 0.67 m 才停下。试试下方的对照实验。':'已停下，摩擦消失。试试下方三个对照实验。'):'没有水平拉力，木箱保持静止。':a<0?'摩擦力更大，木箱仍向右滑动，速度逐渐减小。':a>0?'合力向右，木箱每秒增速 '+a+' m/s。':'两力平衡，木箱保持原来的速度。'
 graph()
}
function graph(){
 let velocity=mode==='v',max=velocity?Math.max(4,Math.ceil(sample(end).v/2)*2,...events.filter(e=>e.time<=end).map(e=>Math.ceil(e.v/2)*2)):10
 let px=s=>42+110*s,py=n=>120-100*n/max
 let points=[0,...events.filter(e=>e.time<=end).map(e=>e.time),end]
 for(let i=.05;i<end;i+=.05)points.push(i)
 points.sort((a,b)=>a-b)
 let line=points.map(s=>px(s)+','+py(sample(s)[mode])).join(' ')
 $('#speed').className=velocity?'selected':'';$('#distance').className=velocity?'':'selected'
 $('#curve').innerHTML=[0,max/2,max].map(n=>`<path d="M42 ${py(n)}H702" stroke="#dae3f0"/><text x="32" text-anchor="end" y="${py(n)+5}">${n}</text>`).join('')+
 [0,1,2,3,4,5,6].map(i=>`<text x="${px(i)}" y="143" text-anchor="middle">${i}</text>`).join('')+
 `<text x="721" y="143">s</text><polygon points="42,120 ${line} ${px(end)},120" fill="#dbf6f2"/><polyline points="${line}" stroke="#088275" fill="none" stroke-width="3"/>
 ${events.slice(1).filter(e=>e.time<=end&&e.F===0).slice(-1).map(e=>`<path d="M${px(e.time)} 20V120" stroke="#bc4516" stroke-dasharray="4 3"/><text x="${px(e.time)}" y="15" text-anchor="middle" fill="#bc4516">松手</text>`).join('')}
 <path d="M${px(t)} 20V120" stroke="#225de8"/><circle cx="${px(t)}" cy="${py(state[mode])}" r="5" fill="#225de8"/>`
 $('#caption').textContent=(velocity?'纵轴为速度（m/s）':'纵轴为位移（m）')+'。标尺下方每 0.25 秒记录一次位置，拖动播放条可回看。'
}
