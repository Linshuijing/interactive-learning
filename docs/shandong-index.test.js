const test=require('node:test')
const assert=require('node:assert/strict')
const rows=require('./shandong-index.json')
const html=require('node:fs').readFileSync(__dirname+'/shandong-papers.html','utf8')
test('山东卷索引逐年覆盖 18 题，分值和链接与来源口径一致',()=>{
 assert.equal(rows.length,126)
 assert.equal(new Set(rows.map(q=>q.source)).size,126)
 for(let year=2020;year<=2026;year++){
  for(let n=1;n<=18;n++){
   const q=rows.find(r=>r.year===year&&r.number===String(n))
   assert.equal(q.id,'sd-'+year+'-'+String(n).padStart(2,'0'))
   assert.equal(q.type,n<=8?'单选':n<=12?'多选':n<=14?'实验':'计算')
   assert.equal(q.points,n<=8?3:n<=12?4:(year<=2022?[6,8,7,9,14,16]:[6,8,8,8,14,16])[n-13])
   if(n>12)assert.ok(q.pointsSource.endsWith(year+'山东.pdf'))
   assert.ok(q.source.includes('/'+year+'-shandong-zhenti/#gk-q-'))
   assert.ok(html.includes('href="'+q.source+'">第 '+n+' 题'))
   assert.ok(q.topic&&q.concept&&q.model&&q.method&&q.review)
  }
 }
 assert.match(rows.find(q=>q.id==='sd-2026-13').review,/分歧/)
})
