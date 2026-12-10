
  /* Notice templates: fill-in drafts for human review. Nothing is sent, filed, or verified. */
  (function () {
    "use strict";
    var KEY = "enforcement-mode-session-v3";
    var $ = function (id) { return document.getElementById(id); };
    if (!$("templates")) return;

    function val(id, blank) {
      var v = ($(id).value || "").trim();
      return v ? v : "[" + blank + "]";
    }

    function dot(s) { return /[.!?]$/.test(s) ? s : s + "."; }

    function showFields() {
      var kind = $("tpl-kind").value;
      document.querySelectorAll("#templates [data-tpl-for]").forEach(function (el) {
        el.hidden = el.getAttribute("data-tpl-for").split(" ").indexOf(kind) === -1;
      });
    }

    function build() {
      var kind = $("tpl-kind").value;
      var owner = val("tpl-owner", "Rights holder name");
      var title = val("tpl-title", "Work title");
      var year = val("tpl-year", "Year");
      var contact = val("tpl-contact", "Email or mailing address");
      if (kind === "notice") {
        return "© " + year + " " + dot(owner) + " All rights reserved.";
      }
      if (kind === "statement") {
        return "“" + title + "” © " + year + " " + dot(owner) + " All rights reserved.\n\n" +
          "No part of this work may be copied, shared, or published in any form without written permission from " + owner +
          ", except for brief quotations in reviews or other uses the law allows.\n\n" +
          "Permission requests: " + contact;
      }
      var platform = val("tpl-platform", "Website or platform name");
      return "COPYRIGHT TAKEDOWN REQUEST (DRAFT — NOT SENT)\n\n" +
        "To: " + platform + " copyright team\n\n" +
        "I am writing to report material that I believe infringes a copyright that I own [or that I am authorized to act for].\n\n" +
        "1. The copyrighted work: “" + title + "” by " + owner + ", first published in " + year + ". My original is at: " + val("tpl-original", "Link to your original") + "\n\n" +
        "2. The material I believe infringes it is at: " + val("tpl-copy", "Link to the copy") + "\n" +
        "What was copied: " + val("tpl-what", "Describe what was copied") + "\n\n" +
        "3. My contact information: " + owner + ", " + contact + ", [Mailing address], [Phone number]\n\n" +
        "4. I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.\n\n" +
        "5. The information in this notice is accurate, and under penalty of perjury, I am the owner, or authorized to act on behalf of the owner, of the copyright that is allegedly infringed.\n\n" +
        "Signature: ____________________ (you sign this yourself)\n" +
        "Date: ____________________\n\n" +
        "BEFORE YOU SEND (delete this part):\n" +
        "- Fix every word in [brackets].\n" +
        "- Statement 5 is made under penalty of perjury. A false or careless claim can make you responsible for damages.\n" +
        "- Think about fair use (quotes, reviews, commentary, parody) before you send. If you are not sure, ask a qualified attorney.\n" +
        "- Many platforms (for example YouTube, TikTok, Instagram, Facebook) ask you to use their own copyright form. You can copy these answers into it.\n" +
        "- Enforcement Mode never sends this for you.";
    }

    function refreshStatus() {
      var text = $("tpl-out").value;
      var has = text.trim().length > 0;
      $("tpl-copybtn").disabled = !has;
      $("tpl-save").disabled = !has;
      var blanks = (text.match(/\[[^\]\n]+\]/g) || []).length;
      var st = $("tpl-status");
      if (!has) {
        st.className = "status warning";
        st.textContent = "Words in [brackets] still need your details.";
      } else if (blanks) {
        st.className = "status warning";
        st.textContent = blanks + (blanks === 1 ? " spot in [brackets] still needs" : " spots in [brackets] still need") + " your details. Draft only; nothing has been sent.";
      } else {
        st.className = "status ok";
        st.textContent = "No [bracket] blanks left. Still a draft: read it over before you use it. Nothing has been sent.";
      }
    }

    function fillFromRecord() {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
      var v = (saved && saved.values) || {};
      var pairs = [["tpl-title", "protect:0:0"], ["tpl-owner", "protect:0:3"]];
      var used = 0;
      pairs.forEach(function (p) {
        var s = (v[p[1]] || "").trim();
        if (s) { $(p[0]).value = s; used++; }
      });
      var date = (v["protect:0:1"] || "").match(/\b(19|20)\d{2}\b/);
      if (date) { $("tpl-year").value = date[0]; used++; }
      var st = $("tpl-status");
      st.className = used ? "status ok" : "status warning";
      st.textContent = used
        ? "Filled " + used + " detail" + (used === 1 ? "" : "s") + " from your Register stage. Check them, then press Make draft."
        : "Nothing found yet. Fill in Protect your work, Stage 1: Register, or type the details here.";
    }

    function copyOut() {
      var text = $("tpl-out").value;
      var done = function () {
        var b = $("tpl-copybtn"); var prev = "Copy draft";
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = prev; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done); });
      } else { legacyCopy(text, done); }
    }

    function legacyCopy(text, done) {
      var t = $("tpl-out");
      t.focus(); t.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
    }

    function putInRecord() {
      var kind = $("tpl-kind").value;
      var stage = kind === "takedown" ? 4 : 2;
      var targets = kind === "takedown"
        ? [[0, $("tpl-out").value], [1, ($("tpl-platform").value || "").trim()]]
        : [[kind === "notice" ? 0 : 1, $("tpl-out").value]];
      var modeBtn = $("mode-protect");
      if (modeBtn && modeBtn.getAttribute("aria-pressed") !== "true") modeBtn.click();
      var stageBtn = document.querySelector('#steps [data-stage="' + stage + '"]');
      if (stageBtn) stageBtn.click();
      targets.forEach(function (t) {
        if (!t[1]) return;
        var box = document.querySelector('[data-field="protect:' + stage + ':' + t[0] + '"]');
        if (!box) return;
        box.value = t[1];
        box.dispatchEvent(new Event("input", { bubbles: true }));
        box.dispatchEvent(new Event("change", { bubbles: true }));
      });
      var st = $("tpl-status");
      st.className = "status ok";
      st.textContent = "Saved to Protect your work, Stage " + (stage + 1) + ": " + (stage === 4 ? "Enforce" : "Protect") + ", in this browser only. Nothing has been sent.";
      var h = $("heading");
      if (h) { h.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }

    $("tpl-kind").addEventListener("change", function () { showFields(); });
    $("tpl-make").addEventListener("click", function () { $("tpl-out").value = build(); refreshStatus(); });
    $("tpl-out").addEventListener("input", refreshStatus);
    $("tpl-fill").addEventListener("click", fillFromRecord);
    $("tpl-copybtn").addEventListener("click", copyOut);
    $("tpl-save").addEventListener("click", putInRecord);
    showFields();
    refreshStatus();
  })();
  