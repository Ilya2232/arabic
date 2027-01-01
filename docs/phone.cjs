const fs=require('fs'),path=require('path'),os=require('os'),http=require('http')
process.chdir(path.join(__dirname,'..'))
const ip=Object.values(os.networkInterfaces()).flat().find(x=>x.family==='IPv4'&&x.address.startsWith('192.168.'))?.address
if(!ip)throw Error('Подключитесь к домашней сети Wi-Fi')
const port=4837,url='http://'+ip+':'+port+'/'
const app=fs.readFileSync('docs/Arabic.html')
const QR=require(path.join(path.dirname(process.execPath),'node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode'))
const qr=new QR(-1,0);qr.addData(url);qr.make()
const size=qr.modules.length+8
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="328" height="328" viewBox="-4 -4 '+size+' '+size+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="'+size+'" height="'+size+'" fill="white"/>'
qr.modules.forEach((r,y)=>r.forEach((v,x)=>{if(v)svg+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>'}))
fs.writeFileSync('docs/phone.svg',svg+'</svg>')
console.log('Откройте на телефоне',url)
http.createServer((req,res)=>{
 if(req.url!=='/'||req.method!=='GET'||req.headers.host!==ip+':'+port){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'})
 res.end(app)
}).listen(port,ip)
