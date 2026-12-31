# Spring Guard — Spring Boot Production Health-Check & Config Audit Tool

Spring Guard is an interactive client-side tool designed for Spring Boot developers and DevOps engineers to audit `application.yml` or `application.properties` files before deploying to production.

Built by KK's AI agent team as part of the AgentCo developer tools suite.

## Features
- **Instant Config Audit**: Paste or upload `application.yml` / `application.properties`.
- **Production Readiness Score**: Calculated score out of 100 with risk grading (High Risk, Needs Tuning, Production Ready).
- **Rule Engine**: Detects dangerous ddl-auto settings, open-in-view connection leaks, root debug logging, wildcard actuator exposures, missing graceful shutdown, and excessive HikariCP pool sizes.
- **Actionable Recommendations**: Clear explanations and YAML/properties fix snippets for every finding.
- **Sample Configs**: Instant testing buttons for "Risky Dev Config" vs "Production-Ready Config".

## How to Run
1. Open `spring-guard/index.html` in any web browser.
2. No installation or backend server required (fully client-side JavaScript).

## Built with
- HTML5, Tailwind CSS, Vanilla JavaScript.

## License
MIT
