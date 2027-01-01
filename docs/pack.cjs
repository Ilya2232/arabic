const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
const html=read('index.html').split('<script>')[0].replace('href="favicon.svg"','href="data:image/svg+xml;base64,'+Buffer.from(read('favicon.svg')).toString('base64')+'"').replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('styles.css').replace('url(naskh.woff2)','url(data:font/woff2;base64,'+fs.readFileSync('naskh.woff2').toString('base64')+')')+'/*'+read('OFL.txt')+'*/'+'</style>').replace(/<script defer.*<\/script>/g,'')
fs.writeFileSync('docs/Arabic.html',html+'<script>'+read('data.js')+read('app.js')+'</script></body></html>')

