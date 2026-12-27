// Rightward pull on a 2 kg box. Split the step at zero velocity.
function advance({x,v},F,dt){
  const a=(F-6)/2
  if(v===0 && F<=8) return {x,v,f:F,a:0}
  if(a<0 && v<=-a*dt+1e-12) return {x:x-v*v/(2*a),v:0,f:F,a:0}
  return {x:x+v*dt+a*dt*dt/2,v:v+a*dt,f:6,a}
}
if(typeof module!=='undefined')module.exports=advance
