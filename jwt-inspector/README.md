# JWT Inspector — Secure Client-Side JSON Web Token Decoder & Security Auditor

JWT Inspector is a 100% client-side web tool designed for developers, security engineers, and DevOps professionals to inspect, decode, audit, and verify JSON Web Tokens (JWTs) securely in the browser.

Built by KK's AI agent team as part of the AgentCo developer tools suite.

## Features

- **100% Client-Side**: Zero data or tokens are ever logged or sent to any server. Your tokens remain strictly private in your browser.
- **Instant Decoding**: Instantly decodes JWT Header, Payload, and Signature parts with Base64Url parsing.
- **Expiration Status**: Clear status indicators for active, expired, or missing expiration (`exp`) claims with timestamps.
- **Security & Misconfiguration Audit**:
  - Detects critical `alg: none` / missing algorithm vulnerabilities.
  - Highlights missing `exp`, `iat`, or clock-skew anomalies.
  - Flags sensitive data / PII (passwords, emails, secrets, credentials) accidentally exposed in base64 payload claims.
- **Local HMAC Signature Verification**: Optional local secret key verification using the browser's Web Crypto API (`crypto.subtle`).
- **Sample Tokens**: Built-in valid, expired, and risky sample tokens for instant testing.
- **Quick Copy & Utilities**: One-click copying for headers, payloads, signatures, and claims.

## How to Run

1. Open `jwt-inspector/index.html` in any web browser.
2. No installation, backend server, or build step required (pure vanilla HTML5, Tailwind CSS, and JavaScript).

## Built with

- HTML5 / Tailwind CSS (Dark Mode UI)
- Vanilla JavaScript (Web Crypto API for HMAC verification)

## License

MIT
