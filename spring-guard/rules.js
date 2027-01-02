/* Spring Guard rules. Reads application.yml or application.properties and returns findings. No network calls. */
(function (root) {
  "use strict";
  var norm = function (k) { return k.toLowerCase().replace(/[-_]/g, ""); };
  var unq = function (v) { v = v.trim(); var m = v.match(/^"((?:[^"\\]|\\.)*)"|^'((?:[^']|'')*)'/); if (m) return m[1] !== undefined ? m[1] : m[2].replace(/''/g, "'"); return v.replace(/\s+#.*$/, "").trim(); };
  function props(text) {
    var out = [], bad = [], L = text.split(/\r?\n/);
    for (var i = 0; i < L.length; i++) {
      var start = i, s = L[i].trim();
      if (!s || s[0] === "#" || s[0] === "!") continue;
      while (/(^|[^\\])(\\\\)*\\$/.test(s) && i + 1 < L.length) s = s.slice(0, -1) + L[++i].trim();
      var m = s.match(/^((?:\\.|[^\s=:\\])+)\s*(?:[=:]\s*|\s+)(.*)$/);
      if (m) out.push({ key: m[1].replace(/\\(.)/g, "$1"), value: m[2].trim(), line: start + 1 }); else bad.push(start + 1);
    }
    return { entries: out, bad: bad };
  }
  function yaml(text) {
    var out = [], bad = [], stack = [], block = -1, L = text.split(/\r?\n/), counts = {};
    L.forEach(function (raw, i) {
      var ind = raw.match(/^ */)[0].length, s = raw.trim();
      if (block >= 0) { if (!s || ind > block) return; block = -1; }
      if (!s || s[0] === "#") return;
      if (/^(---|\.\.\.)/.test(s)) { stack = []; counts = {}; return; }
      if (/^\s*\t/.test(raw)) { bad.push(i + 1); return; }
      var item = /^-(\s|$)/.test(s);
      while (stack.length && (stack[stack.length - 1].ind > ind || (stack[stack.length - 1].ind === ind && !(item && !stack[stack.length - 1].item)))) stack.pop();
      var path = stack.map(function (x) { return x.key; }).join(".");
      if (item) {
        var n = counts[path] = (counts[path] === undefined ? 0 : counts[path] + 1), rest = s.slice(1).trim(), im = rest.match(/^([\w.\-\[\]]+):(?:\s+(.*))?$/);
        if (!im) { if (rest) out.push({ key: path + "[" + n + "]", value: unq(rest), line: i + 1 }); return; }
        stack.push({ ind: ind, key: "[" + n + "]", item: true }); s = rest; ind += raw.trim().indexOf(rest); path += "[" + n + "]";
      }
      var m = s.match(/^("[^"]+"|'[^']+'|[^\s:#][^:]*?)\s*:(?:\s+(.*))?$/);
      if (!m) { bad.push(i + 1); return; }
      var k = m[1].replace(/^["']|["']$/g, ""), v = (m[2] || "").trim(), full = (path ? path + "." : "") + k;
      if (/^[|>][+-]?\d*$/.test(v)) { block = ind; out.push({ key: full, value: "(block)", line: i + 1 }); return; }
      if (!v || v[0] === "#") { stack.push({ ind: ind, key: k }); return; }
      var fl = v.match(/^\[(.*)\]/);
      out.push({ key: full, value: fl ? fl[1].split(",").map(unq).join(",") : unq(v), line: i + 1 });
    });
    return { entries: out, bad: bad };
  }
  function isProps(t) { var L = t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x && x[0] !== "#"; }); return L.filter(function (x) { return /^[\w.\-\[\]\\]+\s*=/.test(x); }).length > L.length / 2; }
  var SENS = ["env", "heapdump", "threaddump", "shutdown", "configprops", "beans", "loggers", "httpexchanges", "mappings", "logfile", "sessions"];
  function audit(text) {
    var P = isProps(text) ? props(text) : yaml(text), F = [], E = P.entries.map(function (e) { return { key: e.key, n: norm(e.key), value: e.value, v: e.value.toLowerCase(), line: e.line }; });
    var add = function (sev, title, why, fix, e) { F.push({ severity: sev, title: title, why: why, fix: fix, line: e ? e.line : null }); };
    var get = function () { var a = [].slice.call(arguments); return E.filter(function (e) { return a.indexOf(e.n) >= 0; }); };
    var on = function (v) { return v === "true" || v === "always" || v === "onparam" || v === "on_param" || v === "on-param"; };
    get("spring.jpa.hibernate.ddlauto", "spring.jpa.properties.hibernate.hbm2ddl.auto").forEach(function (e) {
      if (/^create/.test(e.v)) add("critical", "ddl-auto is " + e.value, "Hibernate drops or recreates tables when the app starts. In production this deletes data.", "spring.jpa.hibernate.ddl-auto=validate", e);
      else if (e.v === "update") add("high", "ddl-auto is update", "Hibernate changes the schema by itself, with no review, no history and no way back. Use Flyway or Liquibase for changes.", "spring.jpa.hibernate.ddl-auto=validate", e);
    });
    E.forEach(function (e) {
      var last = norm(e.key.split(".").pop().replace(/\[\d+\]$/, ""));
      if (/(password|passwd|pwd|secret|secretkey|apikey|accesskey|privatekey|authtoken|accesstoken|credential|credentials)$/.test(last) && e.value && e.v !== "null") {
        var ph = e.value.match(/^\$\{([^:}]+)(?::([^}]*))?\}$/);
        if (!ph && !/^(\{cipher\}|ENC\(|\$\{)/.test(e.value)) add("critical", e.key + " is written in the file", "Anyone who can read the repository or the built jar can read this value. Change the value too, because it stays in git history.", e.key + "=${" + e.key.replace(/[.\-\[\]]+/g, "_").toUpperCase() + "}", e);
        else if (ph && ph[2]) add("high", e.key + " has a fallback value", "If the variable is missing, the app starts with the password written here instead of failing.", e.key + "=${" + ph[1] + "}", e);
      }
      if (/^jdbc:/.test(e.v) || /:\/\/[^\/\s:@$]+:[^@\s$]+@/.test(e.value)) {
        if (/[?&;]password=(?!\$\{)[^&;]+/i.test(e.value) || /:\/\/[^\/\s:@$]+:[^@\s${]+@/.test(e.value)) add("critical", "Password inside the URL in " + e.key, "The URL is often printed in logs and error messages, so the password goes with it.", "Move the user name and password to their own properties and read them from variables.", e);
        if (/usessl=false|sslmode=disable/i.test(e.value)) add("medium", "Database connection without TLS", "Passwords and data travel unencrypted between the app and the database.", "Remove useSSL=false (MySQL: sslMode=VERIFY_IDENTITY) or sslmode=disable (PostgreSQL: sslmode=verify-full).", e);
      }
    });
    var inc = E.filter(function (e) { return /^management\.endpoints\.web\.exposure\.include(\[\d+\])?$/.test(e.n); });
    inc.forEach(function (e) {
      var items = e.v.split(",").map(function (x) { return x.trim(); }), s = items.filter(function (x) { return SENS.indexOf(x) >= 0; });
      if (items.indexOf("*") >= 0) add("critical", "All Actuator endpoints are exposed", "Visitors can read your settings, beans and routes, and change log levels. Before Spring Boot 3.5 this also includes heapdump, which can hold passwords from memory. It is safe only on a private or protected port.", "management.endpoints.web.exposure.include=health,info", e);
      else if (s.length) add("high", "Sensitive Actuator endpoints exposed: " + s.join(", "), "These show internals or change the running app. Keep them off the public port, or protect them with Spring Security.", "management.endpoints.web.exposure.include=health,info", e);
    });
    get("management.endpoint.env.showvalues", "management.endpoint.configprops.showvalues").forEach(function (e) { if (e.v === "always") add("critical", e.key + " is always", "Spring hides these values by default. This setting shows passwords to anyone who can open the endpoint.", e.key + "=never", e); });
    get("management.endpoint.health.showdetails").forEach(function (e) { if (e.v === "always") add("medium", "Health details are shown to everyone", "The response names your database, disk space and other services.", "management.endpoint.health.show-details=when-authorized", e); });
    get("management.endpoint.shutdown.enabled", "management.endpoint.shutdown.access").forEach(function (e) { if (e.v === "true" || e.v === "unrestricted") add("high", "The shutdown endpoint is switched on", "If it is also exposed over HTTP, one POST request stops your app.", "management.endpoint.shutdown.access=none", e); });
    E.forEach(function (e) {
      if (e.n === "logging.level.root" && /^(debug|trace|all)$/.test(e.v)) add("high", "Root log level is " + e.value, "Fills the disk, slows the app and can write request data and tokens to the logs.", "logging.level.root=INFO", e);
      if (/^logging\.level\.org\.hibernate\.(orm\.jdbc\.bind|type(\.descriptor\.sql.*)?)$/.test(e.n) && e.v === "trace") add("high", "SQL parameter values are logged", "Real values such as emails and password hashes end up in the log files.", "Remove this logger in production.", e);
      if (e.n === "logging.level.org.hibernate.sql" && /^(debug|trace)$/.test(e.v)) add("medium", "Every SQL statement is logged", "Slows busy apps and makes logs hard to read.", "logging.level.org.hibernate.SQL=WARN", e);
    });
    get("spring.jpa.showsql").forEach(function (e) { if (on(e.v)) add("medium", "show-sql is on", "Prints every query to standard output and skips your logging setup.", "spring.jpa.show-sql=false", e); });
    get("server.error.includestacktrace", "spring.web.error.includestacktrace").forEach(function (e) { if (on(e.v)) add("high", "Stack traces are sent to users", "They show class names, library versions and sometimes SQL.", e.key + "=never", e); });
    var osiv = get("spring.jpa.openinview");
    osiv.forEach(function (e) { if (on(e.v)) add("medium", "open-in-view is on", "A database connection can stay in use until the whole response is written, so the pool runs out sooner under load.", "spring.jpa.open-in-view=false", e); });
    if (!osiv.length && E.some(function (e) { return /^spring\.(jpa|datasource)\./.test(e.n); })) add("low", "open-in-view is not set", "If this app uses JPA with Spring MVC, the default is true and Spring Boot logs a warning at startup. Choose a value yourself.", "spring.jpa.open-in-view=false");
    get("server.shutdown").forEach(function (e) { if (e.v === "immediate") add("medium", "Graceful shutdown is switched off", "Requests that are still running are cut off on every deploy. Since Spring Boot 3.4, graceful is the default.", "server.shutdown=graceful", e); });
    get("spring.h2.console.enabled").forEach(function (e) { if (on(e.v)) add("high", "The H2 console is on", "It is a database login page inside your app, made for development only.", "spring.h2.console.enabled=false", e); });
    get("spring.h2.console.settings.weballowothers").forEach(function (e) { if (on(e.v)) add("critical", "The H2 console accepts other computers", "Together with a weak password this can let a stranger run SQL.", "Remove spring.h2.console.settings.web-allow-others.", e); });
    get("spring.datasource.username").forEach(function (e) { if (/^(root|sa|postgres|admin)$/.test(e.v)) add("medium", "The app logs in to the database as " + e.value, "An SQL injection bug would then have full control of the database server.", "Create a user that has only the rights this app needs.", e); });
    get("spring.datasource.hikari.maximumpoolsize").forEach(function (e) { if (+e.v > 50) add("medium", "Connection pool size is " + e.value, "Every app instance opens this many connections. Large pools usually make the database slower, and a few instances can pass its limit.", "Start near 10 and raise it only after measuring.", e); });
    get("spring.profiles.active").forEach(function (e) { if (/\b(dev|local|test)\b/.test(e.v)) add("medium", "Profile " + e.value + " is fixed in the file", "The production server will start with development settings unless someone overrides it.", "Set SPRING_PROFILES_ACTIVE on each server instead.", e); });
    get("spring.devtools.remote.secret").forEach(function (e) { add("high", "Remote DevTools is set up", "It lets someone with the secret upload new code to the running app.", "Remove it in production.", e); });
    var o = { critical: 0, high: 1, medium: 2, low: 3 }; F.sort(function (a, b) { return o[a.severity] - o[b.severity] || (a.line || 1e9) - (b.line || 1e9); });
    return { format: isProps(text) ? "properties" : "yaml", settings: E.length, unread: P.bad, findings: F };
  }
  root.SpringGuard = { audit: audit, yaml: yaml, props: props };
  if (typeof module !== "undefined") module.exports = root.SpringGuard;
})(typeof window !== "undefined" ? window : globalThis);
