import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

const base = '/portfolio-test/'
const server = await preview({base,preview:{host:'127.0.0.1',port:4921,strictPort:true}})
const url = 'http://127.0.0.1:4921'+base
let browser
try {
  browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || (process.platform==='win32'
      ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome'),
    args:['--enable-unsafe-swiftshader']
  })
  const page = await browser.newPage({viewport:{width:1366,height:768}})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.goto(url)
  await page.locator('.instrument canvas').waitFor()
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  assert.equal(await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL),url+'sw.js')
  assert.equal(await page.locator('.sitter img').first().evaluate(i=>i.naturalWidth>0),true)
  assert.deepEqual(await page.evaluate(()=>Array.from(document.links)
    .filter(a=>!a.getAttribute('href') || (a.hash && a.origin===location.origin && !document.getElementById(a.hash.slice(1))))
    .map(a=>a.getAttribute('href'))),[])
  await page.locator('.quick').click()
  assert.equal(await page.locator('.summary a[href*="linkedin"]').getAttribute('href'),
    'https://www.linkedin.com/in/nagendra-varma-mudunuri-4366103a5/')
  const pdf = await page.locator('.summary a[download]').getAttribute('href')
  await page.keyboard.press('Escape')
  await page.context().setOffline(true)
  await page.reload()
  await page.locator('.instrument canvas').waitFor()
  assert.deepEqual(await page.evaluate(async pdf=>{
    const profile=await fetch(pdf)
    const film=await fetch('./shattercraft/showcase.mp4',{headers:{Range:'bytes=0-127'}})
    return [profile.status,(await profile.text()).slice(0,5),film.status,(await film.arrayBuffer()).byteLength]
  },pdf),[200,'%PDF-',206,128])
  await page.evaluate(()=>location.hash='handoff')
  await page.locator('#handoff').waitFor()
  assert.deepEqual(errors,[])
  console.log('Pages subpath, links, offline reload, PDF, film range and handoff passed')
} finally {
  await browser?.close()
  await server.httpServer.close()
}
