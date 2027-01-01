const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch()
try{
const ctx=await b.newContext({timezoneId:'Asia/Tokyo',viewport:{width:360,height:740},hasTouch:true})
const url=process.argv[2]?.startsWith('http')?process.argv[2]:require('url').pathToFileURL(process.argv[2]||'index.html').href
const errors=[]
async function open(){
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url)
 await p.evaluate(async()=>{await document.fonts.load('64px "Noto Naskh Arabic"','ب');await document.fonts.ready})
 return p
}
let p=await open(),run=f=>p.evaluate(f)
await p.screenshot({path:'shots/mobile.png'})
console.log(await run(()=>{
 const ok=(v,m)=>{if(!v)throw Error(m)}
 function screen(){
 ok(document.documentElement.scrollWidth<=360,'overflow '+main.innerText)
 ok(main.querySelectorAll('h1').length===1,'headings')
 for(const el of main.querySelectorAll('*'))if(!el.children.length&&/[\u0621-\u064a]/.test(el.textContent))ok(el.getAttribute('lang')==='ar'&&el.getAttribute('dir')==='rtl'&&getComputedStyle(el).direction==='rtl','direction '+el.outerHTML)
 }
 const abc=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي']
 const names='Алиф|Ба|Та|Са|Джим|Ха|Хо|Даль|Заль|Ра|Зайн|Син|Шин|Сод|Дод|То|Зо|Айн|Гайн|Фа|Каф|Кяф|Лям|Мим|Нун|Ха лёгкая|Вав|Йа'.split('|')
 ok(letters.length===28&&Array.from(document.fonts).some(f=>f.status==='loaded'),'font/data')
 screen();word(0);ok(!main.querySelector('.word'),'lock')
 abc.forEach((c,i)=>{
 const l=i>>2,j=i%4
 card(l,j);screen();ok(parseFloat(getComputedStyle(main.querySelector('.big')).fontSize)>=96,'size')
 main.querySelector('.card').click();screen()
 ok(main.querySelector('h1').textContent===names[i]&&main.querySelector('.big').textContent===c,'letter '+i)
 const forms=Array.from(main.querySelectorAll('.forms span'),el=>el.textContent)
 ok(forms.join('|')===('ادذرزو'.includes(c)?[c,'ـ'+c]:[c+'ـ','ـ'+c+'ـ','ـ'+c]).join('|'),'forms '+i)
 notebook(l,j);screen()
 })
 state=fresh()
 const groups=['بتثني','جحخ','دذ','رز','سش','صض','طظ','عغ','فق']
 let checks=0
 function exam(l,wrong){
 let prev=position;test(l);let types=0,seen=new Set()
 for(let j=0;j<12;j++){
 const [i,d]=current;types+=d;seen.add(i)
 const g=groups.find(s=>s.includes(abc[i]))
 ok(i>>2===l&&choices.length===4&&new Set(choices).size===4&&choices.includes(i),'options')
 if(g)ok(choices.filter(x=>g.includes(abc[x])).length===Math.min(4,g.length),'similar')
 ok(prev!==choices.indexOf(i),'position');prev=choices.indexOf(i)
 screen();checks++
 const fail=wrong.includes(j)
 answer(fail?choices.find(k=>k!==i):i)
 ok(main.querySelector('.right')&&main.querySelector('#feedback').innerText.includes(names[i]),'feedback')
 screen();ask()
 }
 ok(types===6&&seen.size===4&&score===12-wrong.length,'exam')
 }
 exam(0,[9,10,11]);ok(state.passed===0,'9')
 test(-1);for(let q=0;pending().length&&q<40;q++){answer(current[0]);ask()}
 ok(!pending().length,'review')
 exam(0,[10,11]);ok(state.passed===1,'10')
 state=fresh()
 for(let l=0;l<7;l++){word(0);ok(!main.querySelector('.word'),'words early');exam(l,[]);ok(state.passed===l+1,'unlock')}
 exam(0,[]);ok(state.passed===7,'replay')
 const dictionary='باب дверь|بيت дом|كتاب книга|قلم ручка|شمس солнце|قمر луна|ماء вода|خبز хлеб|مسجد мечеть|مدرسة школа'.split('|')
 const strip=document.createElement('div')
 for(let n=0;n<10;n++){
 const [w,t]=dictionary[n].split(' ')
 word(n);screen();const a=main.querySelector('.word span')
 ok(a.textContent===w&&a.childNodes.length===1&&!main.innerText.includes(t),'word')
 const chars=[...main.querySelectorAll('.row span')]
 ok(chars.map(x=>x.textContent).join('')===w&&chars[0].getBoundingClientRect().left>chars.at(-1).getBoundingClientRect().left,'rtl row')
 main.querySelector('.word').click();ok(main.querySelector('.word b').textContent===t,'translation')
 strip.append(main.querySelector('.word').cloneNode(true))
 build(n);for(const c of w){used.push(tiles.findIndex((x,i)=>x===c&&!used.includes(i)));assemble(n);screen()}ok(main.innerText.includes('Верно'),'assemble')
 }
 stats();screen()
 main.replaceChildren(strip);strip.style='display:grid;grid-template-columns:repeat(2,1fr);gap:4px'
 strip.querySelectorAll('button').forEach(x=>x.style='margin:0;min-height:95px;padding:0;font-size:15px')
 strip.querySelectorAll('span').forEach(x=>x.style.fontSize='45px')
 return {checks,known:Object.keys(state.known).length}
}))
await p.locator('main').screenshot({path:'shots/words.png'})
await p.close();p=await open()
assert.equal(await run(()=>state.passed),7)
await p.clock.install({time:new Date('2026-04-01T14:58:00Z')})
await run(()=>{state=fresh();save()})
await p.clock.setFixedTime(new Date('2026-04-01T15:01:00Z'))
assert.equal(await run(()=>{save();return state.days}),2)
await p.clock.setFixedTime(new Date('2026-04-03T15:01:00Z'))
assert.equal(await run(()=>{stats();if(!main.innerText.includes('Дней подряд — 0'))throw Error('gap');save();return state.days}),1)
await run(()=>{for(let j=0;j<30;j++){
 state=fresh();test(0);const id=current[0];answer(choices.find(k=>k!==id));ask();let gap=1
 while(current[0]!==id&&gap<=5){answer(current[0]);ask();gap++}
 if(gap<2||gap>4)throw Error('gap '+gap)
 for(let k=1;k<=3;k++){answer(id);if((id in state.due)!==(k<3))throw Error('streak');if(k<3){ask();while(current[0]!==id){answer(current[0]);ask()}}}
}})
p.once('dialog',d=>d.dismiss());await run(()=>resetProgress());assert.equal(await run(()=>state.days),1)
p.once('dialog',d=>d.accept());await run(()=>resetProgress());assert.equal(await run(()=>state.days),0)
for(const broken of ['{','{"known":null}','{"days":1,"passed":999,"errors":{},"known":{}}']){
 await p.evaluate(s=>localStorage.setItem(key,s),broken);await p.reload();assert.equal(await run(()=>main.querySelectorAll('.arches button').length),4)
}
assert.deepEqual(errors,[]);console.log('PASS',url)
}finally{await b.close()}
})()


