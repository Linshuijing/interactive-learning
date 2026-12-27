// The measurement trial has its own force schedule, independent of the free lab.
function reading(s){
 if(s<1)return {F:8*s,...advance({x:0,v:0},8*s,0)}
 if(s<2)return {F:10,...advance({x:0,v:0},10,s-1)}
 return {F:6,...advance({x:1,v:2},6,s-2)}
}
function plot(pos){
 const curve=pos?'M55 170H245Q340 170 435 126L625 38':'M55 170L245 82V60H435V104H625'
 return `<svg class="graph plot" viewBox="0 0 660 205" onclick="plotTap(event,this)" aria-label="${pos?'位置':'拉力'}随时间变化">
 <text x="10" y="17">${pos?'位置 / m':'拉力 / N'}</text>
 ${[0,1,2].map(i=>`<rect x="${55+190*i}" y="26" width="189" height="144" fill="${selected===i?'#dbeaff':'#f3f6fa'}"/><text x="${150+190*i}" y="48" fill="#4064a1" text-anchor="middle">${'ABC'[i]}</text>`).join('')}
 <path d="M55 25V170H630" stroke="#90a2bd" fill="none"/>${(pos?[1,2,3]:[6,8,10]).map(n=>`<path stroke="#adbed3" stroke-dasharray="4 4" d="M55 ${170-n*(pos?44:11)}h570"/><text x="27" y="${175-n*(pos?44:11)}">${n}</text>`).join('')}
 <path d="${curve}" stroke="${pos?'#008675':'#235eea'}" stroke-width="4" fill="none"/>
 ${[0,1,2,3].map(i=>`<text x="${50+i*190}" y="191">${i}</text>`).join('')}<text x="482" y="193">时间 / s</text>
 <g id="${pos?'pinX':'pinF'}"></g></svg>`
}
let why='',markTime=0
function plotTap(e,el){
 let pos=(e.clientX-el.getBoundingClientRect().left)*660/el.getBoundingClientRect().width
 let u=Math.max(0,Math.min(3,(pos-55)/190))
 if(records.has('选段'))scrub(u)
 else pick(Math.min(2,Math.floor(u)))
}
function pick(i){
 if(checked)return
 why=$('#why').value;selected=i;measure()
}
function measure(){
 const open=records.has('选段')
 $('section').innerHTML=`<div class="pad data"><div class="row"><h2>独立测量记录</h2><small>2 kg　·　初速 0</small></div>
 <p>最大静摩擦力 8 N，滑动摩擦力 6 N。木箱在 1 s 时改用 10 N 拉力，2 s 时改用 6 N。</p>
 ${open?`<svg class="graph" viewBox="0 0 740 134" xmlns:xlink="http://www.w3.org/1999/xlink">${labDefs()}
 <rect width="740" height="134" rx="10" fill="#edf5ff"/><rect y="102" width="740" height="32" fill="#253d5a"/>
 ${[0,1,2,3].map(k=>`<text x="${130+160*k}" y="125" fill="white" text-anchor="middle" font-size="17">${k} m</text>`).join('')}
 <g id="measured"><use xlink:href="#crate"/><g id="load"></g></g><text id="reading" y="22" x="720" text-anchor="end" fill="#305479" font-size="17"></text></svg>
 ${transport()}` :''}
 ${plot(false)}
 ${open?plot(true)+'<small>点图定位时刻。蓝点表示拉力，绿点表示位置。</small>':'<div class="note">点击图中的 A、B 或 C 区间。提交理由后，解锁位置图和同步回放。</div>'}</div>`
 if(open)setFilm(3,paintMeasure,markTime)
 if(checked)return work()
 $('aside').innerHTML=`<h2>选出匀速滑动段</h2><p class="lead">哪个区间能直接用拉力大小测出滑动摩擦力？</p>
 <div class="row flex">${[0,1,2].map(i=>`<button class="${selected===i?'selected':''}" onclick="pick(${i})">${'ABC'[i]} 段</button>`).join('')}</div><label>选择理由</label><textarea id="why" oninput="why=this.value" placeholder="说明木箱是否滑动、合力怎样"></textarea>
 <div class="stack"><button class="primary" onclick="verify()">${open?'重新判断':'提交并查看位置图'}</button>
 <button onclick="revealHint()">${help?'继续提示':'需要提示'}</button></div><p id="msg" aria-live="polite"></p>`
 $('#why').value=why
}
function revealHint(){
 help=Math.min(2,Number(help)+1)
 $('#msg').textContent=help===1?'匀速滑动时，水平合力是多少？':'还要确保木箱在滑动。先排除位置不变的区间，再比较拉力与滑动摩擦力。'
}
function verify(){
 why=$('#why').value.trim();if(selected<0||!why)return $('#msg').textContent='请选一段并写下理由。'
 checked=selected===2;save('选段','ABC'[selected],why,+help,checked)
 markTime=selected;measure();toggleFilm()
 if(!checked)$('#msg').textContent=selected?'B 段拉力不变，但合力为 4 N。看看位置图的斜率如何变化，再重选。':'A 段位置不变，静摩擦平衡拉力。请重选。'
}
function paintMeasure(s){
 markTime=s
 const {F,f,x,v}=reading(s)
 $('#measured').setAttribute('transform',`translate(${130+160*x} 101) scale(.67)`)
 $('#load').innerHTML=arrow(+F.toFixed(1),1,-55,'#114ed4','拉力')+arrow(+f.toFixed(1),-1,-7,'#bc4516','摩擦')
 $('#reading').textContent=`${s.toFixed(2)} s　${x.toFixed(2)} m　${v.toFixed(2)} m/s`
 for(let [id,y,c] of [['#pinF',170-F*11,'#235eea'],['#pinX',170-x*44,'#008675']]){
 let cx=55+190*s
 $(id).innerHTML=`<path d="M${cx} 26V170" stroke="${c}" stroke-width="1.5"/><circle cx="${cx}" cy="${y}" r="6" fill="${c}" stroke="white" stroke-width="2"/>`
 }
 if(checked&&records.get('木箱做功')?.lastOK&&$('#bars'))paintWork(x)
}
function paintWork(x){
 const j=6*Math.max(0,x-1)
 $('#bars').innerHTML=`<h3>C 段累计做功</h3><small>拖动回放条比较两力做功，起点为 2 s。</small>
 <div class="energy"><div style="width:${j*4}%"></div><div style="width:${j*4}%"></div></div>
 <div class="row"><small>摩擦 −${j.toFixed(1)} J</small><small>合功 0 J</small><small>拉力 +${j.toFixed(1)} J</small></div>`
}
function work(){
 $('aside').innerHTML=`<h2>C 段 · 功的计算</h2><p class="lead">从 2 s 到 3 s，拉力与滑动摩擦力大小均为 6 N。读出这段位移，计算两个力各自做的功。</p>
 <div class="row flex"><button onclick="scrub(2)">定位起点</button><button onclick="scrub(3)">定位终点</button></div>
 <form>${fields([...works,'合功 / J'])}<label>如何确定功的正负？</label><textarea required id="wr"></textarea><button class="primary wide">核对结果</button></form><div id="msg" aria-live="polite"></div><div id="bars"></div>`
 $('form').onsubmit=e=>{
 e.preventDefault();let a=values(3),ok=match(a,[12,-12,0]),r=$('#wr').value.trim()
 if(!r)return $('#wr').focus()
 save('木箱做功',a.join(' / '),r,records.has('木箱做功')?1:0,ok)
 const tip=a[0]===18?'位置从 1 m 变到 3 m。算功要用两者之差。':a[1]>0?'摩擦力向左，位移向右。再判断摩擦力做功的符号。':a[0]===0?'合力为零时，单个力仍可以做功。先单独看拉力。':'用力乘以该段位移并考虑方向，合功是两项的代数和。'
 $('#msg').innerHTML=ok?'<div class="note good">正确。位移 2 m。拉力功 +12 J，摩擦功 −12 J，合功为零，动能不变。</div><button class="primary wide" onclick="go(2)">独立挑战 →</button>':'<div class="note">'+tip+'</div>'
 if(ok)scrub(3);else $('#bars').innerHTML=''
 }
}
