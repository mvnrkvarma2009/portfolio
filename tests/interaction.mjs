import {mkdirSync} from 'node:fs'
mkdirSync('.checks',{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
for(const width of [390,1366,320,820]){
const p=await b.newPage({viewport:{width,height:width===1366?768:844},hasTouch:width<800,reducedMotion:width===320?'reduce':'no-preference',offline:true})
p.setDefaultTimeout(10000)
p.on('pageerror',e=>console.log('ERROR',e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,180))})
await p.addInitScript(()=>{window.draws=0;const fn=WebGL2RenderingContext.prototype.drawElements;WebGL2RenderingContext.prototype.drawElements=function(...args){window.draws++;return fn.apply(this,args)}})
await p.goto(pathToFileURL('Nagendra-Aperture-Satin.html').href)
const shot=async n=>p.screenshot({path:'./.checks/'+n+width+'.jpg',quality:80})
await p.locator('.instrument canvas').waitFor()
await p.waitForTimeout(2100)
const before=await p.evaluate(()=>window.draws)
await p.waitForTimeout(700)
console.log(width,before,await p.evaluate(()=>[window.draws,document.documentElement.clientWidth,document.documentElement.scrollWidth]))
await shot('home')
if(width===1366||width===390){
 const btn=p.locator('.trigger')
 if(await btn.isVisible()){
 await btn.focus()
 await p.keyboard.down('Space')
 await p.waitForTimeout(500)
 await shot('closed')
 await p.keyboard.up('Space')
 }
 await p.locator('.inspect').click()
 await p.locator('.bench canvas').waitFor()
 await p.locator('.poses button').first().click()
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{let el=document.querySelector('.sequence');scrollTo(0,(el.offsetHeight-innerHeight)*.59)})
 await p.waitForTimeout(720)
 await shot('split')
}
await p.locator('.actions .primary').evaluate(e=>e.click())
await p.waitForTimeout(450)
await shot('work')
for (const i of [1,2,0]){
 await p.locator('.workIndex a').nth(i).click()
 await p.locator('#work-'+i).waitFor()
 assert.equal(await p.locator('article:visible').count(),1)
}
await p.locator('.showReel').click()
await p.keyboard.press('ArrowRight')
await p.locator('.theater[open] .gallery').waitFor()
await p.keyboard.press('Escape')
await p.locator('#stack summary').click()
await p.locator('.stackDiagram').waitFor()
await p.locator('#contact').evaluate(e=>e.scrollIntoView())
await p.locator('.seal canvas').waitFor()
await p.waitForTimeout(400)
await shot('end')
await p.close()
}
}finally{await b.close()}
