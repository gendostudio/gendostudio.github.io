(function () {
  function send(name, params) {
    if (typeof window.gtag !== "function") return;
    params = params || {};
    params.transport_type = "beacon";
    window.gtag("event", name, params);
  }

  function contactMethod(href) {
    if (href.indexOf("mailto:") === 0) return "email";
    if (href.indexOf("tel:") === 0) return "phone";
    if (href.indexOf("zalo.me") !== -1) return "zalo";
    if (href.indexOf("wa.me") !== -1) return "whatsapp";
    if (href.indexOf("facebook.com") !== -1) return "facebook";
    if (href.indexOf("m.me/") !== -1) return "messenger";
    return "";
  }

  document.addEventListener("click", function (event) {
    var el = event.target.closest && event.target.closest("a, button");
    if (!el) return;

    var href = el.getAttribute("href") || "";
    var where = el.closest(".hero") ? "hero" : el.closest(".site-header") ? "header"
      : el.closest(".site-footer") ? "footer" : el.closest(".lang-banner") ? "lang_banner"
      : el.classList.contains("chat-fab") ? "chat_fab" : "content";

    if (el.dataset.app) {
      send("app_click", { app_id: el.dataset.app, link_url: href, location: el.closest(".hero-apps") ? "hero_icons" : "app_card" });
    } else if (el.dataset.tool) {
      send("tool_click", { tool_id: el.dataset.tool, link_url: href });
    } else if (el.classList.contains("lang-option") || (el.closest(".lang-banner") && el.tagName === "A")) {
      send("lang_switch", { to_lang: el.getAttribute("hreflang") || "", location: where });
    } else if (contactMethod(href)) {
      send("contact_click", { method: contactMethod(href), location: where });
    } else if (href.indexOf("play.google.com/store/apps/dev") !== -1) {
      send("play_store_click", { location: where });
    } else if (el.classList.contains("btn") && el.tagName === "A") {
      send("cta_click", { link_url: href, link_text: (el.textContent || "").trim().slice(0, 60), location: where });
    }
  });
})();

document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");

  if (!toggle || !links) return;

  function closeMenu() {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  toggle.addEventListener("click", function (event) {
    event.stopPropagation();
    var isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  links.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", function (event) {
    if (!links.classList.contains("is-open")) return;
    if (links.contains(event.target) || toggle.contains(event.target)) return;
    closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });
});

document.addEventListener("DOMContentLoaded", function () {
  var button = document.querySelector(".to-top");
  var bar = document.querySelector(".to-top-bar");
  if (!button || !bar) return;

  var SHOW_AFTER = 120;
  var circumference = 2 * Math.PI * bar.r.baseVal.value;
  function update() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - window.innerHeight;
    var offset = window.pageYOffset || doc.scrollTop;
    var progress = scrollable > 0 ? Math.min(offset / scrollable, 1) : 0;

    bar.style.strokeDashoffset = circumference * (1 - progress);
    button.classList.toggle("is-visible", scrollable > 0 && offset > SHOW_AFTER);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);

  button.addEventListener("click", function () {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    var logo = document.querySelector(".site-header a");
    if (logo) logo.focus({ preventScroll: true });
  });

  update();
});

document.addEventListener("DOMContentLoaded", function () {
  var KEY = "gendo-lang-banner-dismissed";
  var WEEK = 7 * 24 * 60 * 60 * 1000;

  function dismissedRecently() {
    try {
      var time = parseInt(localStorage.getItem(KEY), 10);
      return !!time && Date.now() - time < WEEK;
    } catch (error) {
      return false;
    }
  }

  function remember() {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch (error) {}
  }

  document.querySelectorAll(".lang-option").forEach(function (link) {
    link.addEventListener("click", remember);
  });

  var banners = Array.prototype.slice.call(document.querySelectorAll(".lang-banner"));
  if (!banners.length || dismissedRecently()) return;

  var pageLang = document.documentElement.lang;
  var supported = banners.map(function (banner) { return banner.dataset.lang; }).concat(pageLang);
  var preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
  var match = null;

  for (var i = 0; i < preferred.length && !match; i++) {
    var code = String(preferred[i]).toLowerCase().split("-")[0];
    if (supported.indexOf(code) !== -1) match = code;
  }
  if (!match || match === pageLang) return;

  var banner = banners.filter(function (item) { return item.dataset.lang === match; })[0];
  if (!banner) return;

  banner.hidden = false;
  banner.querySelector(".lang-banner-close").addEventListener("click", function () {
    remember();
    banner.hidden = true;
  });
  banner.querySelector("a").addEventListener("click", remember);
});

document.addEventListener("DOMContentLoaded", function () {
  var menu = document.querySelector(".lang-menu");
  if (!menu) return;

  function close(restoreFocus) {
    if (!menu.open) return;
    menu.open = false;
    if (restoreFocus) menu.querySelector("summary").focus();
  }

  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target)) close(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") close(true);
  });

  var toggle = document.querySelector(".nav-toggle");
  if (toggle) toggle.addEventListener("click", function () { close(false); });
});

document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector(".site-header");
  var items = [];

  document.querySelectorAll(".nav-links a[href*='#']").forEach(function (link) {
    var url = new URL(link.getAttribute("href"), location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    var section = document.getElementById(url.hash.slice(1));
    if (section) items.push({ link: link, section: section });
  });

  if (!items.length) return;

  var current = null;

  function update() {
    var offset = (header ? header.offsetHeight : 0) + 24;
    var doc = document.documentElement;
    var atBottom = window.innerHeight + (window.pageYOffset || doc.scrollTop) >= doc.scrollHeight - 2;
    var active = null;

    items.forEach(function (item) {
      if (item.section.getBoundingClientRect().top <= offset) active = item;
    });
    if (atBottom) active = items[items.length - 1];
    if (active === current) return;

    current = active;
    items.forEach(function (item) {
      if (item === active) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
});
document.addEventListener("DOMContentLoaded", function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var groups = [
    ".hero-copy > *",
    ".hero-icons li",
    ".section-head",
    ".flagship",
    ".group-title",
    ".app-grid .app-card",
    ".video-card",
    ".tool-list li",
    ".stats-grid .stat-card",
    ".why-list li",
    ".contact-grid .contact-card"
  ];
  var seen = new Map();
  var targets = [];

  groups.forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      var parent = el.parentElement;
      var index = seen.get(parent) || 0;
      seen.set(parent, index + 1);
      el.style.setProperty("--reveal-delay", Math.min(index, 5) * 80 + "ms");
      el.classList.add("reveal");
      targets.push(el);
    });
  });

  if (!targets.length) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      observer.unobserve(el);
      el.classList.add("is-visible");
      el.addEventListener("animationend", function () {
        el.classList.remove("reveal", "is-visible");
        el.style.removeProperty("--reveal-delay");
      }, { once: true });
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  targets.forEach(function (el) { observer.observe(el); });
});

document.addEventListener("click", function (event) {
  var button = event.target.closest ? event.target.closest(".video-play") : null;
  if (!button) return;
  var frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(button.getAttribute("data-video")) + "?autoplay=1&rel=0";
  frame.title = button.getAttribute("data-title") || "";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  button.replaceWith(frame);
  frame.focus();
});
