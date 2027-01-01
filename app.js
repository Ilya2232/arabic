const main=document.querySelector('main')
const tabs=['Уроки','Слова','Прогресс']
const icons=['M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M3 4H21V17H10L5 21V17H3ZM8 9H16M8 13H13','M5 20V12M12 20V4M19 20V9','M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10','M4 12L10 18L20 5']
const icon=i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>`
const button=(label,action,cls='primary',disabled=false)=>`<button class="${cls}" onclick="${action}" ${disabled?'disabled':''}>${label}</button>`
const ar=(s,c='')=>`<span class="${c}" lang="ar" dir="rtl">${s}</span>`
const row=r=>ar(r.map(x=>ar(x)).join(''),'row')
const range=n=>Array.from({length:n},(_,i)=>i)
const group=l=>range(4).map(i=>4*l+i)
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const key='arabic-v1'
const fresh=()=>({passed:0,errors:{},streak:{},known:{},due:{},days:0,day:null})
let state=fresh(),offline=false,recovered=false
function today(){
 const d=new Date()
 // Count calendar dates from local components, independent of DST.
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
const count=x=>Number.isSafeInteger(x)&&x>=0
try{
 const raw=localStorage.getItem(key)
 if(raw!==null){
 const v=JSON.parse(raw)
 if(!count(v?.passed)||v.passed>7||!count(v.days)||!v.known||!v.errors)throw Error()
 state.passed=v.passed
 if(count(v.day)){state.day=v.day;state.days=v.days}
 for(let i=0;i<28;i++){
  if(i>=4*(v.passed+1))break
  if(count(v.errors[i])&&v.errors[i])state.errors[i]=v.errors[i]
  const streak=v.streak?.[i]??v.repeat?.[i]??(v.known[i]===true?3:0)
  state.streak[i]=count(streak)?streak:0
  if(state.errors[i]&&state.streak[i]<3)state.due[i]=count(v.due?.[i])?Math.min(3,v.due[i]):0
  else if(v.known[i]===true)state.known[i]=true
 }
 }
}catch{state=fresh();recovered=true}
function save(){
 const day=today()
 if(day!==state.day){state.days=state.day===day-1?state.days+1:1;state.day=day}
 try{localStorage.setItem(key,JSON.stringify(state));recovered=false}catch{offline=true}
}
function resetProgress(){
 if(!confirm('Удалить прогресс, ошибки и серию дней? Это действие нельзя отменить.'))return
 try{localStorage.removeItem(key)}catch{offline=true}
 state=fresh();recovered=false;home()
}
function show(html,tab=0){
 document.querySelector('header small').textContent=Object.keys(state.known).length+' из 28 букв'
 main.innerHTML=(recovered?'<p>Не удалось прочитать прогресс. Начинаем с первого урока.</p>':'')+html+(offline?'<p>Хранилище недоступно. После закрытия прогресс пропадёт.</p>':'')
 document.querySelector('nav').innerHTML=tabs.map((t,i)=>button(icon(i)+t,['home()','word(0)','stats()'][i],tab===i?'active':'')).join('')
 window.scrollTo(0,0)
 main.focus({preventScroll:true})
}
function home(){
 let l=Math.min(state.passed,6),done=state.passed===7
 show(`<div><h1>${done?'Курс пройден':l?'Следующие буквы':'Первые буквы'}</h1>
 <p>Читайте справа налево. Нажмите букву, чтобы узнать её название.</p>
 <div class="arches" dir="rtl">${group(l).map((i,j)=>button(ar(letters[i][0]),'card('+l+','+j+',true)')).join('')}</div>
 ${button(done?'Повторить урок 7':'Начать урок '+(l+1),'card('+l+')')}
  ${button('Как писать в тетради','notebook('+l+')','secondary')} ${reviewButton()}</div>
 <div><h2>Все уроки</h2><p>${done?'Выберите урок для повторения.':'Для следующего урока нужно 10 верных ответов из 12.'}</p>
 ${range(7).map(i=>button('Урок '+(i+1)+row(group(i).map(k=>letters[k][0]))+(i>state.passed?icon(3):i===state.passed?'Начать':icon(4)),'card('+i+')','lesson '+(i===state.passed?'now':''),i>state.passed)).join('')}</div>`)
}
function card(l,j=0,back=false){
 const [c,name,...forms]=letters[l*4+j]
 if(back)save()
 show(`<small>Урок ${l+1}. Карточка ${j+1} из 4</small><h1>${back?name:'Что за буква?'}</h1>
 ${button(ar(c,'big')+(back?'<div class="forms">'+(forms[0]===c?[c,forms[2]]:forms).map((s,k)=>'<div>'+ar(s)+(forms[0]===c?['Отдельно','Конец']:['Начало','Середина','Конец'])[k]+'</div>').join('')+'</div>':'Нажмите, чтобы перевернуть'),'card('+l+','+j+','+!back+')','card')}
 ${back&&forms[0]===c?'<p>Эта буква не соединяется со следующей.</p>':''}
 ${button(!back?'Показать название':j===3?'Начать тест':'Следующая буква',!back?'card('+l+','+j+',true)':j===3?'test('+l+')':'card('+l+','+(j+1)+')')}
 ${button('Как писать в тетради','notebook('+l+','+j+')','secondary')} ${j?button('Предыдущая буква','card('+l+','+(j-1)+')','secondary'):''}`)
}
const pending=()=>Object.keys(state.due).map(Number)
const reviewButton=()=>pending().length?button('Повторить трудные ('+pending().length+')','review()','secondary'):''
let lesson,current,choices,answered,position=-1,score,number,directions,targets,previous
function test(l){
 if(l>state.passed||l>6)return
 lesson=l;score=number=0;previous=-1
 directions=shuffle([...range(6).fill(0),...range(6).fill(1)])
 targets=l<0?[]:shuffle(group(l))
 ask()
}
function ask(){
 if(lesson>=0&&number===12){
 const pass=score>=10

 save()
 return show('<h1>'+(pass?'Тест пройден':'Попробуйте ещё раз')+'</h1><h2>'+score+' из 12</h2><p>'+(pass?'Вы набрали не меньше 10 верных ответов.':'Для зачёта нужно 10 верных ответов из 12.')+'</p>'+
 (pass?(lesson<6?button('Перейти к уроку '+(lesson+2),'card('+(lesson+1)+')'):button('Перейти к словам','word(0)')):'')+
 reviewButton()+button('Повторить тест','test('+lesson+')',pass?'secondary':'primary')+button('К урокам','home()','secondary'))
 }
 if(lesson<0&&!pending().length)return show('<h1>Повторение завершено</h1><p>Для каждой трудной буквы есть три верных ответа подряд.</p>'+button('К урокам','home()'))
 const pool=lesson<0?range(Math.min(28,(state.passed+1)*4)):group(lesson)
 const due=shuffle(pool.filter(i=>state.due[i]===0))
 let i=due[0]??targets.find(k=>!(k in state.due))??shuffle(pool.filter(k=>!(k in state.due)&&k!==previous))[0]
 if(i===undefined)i=pool.slice().sort((a,b)=>(state.due[a]||0)-(state.due[b]||0))[0]
 targets=targets.filter(k=>k!==i)
 previous=i
 const d=lesson<0?number%2:directions[number]
 current=[i,d];answered=false;number++
 const near=similar.find(g=>g.includes(i))||[]
 const others=[...shuffle(near.filter(k=>k!==i)),...shuffle(range(28).filter(k=>k!==i&&!near.includes(k)))]
 choices=shuffle(others.slice(0,3))
 position=shuffle(range(4).filter(k=>k!==position))[0]
 choices.splice(position,0,i)
 show(`<small>${lesson<0?'Повторение. Трудных букв осталось '+pending().length:'Урок '+(lesson+1)+'. Вопрос '+number+' из 12'}</small>
 <h1>${d?'Выберите букву':'Как называется буква?'}</h1>
 <div class="question">${d?letters[i][1]:ar(letters[i][0])}</div>
 <div class="grid">${choices.map(k=>button(d?ar(letters[k][0]):letters[k][1],'answer('+k+')','option')).join('')}</div><div id="feedback" role="status"></div>`)
}
function answer(k){
 if(answered||!choices.includes(k))return
 answered=true
 const [i]=current,ok=k===i
 for(const j of pending())if(state.due[j]>0)state.due[j]--
 if(!ok){
 state.errors[i]=(state.errors[i]||0)+1;state.streak[i]=0;delete state.known[i]
 // Reserve a free return slot 2–4 questions from this answer.
 const busy=Object.values(state.due)
 state.due[i]=shuffle([1,2,3].filter(n=>!busy.includes(n)))[0]??1
 }else{
 score++;state.streak[i]=(state.streak[i]||0)+1
 if(state.streak[i]>=3)delete state.due[i]
 else if(i in state.due)state.due[i]=[1,2,3].find(n=>!Object.values(state.due).includes(n))??1
 if(!(i in state.due)&&(lesson>=0||state.errors[i]))state.known[i]=true
 }
 if(lesson>=0&&number===12&&score>=10&&lesson===state.passed)state.passed++
 save()
 document.querySelector('header small').textContent=Object.keys(state.known).length+' из 28 букв'
 document.querySelectorAll('.option').forEach((el,j)=>{el.disabled=true;if(choices[j]===i)el.classList.add('right');else if(choices[j]===k)el.classList.add('wrong')})
 document.querySelector('#feedback').innerHTML='<p>'+(ok?'Верно! ':'Правильный ответ — ')+ar(letters[i][0])+' ('+letters[i][1]+'). '+(i in state.due?'Верно подряд '+state.streak[i]+' из 3.':'')+'</p>'+button(lesson>=0&&number===12?'Результат':'Дальше','ask()')
 document.querySelector('#feedback button').scrollIntoView({block:'nearest'})
}
function word(n,reveal=false){
 if(state.passed<7)return show('<h1>Первые слова</h1><p>Пройдите все семь уроков, чтобы открыть десять слов и упражнение «Соберите слово».</p><p>Пройдено уроков — '+state.passed+' из 7.</p>'+button('К урокам','home()'),1)
 const [w,t]=words[n]
 if(reveal)save()
 show(`<small>Слово ${n+1} из 10</small><h1>Первые слова</h1>
 ${button(ar(w)+'<b>'+(reveal?t:'Показать перевод')+'</b>','word('+n+','+!reveal+')','word')}
 <p>Буквы справа налево</p>${row([...w])}
 ${button('Собрать слово','build('+n+')')}${button(n===9?'К первому слову':'Следующее слово','word('+((n+1)%10)+')','secondary')}${n?button('Предыдущее слово','word('+(n-1)+')','secondary'):''}`,1)
}
let tiles,used
function build(n){if(state.passed<7)return word(0);
 const w=words[n][0]
 do{tiles=shuffle(w)}while(tiles.join('')===w)
 used=[];assemble(n)
}
function assemble(n){
 const [w,t]=words[n],value=used.map(i=>tiles[i]).join(''),ok=value===w
 if(ok)save()
 show(`<small>Слово ${n+1} из 10</small><h1>Соберите слово</h1><p>Перевод — ${t}. Выбирайте буквы по памяти. Слово будет складываться справа налево.</p>
 <div class="word">${ar(value||'…')}</div>
 <div class="tiles" dir="rtl">${tiles.map((s,i)=>button(ar(s),'used.push('+i+');assemble('+n+')','option',used.includes(i))).join('')}</div>
 ${ok?'<h2>Верно!</h2>'+button(n===9?'К словам':'Собрать следующее слово',n===9?'word(0)':'build('+(n+1)+')'):(value.length===w.length?'<p>Порядок букв другой. Попробуйте ещё раз.</p>':'')+button('Убрать последнюю букву','used.pop();assemble('+n+')','secondary',!used.length)}
 ${button('Посмотреть слово','word('+n+')','secondary')}`,1)
}
function difficult(){
 return pending().sort((a,b)=>state.errors[b]-state.errors[a]).map(i=>'<p>'+ar(letters[i][0])+' '+letters[i][1]+'. Ошибок — '+state.errors[i]+'. Верно подряд — '+state.streak[i]+' из 3.</p>').join('')||'<p>Сейчас трудных букв нет.</p>'
}
function review(){
 show('<h1>Повторить трудные</h1><p>Ответьте верно три раза подряд на каждую трудную букву. Между повторами будут знакомые буквы.</p>'+difficult()+(pending().length?button('Начать повторение','test(-1)'):'')+button('К урокам','home()','secondary'),2)
}
function stats(){
 show(`<h1>Прогресс</h1><h2>Выучено ${Object.keys(state.known).length} из 28 букв</h2><progress max="28" value="${Object.keys(state.known).length}"></progress><p>Пройдено уроков — ${state.passed} из 7<br>Дней подряд — ${today()-state.day>1?0:state.days}</p>
 <h2>Трудные буквы</h2>${reviewButton()}${difficult()}${button("Сохранить прогресс в файл","exportProgress()","secondary")}<input hidden id="backup" type="file" accept=".json" onchange="importProgress(this.files[0])">${button("Загрузить прогресс","document.getElementById('backup').click()","secondary")}${button('Начать заново','resetProgress()','secondary')}`,2)
}
home()

function notebook(l,j=0){
 const [c,name]=letters[l*4+j]
 show(`<small>Урок ${l+1}. Буква ${j+1} из 4</small>
 <h1>${name} в тетради</h1>
 <p>Начните у правого края страницы. Совместите линию под буквой с линейкой в тетради. Посмотрите, какие части буквы выше и ниже неё.</p>
 <div class="paper">
 <div class="labels"><span>Повторите</span><b>Начните здесь</b></div>
 <svg class="sample" viewBox="0 0 320 132" role="img" aria-label="Образец буквы ${name} на строке">
 <path d="M0 87H320" stroke="var(--a)" stroke-width="1.4"/>
 ${[264,160,56].map((x,k)=>`<text lang="ar" dir="rtl" direction="rtl" text-anchor="middle" x="${x}" y="87" fill="var(--ink)" opacity="${k?0.28:1}">${c}</text>`).join('')}
 </svg></div>
 <p>Напишите букву три раза справа налево. Оставляйте промежутки между буквами.</p>
 <h2>Обведите пальцем</h2>
 <div class="trace"><svg class="sample" viewBox="0 0 320 176" aria-hidden="true"><path d="M0 116H320" stroke="var(--a)" stroke-width="1.4"/><text lang="ar" dir="rtl" direction="rtl" text-anchor="middle" x="160" y="116" fill="var(--ink)" opacity=".23" style="font-size:112px">${c}</text></svg><canvas width="960" height="528" aria-label="Поле для письма пальцем"></canvas></div>
 ${button('Стереть написанное','clearInk()','secondary')}
 ${button(j<3?'Следующая буква':'Начать тест',j<3?'notebook('+l+','+(j+1)+')':'test('+l+')')}
 ${button('Вернуться к карточке','card('+l+','+j+',true)','secondary')}`)
 const pad=main.querySelector('canvas'),ctx=pad.getContext('2d')
 ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#78431e';ctx.lineWidth=13
 let pointer
 function draw(e,start){
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)*pad.width/r.width,y=(e.clientY-r.top)*pad.height/r.height
 if(start){ctx.beginPath();ctx.moveTo(x,y)}
 ctx.lineTo(x+.01,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y)
 }
 pad.onpointerdown=e=>{if(!e.isPrimary)return;pointer=e.pointerId;pad.setPointerCapture(pointer);draw(e,true)}
 pad.onpointermove=e=>{if(e.pointerId===pointer)draw(e,false)}
 pad.onlostpointercapture=()=>{pointer=null}
}
function clearInk(){const pad=main.querySelector('canvas');pad.getContext('2d').clearRect(0,0,pad.width,pad.height)}












function exportProgress(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({arabicV1:state})],{type:'application/json'}))
 a.download='arabic-progress.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function importProgress(file){
 if(!file)return
 try{
 if(file.size>50000)throw Error()
 const v=JSON.parse(await file.text()).arabicV1
 if(!count(v?.passed)||v.passed>7||!count(v.days)||!v.known||!v.errors)throw Error()
 if(confirm('Заменить текущий прогресс данными из файла? Пройдено уроков в файле — '+v.passed+'.')){
 localStorage.setItem(key,JSON.stringify(v));location.reload()}
 }catch{alert('Не удалось загрузить прогресс. Выберите файл arabic-progress.json.')}
}
