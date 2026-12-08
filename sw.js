const CACHE='hsk3-w1-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const AUDIO=[
  "./1-1.mp3",
  "./1-2.mp3",
  "./1-3.mp3",
  "./1-4.mp3",
  "./1-5.mp3",
  "./1-6.mp3",
  "./1-7.mp3",
  "./1-8.mp3",
  "./2-1.mp3",
  "./2-2.mp3",
  "./2-3.mp3",
  "./2-4.mp3",
  "./2-5.mp3",
  "./2-6.mp3",
  "./2-7.mp3",
  "./2-8.mp3",
  "./wb-01-1.mp3",
  "./wb-02-1.mp3",
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(CORE);for(const a of AUDIO){try{await c.add(a)}catch(err){}}}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  if(req.headers.has('range')){
    e.respondWith(caches.match(url.pathname.endsWith('/')?req:url.href,{ignoreSearch:true}).then(async r=>{
      if(!r)return fetch(req);
      const buf=await r.arrayBuffer();const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range'));
      const start=+m[1];const end=m[2]?+m[2]:buf.byteLength-1;
      return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
    }));return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return res}).catch(()=>caches.match('./index.html'))));
});
