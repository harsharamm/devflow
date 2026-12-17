# Code0 activity log

This file records only activities completed through the CodeZero VS Code extension. The Marketplace extension ID is `frigga.code0` (Code0 by Frigga Labs). VS Code's CLI reported a successful installation of Code0 v2.3.4 into the workspace-local extension directory `work/vscode-extensions`; `.vscode/extensions.json` also recommends it when this project is opened. The installed extension is isolated from the default VS Code profile. The current editor profile did not expose Code0, and Code0 sign-in/provider setup has not been completed. Therefore none of the required analysis activities has been run yet. The entries below will contain real prompts and observed results only after the extension has actually returned them.

## Activity status

| # | Required activity | Status |
| --- | --- | --- |
| 1 | Architecture analysis | Not yet run in Code0. |
| 2 | Issue workflow mapping | Not yet run in Code0. |
| 3 | Authentication implementation review | Not yet run in Code0. |
| 4 | Debugging a real API/database issue | Not yet run in Code0. |
| 5 | Code refactoring and review | Not yet run in Code0. |

## Setup needed before recording activity

Open this project in the VS Code profile that uses the workspace-local extension directory, or install the recommended `frigga.code0` extension in the profile you normally use. Complete the Code0 sign-in and any provider setup shown by the extension. Then run each activity below in Code0 with the relevant project files in context. Copy the exact prompt and the actual response into this log, and run the listed independent verification separately. The wording below is a prompt draft, not evidence that it was submitted.

## Prompt drafts (not submitted)

1. **Architecture analysis:** “Analyze this repository as a reviewer. Trace the React/Vite client, Express routes and middleware, controllers, Mongoose models, MongoDB ownership boundaries, and dashboard data flow. Identify concrete security or reliability risks in the current code, cite file paths and functions, and prioritize fixes. Do not assume features that are absent.”
2. **Issue workflow mapping:** “Map the end-to-end create, list/filter, edit, assign, and delete issue workflow from the UI through Axios, Express validation/auth, controller logic, Mongoose references, and dashboard counts. Return a concise sequence diagram and call out any step where the client and API behavior differ.”
3. **Authentication review:** “Review the actual registration, login, JWT middleware, route protection, password model, and client token handling. Check password hashing, token expiry/signature validation, error responses, and user scoping. Report only issues supported by these files, with severity and file/function references.”
4. **API/database debugging:** “Investigate this reproduced API failure: GET /api/issues?project=bad-id with a valid JWT can pass an invalid string into a Mongoose ObjectId filter and become a CastError/500. Trace why it happens, propose the smallest safe fix and regression test, and distinguish the observed failure from assumptions.”
5. **Refactoring/review:** “Review the project and issue controllers for duplicated ownership checks and error handling. Propose one small behavior-preserving refactor with exact files and tests. Avoid broad rewrites; identify any regression risks before making changes.”

These drafts describe the five assessment tasks. They are deliberately labeled as drafts and must be replaced by the exact text actually sent to Code0 if edited during the real sessions. The API filter guard and regression assertions now exist in the code, but Code0 has not reviewed or produced them; do not describe that implementation work as Code0 output.

## Evidence format

Each completed entry will include the exact prompt submitted, the relevant Code0 output, independent verification performed outside Code0 (tests or direct code inspection), any change made, and the observed result. If sign-in, account access, or a provider connection blocks an activity, the blocker and the activity status will be recorded instead of claiming it succeeded.
