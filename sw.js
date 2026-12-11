self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data.json()}catch(x){}
  const texto=[d.title,d.body].filter(Boolean).join('\n');
  e.waitUntil(self.registration.showNotification('NEXORA',{
    body:texto,
    icon:'icon-192.png',
    badge:'badge-96.png',
    tag:d.tag||('nx-'+Date.now()),
    data:{url:d.url||'./'}
  }));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow(e.notification.data.url||'./')}))});
