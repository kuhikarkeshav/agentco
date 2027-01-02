/* Small helpers shared by every page. */
(function () {
  "use strict";
  window.$ = function (id) { return document.getElementById(id); };
  window.el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  window.inr = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  window.copyFrom = function (btn, getText) {
    btn.addEventListener("click", function () {
      var old = btn.textContent, done = function (m) { btn.textContent = m; setTimeout(function () { btn.textContent = old; }, 1800); };
      if (!navigator.clipboard) return done("Select the text and copy it");
      navigator.clipboard.writeText(getText()).then(function () { done("Copied"); }, function () { done("Select the text and copy it"); });
    });
  };
  var NAMES = { critical: "Critical", high: "High", medium: "Medium", low: "Low", ok: "Fine" };
  window.finding = function (f, withFix) {
    var d = el("div", "f " + f.severity), s = el("div", "s", NAMES[f.severity]); if (f.line) s.appendChild(el("span", "ln", "line " + f.line)); d.appendChild(s);
    d.appendChild(el("h3", "", f.title)); if (f.why) d.appendChild(el("p", "", f.why)); if (withFix && f.fix) { var code = /\n|^\S+=\S*$/.test(f.fix); d.appendChild(el(code ? "pre" : "p", code && f.fix.indexOf("\n") < 0 ? "wrap" : "", f.fix)); } return d;
  };
})();
