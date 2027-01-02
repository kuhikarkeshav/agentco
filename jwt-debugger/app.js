(function () {
  "use strict";
  var tok = $("tok"), sec = $("sec"), cur = null, now = function () { return Math.floor(Date.now() / 1000); }, run = 0;
  function show(box, f) { box.textContent = ""; f.forEach(function (x) { box.appendChild(finding(x, true)); }); }
  function read() {
    cur = null; $("parts").hidden = true; $("sig").textContent = "";
    if (!tok.value.trim()) { show($("out"), [{ severity: "low", title: "Paste a token to start" }]); return; }
    try { cur = JWT.decode(tok.value); } catch (e) { show($("out"), [{ severity: "high", title: "This is not a readable JWT", why: e.message }]); return; }
    var r = JWT.check(cur, now()); show($("out"), r.findings.length ? r.findings : [{ severity: "ok", title: "No problems found in the claims", why: "The signature is checked separately." }]);
    $("auth").textContent = r.authorities.length ? r.authorities.join("\n") : "none"; $("pay").textContent = JSON.stringify(cur.payload, null, 2); $("head").textContent = JSON.stringify(cur.header, null, 2); $("parts").hidden = false; sig();
  }
  function sig() {
    var id = ++run; $("sig").textContent = ""; if (!cur || !sec.value) return; var a = cur.header.alg;
    if (!JWT.HASH[a]) { show($("sig"), [{ severity: "low", title: "Signature not checked", why: "This page verifies HS256, HS384 and HS512 only. This token says " + a + "." }]); return; }
    JWT.verify(cur, sec.value, $("b64").checked).then(function (ok) { if (id === run) show($("sig"), [ok ? { severity: "ok", title: "The signature matches" } : { severity: "high", title: "The signature does not match", why: "Wrong secret, a changed token, or a Base64 secret. Try the Base64 box." }]); }, function () { if (id === run) show($("sig"), [{ severity: "high", title: "The signature could not be checked", why: "The signature or the Base64 secret is not valid." }]); });
  }
  function make(alg) {
    var g = $("gerr"), c; g.textContent = ""; try { c = JSON.parse($("claims").value); if (!c || typeof c !== "object" || Array.isArray(c)) throw 0; } catch (e) { show(g, [{ severity: "high", title: "The claims are not valid JSON", why: "They must be an object, like {\"sub\": \"asha\"}." }]); return; }
    var s = $("gsec").value, n = new TextEncoder().encode(s).length; if (!n) { show(g, [{ severity: "high", title: "Enter a secret" }]); return; }
    if (n < JWT.MIN[alg]) show(g, [{ severity: "medium", title: "This secret has " + n + " bytes", why: alg + " needs at least " + JWT.MIN[alg] + ". Java libraries such as Nimbus and JJWT refuse shorter keys." }]);
    JWT.sign(c, s, alg).then(function (t) { tok.value = t; sec.value = s; $("b64").checked = false; $("copy").hidden = false; read(); });
  }
  $("claims").value = JSON.stringify({ sub: "asha", iss: "https://auth.example.com", roles: ["ADMIN"], iat: now(), exp: now() + 3600 }, null, 2);
  $("gsec").value = "demo-secret-for-testing-only-0123456789";
  tok.addEventListener("input", read); sec.addEventListener("input", sig); $("b64").addEventListener("change", sig);
  $("demo").addEventListener("click", function () { make("HS256"); });
  $("make").addEventListener("click", function () { make($("alg").value); $("out").scrollIntoView({ block: "nearest" }); });
  $("clr").addEventListener("click", function () { tok.value = sec.value = ""; read(); tok.focus(); });
  copyFrom($("copy"), function () { return tok.value; });
})();
