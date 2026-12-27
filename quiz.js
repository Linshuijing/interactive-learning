const photo='<svg viewBox="0 0 340 155" role="img" aria-label="三种金属的遏止电压依次约为负0.5、负2、负1.33伏"><path d="M50 6V143M45 32H330M45 82H50M45 132H50" fill="none" stroke="#37506e" stroke-width="1.7"/><g font-size="13" fill="#37506e"><text x="2" y="14">U / V</text><text x="29" y="36">0</text><text x="18" y="86">−1</text><text x="18" y="136">−2</text><text x="97" y="24">1</text><text x="176" y="24">2</text><text x="255" y="24">3</text><text x="279" y="24">金属</text></g><g fill="#205be2"><circle cx="100" cy="57" r="4"/><circle cx="180" cy="132" r="4"/><circle cx="260" cy="99" r="4"/></g></svg>'
function plot(name,points){
 return '<svg viewBox="0 0 325 192" role="img" aria-label="'+name+' 到传感器的距离随时间变化"><g transform="translate(38 24)"><text y="-8" font-size="13">'+name+' 距离 / cm</text>'+
 Array.from({length:13},(_,i)=>'<path stroke="#d1ddeb" d="M0 '+10*i+'h240M'+20*i+' 0v120"/>'+(i%2?'':'<text x="-6" y="'+(124-i*10)+'" text-anchor="end" font-size="12">'+10*i+'</text><text x="'+i*20+'" y="138" text-anchor="middle" font-size="12">'+(i/5).toFixed(1)+'</text>')).join('')+
 '<text x="248" y="138" font-size="12">t / s</text><polyline fill="none" stroke="#205be2" stroke-width="2.5" points="'+points+'"/></g></svg>'
}
const qs=[
 [2022,1,'半衰期','碘-125 的半衰期为 60 天。只考虑放射性衰变，180 天后剩余的碘-125 质量占初始值的多少？',['1/16','1/8','1/4','1/2'],'B','180 ÷ 60 = 3。每过一个半衰期剩下一半，连续三次得到 1/8。','你算出了几个半衰期？'],
 [2025,1,'光电效应','用相同频率、相同强度的单色光照射三种金属，测得的遏止电压如下。怎样排列光电子的最大初动能？'+photo,['E₁ > E₂ > E₃','E₂ > E₃ > E₁','E₃ > E₂ > E₁','E₃ > E₁ > E₂'],'B','最大初动能等于 e|U|。图上电压均为负，2 号的绝对值最大，1 号最小。','负号在这里代表什么？'],
 [2024,3,'匀变速运动','光滑固定斜面上，木板下端距下方标记 A 沿斜面为 L。木板从静止释放。保持下端初始位置不变，板长分别为 L、2L 时，板从下端到达 A 至上端离开 A 分别用时 Δt₁、Δt₂。求 Δt₂ : Δt₁。',['(√3−1) : (√2−1)','(√3−√2) : (√2−1)','(√3+1) : (√2+1)','(√3+√2) : (√2+1)'],'A','从释放算起，位移 L、2L、3L 对应时间之比为 1 : √2 : √3。两次都减去下端到达 A 的时间。','通过 A 的计时从哪一刻开始？'],
 [2022,3,'电场叠加','半径 R 的绝缘圆环均匀带正电 Q。A、B、C 三点等分圆周。在 A、B 各移除一段极短弧 ΔL 上的电荷，其余电荷不动。在从圆心 O 指向 C 的射线上，距 O 为 2R 处放一点电荷，使 O 处场强为零。令 K = QΔL/(πR)，该电荷的带符号电量为多少？',['+K','+√3 K','−2K','−2√3 K'],'C','每段电量 K/2。把缺口看作叠加负电，两场夹角 120°，合场指向 OC 反向。补偿电荷应为负，距离加倍，电量大小为 4 × K/2。','去掉一小段正电荷相当于叠加什么？'],
 [2023,8,'分段动力学','质量 M 的小车用水平轻绳拖着质量 m 的物块从静止出发。车的牵引力 F、车自身阻力 f 和物块所受滑动摩擦力均恒定。行进 s₁ 时车达到额定功率，绳子脱落。物块继续滑至停止，从出发起共走 s₂。令 H = 2F²(F−f)(s₂−s₁)，额定功率的平方为多少？',['H s₁ / [(M+m)s₂−M s₁]','H s₁ / [(M+m)s₂−m s₁]','H s₂ / [(M+m)s₂−M s₁]','H s₂ / [(M+m)s₂+m s₁]'],'A','设脱绳速度 v，物块摩擦力 r。脱绳前 (F−f−r)s₁ = (M+m)v²/2，之后 r(s₂−s₁) = mv²/2。消去 r，再用 P² = F²v²。','脱绳后物块还走了多远？'],
 [2024,13,'动量与实验读图','水平气垫导轨上，左侧传感器测 A 到左端的距离，右侧传感器测 B 到右端的距离。A 在 B 左侧，两者向右运动并碰撞。两滑块的质量为 200.0 g 和 400.0 g，归属未知。忽略外力冲量。'+plot('A','0,110 100,60 240,10')+plot('B','0,10 100,30 240,100'),null,'1.0 s，0.20 m/s，B','两图在 1.0 s 同时变斜率。B 靠近右端，碰前速率 (110−90) cm/s。A 由 0.50 降至约 0.36 m/s，B 由 0.20 升至 0.50 m/s。两者动量变化等大反向，速度变化更大的 B 更轻。','两只传感器测距的正方向相同吗？'],
 // 位置也是历史记录的题号。新题只追加，组卷顺序单独维护。
 [2021,1,'β 衰变','湖泊沉积物中的铅核（质量数 210，电荷数 82）衰变为铋核（质量数 210，电荷数 83）。按高中核反应方程，伴随放出的粒子为 X。哪项正确？',['X 是电子','加热能显著缩短半衰期','两核质量之差就是质量亏损','X 来自质子转化为中子'],'A','质量数不变，核电荷数增加 1，放出的 X 带一个负元电荷。核内中子转化为质子，发生 β⁻ 衰变。算质量亏损还要扣除电子的质量。','写出 X 的质量数和电荷数，哪个量能区分电子和正电子？'],
 [2023,2,'并联弹簧','托盘由三根相同的竖直弹簧对称悬挂。取走一只 300 g 的盘子后，托盘重新平衡，恰好升高 1.0 cm。弹簧均在弹性限度内，g 取 10 m/s²。每根弹簧的劲度系数为多少？',['10 N/m','100 N/m','200 N/m','300 N/m'],'B','比较两次平衡，托盘和其余盘子的重量抵消。三根弹簧共少拉 3 N，每根少拉 1 N，故 k = 1/0.010 = 100 N/m。','300 N/m 对应一根弹簧还是整个装置？'],
 [2020,3,'双缝光程差','双缝到屏上 O 点的几何距离相同。一路光垂直穿过厚 10λ、折射率 1.5 的玻璃片，另一路全走空气。λ 为空气中波长，空气中光速为 c。两束光从缝到 O 的传播时间相差多少？',['5λ/c','7.5λ/c','10λ/c','15λ/c'],'A','只比较被玻璃替换的那段路。玻璃中用时 10λ/(c/1.5)，空气中用时 10λ/c，相减得 5λ/c。','15λ/c 算的是哪段用时？'],
 [2021,2,'气体做功','水越靠近水面温度越高。倒扣的导热小瓶中封有一定量理想气体，小瓶从水底缓慢上浮，水面上方压强不变。瓶内气体始终与周围水温相同，且没有逸出。哪项正确？',['内能减小','气体对外做正功','内能增量大于吸热量','内能增量等于吸热量'],'B','上浮时气体压强下降、温度升高。由 V ∝ T/p 知气体膨胀，对外做功。吸收的热量一部分增加内能，一部分用于做功。','判断体积变化时，温度和压强分别怎样变？'],
 [2023,6,'分段平均速度','公交车匀减速直线进站，依次经过 R、S、T。ST 长度是 RS 的两倍，两段平均速度依次为 10 m/s、5 m/s。经过 T 时速度多大？',['3 m/s','2 m/s','1 m/s','0.5 m/s'],'C','两段用时之比为 1∶4。设前段速度减小 u，后段就减小 4u。两段平均速度分别为 vₛ + u/2 和 vₛ − 2u，相差 5，故 u = 2 m/s。于是 vₛ = 9 m/s，vₜ = 9 − 8 = 1 m/s。','两段路程比能直接当作时间比吗？'],
 [2025,5,'功率与效率','光伏小车以速度 v 匀速行驶，阻力大小为 kv。光伏电池把接收到的太阳能按效率 η 转化为电能，全部供给效率为 50% 的电动机。每秒接收的太阳能对应的功率是多少？',['2kv²/η','kv²/(2η)','ηkv²/2','2ηkv²'],'A','匀速时牵引力为 kv，机械功率为 kv²。设入射功率为 P，则 Pη × 0.5 = kv²。逆推输入功率要除以两级效率。','kv² 是哪一级的输出功率？'],

 [2020,2,'衰变与电流','每个氚核发生一次 β⁻ 衰变，产生的电子全部定向通过同一截面。3.2×10⁴ s 内平均电流为 5.0×10⁻⁸ A，元电荷为 1.6×10⁻¹⁹ C。这段时间有多少个氚核衰变？',['5.0×10¹⁴','2.0×10¹⁶','1.0×10¹⁶','1.0×10¹⁸'],'C','通过截面的电荷量大小 It = 1.6×10⁻³ C。每次衰变贡献一个电子，衰变数为 It/e = 1.0×10¹⁶。','为什么不用氦核的电荷量作除数？'],
 [2021,3,'摩擦力做功','长 L 的水平轻杆一端绕光滑竖直轴转动，另一端连接质量 m 的木块。木块在粗糙均匀的水平桌上以速率 v₀ 出发，恰好绕一圈停下。滑动摩擦力多大？',['mv₀²/(2πL)','mv₀²/(4πL)','mv₀²/(8πL)','mv₀²/(16πL)'],'B','杆的作用力沿半径，不做功。每段摩擦力都与运动方向相反，总共消耗 f·2πL 的能量，等于初动能 mv₀²/2。','绕一圈位移为零，为什么摩擦功不为零？'],
 [2021,5,'悬停与引力','火星质量约为月球的 9 倍，半径约为月球的 2 倍。祝融号质量是玉兔号的 2 倍。两车分别随平台在火星、月球表面附近悬停，忽略自转和大气。平台对两车的支持力之比为多少？',['9∶1','72∶1','36∶1','9∶2'],'D','悬停时支持力等于当地重力。表面重力加速度之比为 9/2²，再乘车的质量比 2，得到 9/2。','两车的质量比在哪一步用到？'],
 [2022,2,'冲量与功','冷发射火箭在点火前质量不变。高压气体将它从静止竖直向上推出，火箭先加速后减速，速度接近零时点火。加速度连续且只变号一次，考虑空气阻力。点火前哪项正确？',['加速度变号时动能最大','气体释放的能量全变成火箭动能','气体推力的冲量等于火箭动量增量','推力和阻力的总功等于动能增量'],'A','向上运动中，加速度由向上变为向下时速度最大。求动量变化要计入重力和阻力的冲量，求动能变化也要计入重力功。','若只算推力和空气阻力的功，漏掉了什么？'],
 [2023,4,'输水功率','筒车的输送带与半径 R、角速度 ω 的水轮无滑动。沿带每单位长度均布 n 个水筒，每筒出水时装水 m，只有 60% 的水送到高出水面 H 的稻田。求提升这部分水克服重力的功率。',['0.4nmgω²RH','nmgωRH','0.6nmgω²RH','0.6nmgωRH'],'D','带速为 ωR，每秒通过 nωR 个筒。每筒送到稻田的水增加重力势能 0.6mgH，两者相乘即为功率。','每秒经过出水口的水筒数怎么算？'],
 [2020,7,'火星制动','火星质量和半径分别约为地球的 0.1 和 0.5 倍。着陆器质量为 m，在火星近地面竖直下落，历时 t₀ 从速率 v₀ 匀减速至零。忽略大气和自转，地表重力加速度为 g。制动力多大？',['m(0.4g − v₀/t₀)','m(0.4g + v₀/t₀)','m(0.2g − v₀/t₀)','m(0.2g + v₀/t₀)'],'B','火星表面重力加速度为 0.1g/0.5² = 0.4g。取向上为正，加速度为 v₀/t₀，故 F − 0.4mg = mv₀/t₀。','速度向下时，加速度也一定向下吗？'],

 [2024,1,'核电池与半衰期','两块核电池起初分别有等量（核数相同）的锶-90 和钚-238。锶（电荷数 38）衰变为钇-90（39），半衰期 29 年。钚（94）衰变为铀-234（92），半衰期 87 年。哪项正确？',['锶发生 α 衰变','钚发生 β 衰变','50 年后锶核剩得更多','87 年后锶核剩得更少'],'D','锶的质量数不变、电荷数加一，发生 β⁻ 衰变。钚的质量数减四、电荷数减二，发生 α 衰变。87 年后锶剩 1/8，钚剩 1/2。','不算 50 年后的具体数值，能比较剩余比例吗？'],
 [2023,1,'能级跃迁','原子钟中的原子从基态吸收一个频率为 ν₀ 的光子，随后依次发出频率为 ν₁、ν₂、ν₃ 的三个光子，恰好回到基态。钟激光频率 ν₂ 为多少？',['ν₀ − ν₁ − ν₃','ν₀ + ν₁ − ν₃','ν₀ − ν₁ + ν₃','ν₀ + ν₁ + ν₃'],'A','原子回到原能级，吸收与发出的总能量相同。hν₀ = hν₁ + hν₂ + hν₃，除以 h 再移项。','三个向下跃迁的能级差加起来等于什么？'],
 [2024,5,'开普勒第三定律','鹊桥二号绕月椭圆轨道的半长轴为 a，周期为 24 小时。地球同步卫星的圆轨道半径为 r，视两者周期相同。月球质量与地球质量的比值是多少？',['√(r³/a³)','√(a³/r³)','r³/a³','a³/r³'],'D','轨道半长轴的三次方除以周期平方等于 GM/(4π²)，M 为中心天体质量。周期相同，两中心天体的质量比就是 a³/r³。','换了中心天体，开普勒常量还相同吗？'],
 [2023,3,'月球公转周期','月球轨道视为圆，轨道半径 r 约为地球半径的 60 倍。地表重力加速度为 g，忽略地球自转，按引力平方反比律估算月球公转周期。',['30π√(r/g)','30π√(g/r)','120π√(r/g)','120π√(g/r)'],'C','月球的向心加速度是 g/60²。代入 4π²r/T² = g/60²，得 T = 120π√(r/g)。','距离变为 60 倍，向心加速度变为几分之一？'],
 [2022,6,'卫星轨道高度','羲和号绕地球做匀速圆周运动，在地球自转一周的时间 T 内恰好绕行 n 圈。地球半径为 R，忽略自转对地表重力加速度 g 的影响。令 X = gR²T²/(π²n²)，卫星距地面多高？',['∛(X/2) − R','∛(X/2)','∛(X/4)','∛(X/4) − R'],'D','卫星周期为 T/n，且 GM = gR²。将 GM/r² = 4π²r/(T/n)² 整理得 r³ = X/4。高度为 r − R。','公式中的 r 从地面还是地心量起？'],
 [2021,6,'库仑力与电势','边长 a 的正方形四个顶点各固定 +q，中心 O 放 −Q，五个电荷所受合电场力均为零。沿 O 指向右侧顶点的对角线，四个正电荷产生的电势逐渐升高。将 −Q 向右微移后静止释放，Q 和初始运动方向如何？',['Q = (√2+1)q/2，向右','Q = (√2+1)q/2，向左','Q = (2√2+1)q/4，向右','Q = (2√2+1)q/4，向左'],'C','以 kq²/a² 为单位，某顶点受相邻两点的合斥力为 √2，对角斥力为 1/2，中心吸力为 2Q/q。令两侧相等得 Q = (2√2+1)q/4。向右电势升高，电场向左，负电荷受力向右。','判断运动方向时，用的是电势还是负电荷的电势能？']
 ,
 [2023,9,'等压与等容升温','同一份理想气体从 300 K、1.0×10⁵ Pa 的初态出发，升温 100 K。若定容吸热 400 J，若定压吸热 600 J。哪些判断成立？',['初始体积是 6 L','定压时气体对外做功 400 J','定压时体积增加了初始体积的 1/4','两种过程内能均增加 400 J'],'AD','定容时不做功，内能增加 400 J。相同温升对应相同内能增量，定压时对外做功 200 J。由 pΔV = 200 J 得 ΔV = 2 L，由 ΔV/V₀ = 100/300 得 V₀ = 6 L。','定压多吸收的 200 J 去了哪里？'],
 [2023,13,'等温气体实验','注射器与压强传感器之间的管道容积为 ΔV，气体总体积 V = V₀ + ΔV，V₀ 为注射器读数。保持气体质量和温度不变。测得 p 随 1/V 的图线为过原点的直线，且 V = 12.0 mL 时 p = 170 kPa。',null,'B，204 kPa，A（增大）','由直线关系得 pV 恒定，p = 170 × 12.0 / 10.0 = 204 kPa。漏计管内气体后乘积少算 pΔV，管容积固定，误差随压强增大。','漏掉的体积不变，为什么乘积的误差会变？'],
 [2023,15,'斜抛与电容储能','消防车从地面以 50 m/s 的初速度向斜上方发射质量 3 kg 的灭火弹，仰角 53°，正对 60 m 外的竖直楼面。取 sin 53° = 0.8，cos 53° = 0.6，g = 10 m/s²，忽略空气阻力。电容器电容为 2.5×10⁴ μF，储能 CU²/2 的 15% 转化为初动能。求命中高度和电容器工作电压。',null,'60 m，1414 V','水平初速度 30 m/s，飞行 2 s。高度 H = 40×2 − 5×2² = 60 m。电容 C = 0.025 F，由 0.15 CU²/2 = mv₀²/2 得 U = 1000√2 V，约 1414 V。','水平速度决定哪个时间？效率应该乘在哪一侧？']
]
const engine=typeof module!=='undefined'?require('./grading'):Grading
const rules=qs.map(engine.rule)
const grade=(r,i)=>engine.score(rules[i],r.a)
function sourceAnchor(i){
 const n=qs[i][1]
 return n<=8?'1-'+n:n<=12?'2-'+(n-8):n<=14?'3-'+(n-12):'4-'+(n-14)
}
const papers=[
 {title:'改编练习 · 基础组',ids:[0,1,2,3,4,5]},
 {title:'综合练习 · 光热与运动',ids:[6,7,8,9,10,11]},
 {title:'综合练习 · 力与功',ids:[12,13,14,15,16,17]},
 {title:'综合练习 · 近代物理与场',ids:[18,19,20,21,22,23]},
 {title:'混合训练 · 多选、实验与计算',ids:[24,25,26]}
]
function paperOf(s){return papers.find(p=>included(s).every(i=>p.ids.includes(i)))}
function paperTitle(s){
 if(included(s).length===1)return '单题练习 · '+qs[included(s)[0]][2]
 const p=paperOf(s)
 return p.title+(included(s).length<p.ids.length?' · 重练':'')
}
if(typeof module!=='undefined')module.exports={papers,qs,rules,grade,sourceAnchor}

const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const letters='ABCD'
const answered=(r,i)=>grade(r,i).complete
const nameOf=i=>qs[i][0]+' 山东 · 第 '+qs[i][1]+' 题'
function outcome(r,i){return grade(r,i).result}
function needsMark(s,i){return !!rules[i].process&&!!s.rows[i].work?.trim()&&s.feedback?.[i]?.process==null}
function scoreText(s,i){
 const g=grade(s.rows[i],i),manual=rules[i].process||0
 const mark=s.feedback?.[i]?.process
 return !manual?g.earned+' / '+g.max+' 分':'结果 '+g.earned+'/'+g.max+' 分 · 过程 '+(needsMark(s,i)?'待批阅':(mark??0)+'/'+manual+' 分')+(needsMark(s,i)?'':' · 合计 '+(g.earned+(mark??0))+'/'+(g.max+manual)+' 分')
}
function paperScore(s){
 let earned=0,max=0,pending=0
 for(const i of included(s)){
  const g=grade(s.rows[i],i)
  earned+=g.earned+(s.feedback?.[i]?.process??0)
  max+=g.max+(rules[i].process||0)
  if(needsMark(s,i))pending+=rules[i].process
 }
 return '练习得分 '+earned+' / '+max+(pending?'（另有 '+pending+' 分待批阅）':'')
}
function gradingDetails(s,i){
 const g=grade(s.rows[i],i)
 const reasons={correct:'正确',wrong:'错误',partial:'漏选',invalid:'格式无效',precision:'有效数字位数不符',blank:'未填'}
 const details=g.parts.map((p,k)=>{
  const label=rules[i].type==='实验'||rules[i].type==='计算'?p.label+'　'+(p.options?p.options.map((v,j)=>letters[j]+'. '+v).join(' / ')+'　':''):''
  const reason=p.state==='precision'?(p.quantity||'')+'数值正确，按'+(p.sig===2?'两':p.sig)+'位有效数字应写 '+p.key:reasons[p.state]
  return '<div>'+label+reason+'　'+p.earned+'/'+p.points+' 分</div>'
 }).join('')
 return '<div>'+(g.parts.length===1&&g.parts[0].state==='correct'?'':details)+(s.rows[i].work?'<p style="white-space:pre-wrap">列式与过程　'+esc(s.rows[i].work)+'</p>':'')+'</div>'
}
function priority(r,i){
 if(r.ask||r.note.trim())return 0
 if(outcome(r,i)!=='正确'&&r.confidence==='有把握')return 1
 if(r.confidence==='卡住'||outcome(r,i)!=='正确'&&r.a.some(Boolean))return 2
 if(r.confidence==='没把握'||!answered(r,i))return 3
 return 4
}
function order(s){return [...included(s)].sort((a,b)=>priority(s.rows[a],a)-priority(s.rows[b],b))}
function summary(s,i){
 const r=s.rows[i]
 return [nameOf(i),qs[i][2],outcome(r,i),r.confidence,r.ask?'主动提问':''].filter(Boolean).join(' · ')
}
function actual(r,i){return r.a.slice(0,rules[i].fields.length).map(x=>x.trim()||'—').join('，')}

// Older submissions contain the full set. A retry only counts selected questions.
function included(s){return s.indices??papers[0].ids}
function practiceSet(s){
 return order(s).filter(i=>outcome(s.rows[i],i)!=='正确'||priority(s.rows[i],i)<4)
}
function compareAttempts(records,i){
 const attempts=records.filter(s=>included(s).includes(i)&&answered(s.rows[i],i))
 if(attempts.length<2)return ''
 const previous=attempts.at(-2),latest=attempts.at(-1)
 const correct=s=>outcome(s.rows[i],i)==='正确'
 const after=previous.feedback?.[i]?.explainedAt
 const label=correct(latest)?correct(previous)?'连续答对':'重练答对':correct(previous)?'本次答错':'连续答错'
 return (after&&latest.submittedAt&&after<latest.submittedAt?'讲解后 · ':'')+label+'　'+actual(previous.rows[i],i)+' → '+actual(latest.rows[i],i)
}

// Index by source identity so a question shared by several units only counts once.
function sourceId(i){return 'sd-'+qs[i][0]+'-'+String(qs[i][1]).padStart(2,'0')}
function quizProgress(records,units=[]){
 const entries=qs.map((q,i)=>({i,id:sourceId(i),units:units.filter(u=>u.questions.includes(sourceId(i))),history:[],status:'未开始'}))
 for(const s of records){
  if(!s?.done||!Array.isArray(s.rows))continue
  for(const i of included(s)){
   const e=entries[i],r=s.rows[i]
   if(!e||!r)continue
   const item={s,r,feedback:s.feedback?.[i],result:outcome(r,i)}
   e.history.push(item)
   // A later blank submission cannot erase previous evidence.
   if(!e.latest||item.result!=='未作答'||r.ask||r.note.trim()||r.confidence)e.latest=item
   if(answered(r,i))e.lastComplete=item
  }
 }
 for(const e of entries){
  if(!e.latest)continue
  const {r,result}=e.latest
  e.status=result==='正确'?(['卡住','没把握'].includes(r.confidence)?'有疑问':'答对'):result==='需复习'?'答错':result
  e.pending=e.history.filter(h=>(h.r.ask||h.r.note.trim())&&!h.feedback?.done)
  if(rules[e.i].process&&e.latest.feedback?.process<rules[e.i].process&&e.status==='答对')e.status='过程需复习'
  e.review=e.status!=='答对'||e.pending.length>0
 }
 const seen=entries.filter(e=>e.latest)
 const todo=seen.filter(e=>e.review).sort((a,b)=>Number(!!b.pending.length)-Number(!!a.pending.length)||priority(a.latest.r,a.i)-priority(b.latest.r,b.i))
 return {entries,seen,todo,completed:seen.filter(e=>e.lastComplete).length,correct:seen.filter(e=>e.lastComplete?.result==='正确').length}
}
const pairs=[
  ['sd-2022-01','sd-2024-01','半衰期与剩余比例'],
  ['sd-2020-07','sd-2021-05','比较天体表面重力'],
  ['sd-2022-06','sd-2023-03','用引力求轨道周期或半径'],
  ['sd-2023-06','sd-2024-03','分段匀变速运动'],
  ['sd-2023-08','sd-2025-05','由牵引力和速度求功率'],
  ['sd-2021-06','sd-2022-03','电场的矢量叠加'],
  ['sd-2021-01','sd-2024-01','判断衰变类型']
]
function transferEvidence(entries){
 const checks=[]
 for(const [a,b,skill] of pairs){
  for(const [from,to] of [[a,b],[b,a]]){
   const first=entries.find(e=>e.id===from),other=entries.find(e=>e.id===to)
   const issue=first.history.find(h=>h.result==='需复习'||h.r.ask||h.r.note.trim()||['卡住','没把握'].includes(h.r.confidence))
   const attempt=other.history.find(h=>answered(h.r,other.i))
   if(!issue?.s.submittedAt||!attempt?.s.submittedAt||issue.s.submittedAt>=attempt.s.submittedAt)continue
   checks.push({from:first.i,to:other.i,skill,result:attempt.result,confidence:attempt.r.confidence})
  }
 }
 return checks
}
function transferText(c){
 return c.skill+' · '+nameOf(c.from)+' → '+nameOf(c.to)+'　首次完整作答'+c.result+(c.confidence?'（'+c.confidence+'）':'')
}
function relatedQuestion(entry,entries){
 const fresh=entries.filter(e=>!e.latest&&e.i!==entry.i)
 // Prefer tasks with a shared operation over a broad unit match.
 for(const [a,b,skill] of pairs){
  if(entry.id!==a&&entry.id!==b)continue
  const match=fresh.find(e=>e.id===(entry.id===a?b:a))
  if(match)return {skill,entry:match}
 }
 for(const u of entry.units){
  const match=fresh.find(e=>e.units.includes(u))
  if(match)return {unit:u,entry:match}
 }
}
function discussionQueue(records){
 // Keep each unanswered question. For unflagged errors only use the latest evidence.
 const queue=[],seen=new Set()
 for(const s of records){
  for(const i of order(s)){
   const r=s.rows[i],asked=!!(r.ask||r.note.trim())
   if(needsMark(s,i)){queue.push({s,i,asked});seen.add(i);continue}
   if(!asked&&!r.a.some(Boolean)&&!r.confidence)continue
   if(!s.feedback?.[i]?.done&&(asked||(!seen.has(i)&&priority(r,i)<4)))queue.push({s,i,asked})
   seen.add(i)
  }
 }
 return queue.sort((a,b)=>Number(b.asked)-Number(a.asked))
}
if(typeof module!=='undefined')Object.assign(module.exports,{quizProgress,relatedQuestion,discussionQueue,sourceId,transferEvidence})
