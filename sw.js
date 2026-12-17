const CACHE='dino-jump-v3';
const CORE=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
const OK_HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
// 설치할 때 브라우저 캐시를 거치지 않고 항상 서버의 최신 파일을 저장
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.pathname.includes('/outlaw/'))return; // 무법자 사냥꾼은 공룡 점프 저장본과 섞지 않음
  if(u.origin!==self.location.origin&&!OK_HOSTS.includes(u.hostname))return; // 순위표 서버 요청은 건드리지 않음
  const page=e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/');
  if(page){ // 게임 화면: 인터넷이 되면 항상 서버의 최신 버전, 안 되면 저장본
    e.respondWith(fetch(e.request.url,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./',cp))}return r})
      .catch(()=>caches.match('./').then(h=>h||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})));
});
