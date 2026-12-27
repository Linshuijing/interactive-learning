const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const curriculum=require('./curriculum')
const {qs}=require('./quiz')
const sources=require('./docs/shandong-index.json')
const scripts=[...fs.readFileSync('library.html','utf8').matchAll(/src="([^"]+)"/g)].map(m=>m[1])
const code=scripts.slice(0,-1).map(f=>fs.readFileSync(f,'utf8')).join('\n;\n')
const data=vm.runInNewContext(code+';({readings,chapters,methods,families,labNotes})')
const {readings,chapters,methods,families,labNotes}=data
const ids=new Set(curriculum.units.map(u=>u.id))
test('每个单元都有独立问题、讲解与算例或反例',()=>{
 assert.deepEqual(new Set(Object.keys(readings)),ids)
 for(const [id,fields] of Object.entries(readings)){
  assert.equal(fields.length,3,id)
  assert.ok(fields.every(s=>s.trim().length>5),id)
 }
})
test('精讲、实验和专题的引用与路由有效',()=>{
 assert.equal(labNotes.length,curriculum.experiments.length)
 for(const row of labNotes)assert.ok(row.length===3&&row.every(s=>s.length>10))
 for(const a of chapters)assert.ok(ids.has(a.unit)&&a.sections.length>=3&&a.ask&&a.answer)
 for(const m of methods)assert.ok(m.units.every(id=>ids.has(id)))
 const routes=[...ids,...methods.map(m=>m.id),...chapters.map(c=>c.id),...labNotes.map((_,i)=>'lab-'+(i+1))]
 assert.equal(new Set(routes).size,routes.length)
})
test('模型覆盖所有可练题，题源唯一，每个模型关联有效单元',()=>{
 const expected=qs.map(([y,n])=>'sd-'+y+'-'+String(n).padStart(2,'0'))
 const actual=families.flatMap(f=>f.ids)
 assert.equal(actual.length,expected.length)
 assert.deepEqual(new Set(actual),new Set(expected))
 assert.ok(families.every(f=>ids.has(f.unit)&&f.condition&&f.variation))
 for(const id of expected)assert.equal(sources.filter(q=>q.id===id).length,1)
})
test('文库依赖全部列入预览服务白名单',()=>{
 const server=fs.readFileSync('dev-center/server.js','utf8')
 for(const f of [...scripts,'library.html','library.css'])assert.ok(server.includes("'"+f+"'")&&fs.existsSync(f),f)
 new vm.Script(fs.readFileSync('library.js','utf8'))
})

test('进阶案例和运动学精讲覆盖全部 81 个单元，实验图能逐项生成',()=>{
 const {advancedCases,lessonFigure,formulaFor}=vm.runInNewContext(code+';({advancedCases,lessonFigure,formulaFor})')
 const grouped=new Set(chapters.map(a=>a.unit))
 for(const [id,...parts] of advancedCases){
  assert.ok(ids.has(id)&&!grouped.has(id),id)
  assert.equal(parts.length,5)
  assert.ok(parts.every(t=>t.trim().length>5),id)
  grouped.add(id)
 }
 assert.deepEqual(grouped,ids)
 for(let i=1;i<=21;i++)assert.match(lessonFigure('lab-'+i),/<svg .*<figcaption>/)
 assert.match(formulaFor('middle'),/<msqrt><mfrac>/)
})

const {guides,guideFigure,guideRoutes,paperModels}=vm.runInNewContext(code+';({guides,guideFigure,guideRoutes,paperModels})')
test('同题多讲：分舱题同时保留动量解法和变轨讨论',()=>{
 const id='sd-2025-06'
 const result=guideRoutes(guides,curriculum.units).get(id).map(p=>p.route)
 assert.deepEqual(new Set(result),new Set(['space/'+id,'momentum/'+id]))
})
test('引力与光钟变式：检查球心距、加速度符号、轨道尺度和光路',()=>{
 const answer=id=>guides[id].practice.answer
 for(const a of [0.5,-0.5]){
  const thrust=500*(8/2**2-a)
  assert.ok(answer('gravitation').includes(thrust+' N'))
 }
 const ratio=8/2
 assert.ok(answer('orbit').includes('周期比为 '+ratio**1.5+'∶1，速率比为 1∶'+Math.sqrt(ratio)))
 assert.ok(answer('space').includes('u = '+(6-1.5)/5+'v₀'))
 assert.ok(1.5>Math.SQRT2 && answer('space').includes('仍会逃逸'))
 const ground=2*Math.hypot(300,400)/300
 assert.ok(answer('relative').includes(ground.toFixed(2)+' μs'))
 assert.ok(Math.abs(ground*Math.sqrt(1-0.8**2)-2)<1e-10)
})
const workedKeys={
 'sd-2021-05':'B','sd-2023-03':'C','sd-2022-06':'C','sd-2024-05':'D','sd-2026-04':'A',
 'sd-2020-11':'ACD','sd-2021-03':'B','sd-2022-02':'A','sd-2023-04':'B',
 'sd-2024-07':'B','sd-2025-06':'C','sd-2026-11':'AD',
 'sd-2020-07':'B','sd-2020-08':'C','sd-2022-03':'C','sd-2022-08':'B',
 'sd-2023-02':'B','sd-2023-08':'A','sd-2023-09':'AD','sd-2024-02':'B',
 'sd-2024-06':'C','sd-2025-04':'C','sd-2026-08':'B'
}
test('重写讲义按单元与题号核对原卷，同一篇内的题号唯一',()=>{
 const expected=curriculum.units.filter(u=>['forces','energy','gravity'].includes(u.group)||['field','firstLaw'].includes(u.id))
 assert.deepEqual(new Set(Object.keys(guides)),new Set(expected.map(u=>u.id)))
 const seen=new Set()
 for(const u of expected){
  const g=guides[u.id]
  assert.ok(g.practice.ask&&g.practice.hint&&g.practice.answer,u.id)
  assert.ok(g.parts.some(p=>p.figure),u.id)
  const local=new Set()
  if(u.id==='relative'){
   assert.equal(g.parts.some(p=>p.source),false)
   assert.match(g.quick,/原创/)
  }else assert.ok(g.parts.some(p=>p.source),u.id)
  for(const p of g.parts){
   if(p.figure){
    const svg=guideFigure(p.figure)
    assert.match(svg,/<svg role="img".*<figcaption>.+<\/figcaption>/)
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
   }
   if(!p.source)continue
   assert.ok(u.questions.includes(p.source),p.source)
   assert.ok(!local.has(p.source),p.source)
   local.add(p.source)
   seen.add(p.source)
   const q=sources.find(q=>q.id===p.source)
   assert.ok(q,p.source)
   if(Number(q.number)<=12){
    const key=workedKeys[p.source]
    assert.ok(key&&p.text.includes('选 '+key.split('').join('、')),p.source)
    const f=__dirname+'/.local-papers/'+q.year+'.json'
    if(fs.existsSync(f))assert.equal(JSON.parse(fs.readFileSync(f,'utf8'))[q.id].key,key,q.id)
   }
  }
 }
 assert.deepEqual(seen,new Set([...Object.keys(workedKeys),'sd-2022-13','sd-2026-13']))
})
test('滑雪腾空按抛体运动关联，不能按滑道外形归入圆周',()=>{
 const id='sd-2020-16'
 assert.equal(paperModels.find(p=>p.ids.includes(id)).unit,'throw')
 assert.equal(sources.find(q=>q.id===id).concept,'抛体运动')
 assert.deepEqual(curriculum.units.filter(u=>u.questions.includes(id)).map(u=>u.id),['compose','throw'])
})
test('核算易混淆的临界与读数，讲义保留推理边界',()=>{
 const lesson=id=>guides[id].parts.map(p=>p.text).join('\n')
 const friction=lesson('friction')
 for(const reading of [1.10,1.12])assert.ok(friction.includes((reading/(0.200*9.8)).toFixed(2)))
 assert.ok(friction.includes('单凭拉力恒定推不出匀速'))
 const a=4/2,b=(20-4)/3,dt=0.30
 const gap=(b-a)*dt,t=gap/(a+4/3)
 assert.ok(lesson('stages').includes((a*(dt+t)).toFixed(2)+' m/s'))
 assert.ok(lesson('stages').includes((gap*(dt+t)/2).toFixed(2)+' m'))
 const v=0.6/5*50
 assert.ok(lesson('circle').includes(Math.round(0.1*(v*v/0.6+9.8))+' N'))
 assert.ok(lesson('firstLaw').includes('初体积为 '+((600-400)/1e5*1000*300/100)+' L'))
 assert.ok(guides.field.practice.answer.includes('q = '+3**2+'δQ'))
})
test('能量账与冲量账：核对变式的数值、方向和单位',()=>{
 const answer=id=>guides[id].practice.answer
 const flow=0.5*2*4*2*0.6
 assert.ok(answer('work').includes(flow*10*5+' W'))
 assert.ok(answer('kinetic').includes(1.5**2+' 圈'))
 const x=0.15,k=100,g=10
 const speed=Math.sqrt(2*g*x-k*x*x)
 assert.ok(answer('potential').includes(speed.toFixed(2)+' m/s，向下'))
 assert.ok(answer('potential').includes(k*x-g+' m/s²，向上'))
 const f=0.25*2*g,stretch=f/50
 const work=f*0.2+(f+2*f)*stretch/2
 assert.ok(answer('mechanical').includes(work.toFixed(2)+' J'))
 const forces=[0.5,0.1].map(dt=>0.2*(g+5/dt))
 assert.ok(answer('impulse').includes(forces.join(' N 和 ')+' N'))
 const required=6**2/2-6/2,original=(5*(4/5)**2+2**2-6)/2
 assert.ok(answer('momentum').includes(required+'mv₀²'))
 assert.ok(answer('momentum').includes(original.toFixed(1)+'mv₀²'))
})
test('重复碰撞：同速时距离最大，位移相等才追上',()=>{
 const answer=guides.collision.practice.answer
 const front=4,back=1,a=2
 const sameSpeed=(front-back)/a,catchTime=2*sameSpeed
 const gap=t=>(front-back)*t-a*t*t/2
 assert.ok(answer.includes(sameSpeed+' s 时最大，为 '+gap(sameSpeed)+' m'))
 assert.equal(gap(catchTime),0)
 assert.ok(answer.includes(catchTime+' s 时才相碰'))
 const after=back+a*catchTime
 assert.ok(answer.includes('碰后 M 为 '+after+' m/s，N 为 '+front+' m/s'))
 assert.ok(answer.includes('再过 '+2*(after-front)/a+' s 又会相碰'))
})
