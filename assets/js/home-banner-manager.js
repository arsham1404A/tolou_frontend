(() => {
  const API = "https://tolou-app.onrender.com/api";
  const form = document.getElementById("homeBannerForm");
  if (!form) return;
  const message = document.getElementById("homeBannerMessage");
  const field = (name) => form.elements.namedItem(name);
  let csrf = "";

  function say(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#ff9b9b" : "var(--green, #45df89)";
  }
  function toLocalDateTime(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
  async function loadCurrent() {
    const response = await fetch(API + "/home/", { cache: "no-store", credentials: "include" });
    const data = await response.json();
    const banner = data.banner;
    if (!banner) {
      say("هنوز اجرای فعالی در صفحهٔ اصلی ثبت نشده است. برای ایجاد، پوستر را انتخاب کنید.");
      return;
    }
    field("id").value = banner.id || "";
    field("title").value = banner.title || "";
    field("show_date").value = banner.showDate ? toLocalDateTime(banner.showDate) : "";
    field("image").required = false;
    say("اطلاعات اجرای فعال دریافت شد. برای جایگزینی پوستر، تصویر جدید انتخاب کنید.");
  }

  async function init() {
    try {
      const sessionResponse = await fetch(API + "/session/", { credentials: "include" });
      const session = await sessionResponse.json();
      const allowed = ["director_actor", "general_supervisor", "women_supervisor"].includes(session.user?.role) || session.user?.isSuperuser;
      if (!session.authenticated || !allowed) {
        form.closest(".show-manager-card").hidden = true;
        return;
      }
      csrf = session.csrfToken;
      await loadCurrent();
      field("image").required = !field("id").value;
    } catch (error) {
      say("دریافت اطلاعات اجرا ناموفق بود. اتصال سرور را بررسی کنید.", true);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    say("در حال ذخیره اطلاعات اجرا...");
    try {
      const payload = new FormData(form);
      const localDate = field("show_date").value;
      if (localDate) payload.set("show_date", new Date(localDate).toISOString());
      payload.set("is_active", field("is_active").checked ? "true" : "false");
      const response = await fetch(API + "/home-banner/", {
        method: "POST",
        body: payload,
        credentials: "include",
        headers: { "X-CSRFToken": csrf }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ذخیره اطلاعات ناموفق بود.");
      say(data.message || "اطلاعات اجرا ذخیره شد.");
      field("id").value = data.banner?.id || field("id").value;
      field("image").value = "";
      field("image").required = false;
    } catch (error) {
      say(error.message || "خطا در ذخیره اطلاعات.", true);
    } finally {
      submit.disabled = false;
    }
  });
  init();
})();