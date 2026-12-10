/* Live operations strip — read-only summary of the in-browser PropertyBrief records. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function set(id, v) { var el = $(id); if (el) el.textContent = v; }
  function refresh() {
    var T = safe(function () { return tasks; }, []), L = safe(function () { return leads; }, []);
    var X = safe(function () { return txns; }, []), M = safe(function () { return maint; }, []);
    var open = T.filter(function (t) { return t.status !== "Verified complete"; }).length;
    var verified = T.length - open;
    var late = safe(function () { return T.filter(taskLate).length; }, 0);
    var pct = T.length ? Math.round((verified / T.length) * 100) : 0;
    set("oxTasks", open); set("oxTasksT", "/" + T.length);
    $("oxTasksBar").style.width = pct + "%";
    set("oxTasksS", pct + "% verified complete");
    set("oxLate", late); $("oxLateCard").classList.toggle("alert", late > 0);
    set("oxLateS", late ? "past due, not verified" : "nothing past due");
    var lp = L.filter(function (l) { return ["Lost", "Closed"].indexOf(l.status) < 0; }).length;
    set("oxLeads", lp); set("oxLeadsS", L.filter(function (l) { return l.status === "New"; }).length + " new · " + L.length + " total");
    var xo = X.filter(function (x) { return x.stage !== "Closed"; }).length;
    var xr = X.filter(function (x) { return (x.ready || "").indexOf("At risk") > -1; }).length;
    set("oxTxn", xo); set("oxTxnS", xr + " at risk");
    var mo = M.filter(function (m) { return m.status !== "Closed"; }).length;
    var mu = M.filter(function (m) { return (m.priority || "").indexOf("Urgent") > -1 && m.status !== "Closed"; }).length;
    set("oxPM", mo); set("oxPMS", mu + " urgent");
    var human = T.filter(function (t) { return t.status === "Awaiting human approval" || t.status === "Completed — evidence pending" || (t.broker === "Yes" && t.status !== "Verified complete"); }).length +
      X.filter(function (x) { return x.broker === "Pending"; }).length;
    set("oxHuman", human); $("oxHumanCard").classList.toggle("alert", human > 0);
    set("oxHumanS", "approvals + evidence");
    document.querySelectorAll(".command .tile").forEach(function (t) { var b = t.querySelector("b"); t.classList.toggle("hot", b && +b.textContent > 0); });
  }
  var tt = $("theme-toggle");
  if (tt) tt.addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("bt-theme", n); } catch (e) { /* ignore */ }
  });
  ["click", "change", "input"].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(refresh, 30); }, true); });
  window.addEventListener("load", refresh);
  setInterval(refresh, 3000);
})();
