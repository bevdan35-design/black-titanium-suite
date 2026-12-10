(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Theme */
  var tt = $("#theme-toggle");
  if (tt) tt.addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("bt-theme", n); } catch (e) { /* ignore */ }
  });

  /* Accessible tabs (services + trust) */
  function tabs(listSel) {
    var list = $(listSel); if (!list) return;
    var btns = $$('[role="tab"]', list);
    function select(i, focus) {
      btns.forEach(function (b, j) {
        var on = i === j;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      if (focus) btns[i].focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = btns.length;
        if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); select((i + 1) % n, true); }
        else if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); select((i - 1 + n) % n, true); }
        else if (k === "Home") { e.preventDefault(); select(0, true); }
        else if (k === "End") { e.preventDefault(); select(n - 1, true); }
      });
    });
  }
  tabs("#svc-tabs"); tabs("#trust-tabs");

  /* Plan buttons preselect the contact form */
  var planSel = $("#plan-select");
  $$("[data-plan]").forEach(function (a) {
    a.addEventListener("click", function () { if (planSel) planSel.value = a.dataset.plan; });
  });
  try { var qp = new URLSearchParams(location.search).get("plan"); if (qp && planSel) planSel.value = qp; } catch (e) { /* ignore */ }
  var pb = $("#playbook-btn");
  if (pb) pb.addEventListener("click", function () {
    if (planSel) planSel.value = "Free Trust Playbook";
    var f = $("#contact-form"); if (f) { f.scrollIntoView({ behavior: "smooth", block: "center" }); var n = f.querySelector('[name="name"]'); if (n) setTimeout(function () { n.focus({ preventScroll: true }); }, 400); }
  });

  /* Contact form → mailto (nothing is sent by this page) */
  var form = $("#contact-form"), st = $("#contact-status");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim(), biz = form.biz.value.trim(), plan = form.plan.value, goals = form.goals.value.trim();
    if (!name) { st.className = "form-status err"; st.textContent = "Please add your name so we know who to reply to."; form.name.focus(); return; }
    var subject = (plan === "Free Trust Playbook" ? "Trust Playbook request" : "New conversation") + " · " + name + (biz ? " (" + biz + ")" : "");
    var body = "Name: " + name + "\nBusiness: " + (biz || "—") + "\nInterested in: " + plan + "\n\nGoals:\n" + (goals || "—") + "\n";
    var href = "mailto:blacktitaniumstudios323@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    st.className = "form-status ok";
    st.textContent = "Your email app should open with this note. If it doesn't, write to blacktitaniumstudios323@gmail.com.";
    window.location.href = href;
  });

  /* Active nav on scroll */
  var links = $$(".top nav a");
  if ("IntersectionObserver" in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) { links.forEach(function (l) { l.classList.remove("on"); }); map[en.target.id].classList.add("on"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Gentle reveal (content stays visible without JS) */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var els = $$(".section-head, .svc-panel, .work, .process li, .principles li, .tier, .tier-wide, .tool-card, .journey, .trust-panel");
    els.forEach(function (el) { el.classList.add("reveal"); });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { ro.observe(el); });
  }
})();
