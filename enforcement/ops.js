/* Operations console: reads the local record and summarizes it. Read-only; never changes the record. */
(function () {
  "use strict";
  var KEY = "enforcement-mode-session-v3";
  var STAGES = {
    review: ["Intake", "Analysis", "Risk Check", "Options", "Document", "Next Steps"],
    protect: ["Register", "Document", "Protect", "Monitor", "Enforce", "Maintain"],
  };
  var LABEL = { review: "Review new content", protect: "Protect your work" };
  var $ = function (id) { return document.getElementById(id); };

  /* In-page confirm (browser dialogs can be blocked in hosted previews) */
  window.emConfirm = function (msg, onOk) {
    var d = $("em-dialog"), ok = $("em-dialog-ok"), cancel = $("em-dialog-cancel");
    var last = document.activeElement;
    $("em-dialog-msg").textContent = msg;
    d.hidden = false;
    cancel.focus();
    function close() { d.hidden = true; ok.onclick = cancel.onclick = null; document.removeEventListener("keydown", esc); if (last && last.focus) last.focus(); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    cancel.onclick = close;
    ok.onclick = function () { close(); onOk(); refresh(); };
    d.onclick = function (e) { if (e.target === d) close(); };
  };

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; }
  }
  function filled(v, m, si) {
    var n = 0;
    for (var i = 0; i < 4; i++) { var x = v[m + ":" + si + ":" + i]; if (x && String(x).trim()) n++; }
    return n;
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }
  function time(iso) {
    try { var d = new Date(iso); return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); } catch (e) { return ""; }
  }
  function ago(iso) {
    var s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return s + "s ago";
    if (s < 3600) return Math.round(s / 60) + "m ago";
    if (s < 86400) return Math.round(s / 3600) + "h ago";
    return Math.round(s / 86400) + "d ago";
  }
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pretty(action) {
    var m = /^Edited field (review|protect):(\d):(\d)$/.exec(action);
    if (m) return "Edited " + (m[1] === "review" ? "Review" : "Protect") + " · " + STAGES[m[1]][+m[2]] + " · field " + (+m[3] + 1);
    return action;
  }

  var lastSig = "";
  function refresh() {
    var st = read();
    var v = st.values || {};
    var mode = st.mode === "protect" ? "protect" : "review";
    var stage = Number.isInteger(st.stage) ? st.stage : 0;
    var entries = Array.isArray(st.entries) ? st.entries : [];
    var log = Array.isArray(st.log) ? st.log : [];
    var gates = st.gates || {};
    var reviewed = $("reviewed") && $("reviewed").checked;
    var sig = JSON.stringify([v, mode, stage, entries.length, log.length, gates, reviewed]);
    if (sig === lastSig) { tickTimes(log); return; }
    lastSig = sig;

    var total = 0, active = 0, cells = "";
    ["review", "protect"].forEach(function (m) {
      cells += '<div class="hm-row"><span class="hm-name">' + (m === "review" ? "Review" : "Protect") + "</span>";
      STAGES[m].forEach(function (name, si) {
        var n = filled(v, m, si);
        total += n; if (m === mode) active += n;
        var cur = m === mode && si === stage;
        cells += '<button type="button" class="hm-cell h' + n + (cur ? " is-current" : "") + '" data-hm-mode="' + m + '" data-hm-stage="' + si + '" aria-label="' + LABEL[m] + ", stage " + (si + 1) + " " + name + ": " + n + ' of 4 fields">' +
          '<span class="hm-idx mono">' + (si + 1) + "</span><span class=\"hm-stage\">" + name + '</span><span class="hm-n mono">' + n + "/4</span></button>";
      });
      cells += "</div>";
    });
    $("heatmap").innerHTML = cells;

    var pct = Math.round((total / 48) * 100);
    $("k-pct").textContent = pct;
    $("k-pct-bar").style.width = pct + "%";
    $("k-fields").textContent = total;
    $("k-active").textContent = active;
    $("k-active-bar").style.width = Math.round((active / 24) * 100) + "%";
    $("k-stage").textContent = "Stage " + (stage + 1) + " of 6 · " + STAGES[mode][stage];
    $("ops-mode").textContent = LABEL[mode];

    var c = { Verified: 0, Estimate: 0, Unverified: 0 };
    entries.forEach(function (e) { c[e.confidence in c ? e.confidence : "Unverified"]++; });
    var en = entries.length || 1;
    $("k-ev").textContent = entries.length;
    $("k-ev-v").style.width = (entries.length ? (c.Verified / en) * 100 : 0) + "%";
    $("k-ev-e").style.width = (entries.length ? (c.Estimate / en) * 100 : 0) + "%";
    $("k-ev-u").style.width = (entries.length ? (c.Unverified / en) * 100 : 0) + "%";
    $("k-ev-vn").textContent = c.Verified; $("k-ev-en").textContent = c.Estimate; $("k-ev-un").textContent = c.Unverified;

    var g = 0, ticks = "";
    for (var i = 0; i < 10; i++) { var on = !!gates[i]; if (on) g++; ticks += '<i class="' + (on ? "on" : "") + '"></i>'; }
    $("k-gates").textContent = g;
    $("k-gate-ticks").innerHTML = ticks;

    $("k-log").textContent = log.length;
    var ex = $("k-export");
    ex.textContent = reviewed ? "Ready" : "Locked";
    ex.dataset.state = reviewed ? "ok" : "locked";
    $("k-export-sub").textContent = reviewed ? "Reviewer sign-off recorded" : "Needs human review sign-off";

    var first = log.length ? log[0].at : "";
    $("ops-id").textContent = "EM-" + (first ? hash(first) : "NEW");

    var checks = [
      ["Intake or Register started", filled(v, "review", 0) > 0 || filled(v, "protect", 0) > 0],
      ["At least one evidence entry", entries.length > 0],
      ["At least one verified source", c.Verified > 0],
      ["All ten review gates checked", g === 10],
      ["Human review acknowledged", !!reviewed],
    ];
    var done = checks.filter(function (x) { return x[1]; }).length;
    $("ready-count").textContent = done + "/5";
    $("ready").innerHTML = checks.map(function (x) {
      return '<li class="' + (x[1] ? "ok" : "") + '"><span class="tick" aria-hidden="true"></span>' + esc(x[0]) + '<span class="sr">' + (x[1] ? " — done" : " — open") + "</span></li>";
    }).join("");

    var recent = log.slice(-6).reverse();
    $("feed").innerHTML = recent.length
      ? recent.map(function (l) { return '<li><time datetime="' + esc(l.at) + '">' + esc(time(l.at)) + "</time><span>" + esc(pretty(l.action)) + "</span></li>"; }).join("")
      : '<li class="feed-empty">No activity yet. Edits, gates and evidence are logged here.</li>';
    tickTimes(log);
  }
  function tickTimes(log) {
    var last = log.length ? log[log.length - 1].at : "";
    $("k-last").textContent = last ? "Last event " + ago(last) : "No activity yet";
    $("ops-saved").textContent = last ? "Saved " + time(last) : "Local only";
  }

  document.addEventListener("click", function (e) {
    var cell = e.target.closest && e.target.closest("[data-hm-mode]");
    if (!cell) return;
    var mb = $("mode-" + cell.dataset.hmMode);
    if (mb && mb.getAttribute("aria-pressed") !== "true") mb.click();
    var sb = document.querySelector('#steps [data-stage="' + cell.dataset.hmStage + '"]');
    if (sb) sb.click();
    var h = $("heading"); if (h) h.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
    if (!$("em-dialog").hidden) return;
    if (e.key === "[" && $("prev") && !$("prev").disabled) { $("prev").click(); }
    else if (e.key === "]" && $("next") && !$("next").disabled) { $("next").click(); }
    else if (e.key === "g") { $("gates-panel").scrollIntoView({ behavior: "smooth" }); }
    else if (e.key === "e") { $("evidence-panel").scrollIntoView({ behavior: "smooth" }); }
  });

  /* Theme */
  var tt = $("theme-toggle");
  if (tt) tt.addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("bt-theme", n); } catch (e) { /* ignore */ }
  });

  ["input", "change", "click"].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(refresh, 0); }, true); });
  window.addEventListener("load", refresh);
  setInterval(refresh, 2000);
})();
