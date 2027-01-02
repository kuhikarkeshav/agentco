# Spring JWT Inspector & Debugger (`/jwt-debugger/`)

A production-grade, 100% client-side JSON Web Token (JWT) Inspector, Security Auditor, and Generator built specifically for Spring Boot & Spring Security developers.

## Features

1. **Local JWT Inspector & Decoder**:
   - Decodes Header, Payload (claims), and Signature instantly in your browser.
   - Summarizes Subject (`sub`), Expiration status (`exp`), Issued At (`iat`), and Algorithm (`alg`).

2. **Spring Security Misconfiguration Auditor**:
   - Detects critical security risks such as `alg: none`, missing expiration (`exp`), future issued-at (`iat`), and sensitive PII or password keys in payload claims.
   - Tailored warnings for Spring Boot REST APIs and stateless security configurations.

3. **HMAC Signature Verification (Web Crypto API)**:
   - Enter your secret key (HS256, HS384, HS512) to verify signature validity entirely client-side.
   - Zero server roundtrips or key exposure.

4. **Spring JWT Generator & Signer**:
   - Generate custom JWTs with HS256 algorithm.
   - Pre-configured **Spring Security Templates** (`ROLE_USER`, `ROLE_ADMIN`, authorities, custom subject, and issuer).
   - Set custom expiration times (1 hour, 24 hours, 30 days, or custom).
   - Instantly test generated tokens by loading them into the Inspector.

5. **100% Privacy Guarantee**:
   - All processing runs locally in browser memory via JavaScript and Web Crypto API. No tokens, secrets, or payloads are ever sent to any server.

## Running Locally

Open `index.html` directly in your browser or serve via any static file server:
```bash
python3 -m http.server 8080
```
Navigate to `http://localhost:8080/jwt-debugger/`.
