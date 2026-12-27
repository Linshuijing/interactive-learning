const fs=require('node:fs')
const rows=fs.readFileSync('docs/shandong-physics-research.md','utf8').split(/\r?\n/).filter(s=>/^\| 20\d\d·/.test(s)).map(line=>{
 const [,key,type,description,task]=line.split('|').map(x=>x.trim())
 const [year,number]=key.split('·')
 return {year:+year,number,type:type.split('/')[0],title:description.split('。')[0],description,task}
})
fs.writeFileSync('research.js','const research = '+JSON.stringify(rows,null,2)+'\n')
