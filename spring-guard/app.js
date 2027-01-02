(function () {
  "use strict";
  var src = $("src"), out = $("out"), sum = $("sum"), last = null;
  var BAD = ["server:", "  error:", "    include-stacktrace: always", "spring:", "  datasource:", "    url: jdbc:mysql://localhost:3306/shop?useSSL=false", "    username: root", "    password: password123", "  jpa:", "    hibernate:", "      ddl-auto: update", "    show-sql: true", "logging:", "  level:", "    root: DEBUG", "management:", "  endpoints:", "    web:", "      exposure:", "        include: \"*\""].join("\n");
  function run() {
    out.textContent = sum.textContent = ""; $("copy").hidden = true;
    if (!src.value.trim()) { sum.appendChild(finding({ severity: "low", title: "Nothing to check yet", why: "Paste a config on this page or open a file." })); return; }
    var r = last = SpringGuard.audit(src.value), n = { critical: 0, high: 0, medium: 0, low: 0 }; r.findings.forEach(function (f) { n[f.severity]++; });
    sum.appendChild(el("h2", "first", r.findings.length ? r.findings.length + (r.findings.length === 1 ? " problem" : " problems") + " to look at" : r.settings ? "No problems found" : "No settings found"));
    sum.appendChild(el("p", "hint", r.settings + " settings read as " + (r.format === "yaml" ? "YAML" : "properties") + ". " + n.critical + " critical, " + n.high + " high, " + n.medium + " medium, " + n.low + " low. Fixes are written as properties; the same names work in YAML."));
    if (r.unread.length) sum.appendChild(finding({ severity: "low", title: "Could not read line " + r.unread.slice(0, 8).join(", ") + (r.unread.length > 8 ? " and more" : ""), why: "Check the spelling, spaces or tabs there. Those lines were not checked." }));
    r.findings.forEach(function (f) { out.appendChild(finding(f, true)); }); $("copy").hidden = !r.findings.length;
  }
  $("go").addEventListener("click", run);
  $("bad").addEventListener("click", function () { src.value = BAD; run(); });
  $("clr").addEventListener("click", function () { src.value = ""; $("file").value = ""; out.textContent = sum.textContent = ""; $("copy").hidden = true; src.focus(); });
  $("file").addEventListener("change", function () { var f = this.files[0]; if (!f) return; f.text().then(function (t) { src.value = t; run(); }); });
  copyFrom($("copy"), function () { return last.findings.map(function (f) { return "[" + f.severity + "] " + (f.line ? "line " + f.line + ": " : "") + f.title + "\n  " + f.why + "\n  Fix: " + f.fix; }).join("\n\n"); });
})();
