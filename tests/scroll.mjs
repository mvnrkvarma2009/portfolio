import {mkdirSync} from 'node:fs'
mkdirSync('.checks',{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const edition of ['Satin']){
const p=await b.newPage({viewport:{width:1366,height:768},offline:true})
p.on("pageerror",e=>console.log(e.message))
p.on("console",e=>{if(e.type()==="error")console.log(e.text().slice(0,200))})
await p.goto(pathToFileURL('Nagendra-Aperture-Satin.html').href)
await p.locator('.instrument canvas').waitFor()
await p.waitForTimeout(2800)
await p.screenshot({path:'./.checks/satin'+edition+'.jpg'})
const report=await p.evaluate(async()=>{
const results=[], el=document.querySelector('.sequence'), height=el.offsetHeight-innerHeight
for(let i=0;i<3;i++){
const a=[],begin=performance.now()
await new Promise(resolve=>{function step(t){
 const progress=Math.min(1,Math.max(0,(t-begin)/3000))
 window.scrollTo(0,height*.92*(i%2?1-progress:progress))
 a.push(t)
 if(progress<1)requestAnimationFrame(step);else resolve()
}requestAnimationFrame(step)})
const d=a.slice(1).map((v,j)=>v-a[j]).sort((x,y)=>x-y)
results.push({frames:d.length,median:d[Math.floor(d.length/2)].toFixed(1),p95:d[Math.floor(.95*d.length)].toFixed(1),res:el.querySelector('canvas').width})
}
return results})
console.log(edition,JSON.stringify(report))
await p.close()
}
}finally{await b.close()}
