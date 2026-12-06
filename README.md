# Holidays Booking System

A web application for managing employee holiday balances and requests. Employees can view their holiday information, request or cancel leave, and request a transfer of unused hours. The accountant and system owner have workflows for reviewing requests and managing employee information. The application includes a simulated calendar so holiday accrual and request rules can be tested across dates.

> **Deployment and assessment evidence:** the repository does not currently contain a confirmed public deployment URL. The deployment section below has explicit placeholders for the real links. Replace them before submitting; no live links or measurements are assumed here.

## Contents

- [Features and current status](#features-and-current-status)
- [Roles and authorization](#roles-and-authorization)
- [Architecture](#architecture)
- [Run locally](#run-locally)
- [Testing strategy](#testing-strategy)
- [Deployment](#deployment)
- [Project progress](#project-progress)
- [Sustainability](#sustainability)
- [Known limitations and further work](#known-limitations-and-further-work)
- [AI disclosure](#ai-disclosure)

## Features and current status

The codebase currently includes:

- Session-based login and role-aware routing for system owners, accountants, and employees.
- Employee creation, editing, schedule management, and employment end-date handling.
- Holiday balances, accrual history, request previews, holiday requests, approvals, cancellations, and transfers.
- A calendar and a simulated date/month for exercising time-dependent holiday rules.
- A React client, ASP.NET Core API, PostgreSQL persistence, and Redis-backed sessions/cache.
- API documentation exposed through Swagger UI by the API (NSwag), and a typed TypeScript API client generated from that Swagger document with swagger-typescript-api.
- Separate local and E2E Docker Compose stacks. E2E tests use their own PostgreSQL volume and test accounts; the runner removes that stack and volume after the run.

This is a work in progress. Features above describe implemented areas in the repository, not a claim that every edge case or production deployment has been independently verified. See [Known limitations and further work](#known-limitations-and-further-work) for current gaps.

## Roles and authorization

The API uses the authenticated session to identify the user and role. Endpoints check the session and return `401 Unauthorized` when no user is logged in, or `403 Forbidden` when the signed-in role is not permitted. Authorization is enforced by API handlers; hiding a page or button in the client is not a security boundary.

| Role | Access |
| --- | --- |
| **Employee (`User`)** | View their own account and holiday information; create and manage their own holiday requests and transfers. They cannot list or manage other employees. |
| **Accountant** | Review employee holiday requests, cancellations, transfers, balances, and employee details. The API limits employee data and schedule access to employee accounts; accountants cannot manage system-owner accounts or create users. |
| **System owner (`Admin`)** | Manage users and global holiday parameters, including creating accounts, editing users, registering employee end dates, and deleting users. The system owner account is created at startup if the database has no admin. |

The role-specific checks are implemented in the API controllers (for example, `UserController`, `RequestController`, `TransferController`, and `RuleSetController`). Review these checks whenever adding an endpoint, and test both allowed and denied roles. A user must not be able to gain access by changing client-side state.

### Security configuration notes

- Supply unique, strong admin credentials through environment variables in any shared or deployed environment. The API has local fallback credentials (`admin@be.dk` / `admin`) if `ADMIN_EMAIL` / `ADMIN_PASSWORD` are not configured. Do not rely on those defaults outside isolated local development.
- The Compose file expects `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`. Keep those values in an untracked `.env` file or the deployment platform's secret store. Never commit production secrets.
- The session cookie is HTTP-only and essential. Configure HTTPS and the appropriate secure cookie policy at the deployment boundary before exposing the app publicly.
- Local CORS is currently configured for `http://localhost:3000` and `http://localhost:3001` (the E2E client). Replace or constrain these origins for a real deployment.
- The E2E credentials in `docker-compose.e2e.yml` are deliberately fixed, disposable test data. That Compose stack must not be used as a production environment.

## Architecture

```text
Browser (React / Bun) ── HTTP + session cookie ──> ASP.NET Core API
                                                      ├── PostgreSQL
                                                      └── Redis
```

- `client/` — React frontend served with Bun.
- `client/src/api/Api.ts` — TypeScript API client generated by swagger-typescript-api (`client/scripts/gen-api.ts`); `client/src/api/client.ts` configures it (API URL, session cookie, errors).
- `server/api/` — ASP.NET Core API, session setup, Swagger, and endpoint authorization.
- `server/service/`, `server/be/`, `server/database/` — business rules, domain models, and database access.
- `server/tests/` — .NET unit and integration tests.
- `Tests/frontend/` — Bun frontend unit tests.
- `Tests/E2ETests/` — Playwright browser tests.
- `docker-compose.yml` — local application stack.
- `docker-compose.e2e.yml` — isolated E2E application stack.

## Run locally

### Prerequisites

- Docker Desktop with Docker Compose.
- .NET 10 SDK for running the .NET tests outside Docker.
- Bun for the frontend tests and local frontend development.
- Node.js and npm for Playwright. Install the Playwright browser binaries once with `npx playwright install` from `Tests/E2ETests`.

### Start the application with Docker Compose

Create an untracked `.env` file in the repository root with local-only values:

```dotenv
# PostgreSQL database used by docker-compose.yml (local development only)
POSTGRES_DB=holidays
POSTGRES_USER=holidays
POSTGRES_PASSWORD=change-me-local-password

# optional: the system owner (admin) account created on the first startup.
# without these, the API falls back to admin@be.dk / admin
ADMIN_EMAIL=admin@be.dk
ADMIN_PASSWORD=change-me-admin-password
```

`.env` is ignored by git; never commit real passwords.

Then start the stack from the repository root:

```bash
docker compose up --build
```

- Client: <http://localhost:3000>
- API Swagger UI: <http://localhost:5232/swagger>

The system owner is seeded on first startup when the database contains no admin. If a database already has an admin, changing `ADMIN_PASSWORD` does not reset that existing account's password. The default local Compose file does not create an employee account; create one through the system-owner workflow.

### Run the frontend locally

Start the API and its PostgreSQL/Redis dependencies first, then in `client/`:

```bash
bun install
bun dev
```

The client uses the local API at `http://localhost:5232` when served from port 3000.

### Regenerate the TypeScript API client

The client never calls the API with hand-written `fetch` code: `client/src/api/Api.ts` is generated from the API's Swagger (OpenAPI) document with [swagger-typescript-api](https://github.com/acacode/swagger-typescript-api). After changing a controller or DTO on the server, start the API and run, from `client/`:

```bash
bun run gen-api
```

By default it reads `http://localhost:5232/swagger/v1/swagger.json`; another URL or a saved document can be passed as an argument (`bun run gen-api http://localhost:5233/swagger/v1/swagger.json`). Do not edit `Api.ts` by hand, it is overwritten on every generation.

### Run tests

Frontend unit tests, from `client/`:

```bash
bun test
```

.NET tests, from the repository root:

```bash
dotnet test server/tests/tests.csproj
```

The integration test fixture uses Testcontainers for PostgreSQL and Redis, so Docker must be available.

Playwright E2E tests, from `Tests/E2ETests/`:

```bash
npm ci
npx playwright install
npm run test:e2e
```

The E2E runner builds and starts the dedicated `holidays-booking-e2e` Compose project, runs Playwright against `http://localhost:3001`, and removes the containers, network, and E2E database volume afterward. It does not use or delete the regular `db_data` volume. The E2E stack uses the API at port `5233` and the test employee `user@e2e.test` / `e2e-user-password` plus admin `admin@e2e.test` / `e2e-admin-password`.

The Playwright configuration covers Chromium, Firefox, and WebKit. Set `PLAYWRIGHT_BASE_URL` to override the UI URL when running Playwright against an already-running compatible environment. The API port selection in the client currently maps UI port `3001` to API port `5233`; a custom setup must preserve that mapping or adjust the client configuration.

## Testing strategy

The team used Test-Last (TL), not Test-Driven Development (TDD). The team was strongly focused on first implementing all the required functionality (holiday accrual, requests and approvals, cancellations, transfers, schedules, the time simulator and the user interfaces), so features were developed first and tested afterwards: once a feature worked, unit, integration and E2E tests were written for it. The second GitHub Project board in [Project progress](#project-progress) shows this phase, where the testing tasks were done after the feature work.

A consequence of TL is that tests were shaped by already existing code, and some behaviour was only covered late. With more time, the core holiday rules would be developed test-first.

- Unit tests: .NET xUnit tests cover schedule behavior, accrual calculations, request validation, and related business rules. Bun tests cover greeting selection by hour.
- Integration tests: `WebApplicationFactory` exercises API/service flows with disposable PostgreSQL and Redis containers, including holiday request workflows and accrual behavior.
- End-to-end tests: Playwright exercises browser login/role routing and admin workflows against an isolated, freshly recreated Compose environment.
- Regression intent: fixes to business rules should add or update a focused test, then run the relevant unit/integration suite. Browser-visible flows should be covered in Playwright when practical.

Tests provide useful coverage but do not prove the absence of defects. In particular, authorization should be tested for unauthenticated, wrong-role, and permitted requests for each sensitive endpoint.

### Continuous integration (GitHub Actions)

The project does not use GitHub Actions. The team was very strongly concentrated on implementing the functionality and, as a result, missed the requirement to run the tests with GitHub Actions on every push to `main` and on every pull request towards `main`. The tests therefore have to be run manually, as described in [Run tests](#run-tests).

## Deployment

**Deployed client:** _Add the public client URL here._  
**Deployed API Swagger UI:** _Add the public Swagger URL here._  
**Deployed API OpenAPI document (optional):** _Add the direct OpenAPI JSON URL here._

No deployment URL is recorded in this repository at the time this README was written. Do not publish placeholder values as live links. Before deployment, configure secrets, HTTPS, secure session cookies, production CORS origins, database backups, and monitoring. The Compose ports and local defaults above are for local development, not a production security configuration.

## Project progress

The work was planned on a GitHub Project (Kanban: Todo / In Progress / Done), with every card being a GitHub Issue of this repository. The screenshots show the board halfway and at the end, first for the feature development and then for the testing phase.

### Feature development

Halfway: the request history and logging out are done; the user UI, the accountant page, managing approved holidays and logging out are in progress; cancelling and rescheduling a request are still to do.

![Project board, feature development, halfway](docs/project-board/features-halfway.png)

End: all feature issues are done.

![Project board, feature development, end](docs/project-board/features-final.png)

### Testing

Halfway: the integration tests for the accrual service (time simulator) and for the holiday request chain (an employee sends a request, the accountant approves it) are done; the Playwright login tests are in progress or still to do.

![Project board, testing, halfway](docs/project-board/testing-halfway.png)

End: the testing issues are done; "log in as accountant" was closed as not planned.

![Project board, testing, end](docs/project-board/testing-final.png)

## Sustainability

We measured the client with Lighthouse (Chrome DevTools, mobile profile) on the same page, `/admin_page`, against the local Docker Compose stack, improved what the first audit pointed at, and measured the same page again.

### Before

Page: `/admin_page` (system owner, user management).

![Lighthouse before: Performance 55](docs/lighthouse/before-admin-page.png)

### What the first audit showed

Performance was 55, with First Contentful Paint, Largest Contentful Paint and Speed Index all at about 11 seconds, while Total Blocking Time (60 ms) and layout shift (0.045) were already fine. So the page was not slow to run, it was slow to *appear*: `index.html` only contains an empty `<div id="root">`, and nothing could be drawn before the browser had downloaded and parsed one JavaScript file of about 417 KB. That file contained the code of every page of every role, so an employee also downloaded the system owner's and the accountant's pages. In addition, the client container bundled the JavaScript on the first request after starting, instead of serving a finished build.

### What we changed

1. Lazy loading of the role pages (`client/src/frontend.tsx`): the system owner, employee, accountant and user details pages are loaded with `React.lazy` and `Suspense`. Each user downloads only the code of the page they open; the log in page, where every visit starts, stays in the main bundle.
2. Ahead-of-time production build with code splitting (`client/Dockerfile`): the client is now built when the Docker image is built (`bun build --target=bun --production --splitting`), minified and split into one file per lazily loaded page. The container serves the finished files, nothing is bundled at runtime.

Measured JavaScript downloaded per page, in Chromium against the Docker container:

| Page | Before | After | Difference |
| --- | --- | --- | --- |
| `/` (log in) | 417 KB | 320 KB | −23 % |
| `/admin_page` | 417 KB | 344 KB | −17 % |
| `/user_page` | 417 KB | 353 KB | −15 % |

Less data per visit means less network traffic and less work for the user's device on every page load, which is the sustainability gain; the faster first paint is the user-visible one.

### After

Page: `/admin_page` (system owner, user management), the same page as before.

![Lighthouse after: Performance 83](docs/lighthouse/after-admin-page.png)

| Metric | Before | After |
| --- | --- | --- |
| Performance | 55 | **83** |
| First Contentful Paint | 10.8 s | **2.6 s** |
| Largest Contentful Paint | 11.0 s | **3.8 s** |
| Speed Index | 10.8 s | **2.6 s** |
| Total Blocking Time | 60 ms | 0 ms |
| Cumulative Layout Shift | 0.045 | 0.095 |
| Accessibility / Best Practices / SEO | 87 / 100 / 82 | 87 / 100 / 82 |

The page now appears about four times faster: the first content is painted after 2.6 s instead of 10.8 s, and the Performance score went from 55 to 83. Accessibility, Best Practices and SEO did not change, as expected, because the changes only affected how the JavaScript is built and loaded. Cumulative Layout Shift went up slightly (0.045 to 0.095) but stays in the "good" range (below 0.1); a likely cause is the short "Loading…" placeholder that is replaced by the page once its code has arrived.

The after audit was run with a newer Lighthouse version (it also shows the new "Agentic Browsing" category), and Lighthouse scores vary a little between runs, so the exact numbers should be read as an indication; the size of the improvement in the paint metrics is far larger than that variation.

### Next steps

- Serve the JavaScript and CSS compressed (gzip or brotli): the main bundle would shrink by roughly 70 %.
- Send long-lived cache headers for the hashed bundle files, so repeat visits download no JavaScript at all.
- Fix the remaining Accessibility and SEO findings (for example a page description meta tag).

## Known limitations and further work

### Known bugs

- "Simulate month" can accrue a month twice when it is clicked twice at the same time (for example a double click on the button, or the system owner and the accountant pressing it at the same moment). `POST /next_month` (`AccuralService.accrue_holidays`) runs without a lock: two simultaneous calls both read the same open month and both create the history record for the next month. The history tables have no unique constraint that would stop this, and the "Simulate month" buttons (`client/src/pages/Admin.tsx`, `client/src/pages/Accountant.tsx`) are not disabled while the request is running. We reproduced it with five parallel calls: instead of one history record per month, five records for the same month (January 2027) were created, so the following accrual would earn that month's holiday hours several times. Calls one after another work correctly. Fix: take a database lock at the start of the accrual transaction (for example `pg_advisory_xact_lock`), add a unique index on account and month start in both history tables, and disable the button until the request has finished.
- `npm run test:e2e` fails when the E2E stack is started from scratch. The runner (`Tests/E2ETests/run-e2e.cjs`) starts Playwright right after `docker compose up -d` returns, but that command does not wait until the API is ready: the API needs a few seconds (about 4–6 s on our machines) to start, create the database schema and seed the test accounts. The first tests therefore log in against an API that is not answering yet, and 5 of the 7 Chromium tests fail (the log in does nothing and no error message appears). When the same tests are run once the API has started, all 7 pass, so the tests themselves are correct. Workaround: start the stack, wait until `http://localhost:5233/swagger` answers, then run `npx playwright test`. Fix: add a healthcheck for the `server` and `client` services in `docker-compose.e2e.yml` and start the stack with `docker compose up --wait`, so Playwright only starts when everything is ready.

### Further work

- No deployed client or API URL is documented yet; add verified links when deployment is available.
- The E2E tests currently use fixed test credentials. They are isolated and disposable, but a CI workflow should provision the test stack and ensure secrets/artifacts are handled appropriately.
- `Tests/E2ETests/tests/example.spec.ts` is the Playwright starter example and visits `playwright.dev`; remove it or replace it with an application test so the E2E suite focuses on this product and does not depend on an external site.
- The current browser-to-API port mapping uses the UI port (`3000` / `3001`) to choose an API port (`5232` / `5233`). A configurable API base URL would be cleaner for staging and production deployments.
- Add authorization tests for every sensitive endpoint and each role, including cross-user access attempts.
- Add a GitHub Actions workflow (missed requirement, see [Continuous integration](#continuous-integration-github-actions)) that runs the .NET, frontend and Playwright tests on every push to `main` and on pull requests towards `main`.
- Review production session-cookie settings, CORS origins, secret management, and database backup/restore procedures before a public deployment.
- Serve the client compressed with cache headers and fix the remaining Lighthouse accessibility/SEO findings (see [Sustainability](#sustainability)).

## AI disclosure

### Files generated by AI

UserMapping.cs, LawHolidaysMapping.cs, AgreedHolidaysMapping.cs, LawHolidaysHistoryMapping.cs, AgreedHolidaysHistoryMapping.cs, RuleSetMapping.cs, DayOffMapping.cs, RequestValidator.cs.
Accural Service.cs; lines: 507-511, 153, 276-293, 301-330, 438. 

Generated by Claude Code

DateTimeRangePIcker.tsx,greeting.ts,run-e2e.cjs,docker-compose.e2e.yml

Generated by Codex

Client performance (lazy loading, see [Sustainability](#sustainability)), written by Claude Code:

- `client/src/frontend.tsx`: line 8, lines 13–23.
- `client/Dockerfile`: lines 9–11, lines 16–18.

Switch of the TypeScript API client generator from NSwag to swagger-typescript-api, written by Claude Code:

- `client/scripts/gen-api.ts`: the whole file.
- `client/src/api/client.ts`: line 1, lines 7–35.
- `client/package.json`: lines 11 and 22.
- API calls adapted to the new client:
  - `client/src/api/errors.ts`: lines 1 and 7.
  - `client/src/pages/UserDetails.tsx`: lines 5–6 and 47.
  - `client/src/HolidayCalendar.tsx`: line 48.
  - `client/src/PlanAhead.tsx`: line 31.
  - `client/src/tabs/HolidaysTab.tsx`: lines 92 and 105.
  - `client/src/tabs/Parameters.tsx`: lines 146–147 and 166.
  - `client/src/requestFormat.ts`: line 16.

`client/src/api/Api.ts` is produced by the swagger-typescript-api code generator, not by AI.

Improvment of UX

-`client/src/DateTimeRangePicker.tsx`: the whole file
-`client/src/pages/greetings.ts`: 1. line

E2e testing
-`Tests/E2ETests/tests/admin.spec.ts`: line 31-32 and line 52


Creating an container dedicated for e2e tests since a test employee user was needed
-`Tests/E2ETests/run-e2e.cjs` : the whole file
-`docker-compose.e2e.yml`: whole file
### AI used for feedback

Roman's perspective:
I used AI for feedback a lot during this project and this is how I used it:
I was using 2 ai models for feedback these models were: ChatGPT and Claude Code.
I was using them for the feedback in the way of expressing the idea of mine which in my opinion would solve the issue.
After I was given a short feedback on advantages and disadvantages of my idea.
Of course about some of them I could guess when I was only coming up with the idea.
But I could still miss some of them out. I was also never given the "correct answer", if in the feedback I saw some hidden nasty disadvantages that I haven't noticed so far, then I was triyng to come up with another idea or implemetation which would work better then previous one. 

David's perspective:
I used AI for feedback to get a realistic approach/feedback for some of my practices/ideas and also to have mindmap before i start coding.I found really it helpful since I took the feedback as a learning opporunities. I used codex.

Artem's perspective:
I used AI (Gemini) mainly as a learning tool and a way to test my own skills. Whenever I ran into a problem I tried to think about it and come up with my own idea first, then asked AI for its thoughts to verify my reasoning and see if I missed anything.

### AI used for brainstorming

Roman's perspective:
I would not say that I was using AI for brainshtorming, since for brainshtorming the whole group had many discord calls where different issues were disscussed and solutions were triyng to be found.

David's perspective:
I would not say that i used AI for brainstorming, it was used when i already had an idea. The brainstorming was happening with the group in discord calls or messages

Artem's perspective:
I wouldn't say I used AI for brainstorming either. I usually came up with ideas on my own or during group discussions first and only used AI once I already had an idea in mind.

### AI used for generating text

AI for generating text was also used.
The template for this README file was generated with ai as well as checks of its content for grammar. Many comments in the source code were also generated by ai even if ai was not generating the code itself, it was done mostly for making the code review easier.
Models used for generating the template for README file checks for grammar and generating of comments are: Claude Code, codex




