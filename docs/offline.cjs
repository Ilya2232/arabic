const {chromium}=require('playwright'),fs=require('fs'),http=require('http')
const srv=http.createServer((req,res)=>{
const f=req.url==='/'?'/index.html':req.url
if(!['/index.html','/sw.js','/app.webmanifest','/icon-192.png','/icon-512.png'].includes(f))return res.writeHead(404).end()
res.setHeader('Content-Type',f.endsWith('js')?'text/javascript':f.endsWith('html')?'text/html; charset=utf-8':f.endsWith('png')?'image/png':'application/manifest+json')
res.end(fs.readFileSync('mobile-site/dist'+f))
}).listen(0,'127.0.0.1',async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage()
await p.goto(require('url').pathToFileURL('docs/online.svg').href)
await p.locator('svg').screenshot({path:'shots/online.png'})
await p.goto('http://127.0.0.1:'+srv.address().port)
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
await p.context().setOffline(true);await p.reload()
await p.evaluate(()=>{state.passed=3;save();stats()})
const dl=p.waitForEvent('download');await p.getByText('Сохранить прогресс в файл').click()
const file=await (await dl).path()
await p.evaluate(()=>{state.passed=0;save()})
p.once('dialog',d=>d.accept())
await Promise.all([p.waitForEvent('load'),p.setInputFiles('#backup',file)])
console.log('offline restore',await p.evaluate(()=>state.passed))
}finally{await b.close();srv.close()}
})
