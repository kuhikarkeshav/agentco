(function () {
  "use strict";
  var num = function (id) { return Math.max(0, parseFloat($(id).value) || 0); };
  function run() {
    var c = $("cur").value, f = function (n) { return c + Math.round(n).toLocaleString(c === "₹" ? "en-IN" : "en-US"); }, lo = num("min"), hi = num("max"), now = num("now"), of = num("offer"), p = num("pos"), w = $("warn"), step = c === "₹" ? 10000 : 500;
    $("posv").textContent = p + "%"; w.textContent = ""; if (!lo || hi < lo) { $("ask").textContent = "–"; $("why").textContent = ""; $("mail").value = ""; w.appendChild(finding({ severity: "medium", title: "Check the range", why: "Enter both numbers, with the highest one second." })); return; }
    var ask = Math.round((lo + (hi - lo) * p / 100) / step) * step, h = now ? Math.round((ask / now - 1) * 100) : null; $("ask").textContent = f(ask);
    $("why").textContent = h === null ? "" : h >= 0 ? h + "% more than your pay now." : Math.abs(h) + "% less than your pay now.";
    if (h !== null && h < 0) w.appendChild(finding({ severity: "high", title: "This range may be below your pay now", why: "Ask whether the range can move before you spend time on interviews." }));
    if (of && of >= ask) w.appendChild(finding({ severity: "ok", title: "Their offer already meets this ask", why: "Check the fixed part, joining date and notice period instead." }));
    var proof = $("proof").value.trim().replace(/[.]+$/, ""), r = proof ? proof + "." : "[Your strongest proof, in one sentence.]", kind = c === "₹" ? "CTC" : "base salary";
    $("mail").value = of ? "Subject: Offer for [role]\n\nHi [name],\n\nThank you for the offer. I would like to join the team.\n\nThe offer is " + f(of) + ". I was hoping for a " + kind + " of " + f(ask) + ". " + r + "\n\nIs there room to move closer to that, in fixed pay if possible? I am happy to talk on a call.\n\nRegards,\n[your name]" : "Subject: Salary expectation for [role]\n\nHi [name],\n\nThank you for the details about the role. My expectation is a " + kind + " of " + f(ask) + ", which is within your range of " + f(lo) + " to " + f(hi) + ".\n\n" + r + " I can share more about this work in the interview.\n\nRegards,\n[your name]";
  }
  document.querySelectorAll("input,select").forEach(function (x) { x.addEventListener("input", run); }); copyFrom($("copy"), function () { return $("mail").value; }); run();
})();
