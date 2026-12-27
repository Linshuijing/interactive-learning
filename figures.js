// 教学图坐标只用于示意，数值读图题另列刻度。
function lessonFigure(id){
 const ink='#274c47',red='#a34623',gray='#839994'
 const path=(d,c=ink,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="${dash}"/>`
 const label=(x,y,t,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="15">${t}</text>`
 const dot=(x,y,r=4,c=red)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${ink}" fill="#e0ede8" stroke-width="2"/>`
 const line=(x,y,a,b)=>path(`M${x} ${y}L${a} ${b}`,gray,'5 4')
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const axes=(x,y)=>path('M60 20V156H405M55 26L60 20L65 26M399 151L405 156L399 161')+label(37,25,y)+label(405,178,x)
 const plot=(x,y,d)=>axes(x,y)+path(d,red)
 const circuit=(t1,t2)=>path('M66 81V38H330V62M330 102V144H66V98M50 81H82M58 98H74')+box(165,28,68,20)+box(318,62,24,40)+label(200,20,t1)+label(378,87,t2)+label(36,80,'+')
 const spring=path('M150 22V35l-10 5 20 9 -20 9 20 9 -20 9 20 9 -10 5v18')
 const data={
 'lab-1':['相邻计数点等时，速度取中间时刻',box(28,63,384,50)+[45,82,132,195,271,360].map((x,i)=>dot(x,88)+label(x,53,String(i))).join('')+path('M132 121v9H271v-9',red)+label(201,155,'两段时间 2T')],
 'lab-2':['伸长量从原长末端量起',path('M50 22H260M80 22V72')+spring+box(132,108,36,35)+line(80,72,330,72)+line(160,108,330,108)+path('M290 72v36m-6 0h12m-12 -36h12',red)+label(345,95,'伸长 x')],
 'lab-3':['两力的合力是从共同作用点出发的对角线',path('M55 145L190 42M55 145H260')+line(190,42,395,42)+line(260,145,395,42)+path('M55 145L395 42l-14 -1m14 1l-10 9',red)+label(109,76,'F₁')+label(158,168,'F₂')+label(268,69,'合力',red)+dot(55,145)],
 'lab-4':['水平段测实际拉力，保持绳与轨道平行',box(75,63,85,35)+dot(93,105,7)+dot(142,105,7)+path('M32 113H343V158M160 80H353Q369 80 369 96V138')+dot(353,96,14,gray)+box(354,133,30,30)+label(114,49,'小车')+label(245,67,'拉力 F')],
 'lab-5':['独立测速度，检验单位质量动能增加量',plot('Δh','Δv²/2','M60 156L367 33')+[0,1,2,3].map(i=>dot(110+70*i,136-i*28)).join('')+label(293,130,'理想斜率 g')],
 'lab-6':['平抛的水平等距点对应相等时间',path('M30 30H88Q233 30 378 158',red)+many(5,i=>dot(88+72*i,30+8*i*i))+line(88,30,88,164)+line(88,30,400,30)+label(254,20,'水平 x')+label(50,155,'竖直 y')],
 'lab-7':['皮带不打滑时，轮缘线速度大小相等',dot(115,95,57,ink)+dot(115,95,55,'#e0ede8')+dot(323,95,28,ink)+dot(323,95,26,'#e0ede8')+path('M123 39L327 67M123 151L327 123',red)+label(115,101,'2r')+label(323,101,'r')+label(227,105,'ω₁ ∶ ω₂ = 1 ∶ 2')],
 'lab-8':['放电电流取大小，曲线下的面积给出电荷量',plot('t','I','M60 24C99 130 175 151 385 155')+label(237,84,'Q = 各时间段电荷量之和')],
 'lab-9':['先读主尺，再找游标与主尺对齐的位置',box(36,30,368,46)+many(18,i=>path(`M${52+20*i} 76v-${i%5?13:26}`))+box(98,76,200,43)+many(11,i=>path(`M${98+18*i} 76v${i%5?14:25}`))+path('M152 54V108',red)+label(98,140,'游标 0')+label(228,163,'第 3 格对齐 · 示意')],
 'lab-10':['电压取两夹点之间，长度也量两夹点之间',path('M40 100H400M98 100V43H193M247 43H342V100')+dot(98,100)+dot(342,100)+dot(220,43,26,ink)+dot(220,43,24,'white')+label(220,49,'V')+path('M98 125v8H342v-8',red)+label(220,159,'有效长度 l')],
 'lab-11':['指针式多用电表的欧姆刻度右端为零',path('M60 109Q220 -46 380 109M220 162L283 53',red)+dot(220,162,6)+label(51,132,'∞')+label(390,132,'0 Ω')+label(220,20,'中值电阻')+label(122,93,'大')+label(335,93,'小')],
 'lab-12':['斜率为负，取绝对值得内阻',plot('I','U','M60 42L358 146')+label(41,49,'E')+label(227,61,'U = E − Ir')],
 'lab-13':['两端测距方向相反，求速度前统一正方向',box(26,56,22,72)+box(392,56,22,72)+box(110,78,60,39)+box(263,78,60,39)+path('M48 118H392M48 61H110l-8 -5m8 5l-8 5M392 61H323l8 -5m-8 5l8 5',red)+label(140,102,'A')+label(293,102,'B')+label(222,153,'统一向右为正 →')],
 'lab-14':['摆长从悬点量到球心，经过最低点开始计时',path('M136 17H284M210 17L254 145M166 145Q210 161 254 145')+line(210,17,210,155)+dot(254,145,11)+dot(210,17)+label(274,80,'摆长 l')+label(183,176,'最低点')],
 'lab-15':['入射角和折射角都从法线量起',box(40,71,360,72)+line(201,9,201,173)+path('M111 12L201 71L242 143L294 177',red)+label(174,44,'i')+label(217,114,'r')+label(332,112,'玻璃')],
 'lab-16':['双缝间距 d 和双缝到屏的距离 L 分开量',path('M74 15V56m0 8V98m0 8V145M370 15V145')+path('M74 60L370 40L74 102',red)+line(74,81,370,81)+label(45,88,'d')+label(221,169,'双缝至屏 L')+many(6,i=>dot(370,20+i*22,3))],
 'lab-17':['沿轴线改变磁通，先记录磁极和运动方向',box(45,62,130,46)+label(68,92,'S')+label(151,92,'N',red)+path('M184 85H245l-9 -5m9 5l-9 5',red)+many(6,i=>`<ellipse cx="${280+i*15}" cy="85" rx="18" ry="54" stroke="${ink}" fill="none" stroke-width="2"/>`)+label(310,166,'闭合线圈')],
 'lab-18':['保持输入交流电压稳定，改变匝数比',box(100,25,230,123)+box(132,50,166,73)+many(8,i=>path(`M84 ${52+10*i}h65`,red))+many(4,i=>path(`M285 ${69+12*i}h62`,red))+label(47,90,'U₁ ~')+label(383,90,'U₂ ~')+label(215,172,'闭合铁芯')],
 'lab-19':['串联分压，先确认取样电阻',circuit('热敏电阻','R₀')+label(215,102,'测 R₀ 两端电压')],
 'lab-20':['用网格估算铺展面积，边缘格按约定取舍',many(15,i=>line(72+21*i,15,72+21*i,162))+many(8,i=>line(72,15+21*i,366,15+21*i))+path('M112 77Q140 15 223 42T333 81Q327 152 247 136T133 124Z',red)+label(221,181,'轮廓内面积 S')],
 'lab-21':['体积包括注射器和连接管内的气体',box(80,55,222,62)+box(85,55,12,62)+path('M32 86H85M302 80H354V92H302')+box(354,65,58,43)+label(195,93,'读数 V₀')+label(384,92,'测压')+label(308,146,'连接管 ΔV')+line(326,95,309,128)],
 middle:['同向匀加速，前后半段时间相同，位移不同',plot('t / s','v','M60 156L372 28')+line(216,92,216,156)+line(216,92,60,92)+line(372,28,372,156)+label(216,176,'2')+label(372,176,'4')+label(39,97,'4')+label(39,33,'8')+label(172,137,'4 m')+label(301,115,'12 m')],
 gate:['沿斜面展开，跟踪木板下端累计位移',path('M38 104H405')+many(4,i=>path(`M${42+115*i} 96v16`)+label(42+115*i,137,['0','L','2L','3L'][i]))+box(157,68,115,22)+box(157,31,230,22)+line(157,16,157,153)+label(157,177,'A')+label(92,48,'长板')+label(92,84,'短板')],
 bus:['同一条速度线，两个区间的时间宽度为 1∶4',plot('t','v','M60 24L390 144')+line(126,48,126,156)+line(390,144,390,156)+label(60,177,'R')+label(126,177,'S')+label(390,177,'T')+label(90,106,'10')+label(238,136,'5')]
 }
 if(!data[id])return ''
 const [caption,svg]=data[id]
 return `<figure class="diagram"><svg viewBox="0 0 440 192" role="img" aria-label="${caption}">${svg}</svg><figcaption>${caption}</figcaption></figure>`
}

function formulaFor(id){
 const f=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>'
 const root=x=>'<msqrt>'+x+'</msqrt>'
 const a={
 velocity:'a = '+f('Δv','Δt'),
 average:'v̄ = '+f('Δx','Δt'),
 linear:'x = v₀t + '+f('at²','2'),
 middle:'v时 = '+f('v₀ + v末','2')+'　　v位 = '+root(f('v₀² + v末²','2')),
 gate:'Δt₂ : Δt₁ = '+f(root('3')+' − 1',root('2')+' − 1'),
 throw:'y = '+f('gx²','2v₀²'),
 angle:'R = '+f('v₀² sin(2θ)','g'),
 projectile:'t = '+f('2v₀ tanθ','g'),
 newton:'a = '+f('ΣF','m'),circle:'F向 = '+f('mv²','r'),
 work:'P = Fv cosθ',mechanical:'E = '+f('mv²','2')+' + mgh',
 kinetic:'W合 = '+f('mv²','2')+' − '+f('mv₀²','2'),
 potential:'E弹 = '+f('kx²','2'),impulse:'F平均 Δt = Δp',
 gravitation:'M = '+f('4π²r³','GT²'),orbit:'T = 2π'+root(f('r³','GM')),
 charge:'F = k'+f('|q₁q₂|','r²'),field:'E = '+f('F','q'),
 capacitor:'C = '+f('Q','U'),current:'R = ρ'+f('l','S'),emf:'I = '+f('E','R + r'),
 lorentz:'r = '+f('mv','|q|B'),combined:'v = '+f('E','B'),
 faraday:'Ē = N'+f('|ΔΦ|','Δt'),rails:'I = '+f('BLv','R总'),
 transformer:f('U₁','U₂')+' = '+f('n₁','n₂'),oscillator:'T = 2π'+root('LC'),
 pendulum:'T = 2π'+root(f('l','g')),wave:'v = λf',interference:'Δx = '+f('λL','d'),
 refraction:'n = '+f('sin i','sin r'),gas:f('p₁V₁','T₁')+' = '+f('p₂V₂','T₂'),
 photoelectric:'Eₖₘ = hν − W₀',duality:'λ = '+f('h','p'),
 'lab-1':'vᵢ = '+f('xᵢ₊₁ − xᵢ₋₁','2T'),'lab-10':'ρ = '+f('πd²R','4l'),
 'lab-14':'g = '+f('4π²l','T²'),'lab-16':'λ = '+f('dΔx','L'),'lab-20':'d ≈ '+f('V','S')
 }
 if(!a[id])return ''
 const markup=a[id].split(/(<[^>]+>)/).map(s=>s.startsWith('<')||!s?s:'<mtext>'+s+'</mtext>').join('')
 const limits={angle:'忽略阻力，起落同高',projectile:'从斜面顶端水平抛出，再次落在同一斜面',throw:'以抛出点为原点，向下为正，初速度水平',middle:'沿正方向匀变速且不折返',mechanical:'只计动能和近地重力势能，零势面取 h = 0',potential:'弹性限度内的理想弹簧',gravitation:'圆轨道近似，中心天体质量远大于卫星',orbit:'圆轨道，r 为轨道半径',field:'沿同一坐标方向取分量，q 带符号',charge:'真空中的点电荷',combined:'速度与两场均垂直，电力与磁力平衡',lorentz:'速度垂直于匀强磁场，忽略其他力',rails:'垂直切割，闭合回路，忽略自感',transformer:'理想变压器的交流电压有效值',pendulum:'小角度，固定悬点',refraction:'从空气射入介质，空气折射率取 1',interference:'双缝远屏、小角度近似',gas:'一定质量的理想气体，使用绝对压强和开尔文温度',emf:'纯电阻外电路',newton:'沿同一方向取合力与加速度的分量',impulse:'取平均合力与动量变化的同向坐标分量',gate:'长板与短板计时之比',oscillator:'理想 LC 回路',capacitor:'电荷量与电压均取大小'}
 return '<div class="equation"><math display="block">'+markup+'</math>'+(limits[id]?'<small>'+limits[id]+'</small>':'')+'</div>'
}
