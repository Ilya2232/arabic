const fs=require('fs')
const rows=Array.from({length:7},(_,i)=>letters.slice(i*4,i*4+4))
const ar=r=>'<div dir="rtl" lang="ar">'+r.map(([c])=>'<span>'+c+'</span>').join('')+'</div>'
const lock='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>'
const list=(start,end)=>rows.slice(start,end).map((r,j)=>'<section><strong>Урок '+(start+j+1)+'</strong>'+ar(r)+(start+j?lock:'')+'</section>').join('')
const hero='<article>'+ar(rows[0])+'</article>', btn='<button>Начать урок</button>',title='<h1>Первые буквы</h1>',num='<small>Урок 1 из 7</small>',names='<p>Алиф, Ба, Та и Са</p>'
const layouts=[
num+title+hero+btn+'<h2>Дальше по курсу</h2>'+list(1,3),
'<h1>Урок 01</h1><p>Четыре буквы и тест</p>'+hero+list(1,4)+btn,
'<h1>Алфавит</h1><p>7 уроков по 4 буквы</p>'+list(0,7)+btn,
num+hero+title+names+btn,
'<h1>Мои уроки</h1><p>От первой буквы до слов</p>'+list(0,7)+btn]
const styles=[
'article{margin:32px 0}article span{background:#d6eee3;border-radius:80px 80px 14px 14px;line-height:155px;color:var(--a)}article span:first-child{background:var(--a);color:white}button{border-radius:35px}h2{margin-top:36px}',
'article{background:repeating-linear-gradient(transparent 0 39px,var(--line) 39px 40px);padding:15px 0;margin:24px 0;color:var(--a)}article div{font-size:84px;line-height:130px}button{margin-top:25px;border-radius:4px}h1{font-size:52px}',
'section{border:0;height:clamp(51px,8vh,70px);font-size:13px;gap:9px}section div{flex:1;font-size:29px}span{background:#eee9f7;border-radius:10px;line-height:46px}section:first-of-type span{background:var(--a);color:white}section:first-of-type{padding-right:27px;color:var(--a)}button{margin-top:18px}',
'main{text-align:center}article{margin:95px auto 64px}article div{justify-content:center}article span{background:white;line-height:190px;flex:none;width:33%;border-radius:17px;box-shadow:0 6px 22px #69253520;color:var(--a);margin:0 -5%;transform-origin:50% 110%}span:nth-child(1){transform:rotate(18deg)}span:nth-child(2){transform:rotate(6deg)}span:nth-child(3){transform:rotate(-6deg)}span:last-child{transform:rotate(-18deg);background:var(--a);color:white}button{margin-top:28px;border-radius:32px}',
'section{position:relative;border:0;padding-left:39px;height:clamp(52px,8vh,74px)}section:before{content:"";position:absolute;left:6px;width:12px;height:12px;background:var(--line);border-radius:50%}section:not(:last-of-type):after{content:"";position:absolute;left:11px;top:60%;height:80%;width:2px;background:var(--line)}section:first-of-type{color:var(--a)}section:first-of-type:before{background:var(--a);box-shadow:0 0 0 6px #dce9bf}button{margin-top:16px}']
const plan=fs.readFileSync('docs/decisions.md','utf8').split('\n').filter(l=>/^\d\./.test(l))
layouts.forEach((body,i)=>{
const [bg,ink,muted,line,a]=plan[i].match(/#[a-f0-9]{6}/g)
const dir='variants/'+(i+1)
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+'/index.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Арабский с букв | Уроки</title>
<style>
:root{--bg:${bg};--ink:${ink};--muted:${muted};--line:${line};--a:${a};--font:"${['Segoe UI','Tahoma','Verdana','Trebuchet MS','Segoe UI'][i]}";--size:${[36,42,34,36,39][i]}px}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px var(--font),sans-serif}
main{max-width:510px;margin:auto;padding:0 6% 30px;padding-inline:min(6vw,30px)}
header,section,div{display:flex;align-items:center;justify-content:space-between}
header{height:78px;margin-bottom:24px;font-size:15px}small{font-weight:bold;color:var(--a);font-size:15px}
h1{font-size:var(--size);letter-spacing:-.04em;margin:9px 0;line-height:1.1}h2{font-size:20px}
p{color:var(--muted);margin:10px 0 22px}
div{font:28px "Segoe UI",sans-serif;gap:7px;width:46%}span{flex:1;text-align:center}
article div{width:100%;font-size:56px}
button{background:var(--a);color:white;font:bold 17px var(--font),sans-serif;border:0;width:100%;height:58px;border-radius:15px}
section{height:70px;border-bottom:1px solid var(--line);color:var(--muted)}
${styles[i]}
</style><main><header><b>Арабский с букв</b><small>0 из 28 букв</small></header>${body}</main></html>`)
})
