/* 비행준비 오프라인 캐시. 내 드라이브 데이터는 여기 저장하지 않는다. */
const VERSION='fp-v10';
const CORE=['./','./index.html','./style.css','./app.js','./config.js','./pdf.min.js','./pdf.worker.min.js','./pdf.cmaps.js','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k.indexOf('fp-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const saved=r=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // 최신 파일 우선. 3초 안에 답이 없으면(기내 와이파이 등) 저장해 둔 파일
    const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c))}return res});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>saved(r)));
  }else if(u.hostname==='cdn.jsdelivr.net'){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(r,c));return res})));
  }
});
