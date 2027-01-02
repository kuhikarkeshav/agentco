/* JWT helpers. Everything runs in this browser tab with the built-in Web Crypto API. */
(function (root) {
  "use strict";
  var enc = new TextEncoder(), dec = new TextDecoder("utf-8", { fatal: true }), HASH = { HS256: "SHA-256", HS384: "SHA-384", HS512: "SHA-512" }, MIN = { HS256: 32, HS384: 48, HS512: 64 };
  function toBytes(s) { if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error("contains characters that are not Base64URL"); var b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)); return Uint8Array.from(b, function (c) { return c.charCodeAt(0); }); }
  function b64(u8) { var s = ""; u8.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function part(s, name) { var o; try { o = JSON.parse(dec.decode(toBytes(s))); } catch (e) { throw new Error("The " + name + " is not valid: it must be Base64URL text that contains JSON."); } if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("The " + name + " must be a JSON object."); return o; }
  function decode(t) { t = t.trim().replace(/^Bearer\s+/i, ""); var p = t.split("."); if (p.length === 5) throw new Error("This is an encrypted token (JWE). It cannot be read without the key."); if (p.length !== 3) throw new Error("A JWT has 3 parts separated by dots. This text has " + p.length + "."); return { header: part(p[0], "header"), payload: part(p[1], "payload"), signed: p[0] + "." + p[1], signature: p[2] }; }
  function key(secret, alg, base64) { var raw = base64 ? toBytes(secret.trim().replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")) : enc.encode(secret); return root.crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: HASH[alg] }, false, ["sign", "verify"]).then(function (k) { return { k: k, size: raw.length }; }); }
  function verify(d, secret, base64) { return key(secret, d.header.alg, base64).then(function (x) { return root.crypto.subtle.verify("HMAC", x.k, toBytes(d.signature), enc.encode(d.signed)); }); }
  function sign(payload, secret, alg) { var s = b64(enc.encode(JSON.stringify({ alg: alg, typ: "JWT" }))) + "." + b64(enc.encode(JSON.stringify(payload))); return key(secret, alg).then(function (x) { return root.crypto.subtle.sign("HMAC", x.k, enc.encode(s)); }).then(function (g) { return s + "." + b64(new Uint8Array(g)); }); }
  /* What Spring Security's JwtGrantedAuthoritiesConverter produces with its default settings. */
  function authorities(p) { var c = p.scope !== undefined ? p.scope : p.scp, a = typeof c === "string" ? c.split(" ").filter(Boolean) : Array.isArray(c) ? c : []; return a.map(function (x) { return "SCOPE_" + x; }); }
  function check(d, now) {
    var F = [], h = d.header, p = d.payload, add = function (s, t, w, x) { F.push({ severity: s, title: t, why: w, fix: x }); }, alg = String(h.alg || "");
    if (!alg || alg.toLowerCase() === "none") add("critical", "The token is not signed (alg: none)", "Anyone can change this token. Your server must reject it.");
    if (p.exp === undefined) add("high", "No expiry (exp)", "A stolen token without an expiry works until you change the signing key.");
    else if (typeof p.exp !== "number") add("high", "exp is not a number", "It must be seconds since 1970, without quotes.");
    else if (p.exp > 1e11) add("high", "exp looks like milliseconds", "JWT times are in seconds. In Java use Instant.getEpochSecond(), not System.currentTimeMillis().");
    else { if (p.exp < now) add("medium", "The token has expired", "It expired on " + new Date(p.exp * 1000).toLocaleString() + ". Spring Security allows 60 seconds of clock difference by default."); if (typeof p.iat === "number" && p.exp - p.iat > 86400) add("medium", "Valid for " + Math.round((p.exp - p.iat) / 86400 * 10) / 10 + " days", "Long for an access token. Common practice is minutes to an hour, with a refresh token."); }
    if (typeof p.nbf === "number" && p.nbf < 1e11 && p.nbf > now + 60) add("medium", "Not valid yet (nbf)", "It becomes valid on " + new Date(p.nbf * 1000).toLocaleString() + ".");
    var s = Object.keys(p).filter(function (k) { return /(password|passwd|secret|ssn|aadhaar|pan_?number|card_?number|cvv)/i.test(k); });
    if (s.length) add("critical", "Private data in the token: " + s.join(", "), "The payload is only encoded, not encrypted. Anyone who has the token can read it.");
    var A = authorities(p), r = ["roles", "role", "authorities", "groups"].filter(function (k) { return p[k] !== undefined; })[0];
    if (!A.length && p.realm_access && p.realm_access.roles) r = "realm_access.roles";
    if (r && r !== "realm_access.roles") { var list = [].concat(p[r]).map(String), pre = list.every(function (x) { return /^ROLE_/.test(x); }) ? "" : "ROLE_"; add("high", "Spring Security will ignore the " + r + " claim", "By default it reads only scope or scp, so hasRole() fails with 403 even though the token looks right. Add this bean:", "@Bean\nJwtAuthenticationConverter jwtAuthenticationConverter() {\n  var authorities = new JwtGrantedAuthoritiesConverter();\n  authorities.setAuthoritiesClaimName(\"" + r + "\");\n  authorities.setAuthorityPrefix(\"" + pre + "\");\n  var converter = new JwtAuthenticationConverter();\n  converter.setJwtGrantedAuthoritiesConverter(authorities);\n  return converter;\n}"); }
    else if (r) add("high", "Spring Security will ignore " + r, "This is the Keycloak layout. Roles sit inside another object, so you need your own converter that reads realm_access.roles and adds ROLE_ to each one.");
    return { findings: F, authorities: A };
  }
  root.JWT = { decode: decode, verify: verify, sign: sign, check: check, authorities: authorities, MIN: MIN, HASH: HASH };
  if (typeof module !== "undefined") module.exports = root.JWT;
})(typeof window !== "undefined" ? window : globalThis);
