// じかん銀行 Service Worker
let alarmEndAt = null;
let warnAt5 = null;
let warnAt1 = null;
let checkTimer = null;

function scheduleCheck() {
  if (checkTimer) clearInterval(checkTimer);
  checkTimer = setInterval(() => {
    const now = Date.now();
    if (warnAt1 && now >= warnAt1) {
      self.registration.showNotification("⚠️ 残り1分！", {
        body: "遊び時間があと1分です",
        requireInteraction: false,
        vibrate: [100, 50, 100],
        tag: "warn1"
      });
      warnAt1 = null;
    }
    if (warnAt5 && now >= warnAt5) {
      self.registration.showNotification("⚠️ 残り5分！", {
        body: "遊び時間があと5分です",
        requireInteraction: false,
        vibrate: [100, 50, 100],
        tag: "warn5"
      });
      warnAt5 = null;
    }
    if (alarmEndAt && now >= alarmEndAt) {
      self.registration.showNotification("⏰ 時間切れ！", {
        body: "また家事をして時間を稼ごう！",
        requireInteraction: true,
        vibrate: [300, 100, 300, 100, 300, 100, 300],
        tag: "alarm",
        renotify: true
      });
      alarmEndAt = null;
      warnAt5 = null;
      warnAt1 = null;
      clearInterval(checkTimer);
      checkTimer = null;
    }
  }, 10000); // 10秒ごとにチェック
}

self.addEventListener("message", (e) => {
  if (e.data.type === "SCHEDULE") {
    alarmEndAt = e.data.endAt;
    warnAt5    = alarmEndAt - 5  * 60 * 1000;
    warnAt1    = alarmEndAt - 1  * 60 * 1000;
    // すでに過ぎていたら無効化
    const now = Date.now();
    if (warnAt5 < now) warnAt5 = null;
    if (warnAt1 < now) warnAt1 = null;
    scheduleCheck();
  }
  if (e.data.type === "CANCEL") {
    alarmEndAt = null;
    warnAt5 = null;
    warnAt1 = null;
    if (checkTimer) { clearInterval(checkTimer); checkTimer = null; }
  }
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(cs => {
    if (cs.length > 0) { cs[0].focus(); return; }
    clients.openWindow("/");
  }));
});
