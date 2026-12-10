(function () {
  "use strict";
  var tt = document.getElementById("theme-toggle");
  if (tt) tt.addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("bt-theme", n); } catch (e) { /* ignore */ }
  });
  function counter(sec, out, total, noun) {
    var s = document.getElementById(sec), o = document.querySelector('[data-count="' + out + '"]');
    if (!s || !o) return;
    var boxes = s.querySelectorAll('input[type="checkbox"]');
    function upd() { var n = 0; boxes.forEach(function (b) { if (b.checked) n++; }); o.textContent = n + " of " + total + " " + noun; }
    boxes.forEach(function (b) { b.addEventListener("change", upd); });
  }
  counter("places", "places", 6, "places ticked.");
  counter("touches", "touches", 11, "touches in place.");
  var q = document.querySelectorAll(".pbk-q input"), sc = document.getElementById("pbk-score"), v = document.getElementById("pbk-verdict");
  function score() {
    var n = 0; q.forEach(function (b) { if (b.checked) n++; });
    sc.textContent = n;
    v.textContent = n === 0 ? "Tick what's true today. Nothing is saved or sent."
      : n <= 3 ? "Early days. Start with Week 1 of the plan. Getting found comes first."
      : n <= 6 ? "Good bones. The gaps are probably in follow-up and staying in touch."
      : n <= 8 ? "Strong. Now measure which channel is actually bringing people in."
      : "Excellent. You're ready to scale what works.";
  }
  q.forEach(function (b) { b.addEventListener("change", score); });
})();
