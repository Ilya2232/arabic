const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert')
;(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arabic-check-'))
 for(let n=0;n<2;n++){
 const ctx=await chromium.launchPersistentContext(dir,{headless:true})
 try{
 const p=await ctx.newPage()
 await p.goto(require('url').pathToFileURL('index.html').href)
 if(!n)await p.evaluate(()=>{test(0);for(let j=0;j<12;j++){answer(j===11?choices.find(k=>k!==current[0]):current[0]);if(j<11)ask()}})
 else assert.deepEqual(await p.evaluate(()=>[state.passed,pending().length,state.days]),[1,1,1])
 }finally{await ctx.close()}
 }
 console.log('Browser restart OK')
})()
