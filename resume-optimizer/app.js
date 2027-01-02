(function () {
  "use strict";
  var v = function (id) { return $(id).value.trim().replace(/[.,;\s]+$/, ""); };
  function checks(s) {
    var F = [], n = s.split(/\s+/).filter(Boolean).length, add = function (sev, t, w) { F.push({ severity: sev, title: t, why: w }); };
    if (/^(responsible for|worked on|helped|involved in|participated|duties|assisted|handled)/i.test(s)) add("medium", "Weak opening", "Start with what you did: Built, Fixed, Reduced, Automated.");
    if (!/\d/.test(s)) add("low", "No number", "Add one only if you can show how you measured it.");
    if (/\b(I|my|we|our)\b/.test(s)) add("low", "Remove I, my and we", "Resume lines leave them out.");
    if (n > 30) add("medium", n + " words is long", "Aim for 12 to 28. Split it or cut the background.");
    if (/\b(various|several|many|etc|hard.?working|team player|passionate|cutting.?edge|robust|seamless|spearheaded|leveraged)\b/i.test(s)) add("low", "Vague word: " + s.match(/\b(various|several|many|etc|hard.?working|team player|passionate|cutting.?edge|robust|seamless|spearheaded|leveraged)\b/i)[0], "Name the exact thing instead.");
    return F;
  }
  function put(box, F, ok) { box.textContent = ""; (F.length ? F : [{ severity: "ok", title: ok }]).forEach(function (f) { box.appendChild(finding(f)); }); }
  function run() {
    var w = v("what"), h = v("how"), r = v("res"), n = v("numb"), tips = [];
    $("line").textContent = w ? $("verb").value + " " + w + (h ? " with " + h : "") + (r ? ", so " + r : "") + (n ? " (" + n + ")" : "") + "." : "Fill in the boxes to see your line.";
    if (!w) { $("tips").textContent = ""; return; } if (!h) tips.push({ severity: "low", title: "Name the tool or method", why: "Recruiters search for these words." }); if (!r) tips.push({ severity: "medium", title: "Say what changed", why: "Without a result it reads like a task list." });
    put($("tips"), tips.concat(checks($("line").textContent)), "Clear and complete. Make sure you can explain it in an interview.");
  }
  function old() { var s = $("old").value.trim(); if (!s) { $("chk").textContent = ""; return; } put($("chk"), checks(s), "No common problems found."); }
  ["verb", "what", "how", "res", "numb"].forEach(function (i) { $(i).addEventListener("input", run); }); $("old").addEventListener("input", old); copyFrom($("copy"), function () { return $("line").textContent; }); run();
})();
