const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const html=read('lab.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
fs.writeFileSync('demo.html',html)
