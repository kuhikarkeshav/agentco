(function () {
  "use strict";
  var src = $("src"), out = $("out");
  function run() {
    var r = SpringGuard.audit(src.value); out.textContent = "";
    r.findings.forEach(function (f) { out.appendChild(finding(f, false)); });
    if (!r.findings.length) out.appendChild(finding({ severity: "ok", title: r.settings ? "No problems found in " + r.settings + " settings" : "Paste some settings to check", why: r.settings ? "This covers only the checks listed on the full page." : "" }));
  }
  src.addEventListener("input", run); run();
})();
