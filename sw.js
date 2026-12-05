self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data.json(); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || 'محمد رجب', {
    body: d.body || '',
    data: { url: d.url || '/' },
    tag: d.tag || 'mr',
    dir: 'rtl',
    lang: 'ar'
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.indexOf(u) >= 0 && 'focus' in list[i]) return list[i].focus(); }
    if (clients.openWindow) return clients.openWindow(u);
  }));
});
