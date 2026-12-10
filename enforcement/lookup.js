
  /* Look for copies: opens ready-made searches in new tabs. No scanning, no uploads, nothing sent by this page. */
  (function () {
    "use strict";
    var KEY = "enforcement-mode-session-v3";
    var $ = function (id) { return document.getElementById(id); };
    if (!$("lookup")) return;
    var enc = encodeURIComponent;
    var clean = function (s) { return (s || "").replace(/["“”]/g, "").replace(/\s+/g, " ").trim(); };
    var quote = function (s) { return s ? "\"" + s + "\"" : ""; };

    function queries() {
      var phrase = clean($("look-phrase").value).slice(0, 300);
      var title = clean($("look-title").value);
      var creator = clean($("look-creator").value);
      var exact = phrase ? quote(phrase) : [quote(title), quote(creator)].filter(Boolean).join(" ");
      var named = [title, creator].filter(Boolean).join(" ") || phrase;
      var pdf = title ? [quote(title), quote(creator), "filetype:pdf"].filter(Boolean).join(" ") : (phrase ? quote(phrase) + " filetype:pdf" : "");
      return {
        google: exact && "https://www.google.com/search?q=" + enc(exact),
        bing: exact && "https://www.bing.com/search?q=" + enc(exact),
        books: exact && "https://www.google.com/search?tbm=bks&q=" + enc(exact),
        amazon: named && "https://www.amazon.com/s?k=" + enc(named),
        pdf: pdf && "https://www.google.com/search?q=" + enc(pdf),
        youtube: named && "https://www.youtube.com/results?search_query=" + enc(named)
      };
    }

    function refresh() {
      var q = queries();
      var on = 0;
      document.querySelectorAll("#look-links [data-engine]").forEach(function (a) {
        var url = q[a.getAttribute("data-engine")];
        if (url) { a.href = url; a.removeAttribute("aria-disabled"); a.removeAttribute("tabindex"); on++; }
        else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.setAttribute("tabindex", "-1"); }
      });
      var st = $("look-status");
      if (!on) { st.className = "status warning"; st.textContent = "Add a line or a title to turn on the searches."; }
      else {
        st.className = "status ok";
        st.textContent = clean($("look-phrase").value)
          ? "Ready. Tap a search; each opens in a new tab. Exact-line searches find the most copies."
          : "Ready. Tip: adding an exact line from your work finds more copies than a title alone.";
      }
      var img = ($("look-img").value || "").trim();
      var ok = /^https?:\/\/\S+$/i.test(img);
      $("look-lens").href = ok ? "https://lens.google.com/uploadbyurl?url=" + enc(img) : "https://lens.google.com/";
      $("look-bingimg").href = ok ? "https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:" + enc(img) : "https://www.bing.com/visualsearch";
    }

    function today() {
      var d = new Date();
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function fillFromRecord() {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
      var v = (saved && saved.values) || {};
      var used = 0;
      [["look-title", "protect:0:0"], ["look-creator", "protect:0:3"]].forEach(function (p) {
        var s = (v[p[1]] || "").trim();
        if (s) { $(p[0]).value = s; used++; }
      });
      refresh();
      if (!used) {
        var st = $("look-status");
        st.className = "status warning";
        st.textContent = "Nothing found yet. Fill in Protect your work, Stage 1: Register, or type the details here.";
      }
    }

    function setStageField(stage, idx, text, append) {
      var modeBtn = $("mode-protect");
      if (modeBtn && modeBtn.getAttribute("aria-pressed") !== "true") modeBtn.click();
      var stageBtn = document.querySelector('#steps [data-stage="' + stage + '"]');
      if (stageBtn && !stageBtn.classList.contains("active")) stageBtn.click();
      var box = document.querySelector('[data-field="protect:' + stage + ':' + idx + '"]');
      if (!box) return;
      var cur = (box.value || "").trim();
      box.value = append && cur ? cur + "\n" + text : text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
      box.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function found() {
      var url = ($("look-found-url").value || "").trim();
      var site = ($("look-found-site").value || "").trim();
      var what = ($("look-found-what").value || "").trim();
      var err = $("look-error");
      if (!url || !/^https?:\/\/\S+$/i.test(url)) { err.textContent = "Paste the full link to the copy (it starts with http)."; $("look-found-url").focus(); return null; }
      err.textContent = "";
      return { url: url, site: site, what: what, date: today() };
    }

    function saveFound() {
      var f = found();
      if (!f) return;
      // Evidence log entry (the app's own Add button keeps its audit trail)
      $("evidence").value = f.url;
      $("confidence").value = "Unverified";
      $("support").value = "Possible copy found " + f.date + (f.site ? " on " + f.site : "") + (f.what ? ": " + f.what : "") + ". Not yet confirmed.";
      $("add").click();
      // Monitor stage notes
      setStageField(3, 1, f.date + " — " + (f.site || "Unknown site") + ": " + (f.what || "possible copy") + " (" + f.url + ")", true);
      setStageField(3, 2, f.date + " — evidence: " + f.url, true);
      var st = $("look-status");
      st.className = "status ok";
      st.textContent = "Saved to your evidence log and to Protect your work, Stage 4: Monitor, in this browser only. Nothing was sent.";
      $("look-found-url").value = ""; $("look-found-site").value = ""; $("look-found-what").value = "";
      var h = $("heading"); if (h) h.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function startTakedown() {
      var f = found();
      if (!f) return;
      if (!$("tpl-kind")) return;
      $("tpl-kind").value = "takedown";
      $("tpl-kind").dispatchEvent(new Event("change"));
      $("tpl-copy").value = f.url;
      if (f.site) $("tpl-platform").value = f.site;
      if (f.what) $("tpl-what").value = f.what;
      if (!$("tpl-title").value && $("look-title").value) $("tpl-title").value = $("look-title").value.trim();
      if (!$("tpl-owner").value && $("look-creator").value) $("tpl-owner").value = $("look-creator").value.trim();
      $("tpl-make").click();
      $("templates").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    ["look-phrase", "look-title", "look-creator", "look-img"].forEach(function (id) { $(id).addEventListener("input", refresh); });
    $("look-fill").addEventListener("click", fillFromRecord);
    $("look-save").addEventListener("click", saveFound);
    $("look-takedown").addEventListener("click", startTakedown);
    refresh();
  })();
  