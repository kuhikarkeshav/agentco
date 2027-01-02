/* Indian salary maths for tax year 2026-27 (resident, under 60, salary income only, total income up to Rs 50 lakh). */
(function (root) {
  "use strict";
  function slabs(x, S) { var t = 0, low = 0; for (var i = 0; i < S.length; i++) { var up = S[i][0]; if (x > low) t += (Math.min(x, up) - low) * S[i][1]; low = up; } return t; }
  function newTax(x) { var t = slabs(x, [[4e5, 0], [8e5, .05], [12e5, .10], [16e5, .15], [20e5, .20], [24e5, .25], [Infinity, .30]]); if (x <= 12e5) t = 0; else t = Math.min(t, x - 12e5); return t * 1.04; }
  function oldTax(x) { var t = slabs(x, [[2.5e5, 0], [5e5, .05], [10e5, .20], [Infinity, .30]]); if (x <= 5e5) t = 0; return t * 1.04; }
  /* i: ctc, variable, basicPct, pf ("full"|"cap"|"none"), pfInCtc, gratuityInCtc, pt, hraPct, rent, metro, other80c, d80d */
  function calc(i) {
    var fixedCtc = Math.max(0, i.ctc - i.variable), basic = i.ctc * i.basicPct / 100, pf = i.pf === "full" ? basic * .12 : i.pf === "cap" ? Math.min(basic, 180000) * .12 : 0;
    var erPf = i.pfInCtc ? pf : 0, grat = i.gratuityInCtc ? basic * 15 / 26 / 12 : 0, gross = Math.max(0, fixedCtc - erPf - grat), hra = Math.min(basic * i.hraPct / 100, Math.max(0, gross - basic));
    var hraFree = Math.max(0, Math.min(hra, i.rent - basic * .10, basic * (i.metro ? .5 : .4)));
    var tn = function (g) { return Math.max(0, g - 75000); }, to = function (g) { return Math.max(0, g - 50000 - i.pt - hraFree - Math.min(150000, pf + i.other80c) - i.d80d); };
    function side(tx, f) { var a = f(tx(gross)), b = f(tx(gross + i.variable)); return { taxable: tx(gross + i.variable), tax: b, monthly: (gross - pf - i.pt - a) / 12, variableAfterTax: i.variable - (b - a) }; }
    return { basic: basic, hra: hra, special: gross - basic - hra, gross: gross, pf: pf, erPf: erPf, grat: grat, hraFree: hraFree, newR: side(tn, newTax), oldR: side(to, oldTax), tooHigh: gross + i.variable > 50e5, badSplit: gross < basic };
  }
  root.Tax = { calc: calc, newTax: newTax, oldTax: oldTax };
  if (typeof module !== "undefined") module.exports = root.Tax;
})(typeof window !== "undefined" ? window : globalThis);
