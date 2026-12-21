import {mkdirSync} from 'node:fs'
mkdirSync('.checks',{recursive:true})
import {preview} from 'vite'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4919,strictPort:true}})
const b=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-webgl']})
try{
for (const width of [390,1280]){
const p=await b.newPage({viewport:{width,height:800}})
p.setDefaultTimeout(12000)
p.on('pageerror',e=>console.log('Error',e.message))
await p.goto(width===390?pathToFileURL('Nagendra-Aperture-Satin.html').href:'http://127.0.0.1:4919/')
if(width===1280){
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await p.context().setOffline(true)
 await p.reload()
}
await p.locator('.instrument .shutter').waitFor()
await p.waitForTimeout(900)
await p.screenshot({path:'./.checks/fallback'+width+'.jpg'})
assert.equal(await p.getByText('Engineering',{exact:true}).count(),0)
await p.locator('.quick').click()
assert((await p.locator('.summary a[href*="linkedin"]').getAttribute('href')).includes('mudunuri-4366103a5'))
await p.keyboard.press('Escape')
await p.locator('.trigger').focus()
await p.keyboard.down('Space')
assert.equal(await p.locator('.instrument .shutter').evaluate(e=>e.style.getPropertyValue('--hole')),'0%')
await p.keyboard.up('Space')
await p.locator('.base button').last().click()
await p.locator('.sequence.still').waitFor()
await p.locator('.base button').last().click()
await p.locator('.sequence:not(.still)').waitFor()
await p.keyboard.press('Control+k')
await p.locator('.palette input').fill('sort')
await p.keyboard.press('Enter')
await p.locator('#handoff').waitFor()
console.log(width,'ok')
await p.close()
}
}finally{await b.close();server.httpServer.close()}
