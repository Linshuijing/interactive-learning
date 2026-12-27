// 每图独立，坐标为示意图内的排版坐标。
function guideFigure(id){
 const green='#155f54',red='#a33e22',gray='#627775',pale='#e1eee7'
 const path=(d,c=green,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="${dash}"/>`
 const text=(x,y,label,c=green)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="14">${label}</text>`
 const box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pale}" stroke="${green}" stroke-width="1.6"/>`
 const dot=(x,y,r=3,c=green)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 function arrow(x,y,u,v,c=green){
  const a=Math.atan2(v-y,u-x)
  return path(`M${x} ${y}L${u} ${v}`,c)+`<path d="M0 0L-9 -4V4Z" transform="translate(${u} ${v}) rotate(${a*180/Math.PI})" fill="${c}"/>`
 }
 const axes=()=>arrow(42,172,386,172)+arrow(42,172,42,12)+text(386,191,'V')+text(21,21,'p')
 const figures={
  fieldRadius:()=>['球心到地表是 R。离地再升高 R，球心距变为 2R，引力加速度只有地表的四分之一。',
   '<circle cx="115" cy="100" r="82" fill="'+pale+'" stroke="'+green+'"/>'
   +dot(115,100)+text(101,105,'O')+path('M115 100H279',gray,'4 3')
   +dot(197,100)+dot(279,100)+text(155,92,'R')+text(239,92,'h = R')
   +arrow(197,126,137,126,red)+arrow(279,126,264,126,red)
   +text(162,148,'g₀',red)+text(277,148,'g₀/4',red)
   +text(283,74,'着陆器')+text(180,58,'地表')],
  ellipseFocus:()=>['中心天体位于焦点 F，O 是椭圆中心。两端到 F 的距离相加等于长轴。箭头只标方向。',
   '<ellipse cx="200" cy="100" rx="145" ry="80" fill="none" stroke="'+green+'" stroke-width="2"/>'
   +path('M55 100H345',gray,'4 3')+dot(79,100,6,red)+dot(200,100)+text(80,122,'F',red)+text(200,122,'O')
   +arrow(55,100,55,57)+arrow(345,100,345,143)
   +text(30,39,'近点')+text(367,164,'远点')+path('M55 90V80H79V90M79 80H345V90',gray)
   +text(88,69,'r近')+text(215,69,'r远')],
  transfer:()=>['两个圆同心，转移椭圆以中心天体为焦点。A、B 两次点火都沿当时的运动方向。',
   '<circle cx="195" cy="100" r="88" stroke="'+gray+'" fill="none"/><circle cx="195" cy="100" r="40" stroke="'+gray+'" fill="none"/>'
   +'<ellipse cx="219" cy="100" rx="64" ry="59.33" stroke="'+green+'" stroke-width="2.5" fill="none"/>'
   +dot(195,100,7)+text(195,125,'中心')
   +dot(155,100,4,red)+dot(283,100,4,red)+arrow(155,100,155,47,red)+arrow(283,100,283,153,red)
   +text(138,104,'A',red)+text(300,104,'B',red)+text(63,44,'第一次加速',red)+text(338,170,'第二次加速',red)
   +path('M103 40L144 49M292 151L316 156',red,'3 3')],
  lightClock:()=>['左图随飞船看，右图从地面看。两图记录同一次往返。右图三角形按变式中的 3∶4∶5 绘制。',
   text(64,23,'船上')+text(259,23,'地面')+path('M130 10V189',gray,'4 5')
   +path('M35 60H95M35 135H95')+arrow(57,135,57,60)+arrow(73,60,73,135,red)+text(37,101,'L')
   +text(65,166,'同一处收发')
   +path('M157 135H357M257 60V135',gray,'4 4')
   +path('M140 135H174M240 60H274M340 135H374')
   +arrow(157,135,257,60)+arrow(257,60,357,135,red)
   +text(257,49,'反射')+text(271,107,'L')+text(158,157,'发出')+text(356,157,'返回',red)
   +arrow(175,179,337,179,gray)+text(257,170,'飞船运动方向',gray)],
  buckets:()=>['在上升侧数经过虚线的水筒。每秒通过的带长为 ωR。每只筒只计一次。',
   path('M105 150V48 A32 32 0 0 1 169 48V150 A32 32 0 0 1 105 150Z')
   +dot(137,48)+dot(137,150)+path('M137 48H169')+text(151,40,'R')
   +[33,74,115,156].map(y=>box(82,y,23,15)).join('')
   +arrow(57,140,57,52)+text(32,101,'ωR')
   +path('M70 102H205',red,'5 4')+text(259,107,'固定计数线',red)
   +arrow(173,29,222,29)+text(292,34,'每筒送达 0.60m')
   +arrow(200,159,200,29,gray)+text(221,75,'H',gray)+path('M188 159H336',gray)+text(280,179,'水面',gray)],
  roundWork:()=>['俯视桌面。木块逆时针运动，两处的摩擦都逆着速度，杆力沿半径。功要沿圆弧累加。',
   path('M123 99a72 72 0 1 0 144 0a72 72 0 1 0 -144 0',gray)
   +dot(195,99)+text(195,119,'O')+path('M123 99H267',gray,'4 3')+text(224,91,'L')
   +[123,267].map((x,i)=>{const d=i?1:-1,len=i?68:48;return dot(x,99,6)+arrow(x,99,x,99-len*d)+arrow(x,99,x,99+59*d,red)
   +text(x-19*d,104-len*d,'v')+text(x+19*d,104+59*d,'f',red)}).join('')],
  springDrop:()=>['从左到右是下落中的三个瞬间。虚线标记原长处，弹簧下端到虚线的距离才是伸长量。',
   path('M20 15H380')+path('M20 55H380',gray,'4 4')
   +[0,1,2].map(i=>{
    const x=70+i*130,y=55+40*i
    return path('M'+x+' 15'+Array.from({length:10},(_,j)=>'L'+(x+(j%2?7:-7))+' '+(15+(j+1)*(y-15)/11)).join('')+'L'+x+' '+y)
     +box(x-13,y,26,17)+text(x,y+35,['原长','mg/k','2mg/k'][i])+text(x,192,['静止释放','速度最大','速度为零'][i],red)
   }).join('')],
  slackWork:()=>['乙的拉力随位移变化。绿色矩形是克服地面摩擦的功，橙色三角形是绳储存的能量。',
   box(55,97,270,65)+'<path d="M183 97L325 32V97Z" fill="#f8dccb"/>'
   +arrow(55,162,380,162)+arrow(55,162,55,10)+text(33,18,'F')+text(381,182,'s')
   +path('M55 97H183L325 32',red)+path('M55 32H325V162M183 97V117M183 146V162',gray,'4 4')
   +text(32,102,'f')+text(32,37,'2f')+text(183,185,'ℓ − d')+text(325,185,'s末')
   +text(119,85,'绳松弛')+text(283,80,'储能',red)+text(191,137,'全程摩擦功的大小')],
  rocketForce:()=>['合力随时间的示意图，向上为正。两片面积近似相等，交界处向上速度最大。图线不代表实测推力。',
   '<path d="M54 105V25L180 105Z" fill="#c7e7da"/><path d="M180 105L348 165V105Z" fill="#f8dccb"/>'
   +arrow(54,105,384,105)+arrow(54,181,54,9)+text(26,21,'F合')+text(380,125,'t')
   +path('M54 25L180 105')+path('M180 105L348 165',red)+dot(180,105)
   +text(99,88,'正冲量')+text(307,130,'负冲量',red)+text(220,55,'速度最大')+arrow(207,62,181,98)
   +text(349,186,'点火前',gray)],
  capsules:()=>['以行星为参考，箭头表示切向速度。分离前两舱同速，分离后两舱仍向前，轻舱更快。',
   text(48,46,'分离前')+box(90,24,70,31)+box(160,24,30,31)+text(125,45,'5m')+text(175,45,'m')
   +arrow(195,40,275,40)+text(237,30,'v₀')+path('M15 75H385',gray,'4 4')
   +text(48,136,'分离后')+box(90,95,70,31)+text(125,116,'5m')+arrow(165,110,229,110)
   +text(277,115,'0.8v₀')+box(160,150,30,31)+text(175,171,'m')+arrow(195,165,355,165,red)+text(275,155,'2v₀',red)],
  catchUp:()=>['绿色为 M，橙色为 N。只看第一次碰后到第二次碰前。两个阴影三角形面积相同，分别表示拉开的距离和追回的距离。',
   '<path d="M56 97H198L56 167Z" fill="#c7e7da"/><path d="M198 97H340V27Z" fill="#f8dccb"/>'
   +arrow(56,167,385,167)+arrow(56,167,56,9)+text(29,17,'速度')+text(380,188,'t')
   +path('M56 27H340V167M198 97V167',gray,'4 4')+path('M56 97H340')+path('M56 167L340 27',red)
   +text(33,102,'v')+text(33,34,'2v')+text(56,188,'t₀')+text(198,188,'2t₀')+text(340,188,'3t₀')
   +text(356,101,'M')+text(356,30,'N',red)+text(98,118,'拉开')+text(303,83,'追回',red)
   +text(168,46,'同速，间距最大')+arrow(183,54,198,91,gray)],
  belt:()=>['上排看对地速度，下排看木块相对带的速度。箭头长度按速率成比例。',[2,4,6].map((v,i)=>{
   const x=70+130*i
   return text(x,21,v+' m/s')+box(x-22,63,44,25)+arrow(x-33,45,x-33+v*12,45)
    +path(`M${x-55} 90h110`,gray)+arrow(x-24,108,x+24,108,gray)+text(x,129,'带 4 m/s',gray)
    +(i===1?dot(x,152,3,red):arrow(x,152,x+12*(v-4),152,red))+text(x,180,['相对向左','此刻同速','相对向右'][i],red)
  }).join('')],
  slope:()=>['隔离机器人整体。重力竖直向下，支持力垂直坡面，静摩擦沿坡向上。',
   path('M44 178H359M44 178L332 12M108 178A64 64 0 0 0 99.43 146',gray)+text(125,163,'θ')
   +arrow(188,95,188,185,red)+arrow(188,95,149,27)+arrow(188,95,227,72.5)+dot(188,95)
   +text(117,26,'支持力 N')+text(282,69,'静摩擦 f')+text(213,158,'mg',red)],
  tray:()=>['托盘上移 d，三根弹簧各缩短 d。',[0,1].map(i=>{
   const x=30+204*i,y=126-24*i
   return path(`M${x} 22h128`)+[14,64,114].map(dx=>`<g transform="translate(${x+dx} 22) scale(1 ${(y-22)/100})">${path('M0 0V10L-6 15L6 25L-6 35L6 45L-6 55L6 65L-6 75L6 85L0 90V100')}</g>`).join('')
    +box(x,y,128,8)+Array.from({length:3-i},(_,j)=>box(x+30,y-24*(j+1),68,24)).join('')+text(x+64,171,i?'取走一只后':'取盘前')
  }).join('')+path('M158 126H360M158 102H237',gray,'4 4')+path('M195 102v24m-5 0h10m-10 -24h10',red)+text(210,119,'d',red)],
  split:()=>['两支等大的力夹角为 120°。用虚线补成平行四边形，合力恰与每个分力等长。',
   path('M98 39L230 39L296 153M230 39L164 153',gray,'5 4')
   +arrow(164,153,98,39)+arrow(164,153,296,153)+arrow(164,153,230,39,red)
   +path('M144 118A40 40 0 0 1 204 153',gray)
   +text(81,34,'F')+text(313,158,'F')+text(254,31,'合力',red)+text(164,92,'60°')+text(223,133,'60°')],
  pair:()=>['上坡朝右。S、C 分别为 A 的重力沿坡和垂直坡面的分量大小。橙色标出 A、B 之间的摩擦力。',[0,1].map(i=>{
   const y=52+i*92
   return box(161,y-17,74,34)+text(198,y+5,i?'B · 2m':'A · m')
    +arrow(161,y-8,i?45:103,y-8)+text(i?55:89,y-18,i?'2S':'S')
    +arrow(235,y-8,305,y-8)+text(322,y-4,'T')
    +(i?arrow(235,y+8,253,y+8,red)+text(277,y+13,'μC',red)+arrow(198,y+23,252,y+23,gray)+text(279,y+35,'3μC',gray)
       :arrow(161,y+9,143,y+9,red)+text(125,y+15,'μC',red))
  }).join('')],
  vertical:()=>['同一根绳的两个位置。只画小球所受的力，虚线连接圆心与小球，力的长度仅作示意。',
    path('M45 75A75 75 0 0 0 195 75M225 125A75 75 0 0 1 375 125',gray)
    +path('M120 75V150M300 50V125',gray,'4 4')
    +dot(120,75)+dot(300,125)+dot(120,150,6)+dot(300,50,6)
    +arrow(120,150,120,91)+arrow(120,150,120,182,red)+arrow(297,50,297,91)+arrow(305,50,305,82,red)
    +text(104,94,'T')+text(94,181,'mg',red)+text(278,92,'T')+text(331,83,'mg',red)
    +text(120,32,'最低点')+text(300,166,'最高点')+text(142,79,'O')+text(322,129,'O')],
  blocks:()=>['拉力作用在下板。上块向右加速所需的水平力只能由摩擦提供。',
   box(48,111,241,41)+box(127,57,83,54)+text(168,80,'A')+text(168,141,'B')
   +path('M22 155H376',gray)+arrow(289,132,371,132)+text(342,117,'F')
   +arrow(168,100,233,100,red)+arrow(168,121,103,121,red)+text(282,98,'板对块的摩擦',red)+text(74,103,'块对板的摩擦',red)],
  mass:()=>['根据原卷两组读数画出的示意线。相同拉力下，加上待测物体后的加速度更小。',
    arrow(48,159,372,159)+arrow(48,159,48,12)+text(363,184,'F / N')+text(99,17,'a / (m/s²)')
    +path('M48 159L318 39')+path('M48 159L318 87',red)
    +path('M48 39H318V159M48 99H273V159',gray,'4 4')
    +dot(318,39)+dot(273,99,3,red)+text(24,44,'3.0')+text(24,104,'1.5')
    +text(273,180,'0.50')+text(318,180,'0.60')+text(341,41,'Ⅰ')+text(341,91,'Ⅱ',red)],
  landing:()=>['左侧画速度与加速度，右侧只画作用在着陆器上的力。向下飞行时也可以有向上的合力。',
    box(77,84,46,32)+box(272,84,46,32)+arrow(100,116,100,178,gray)+arrow(100,84,100,40,red)
    +text(69,156,'速度',gray)+text(56,58,'加速度',red)+arrow(295,84,295,16,red)+arrow(295,116,295,159)
    +text(346,42,'制动力',red)+text(343,150,'重力')+path('M200 15V185',gray,'3 4')],
  ring:()=>['右侧两个缺口原来带正电。橙色箭头为取走部分原先在 O 的合场，绿色为剩余圆环的场。',
   path('M275 31.26A75 75 0 1 0 275 168.74M290 160A75 75 0 0 0 290 40')
   +path('M275 31.26L290 40M275 168.74L290 160',red,'3 3')
   +path('M95 100H245L282.5 35M245 100L282.5 165',gray,'4 4')
   +dot(95,100)+dot(245,100)+arrow(245,100,174,100,red)+arrow(245,100,316,100)
   +text(95,124,'D')+text(155,124,'C')+text(244,123,'O')+text(299,31,'A')+text(299,179,'B')
   +text(212,84,'取走',red)+text(350,105,'剩余')],
  gas:()=>['同一初态出发。等容路径没有体积功，等压路径下的阴影面积为 200 J。',
   box(206,100,55,72)+axes()+path('M42 100H206M42 76H206M206 100V172',gray,'4 4')
   +arrow(206,100,206,76,red)+arrow(206,100,261,100)+dot(206,100)
   +text(206,59,'等容',red)+text(291,105,'等压')+text(206,191,'6 L')+text(261,191,'8 L')+text(140,123,'初态 300 K',gray)],
  cycle:()=>{
   // 以 a 的状态量为单位，绝热线 pV^(5/3) 恒定，等温线 pV 恒定。
   const b=1.55,c=b**2.5,x=v=>42+96*v,y=p=>172-132*p
   const adiabatic=v=>(b/v)**(5/3),iso=v=>1/v
   function curve(from,to,pressure,color){
    const v=i=>from+(to-from)*i/64
    const points=Array.from({length:65},(_,i)=>[x(v(i)),y(pressure(v(i)))])
    return path('M'+points.join('L'),color)+arrow(...points[28],...points[33],color)
   }
   return ['沿箭头走一圈。膨胀路径在上，压缩路径在下，围成的面积表示净对外做功。',
    axes()+path(`M${x(1)} 40H${x(b)}`)+arrow(149,40,171,40)
    +curve(b,c,adiabatic,green)+curve(c,1,iso,red)
    +text(x(1)-11,35,'a')+text(x(b)+4,29,'b')+text(x(c)+14,y(1/c)+5,'c')
    +text(283,75,'绝热')+text(173,128,'等温',red)]
  }
 }
 const [caption,svg]=figures[id]()
 return `<figure class="diagram"><svg role="img" aria-label="${caption}" viewBox="0 0 400 200">${svg}</svg><figcaption>${caption}</figcaption></figure>`
}
