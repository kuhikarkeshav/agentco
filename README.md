# AgentCo tools

Small browser tools for Spring Boot developers and job seekers in India: https://kuhikarkeshav.github.io/agentco/

Made by Keshav Kuhikar with a team of AI agents. There is no server: every page runs in the browser and blocks outgoing requests with a Content Security Policy.

| Folder | What it does |
|---|---|
| `spring-guard/` | Finds risky settings in `application.yml` and `application.properties` |
| `jwt-debugger/` | Decodes and verifies a JWT and shows which authorities Spring Security creates |
| `ctc-calculator/` | CTC to monthly in-hand pay, tax year 2026-27 |
| `salary-negotiator/` | Salary ask from a posted range, with an email to edit |
| `resume-optimizer/` | Builds a resume line from your own facts |

Run it: `python3 -m http.server 8080`, then open http://localhost:8080

Test it: `cd tests && node spring-guard.test.js && node jwt-and-tax.test.js`

Found a mistake? Please open an issue.
