const url='https://arabic-letters-28-ilya7.vernalpause512.chatgpt.site',fs=require('fs'),path=require('path')
const QR=require(path.join(path.dirname(process.execPath),'node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode'))
const qr=new QR(-1,0);qr.addData(url);qr.make()
const size=qr.modules.length+8
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="328" height="328" viewBox="-4 -4 '+size+' '+size+'" shape-rendering="crispEdges"><rect x="-4" y="-4" width="'+size+'" height="'+size+'" fill="white"/>'
qr.modules.forEach((r,y)=>r.forEach((v,x)=>{if(v)svg+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>'}))
fs.writeFileSync('docs/online.svg',svg+'</svg>')

