const test=require('node:test'),assert=require('node:assert/strict'),step=require('./motion')
for(const [v,F,dt,x,w,f,a] of [
 [0,6,1,0,0,6,0],[0,8,1,0,0,8,0],[0,10,1,1,2,6,2],
 [2,6,1,2,2,6,0],[2,0,2/3,2/3,0,0,0],[2,0,3,2/3,0,0,0],[2,4,3,2,0,4,0],
 [2,8,1,2.5,3,6,1]
])test(JSON.stringify({v,F,dt}),()=>assert.deepEqual(step({x:0,v},F,dt),{x,v:w,f,a}))
test('measurement',()=>{
 let s={x:0,v:0}
 for(let i=1;i<=100;i++)s=step(s,8*i/100,.01)
 s=step(step(s,10,1),6,1)
 assert.deepEqual(s,{x:3,v:2,a:0,f:6})
})
