// Exercise the lesson logic with a minimal view adapter and synthetic frame times.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const els=new Map()
function get(s){
 if(!els.has(s))els.set(s,{setAttribute(k,v){this[k]=v},scrollIntoView(){},append(){},showModal(){}})
 return els.get(s)
}
const ctx=vm.createContext({assert,document:{querySelector:get,createElement:()=>({})},
 performance:{now:()=>0},requestAnimationFrame(fn){ctx.tick=fn},cancelAnimationFrame(){}})
const sources=['catalog','motion','scene','lab','compare','measure','lesson']
const html=fs.readFileSync('demo.html','utf8')
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
assert.equal(scripts.length,sources.length)
assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"/)
for(const [i,body] of scripts.entries()){
 assert.equal(body,fs.readFileSync(sources[i]+'.js','utf8').replace(/^\uFEFF/,''))
 vm.runInContext(body,ctx)
}
vm.runInContext(`
assert.equal(page,4)
go(0)
assert.equal($('#box').transform,'translate(180 278)')
for(let i=1;i<=35&&running;i++)tick(i*100)
assert.ok(Math.abs(state.x-17/3)<1e-7)
assert.equal(state.v,0)
assert.equal(state.f,0)
assert.equal(running,false)
seek(1)
assert.equal($('#box').transform,'translate(300 278)')
seek(2.75)
assert.equal(state.v,1.25)
change(10)
forward(.1)
assert.ok(Math.abs(state.v-1.45)<1e-9)
assert.equal(end,t)
reset(0,12)
for(let i=0;i<40;i++)forward(.1)
assert.ok(Math.abs(state.x-10)<1e-8)
reset(0,6)
function runSecond(){play();for(let i=1;i<=10;i++)tick(i*100)}
runSecond();reset(2);runSecond();change(0);for(let i=11;i<=17;i++)tick(i*100)
assert.equal(seen.size,3)
go(1);$('#why').value='恒力';pick(1);verify();assert.equal(checked,false)
$('#why').value='合力为零';pick(2);verify();assert.equal(checked,true)
function submit(ns){ns.forEach((v,i)=>$('#n'+i).value=v);$('form').onsubmit({preventDefault(){}})}
$('#wr').value='反向做负功';submit([12,-12,0])
assert.match($('#msg').innerHTML,/正确/)
go(2);$('input:checked').value='不能';$('#proof').value='缺速度';submit([.3,36,-36,-3])
assert.equal(($('aside').innerHTML.match(/正确/g)||[]).length,3)
assert.equal(records.get('选段').a,'B')
assert.equal(records.get('选段').result,'辅助完成')
report()
`,ctx)
const test=require('node:test')
function check(name,code){test(name,()=>vm.runInContext(code,ctx))}
check('Two tracks retain initial velocities with equal forces',`
 go(3);choose(2);$('#idea').value='初速度不同';testPair();scrub(2)
 assert.equal($('#cart0').transform,'translate(140 157) scale(.8)')
 assert.equal($('#cart1').transform,'translate(700 157) scale(.8)')
 assert.equal(records.get('相同拉力').result,'首次答对')
`)
check('Static friction tracks applied force, and retries keep original answer',`
 pair=1;compare();choose(0);$('#idea').value='最大值';testPair();scrub(2)
 assert.match($('#forces0').innerHTML,/摩擦 4 N/)
 assert.match($('#forces1').innerHTML,/摩擦 2 N/)
 choose(1);testPair();scrub(2)
 assert.equal(records.get('静摩擦').a,'都是 8 N')
 assert.equal(records.get('静摩擦').result,'辅助完成')
`)
check('Stopping distance scales quadratically',`
 pair=2;compare();choose(1);$('#idea').value='相同减速度';testPair();scrub(2)
 assert.equal($('#read0').textContent,'0.67 m　0.00 m/s')
 assert.equal($('#read1').textContent,'2.67 m　0.00 m/s')
`)
check('Insufficient data cannot pass on a guessed number',`
 queryLab();$('#basis').value='直接猜测';submit([24])
 assert.equal(records.get('数据选择').lastOK,false)
 requestDatum(2);$('#basis').value='终点减起点';submit([24])
 assert.equal(records.get('数据选择').lastOK,true)
 requested.clear();requestDatum(0);requestDatum(1);submit([24])
 assert.equal(records.get('数据选择').lastOK,true)
`)
check('Synchronized measurement and work bars agree with hand calculation',`
 go(1)
 for(let [s,x,v,F] of [[.5,0,0,4],[1,0,0,10],[1.5,.25,1,10],[2,1,2,6],[2.5,2,2,6],[3,3,2,6]]){
  scrub(s);assert.equal(reading(s).x,x);assert.equal(reading(s).v,v);assert.equal(reading(s).F,F)
  assert.equal($('#measured').transform,'translate('+(130+160*x)+' 101) scale(.67)')
 }
 assert.match($('#bars').innerHTML,/12.0 J/)
`)
check('Hint level survives first correct submission',`
 records.delete('选段');selected=-1;checked=false;help=0;go(1);revealHint();revealHint()
 pick(2);$('#why').value='正在滑动且合力为零';verify()
 assert.equal(records.get('选段').h,2)
 assert.equal(records.get('选段').result,'辅助完成')
`)
check('Known release speed makes distance solvable',`
 round=1;go(2);$('#proof').value='由速度和减速度求距离';$('input:checked').value='不能';submit([.3,36,-36,-3])
 assert.equal(records.get(keyFor(2)).lastOK,false)
 $('input:checked').value='能';$('#stopValue').value='4';submit([.2,60,-60,-2])
 assert.equal(($('aside').innerHTML.match(/正确/g)||[]).length,3)
 assert.equal(records.get(keyFor(2)).result,'辅助完成')
`)
check('Sled transfer keeps a separate first answer and variable stopping distance',`
 round=2;challenge();$('#proof').value='缺少初速度';$('input:checked').value='不能';submit([.15,240,-240,-1.5])
 assert.equal(($('aside').innerHTML.match(/正确/g)||[]).length,3)
 coast(6);assert.match($('#coast').innerHTML,/12.00 m/)
 assert.equal(records.get(keyFor(2)).result,'首次答对')
`)


check('判断起滑：完成四组实验后核对预测，独立变式保留首答',`
 go(4)
 function answerUnit(a,b){
  $('#basisUnit').value='比较拉力与摩擦力'
  $('form').onsubmit({preventDefault(){},target:{elements:{choice0:{value:a},choice1:{value:b}}}})
 }
 answerUnit(0,1)
 assert.equal(unit.phase,1)
 for(const [v,f,velocity,friction] of [[0,6,0,6],[0,8,0,8],[0,9,1.5,6],[2,6,2,6]]){
  assert.doesNotMatch($('aside').innerHTML,/独立完成变式/)
  setTrial(v,f);runTrial();tick(500)
  assert.equal(unit.trials.has(v+':'+f),false)
  tick(1000)
  const r=unit.trials.get(v+':'+f)
  assert.equal(r.v,velocity);assert.equal(r.f,friction)
 }
 assert.match($('aside').innerHTML,/独立完成变式/)
 assert.equal(records.get('木箱的摩擦力 · 静止').lastOK,false)
 unit.phase=2;guide()
 assert.doesNotMatch($('aside').innerHTML,/先判断会不会滑动|拉力小于静摩擦上限/)
 answerUnit(0,0);assert.equal(unit.phase,3)
 unit.phase=2;guide();answerUnit(1,2)
 assert.deepEqual(unit.result,[true,true])
 assert.equal(records.get('行李箱的运动 · 静止').a,'向左 10 N')
 assert.equal(records.get('行李箱的运动 · 滑动').attempts.length,2)
`)
