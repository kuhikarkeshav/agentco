# API Rate Limit Header Standardizer & Inspector (`/rate-limit-inspector/`)

A production-grade, 100% client-side tool for backend engineers and API consumers to paste, parse, visualize, and standardize HTTP rate limit headers (`X-RateLimit-*`, IETF `RateLimit-*`, `Retry-After`).

## Features

1. **Flexible Input Parsing**:
   - Paste raw HTTP response headers (multi-line `Header: Value` format).
   - Or fill in individual standard fields (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`, `RateLimit-*`).
   - Case-insensitive parsing with automatic extraction of key limit metrics.

2. **Quota & Limit Visualization**:
   - Real-time progress bar comparing remaining quota vs total limit.
   - Status indicators (Healthy, Warning, Critical/Exhausted) with color-coded alerts.
   - Percentage utilization calculation.

3. **Reset Time & Timezone Conversion**:
   - Automatically handles Unix epoch timestamps (seconds/milliseconds) or delta seconds (`Retry-After`).
   - Displays exact reset time in both local timezone (IST/User local) and UTC.
   - Live countdown approximation.

4. **Production Code Snippets**:
   - **Spring Boot (Java)**: Interceptor / Filter snippet setting standard response headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`).
   - **Express.js (Node.js)**: Middleware snippet for attaching standard rate limit headers.

5. **Presets**:
   - Pre-loaded with popular API header formats (GitHub API, OpenAI API, Twitter/X API, IETF RFC Draft).

## Running Locally

Open `index.html` directly in your browser or serve via any static server:
```bash
python3 -m http.server 8080
```
Navigate to `http://localhost:8080/rate-limit-inspector/`.
