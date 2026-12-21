import {readdirSync,writeFileSync} from 'node:fs'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='sw.js').map(f=>(f.parentPath+'/'+f.name).replaceAll('\\','/').replace(/^dist\//,'./'))
writeFileSync('dist/sw.js',`
const prefix='aperture4-'+self.registration.scope+'-',key=prefix+${Date.now()}
const files=${JSON.stringify(files)}
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.mode!=='navigate'&&!files.includes('./'+r.url.slice(self.registration.scope.length).split('?')[0]))return
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
 const c=await caches.open(key)
 const hit=await c.match(r.mode==='navigate'?'./index.html':r,{ignoreSearch:true,ignoreVary:true})
 if(!hit)return fetch(r)
 const range=r.headers.get('range')
 if(!range)return hit
 const m=/^bytes=(\\d+)-(\\d*)$/.exec(range)
 if(!m)return hit
 const blob=await hit.blob(),start=Number(m[1]),end=Math.min(blob.size-1,m[2]?Number(m[2]):blob.size-1)
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+blob.size}})
 })())
})
`)
