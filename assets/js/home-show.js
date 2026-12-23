(() => {
  const API = "https://tolou-app.onrender.com/api";
  const fa = new Intl.NumberFormat("fa-IR");
  const el = (id) => document.getElementById(id);
  const title = el("nextShowTitle"), titleBottom = el("nextShowTitleBottom");
  const venue = el("nextShowVenue"), dateLabel = el("nextShowDate");
  const countdown = el("countdownText"), dot = el("countdownDot");
  const poster = el("nextShowPoster"), statusLabel = el("showStatusLabel");
  const eyebrow = document.querySelector(".poster-kicker");
  let timer = null;

  function setEmpty() {
    if (title) title.textContent = "اجرای بعدی طلوع";
    if (titleBottom) titleBottom.textContent = "به‌زودی";
    if (venue) venue.textContent = "محل برگزاری متعاقباً اعلام می‌شود";
    if (dateLabel) dateLabel.textContent = "هنوز اجرایی برای نمایش ثبت نشده است.";
    if (countdown) countdown.textContent = "اطلاعات اجرای بعدی هنوز ثبت نشده";
    if (statusLabel) statusLabel.textContent = "در انتظار اجرای تازه";
    if (eyebrow) eyebrow.textContent = "روایت‌های صحنهٔ طلوع";
    if (dot) dot.hidden = true;
  }

  function showPastState(target) {
    if (statusLabel) statusLabel.textContent = "آخرین اجرا";
    if (eyebrow) eyebrow.textContent = "آخرین روایت ثبت‌شده";
    if (countdown) countdown.textContent = "این اجرا به پایان رسیده است";
    if (dateLabel && Number.isFinite(target)) {
      dateLabel.textContent = "تاریخ آخرین اجرا: " + new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short" }).format(new Date(target));
    }
    if (poster) poster.classList.add("is-past-show");
    if (dot) dot.hidden = true;
  }

  function startCountdown(isoDate) {
    if (timer) clearInterval(timer);
    const target = Date.parse(isoDate);
    if (!Number.isFinite(target)) {
      if (countdown) countdown.textContent = "زمان اجرا هنوز مشخص نشده است";
      if (dot) dot.hidden = true;
      return;
    }
    const update = () => {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        showPastState(target);
        if (timer) clearInterval(timer);
        return false;
      }
      const total = Math.floor(remaining / 1000);
      const days = Math.floor(total / 86400), hours = Math.floor((total % 86400) / 3600);
      const minutes = Math.floor((total % 3600) / 60), seconds = total % 60;
      const parts = [];
      if (days) parts.push(fa.format(days) + " روز");
      parts.push(
        fa.format(hours).padStart(2, "۰") + " ساعت",
        fa.format(minutes).padStart(2, "۰") + " دقیقه",
        fa.format(seconds).padStart(2, "۰") + " ثانیه"
      );
      if (countdown) countdown.textContent = "تا شروع اجرا: " + parts.join(" و ");
      if (dot) dot.hidden = false;
      return true;
    };
    if (update()) timer = setInterval(update, 1000);
  }

  async function load() {
    try {
      const response = await fetch(API + "/home/", { cache: "no-store" });
      if (!response.ok) throw new Error("home api");
      const data = await response.json(), banner = data.banner;
      if (!banner) { setEmpty(); return; }

      if (title) title.textContent = banner.title || "اجرای طلوع";
      if (titleBottom) titleBottom.textContent = banner.title || "اجرای طلوع";
      if (venue) venue.textContent = banner.venue || "سالن اصلی تئاتر";
      if (poster && banner.image) {
        poster.style.backgroundImage = 'url("' + banner.image.replace(/["\\\\]/g, "") + '")';
      }

      if (banner.showDate) {
        const target = Date.parse(banner.showDate);
        if (Number.isFinite(target) && target <= Date.now()) {
          showPastState(target);
        } else {
          if (statusLabel) statusLabel.textContent = "اجرای پیش‌رو";
          if (eyebrow) eyebrow.textContent = "گروه فرهنگی هنری مذهبی طلوع تقدیم می‌کند";
          if (dateLabel) dateLabel.textContent = "زمان اجرا: " + new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short" }).format(new Date(target));
          startCountdown(banner.showDate);
        }
      } else {
        if (statusLabel) statusLabel.textContent = "اجرای ثبت‌شده";
        if (dateLabel) dateLabel.textContent = "تاریخ و ساعت اجرا هنوز اعلام نشده است.";
        if (countdown) countdown.textContent = "منتظر اعلام زمان اجرا باشید";
        if (dot) dot.hidden = true;
      }
    } catch (error) {
      if (countdown) countdown.textContent = "اطلاعات اجرا فعلاً در دسترس نیست";
      if (dot) dot.hidden = true;
    }
  }
  load();
})();