(function () {
  "use strict";
  function initialize(appId) {
    if (!appId || !/^[0-9a-f-]{36}$/i.test(appId)) return;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
  var sdk = document.createElement("script");
  sdk.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
  sdk.defer = true;
  document.head.appendChild(sdk);

  var oneSignalInstance = null;
  var button = null;
  var status = null;

  function render() {
    if (document.getElementById("tolou-push-card")) return;
    var card = document.createElement("aside");
    card.id = "tolou-push-card";
    card.setAttribute("dir", "rtl");
    card.innerHTML =
      '<div class="tolou-push-copy"><strong>اطلاعیه‌های طلوع</strong>' +
      '<span>خبر تمرین‌ها و برنامه‌های گروه را روی همین دستگاه دریافت کنید.</span>' +
      '<small id="tolou-push-status" aria-live="polite"></small></div>' +
      '<button type="button" id="tolou-push-enable">فعال‌سازی اعلان‌ها</button>' +
      '<button type="button" id="tolou-push-close" aria-label="بستن" title="بستن">×</button>';
    var style = document.createElement("style");
    style.textContent =
      "#tolou-push-card{position:fixed;z-index:10001;right:16px;bottom:24px;display:flex;align-items:center;gap:12px;max-width:min(440px,calc(100vw - 32px));padding:14px 42px 14px 14px;border:1px solid rgba(86,210,133,.4);border-radius:16px;background:#101b14;color:#f2fff5;box-shadow:0 12px 36px rgba(0,0,0,.32);font-family:inherit}" +
      "#tolou-push-card .tolou-push-copy{display:flex;flex-direction:column;gap:4px;min-width:0}" +
      "#tolou-push-card strong{font-size:14px}" +
      "#tolou-push-card span{font-size:12px;line-height:1.7;color:#d0dfd4}" +
      "#tolou-push-card small{font-size:11px;color:#a8e8bc}" +
      "#tolou-push-enable{flex:0 0 auto;border:0;border-radius:10px;padding:10px 12px;background:#65d58b;color:#082313;font:inherit;font-size:12px;font-weight:700;cursor:pointer}" +
      "#tolou-push-close{position:absolute;top:6px;right:8px;border:0;background:transparent;color:#d8e9dc;font-size:22px;cursor:pointer}" +
      "#tolou-push-card[hidden]{display:none}" +
      "@media(max-width:520px){#tolou-push-card{right:10px;bottom:96px;max-width:calc(100vw - 20px);gap:8px;padding:12px 34px 12px 10px}#tolou-push-card span{font-size:11px}#tolou-push-enable{padding:9px;font-size:11px}}";
    document.head.appendChild(style);
    document.body.appendChild(card);
    button = card.querySelector("#tolou-push-enable");
    status = card.querySelector("#tolou-push-status");
    card.querySelector("#tolou-push-close").addEventListener("click", function () {
      card.hidden = true;
      try { sessionStorage.setItem("tolouPushCardDismissed", "1"); } catch (_) {}
    });
    try { if (sessionStorage.getItem("tolouPushCardDismissed") === "1") card.hidden = true; } catch (_) {}
    button.addEventListener("click", async function () {
      if (!oneSignalInstance) return;
      button.disabled = true;
      status.textContent = "در حال ثبت اجازه دریافت اعلان...";
      try {
        if (!oneSignalInstance.Notifications.isPushSupported()) {
          status.textContent = "مرورگر این دستگاه از اعلان وب پشتیبانی نمی‌کند.";
          return;
        }
        await oneSignalInstance.User.PushSubscription.optIn();
        if (oneSignalInstance.User.PushSubscription.optedIn) {
          await oneSignalInstance.User.addTag("tolou_notifications_enabled", "true");
        }
        status.textContent = oneSignalInstance.User.PushSubscription.optedIn
          ? "اعلان‌های طلوع برای این دستگاه فعال شد."
          : "فعال‌سازی کامل نشد؛ اجازه اعلان مرورگر را بررسی کنید.";
        if (oneSignalInstance.User.PushSubscription.optedIn) {
          button.textContent = "اعلان‌ها فعال است";
        }
      } catch (error) {
        status.textContent = "فعال‌سازی انجام نشد؛ تنظیمات اعلان مرورگر را بررسی کنید.";
      } finally {
        button.disabled = false;
      }
    });
  }

  window.OneSignalDeferred.push(async function (OneSignal) {
    await OneSignal.init({ appId: appId, autoResubscribe: true });
    oneSignalInstance = OneSignal;
    render();
    if (OneSignal.User.PushSubscription.optedIn) {
      try { await OneSignal.User.addTag("tolou_notifications_enabled", "true"); } catch (_) {}
      button.textContent = "اعلان‌ها فعال است";
      status.textContent = "این دستگاه عضو اعلان‌های طلوع است.";
    }
  });
  }
  var appId = window.TOLOU_ONESIGNAL_APP_ID;
  if (appId) {
    initialize(appId);
  } else {
    fetch("https://tolou-app.onrender.com/api/push-config/", {cache:"no-store"})
      .then(function (response) { return response.ok ? response.json() : {}; })
      .then(function (config) { if (config.appId) initialize(config.appId); })
      .catch(function () {});
  }
})();
