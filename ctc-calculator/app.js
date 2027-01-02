(function () {
  "use strict";
  var num = function (id) { return Math.max(0, parseFloat($(id).value) || 0); }, text = "";
  function row(t, a, b, cls) { var r = el("tr", cls || ""); r.appendChild(el("td", "", a)); r.appendChild(el("td", "n", b)); t.appendChild(r); }
  function run() {
    var i = { ctc: num("ctc"), variable: Math.min(num("var"), num("ctc")), basicPct: Math.min(100, num("basic")), pf: $("pf").value, pfInCtc: $("pfin").checked, gratuityInCtc: $("grin").checked, pt: num("pt"), hraPct: num("hra"), rent: num("rent"), metro: $("metro").checked, other80c: num("c80"), d80d: num("d80") };
    var r = Tax.calc(i), nw = r.newR.tax <= r.oldR.tax, b = nw ? r.newR : r.oldR, o = nw ? r.oldR : r.newR, t = $("tb"), m = function (x) { return inr(x / 12); };
    $("month").textContent = inr(Math.max(0, b.monthly));
    $("best").textContent = Math.round(r.newR.tax) === Math.round(r.oldR.tax) ? "Both regimes give the same tax." : "With the " + (nw ? "new" : "old") + " regime. The other one costs " + inr(o.tax - b.tax) + " more tax a year.";
    $("warn").textContent = ""; if (r.tooHigh) $("warn").appendChild(finding({ severity: "high", title: "Income is above ₹50 lakh", why: "A surcharge applies and is not included here, so the real tax is higher." })); if (r.badSplit) $("warn").appendChild(finding({ severity: "medium", title: "These parts add up to more than the CTC", why: "Lower the basic pay percentage or the variable pay." }));
    t.textContent = ""; row(t, "CTC per month", m(i.ctc)); if (i.variable) row(t, "Variable pay, paid separately", "−" + m(i.variable)); if (r.erPf) row(t, "Employer PF", "−" + m(r.erPf)); if (r.grat) row(t, "Gratuity", "−" + m(r.grat)); row(t, "Gross pay", m(r.gross), "sum");
    if (r.pf) row(t, "Your PF", "−" + m(r.pf)); if (i.pt) row(t, "Professional tax", "−" + m(i.pt)); row(t, "Income tax", "−" + inr(Math.max(0, (r.gross - r.pf - i.pt) / 12 - b.monthly))); row(t, "In-hand", inr(Math.max(0, b.monthly)), "sum");
    if (i.variable) row(t, "Variable pay after tax, a year", inr(b.variableAfterTax)); row(t, "Tax a year, new regime", inr(r.newR.tax)); row(t, "Tax a year, old regime", inr(r.oldR.tax));
    text = "CTC " + inr(i.ctc) + " a year: about " + inr(Math.max(0, b.monthly)) + " a month in hand (2026-27, " + (nw ? "new" : "old") + " regime, estimate).";
  }
  document.querySelectorAll("input,select").forEach(function (x) { x.addEventListener("input", run); }); copyFrom($("copy"), function () { return text; }); run();
})();
