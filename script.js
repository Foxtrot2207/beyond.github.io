/* =========================================================
   Beyond — Home page behaviour
   1. Mobile menu
   2. English / Arabic switch (with RTL)
   3. Scroll-reveal
   ========================================================= */

/* ---------- 1. Mobile menu ---------- */
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.getElementById("main-nav");

menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  })
);

/* ---------- 2. Language switch ---------- */
// NOTE: Arabic text below is a first draft — have a native speaker review it.
const translations = {
  ar: {
    nav_home: "الرئيسية",
    nav_about: "من نحن",
    nav_cause: "القضية",
    nav_progression: "رحلتنا",
    nav_showcase: "المشروع",
    nav_contact: "تواصل معنا",

    hero_eyebrow: "مشروع تخرّج. منظور جديد.",
    hero_h1a: "تحدث الأشياء الجميلة عندما نتجاوز",
    hero_h1b: "المألوف",
    hero_copy:
      "أبعد من المألوف. أبعد من المتوقَّع.<br />نحن فريق من العقول الفضولية نحوّل الأفكار الهادفة إلى<br />تجارب مدروسة. هذه رحلتنا، وأنتم جزء منها.",
    hero_cta1: "تعرّفوا إلى Beyond",
    hero_cta2: "تابعوا رحلتنا",
    hero_cta3: "لنتواصل",

    strip_left: "صُنع بهدف. وبُني للتواصل.",
    strip_mid: "المزيد عنّا",
    strip_right: "تأسس عام 2026",

    story_eyebrow: "القصة لم تنتهِ بعد",
    story_title: "فضول مشترك.<br />وإمكانية أكبر.",
    story_copy:
      "نؤمن بأن أفضل الأفكار تبدأ بسؤال بسيط: ماذا لو؟ مشروع Beyond هو إجابتنا —<br />مشروع تخرّج صاغه التعاون والهدف والرغبة في إحداث فرق.",
    story_cta: "تعرّفوا إلى قصتنا",
    story_tag: "عقول كثيرة. ورؤية واحدة مشتركة.",

    more_title: "لا يزال في القصة المزيد.",
    more_link: "اتبع فضولك",
    c1_title: "الدافع وراء الفكرة.",
    c1_text: "الأشخاص والهدف اللذان يدفعاننا إلى الأمام.",
    c1_label: "القضية",
    c2_title: "خطوات صغيرة. تقدّم حقيقي.",
    c2_text: "من السؤال الأول إلى التجربة النهائية.",
    c2_label: "رحلتنا",
    c3_title: "أفكار تحوّلت إلى واقع.",
    c3_text: "اكتشفوا ما صنعناه وكيف يعمل.",
    c3_label: "المشروع",

    footer_tag: "مشروع تخرّج.<br />بداية، وليست نهاية.",
    footer_cta: "إلى كل ما هو قادم.",
    footer_link: "لنبدأ تواصلًا",
    footer_copy: "© Beyond 2026. صُنع بعناية.",
  },
};

// Pages can add their own Arabic strings via window.pageTranslations.
Object.assign(translations.ar, window.pageTranslations || {});

const translatable = document.querySelectorAll("[data-i18n], [data-i18n-html]");
const html = document.documentElement;
const langLabel = document.getElementById("lang-label");

// Save the English originals so we can switch back.
const english = {};
translatable.forEach((el) => {
  const key = el.dataset.i18n || el.dataset.i18nHtml;
  english[key] = el.dataset.i18nHtml !== undefined ? el.innerHTML.trim() : el.textContent.trim();
});

function setLanguage(lang) {
  const dict = lang === "ar" ? translations.ar : english;
  translatable.forEach((el) => {
    const isHtml = el.dataset.i18nHtml !== undefined;
    const key = isHtml ? el.dataset.i18nHtml : el.dataset.i18n;
    if (dict[key] === undefined) return;
    if (isHtml) el.innerHTML = dict[key];
    else el.textContent = dict[key];
  });
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
  langLabel.textContent = lang === "ar" ? "English" : "العربية";
  try { localStorage.setItem("beyond-lang", lang); } catch (_) {}
}

document.getElementById("lang-switch").addEventListener("click", () => {
  setLanguage(html.lang === "ar" ? "en" : "ar");
});

try {
  if (localStorage.getItem("beyond-lang") === "ar") setLanguage("ar");
} catch (_) {}

/* ---------- 3. Scroll-reveal ---------- */
const revealTargets = document.querySelectorAll(
  ".story-text, .story-photo, .more-head, .card, .footer-inner, .about-intro, .story-figure, .story-body, .team-title, .advisors, .members .person, .challenge-media, .challenge-body, .north, .phase, .demo-col, .panel, .contact-card-col, .contact-form-col"
);
revealTargets.forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = `${(i % 3) * 80}ms`;
});

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 }
  );
  revealTargets.forEach((el) => io.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}


/* ################ SHOWCASE PAGE (runs only if the preview exists) ################ */
/* =========================================================
   Beyond — Showcase page: the interactive product preview
   - Tabs (Overview / Opportunities / Community), keyboard friendly
   - Save / Connect buttons that update the dashboard numbers
   ========================================================= */
(function () {
  const app = document.querySelector(".demo-app");
  if (!app) return;

  /* ---------- Tabs ---------- */
  const tabs = [...app.querySelectorAll('[role="tab"]')];
  const panels = [...app.querySelectorAll('[role="tabpanel"]')];

  function showTab(name, focus) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panels.forEach((p) => { p.hidden = p.id !== "panel-" + name; });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => showTab(tab.dataset.tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); showTab(next.dataset.tab, true); }
    });
  });

  app.querySelectorAll("[data-goto]").forEach((el) =>
    el.addEventListener("click", () => showTab(el.dataset.goto))
  );

  /* ---------- Save / Connect ---------- */
  const saved = new Set();
  const connected = new Set();

  const els = {
    conn: document.getElementById("stat-conn"),
    prog: document.getElementById("stat-prog"),
    bar: document.getElementById("bar-fill"),
    savedCount: document.getElementById("saved-count"),
    connCount: document.getElementById("conn-count"),
  };

  function refresh() {
    const progress = Math.min(100, 75 + 5 * (saved.size + connected.size));
    els.prog.textContent = progress + "%";
    els.bar.style.width = progress + "%";
    els.conn.textContent = String(8 + connected.size).padStart(2, "0");
    els.savedCount.textContent = saved.size;
    els.connCount.textContent = connected.size;
  }

  function toggle(set, id, buttons, onLabel, offLabel) {
    set.has(id) ? set.delete(id) : set.add(id);
    const on = set.has(id);
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? onLabel : offLabel;
    });
    refresh();
  }

  app.querySelectorAll("[data-save]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.save;
      // The same opportunity appears on two tabs — keep both buttons in sync.
      const twins = app.querySelectorAll(`[data-save="${id}"]`);
      toggle(saved, id, twins, "Saved ✓", "Save +");
    })
  );

  app.querySelectorAll("[data-connect]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.connect;
      toggle(connected, id, [btn], "Connected ✓", "Connect +");
    })
  );

  refresh();
})();


/* ################ CONTACT PAGE (runs only if the form exists) ################ */
/* =========================================================
   Beyond — Contact page
   1. "Copy email address" button
   2. Form validation → opens the visitor's email app (mailto:)
   No server needed. To send mail without the visitor's email app,
   swap handleSubmit for a fetch() to a form service (e.g. Formspree).
   ========================================================= */
(function () {
  if (!document.getElementById("contact-form")) return; // only run on the Contact page
  const TO = "hello@beyond-project.com";
  const html = document.documentElement;
  const lang = () => (html.lang === "ar" ? "ar" : "en");

  const T = {
    en: {
      name: "Please tell us your name.",
      email: "Please enter your email address.",
      emailBad: "That email address doesn’t look quite right.",
      msg: "Please write a short message.",
      opening: "Opening your email app…",
      subject: (n) => `Hello from ${n} (via the Beyond website)`,
      ph: { name: "Alex Taylor", email: "alex@example.com", msg: "I’ve been thinking about…" },
    },
    ar: {
      name: "من فضلك أخبرنا باسمك.",
      email: "من فضلك أدخل بريدك الإلكتروني.",
      emailBad: "يبدو أن عنوان البريد الإلكتروني غير صحيح.",
      msg: "من فضلك اكتب رسالة قصيرة.",
      opening: "جارٍ فتح تطبيق البريد…",
      subject: (n) => `مرحبًا من ${n} (عبر موقع بيوند)`,
      ph: { name: "اسمك", email: "alex@example.com", msg: "كنت أفكر في…" },
    },
  };

  /* ---------- Placeholders follow the language ---------- */
  const fName = document.getElementById("f-name");
  const fEmail = document.getElementById("f-email");
  const fMsg = document.getElementById("f-msg");

  function applyPlaceholders() {
    const p = T[lang()].ph;
    fName.placeholder = p.name;
    fEmail.placeholder = p.email;
    fMsg.placeholder = p.msg;
  }
  applyPlaceholders();
  document.getElementById("lang-switch").addEventListener("click", () => setTimeout(applyPlaceholders, 0));

  /* ---------- 1. Copy email ---------- */
  const copyBtn = document.getElementById("copy-btn");
  const lblDefault = copyBtn.querySelector(".lbl-default");
  const lblDone = copyBtn.querySelector(".lbl-done");
  let copyTimer;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback for older browsers / non-secure contexts (e.g. opening the file directly)
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove();
      return ok;
    }
  }

  copyBtn.addEventListener("click", async () => {
    const ok = await copyText(TO);
    if (!ok) { window.location.href = "mailto:" + TO; return; }
    lblDefault.hidden = true;
    lblDone.hidden = false;
    copyBtn.dataset.state = "done";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      lblDefault.hidden = false;
      lblDone.hidden = true;
      delete copyBtn.dataset.state;
    }, 2000);
  });

  /* ---------- 2. Form ---------- */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  function setError(input, errId, message) {
    const err = document.getElementById(errId);
    const field = input.closest(".field");
    if (message) {
      err.textContent = message;
      err.hidden = false;
      field.classList.add("has-error");
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", errId);
    } else {
      err.hidden = true;
      field.classList.remove("has-error");
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
    return !message;
  }

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function validate() {
    const t = T[lang()];
    const name = fName.value.trim();
    const email = fEmail.value.trim();
    const msg = fMsg.value.trim();

    const a = setError(fName, "err-name", name ? "" : t.name);
    const b = setError(fEmail, "err-email", !email ? t.email : emailOk(email) ? "" : t.emailBad);
    const c = setError(fMsg, "err-msg", msg ? "" : t.msg);

    if (!a) fName.focus(); else if (!b) fEmail.focus(); else if (!c) fMsg.focus();
    return a && b && c;
  }

  // Clear an error as soon as the person starts fixing it
  [[fName, "err-name"], [fEmail, "err-email"], [fMsg, "err-msg"]].forEach(([el, id]) =>
    el.addEventListener("input", () => setError(el, id, ""))
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    status.textContent = "";
    status.classList.remove("is-ok");
    if (!validate()) return;

    const t = T[lang()];
    const name = fName.value.trim();
    const body = `${fMsg.value.trim()}\n\n—\n${name}\n${fEmail.value.trim()}`;
    const url =
      `mailto:${TO}` +
      `?subject=${encodeURIComponent(t.subject(name))}` +
      `&body=${encodeURIComponent(body)}`;

    status.textContent = t.opening;
    status.classList.add("is-ok");
    window.location.href = url;
  });
})();
