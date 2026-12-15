const version='motionlab-0.34',assets={
 "index.html": 569556,
 "manifest.webmanifest": 528,
 "icon-180.png": 9051,
 "icon-192.png": 9808,
 "icon-512.png": 23236,
 "bundle.json": 1183,
 "standalone.txt": 570050,
 "converter.bin": 6982614,
 "pose/LICENSE": 11358,
 "pose/NOTICE.txt": 560,
 "pose/full.task": 9398198,
 "pose/tf-backend-wasm.min.js": 149861,
 "pose/tf.min.js": 1469843,
 "pose/tfjs-backend-wasm-simd.wasm": 424594,
 "pose/tfjs-backend-wasm-threaded-simd.wasm": 435643,
 "pose/tfjs-backend-wasm.wasm": 311123,
 "pose/thunder/group1-shard1of3.bin": 4194304,
 "pose/thunder/group1-shard2of3.bin": 4194304,
 "pose/thunder/group1-shard3of3.bin": 4088504,
 "pose/thunder/model.json": 168151,
 "pose/vision_bundle.mjs": 137735,
 "pose/vision_wasm_internal.js": 204284,
 "pose/vision_wasm_internal.wasm": 9574032,
 "pose/vision_wasm_nosimd_internal.js": 204137,
 "pose/vision_wasm_nosimd_internal.wasm": 9448638
}
const hashes={
 "converter.bin": "1bbc60727d3d23e6103872f1cef590bf015cb01124904aba1b7fdfc26dde18b6",
 "pose/LICENSE": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
 "pose/NOTICE.txt": "134537b8e6fce17d2d87af56459aacf56cff64f0aa158a804d966e62f54a9ed5",
 "pose/full.task": "5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1",
 "pose/tf-backend-wasm.min.js": "691bbec0ef8b5a7f17f212e9c5d85832030f90d030b46e99acb4dea1fb16f009",
 "pose/tf.min.js": "300dfae273d20b4046f46a06d735688f03675a807561e9bcb5f664eb2f3d2831",
 "pose/tfjs-backend-wasm-simd.wasm": "77ebb28a6d34f371dbbf2086b7f2de8994acd8ea5a3cf1fa24d2c26c840cac7b",
 "pose/tfjs-backend-wasm-threaded-simd.wasm": "c052228d4bef185c27bbe59a9e029570c78bbb9f08b3cb46b597851650373de2",
 "pose/tfjs-backend-wasm.wasm": "70a5d516060464e5269f01c74bac1772d6b8ab6cb612acf16b5cdaf61f78d892",
 "pose/thunder/group1-shard1of3.bin": "58dd47fd600a4849c342ce14e2ec32102744ca3d5f7fd9e6888d284f7f922cba",
 "pose/thunder/group1-shard2of3.bin": "08da980bc00886854f29b49b9c14528cd41626c0498c67b450de394713f1d0bc",
 "pose/thunder/group1-shard3of3.bin": "c1c6b712e33456aa95aa556b6425528d04fe8730ce9b92de38ec58e947fede34",
 "pose/thunder/model.json": "957721af760b24a1abc93ce5d42caf0cb7795723ab873d3791f5f42f5cb8c7ca",
 "pose/vision_bundle.mjs": "40f4123dfcd75cfa58add046919cc6f52fde66f009ff582997c09ba54c6ba27c",
 "pose/vision_wasm_internal.js": "4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb",
 "pose/vision_wasm_internal.wasm": "f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7",
 "pose/vision_wasm_nosimd_internal.js": "927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f",
 "pose/vision_wasm_nosimd_internal.wasm": "3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4"
}
const prefix='motionlab-', basePath=new URL(self.registration.scope).pathname
self.addEventListener('message',event=>{
 if(event.data?.type==='MOTIONLAB_APPLY')event.waitUntil(self.skipWaiting())
})
async function existing(path,keys){
 const want=hashes[path]
 for(const key of keys){
  const hit=await (await caches.open(key)).match('./'+path)
  if(!hit)continue
  const bytes=await hit.clone().arrayBuffer()
  if(bytes.byteLength!==assets[path])continue
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===want)return key
 }
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version),sources={}
 const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version)
 for(const [path,size] of Object.entries(assets)){
  const reuse=hashes[path]&&await existing(path,keys)
  if(reuse){sources[path]=reuse;continue}
  const main=path==='index.html'
  const res=await fetch(main?'./':'./'+path,{cache:'reload',redirect:'error'})
  if(!res.ok||(main?!(await res.clone().text()).includes('Version '+version.slice(prefix.length)):(await res.clone().arrayBuffer()).byteLength!==size))throw Error('Missing '+path)
  await cache.put('./'+path,res)
 }
 await cache.put('./cache-map.json',new Response(JSON.stringify(sources)))
})().catch(async error=>{
 for(const tab of await self.clients.matchAll({includeUncontrolled:true}))tab.postMessage({type:'UPDATE_FAILED',reason:error.name})
 throw error
})))
let memo
async function sources(){
 if(!memo)memo=(await (await caches.open(version)).match('./cache-map.json'))?.json()||{}
 return memo
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const used=await sources()
 for(const key of await caches.keys()){
  if(!key.startsWith(prefix)||key===version)continue
  if(!Object.values(used).includes(key)){await caches.delete(key);continue}
  const previous=await caches.open(key)
  for(const req of await previous.keys())if(used[new URL(req.url).pathname.slice(basePath.length)]!==key)await previous.delete(req)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url)
 if(event.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(basePath))return
 const path=u.pathname.slice(basePath.length)||'index.html'
 if(u.searchParams.has('download')||!Object.hasOwn(assets,path))return
 event.respondWith((async()=>{
  const cache=await caches.open((await sources())[path]||version)
  const item=await cache.match('./'+path)
  if(item)return item
  const response=await fetch(event.request)
  if(response.ok&&response.status===200&&((await response.clone().arrayBuffer()).byteLength===assets[path]))await cache.put('./'+path,response.clone())
  return response
 })())
})
